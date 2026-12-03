import type Stripe from 'stripe'
import { paymentLinkKey } from '@/lib/plate-tree.server'
import { getChristmasCampaign, isDuringCampaign } from '@/lib/christmas-campaign.server'

// The thank-you email for gifts to the Christmas appeal, sent straight from the
// Stripe webhooks. It goes to Resend's API directly (not payload.sendEmail)
// because the Idempotency-Key request header is what stops a redelivered Stripe
// event from emailing a donor twice.

const RECEIPT_CONTACT = 'amy@everybodyeats.nz'

export const THANK_YOU_SUBJECT = 'Thank you for growing our Christmas tree'

const PARAGRAPHS = [
  'Thank you for helping to grow the Everybody Eats Christmas tree!',
  'Your donation helps Everybody Eats continue its work throughout the year, turning surplus food into delicious meals and making good food and hospitality accessible to everyone.',
  `If you would like a donation receipt for tax purposes, simply forward your Stripe payment confirmation to ${RECEIPT_CONTACT} and we'll send one through.`,
  'Thank you for supporting Everybody Eats this festive season.',
]

export function thankYouText(): string {
  return PARAGRAPHS.join('\n\n')
}

export function thankYouHtml(): string {
  const body = PARAGRAPHS.map(
    (p) =>
      `<p style="margin:0 0 18px;">${p.replace(
        RECEIPT_CONTACT,
        `<a href="mailto:${RECEIPT_CONTACT}" style="color:#A62629;">${RECEIPT_CONTACT}</a>`,
      )}</p>`,
  ).join('')
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px 12px;background:#F7F2E7;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-top:6px solid #A62629;border-radius:8px;padding:32px 28px 14px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;font-size:16px;line-height:1.6;color:#1A1410;">
      ${body}
    </div>
  </body>
</html>`
}

async function send(to: string, giftId: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM_ADDRESS
  if (!apiKey || !from) throw new Error('RESEND_API_KEY / RESEND_FROM_ADDRESS not set')

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `christmas-thank-you/${giftId}`,
    },
    body: JSON.stringify({
      from: `Everybody Eats <${from}>`,
      to: [to],
      reply_to: RECEIPT_CONTACT,
      subject: THANK_YOU_SUBJECT,
      html: thankYouHtml(),
      text: thankYouText(),
    }),
  })
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
}

/** A one-off gift from the Christmas page's on-site donate form. */
export async function thankOneOffGift(
  stripe: Stripe,
  intent: Stripe.PaymentIntent,
): Promise<void> {
  const tag = intent.metadata?.campaign
  if (intent.metadata?.source !== 'donation' || !tag) return
  const campaign = await getChristmasCampaign()
  if (!campaign || tag !== campaign.tag || !isDuringCampaign(campaign, intent.created * 1000)) return

  let email = intent.receipt_email
  if (!email && intent.latest_charge) {
    const charge =
      typeof intent.latest_charge === 'string'
        ? await stripe.charges.retrieve(intent.latest_charge)
        : intent.latest_charge
    email = charge.billing_details?.email ?? null
  }
  // The email field is optional on the form: no address, nobody to thank.
  if (email) await send(email, intent.id)
}

/** A new monthly gift made through one of the page's Stripe Payment Links. */
export async function thankMonthlyGift(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
): Promise<void> {
  if (session.mode !== 'subscription' || session.payment_status === 'unpaid') return
  const linkId =
    typeof session.payment_link === 'string' ? session.payment_link : session.payment_link?.id
  const email = session.customer_details?.email
  if (!linkId || !email) return

  const campaign = await getChristmasCampaign()
  if (!campaign || !isDuringCampaign(campaign, session.created * 1000)) return

  // Same scope as the tree: the page's own links, unless widened to all.
  const { monthlyLinks } = campaign.window
  if (monthlyLinks) {
    const link = await stripe.paymentLinks.retrieve(linkId)
    const key = paymentLinkKey(link.url)
    if (!key || !monthlyLinks.includes(key)) return
  }
  await send(email, session.id)
}
