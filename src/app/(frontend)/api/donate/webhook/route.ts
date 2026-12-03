import { NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { getMonthlyGivingStripeClient, getStripeClient } from '@/lib/stripe'
import { isRecordedSource, recordDonation } from '@/lib/donations'
import {
  isWithinSendWindow,
  thankMonthlyGift,
  thankOneOffGift,
} from '@/lib/christmas-thank-you.server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Returns the response to give Stripe when the email should be retried (a 500
// makes it redeliver), or null to carry on.
async function sendThankYou(event: Stripe.Event, giftId: string, send: () => Promise<void>) {
  if (!isWithinSendWindow(event.created)) {
    console.warn('[christmas-thank-you] not sent: event too old to send safely', giftId)
    return null
  }
  try {
    await send()
    return null
  } catch (err) {
    console.error('[christmas-thank-you] send failed, asking Stripe to retry', giftId, err)
    return NextResponse.json({ error: 'Thank-you not sent.' }, { status: 500 })
  }
}

type WebhookAccount = {
  /** 'site': on-site payments. 'monthly': the monthly-giving account. */
  name: 'site' | 'monthly'
  stripe: Stripe
  secret: string
}

// The Stripe accounts that may POST here, each with its own endpoint signing
// secret. The monthly-giving account only counts when it has its own key
// too: its events must be read back with that account's client.
function webhookAccounts(): WebhookAccount[] {
  const accounts: WebhookAccount[] = []
  const site = getStripeClient()
  const siteSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (site && siteSecret) accounts.push({ name: 'site', stripe: site, secret: siteSecret })
  const monthly = process.env.STRIPE_MONTHLY_GIVING_KEY ? getMonthlyGivingStripeClient() : null
  const monthlySecret = process.env.STRIPE_MONTHLY_GIVING_WEBHOOK_SECRET
  if (monthly && monthlySecret) {
    accounts.push({ name: 'monthly', stripe: monthly, secret: monthlySecret })
  }
  return accounts
}

// Stripe webhook - the authoritative writer for the donations ledger. Stripe
// POSTs payment_intent.succeeded here even if the diner closed the tab before
// the /thanks page loaded, so the record is never lost.
//
// Two Stripe accounts can send to this one URL, each from its own endpoint:
//   - the site's account (STRIPE_WEBHOOK_SECRET): pay at table and the donate
//     form's PaymentIntents, which this account creates.
//   - the monthly-giving account (STRIPE_MONTHLY_GIVING_WEBHOOK_SECRET): the
//     checkout sessions of its monthly Payment Links.
// The secret that verifies the signature says which account sent the event,
// and so which client reads it back.
export async function POST(request: Request) {
  const accounts = webhookAccounts()
  if (accounts.length === 0) {
    return NextResponse.json({ error: 'Webhook not configured.' }, { status: 503 })
  }

  const signature = request.headers.get('stripe-signature')
  if (!signature) {
    return NextResponse.json({ error: 'Missing signature.' }, { status: 400 })
  }

  // Verify against the raw body — any re-serialization breaks the signature.
  const rawBody = await request.text()
  let event: Stripe.Event | null = null
  let account: WebhookAccount | null = null
  for (const candidate of accounts) {
    try {
      event = candidate.stripe.webhooks.constructEvent(rawBody, signature, candidate.secret)
      account = candidate
      break
    } catch {
      // Not signed with this account's secret: try the next one.
    }
  }
  if (!event || !account) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 })
  }
  const { stripe } = account

  if (
    account.name === 'site' &&
    (event.type === 'payment_intent.succeeded' || event.type === 'payment_intent.payment_failed')
  ) {
    const intent = event.data.object as Stripe.PaymentIntent
    // Only record our own on-site gifts, not unrelated PaymentIntents.
    if (isRecordedSource(intent.metadata?.source)) {
      let recorded = true
      try {
        // Re-fetch with the charge expanded so we capture the receipt URL/email.
        const full = await stripe.paymentIntents.retrieve(intent.id, {
          expand: ['latest_charge'],
        })
        await recordDonation(full)
      } catch {
        // Don't 500 back to Stripe on a transient DB error — it will retry,
        // and a missed write is recoverable from the Stripe dashboard.
        recorded = false
      }

      if (event.type === 'payment_intent.succeeded') {
        const retry = await sendThankYou(event, intent.id, () => thankOneOffGift(stripe, intent))
        if (retry) return retry
      }

      if (!recorded) return NextResponse.json({ received: true, recorded: false })
    }
  }

  // Monthly gifts are made on Stripe-hosted Payment Links, so the checkout
  // session is the event that carries both the link and the donor's email.
  if (
    event.type === 'checkout.session.completed' ||
    event.type === 'checkout.session.async_payment_succeeded'
  ) {
    const session = event.data.object as Stripe.Checkout.Session
    const retry = await sendThankYou(event, session.id, () => thankMonthlyGift(stripe, session))
    if (retry) return retry
  }

  return NextResponse.json({ received: true })
}
