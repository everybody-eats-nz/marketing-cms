import type Stripe from 'stripe'
import { SITE_URL, absoluteUrl } from '@/lib/site-url'
import { paymentLinkKey } from '@/lib/plate-tree.server'
import { getChristmasCampaign, isDuringCampaign } from '@/lib/christmas-campaign.server'

// The thank-you email for gifts to the Christmas appeal, sent straight from the
// Stripe webhooks. It goes to Resend's API directly (not payload.sendEmail)
// for its Idempotency-Key request header, which stops a redelivered Stripe event
// from emailing a donor twice. Resend only remembers a key for 24 hours while
// Stripe retries for up to 3 days, so events older than SEND_WINDOW_MS are never
// sent (see isWithinSendWindow): every possible duplicate lands inside Resend's
// memory.
//
// Only failures a retry could fix are thrown. The webhook turns those into a
// 500, and it also writes the donations ledger, so a missing setting or a
// rejected request must not keep failing it until Stripe disables the endpoint.

const RECEIPT_CONTACT = 'amy@everybodyeats.nz'
const SEND_WINDOW_MS = 23 * 60 * 60 * 1000
// 409: another request with the same key is still in flight.
const RETRYABLE_STATUSES = new Set([408, 409, 429])

/** Whether a Stripe event (`created`, in seconds) is young enough to send for. */
export function isWithinSendWindow(eventCreated: number, now = Date.now()): boolean {
  return now - eventCreated * 1000 < SEND_WINDOW_MS
}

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

// Email clients ignore stylesheets, webfonts and SVG, so this is inline styles,
// tables, a PNG logo and a Georgia fallback for the Fraunces headline. Colours
// are the brand's forest and cream, with the appeal's cranberry as the accent.
const SERIF = "Fraunces,Georgia,'Times New Roman',serif"
const SANS = "'Plus Jakarta Sans',-apple-system,'Segoe UI',Helvetica,Arial,sans-serif"

function linkContact(paragraph: string): string {
  return paragraph.replace(
    RECEIPT_CONTACT,
    `<a href="mailto:${RECEIPT_CONTACT}" style="color:#1D5337;font-weight:600;">${RECEIPT_CONTACT}</a>`,
  )
}

export function thankYouHtml(): string {
  const [headline, ...rest] = PARAGRAPHS
  const body = rest
    .map((p) => `<p style="margin:0 0 18px;">${linkContact(p)}</p>`)
    .join('')
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${THANK_YOU_SUBJECT}</title>
  </head>
  <body style="margin:0;padding:0;background:#FAF2E4;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF2E4;">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;">
            <tr>
              <td align="center" bgcolor="#1D5337" style="background:#1D5337;padding:28px 24px;border-bottom:6px solid #A62629;">
                <a href="${SITE_URL}"><img src="${absoluteUrl('/images/email/ee-logo-cream.png')}" width="160" height="58" alt="Everybody Eats" style="display:block;border:0;color:#FDF8EF;font-family:${SERIF};font-size:24px;"></a>
              </td>
            </tr>
            <tr>
              <td style="padding:36px 32px 18px;font-family:${SANS};font-size:16px;line-height:1.65;color:#1A1410;">
                <h1 style="margin:0 0 22px;font-family:${SERIF};font-size:28px;font-weight:400;line-height:1.25;color:#1D5337;">${headline}</h1>
                ${body}
              </td>
            </tr>
          </table>
          <p style="margin:20px 0 0;font-family:${SANS};font-size:13px;line-height:1.7;color:#5C5348;">
            Everybody Eats, registered charity CC56055<br>
            <a href="${SITE_URL}" style="color:#1D5337;">${SITE_URL.replace(/^https?:\/\//, '')}</a>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

async function send(to: string, giftId: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM_ADDRESS
  if (!apiKey || !from) {
    console.error('[christmas-thank-you] not sent: RESEND_API_KEY / RESEND_FROM_ADDRESS not set', giftId)
    return
  }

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
  if (res.ok) return
  const failure = `Resend ${res.status}: ${await res.text()}`
  if (res.status >= 500 || RETRYABLE_STATUSES.has(res.status)) throw new Error(failure)
  console.error('[christmas-thank-you] not sent: rejected by Resend', giftId, failure)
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
