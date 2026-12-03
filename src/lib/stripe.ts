import Stripe from 'stripe'

let client: Stripe | null = null
let monthlyGivingClient: Stripe | null = null

/**
 * Lazily-constructed Stripe client. Returns null when STRIPE_SECRET_KEY is
 * not configured so the pay-at-table pages can render (and fail politely on
 * submit) in environments without Stripe credentials.
 */
export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return null
  if (!client) {
    client = new Stripe(key)
  }
  return client
}

/**
 * Read-only client for the Stripe account that owns the monthly-giving
 * Payment Links and their subscriptions. The Trust's monthly giving lives in
 * a different Stripe account from the one the site's own payments (pay at
 * table, the on-site donate form) go through, so the plate tree reads the
 * monthly side with this key. Falls back to the main client when
 * STRIPE_MONTHLY_GIVING_KEY isn't set, for setups where both live in one
 * account.
 */
export function getMonthlyGivingStripeClient(): Stripe | null {
  const key = process.env.STRIPE_MONTHLY_GIVING_KEY
  if (!key) return getStripeClient()
  if (!monthlyGivingClient) {
    monthlyGivingClient = new Stripe(key)
  }
  return monthlyGivingClient
}
