import type Stripe from 'stripe'
import { getStripeClient } from '@/lib/stripe'
import { getPayloadClient } from '@/lib/payload'
import type { PlateTreeLive } from '@/lib/plate-tree'

// Live giving totals for the Christmas plate tree, read straight from Stripe
// (the source of truth for money) rather than the Donations ledger, which only
// covers one-off gifts and depends on the webhook being configured.
//
//   - Monthly gifts are Stripe Payment Links → subscriptions. We count new
//     subscriptions created inside the campaign window whose monthly amount is
//     at or above the minimum, and that are still live (a gift cancelled before
//     its first payment, or later, drops back off the tree).
//   - One-off gifts are PaymentIntents from the on-site donate form
//     (metadata.source = 'donation' — the /donate page and the campaign page
//     both use it). Pay-at-table koha for a meal is NOT counted.
//
// A TV spot can send thousands of visitors in a minute, each page polling, so
// totals are memoised per campaign window for CACHE_MS with in-flight
// de-duplication: Stripe sees at most one pair of reads per window per
// CACHE_MS, whatever the traffic. If Stripe errors we keep serving the last
// good totals rather than shrinking the tree to zero.

const CACHE_MS = 30_000
// Hard stop on pagination so a misconfigured window can't loop for minutes.
const MAX_ITEMS = 10_000
const LIVE_SUBSCRIPTION_STATUSES = new Set(['active', 'trialing', 'past_due'])

export type PlateTreeWindow = {
  startsAt: string
  endsAt?: string | null
  /** Smallest monthly gift (dollars) that earns a plate. */
  minMonthly: number
}

type CacheEntry = {
  value: PlateTreeLive | null
  fetchedAt: number
  inflight: Promise<PlateTreeLive | null> | null
}

const cache = new Map<string, CacheEntry>()

function toUnix(iso: string | null | undefined): number | null {
  if (!iso) return null
  const ms = Date.parse(iso)
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : null
}

// Normalise a subscription's recurring amount to dollars per month, so a
// yearly or fortnightly plan is judged on the same scale as a monthly one.
function monthlyDollars(sub: Stripe.Subscription): number {
  let cents = 0
  for (const item of sub.items.data) {
    const price = item.price
    const unit = price.unit_amount ?? 0
    const recurring = price.recurring
    if (!recurring) continue
    const perPeriod = unit * (item.quantity ?? 1)
    const count = recurring.interval_count || 1
    const perMonth =
      recurring.interval === 'month'
        ? perPeriod / count
        : recurring.interval === 'year'
          ? perPeriod / (12 * count)
          : recurring.interval === 'week'
            ? (perPeriod * 52) / (12 * count)
            : (perPeriod * 365) / (12 * count)
    cents += perMonth
  }
  return cents / 100
}

async function readFromStripe(
  stripe: Stripe,
  win: PlateTreeWindow,
): Promise<PlateTreeLive | null> {
  const start = toUnix(win.startsAt)
  if (start === null) return null
  const now = Math.floor(Date.now() / 1000)
  const end = Math.min(toUnix(win.endsAt) ?? now, now)
  if (end < start) {
    // Campaign hasn't started yet — an empty tree, not an error.
    return { monthlyCount: 0, monthlyTotal: 0, oneOffTotal: 0, updatedAt: new Date().toISOString() }
  }

  const countMonthly = async () => {
    let count = 0
    let total = 0
    let seen = 0
    // List (not search) — it's strongly consistent and filters by created.
    await stripe.subscriptions
      .list({ created: { gte: start, lte: end }, status: 'all', limit: 100 })
      .autoPagingEach((sub) => {
        const perMonth = monthlyDollars(sub)
        if (LIVE_SUBSCRIPTION_STATUSES.has(sub.status) && perMonth + 1e-9 >= win.minMonthly) {
          count++
          total += perMonth
        }
        return ++seen < MAX_ITEMS
      })
    return { count, total: Math.round(total * 100) / 100 }
  }

  const sumOneOff = async () => {
    let cents = 0
    let seen = 0
    // Search filters by metadata server-side, so pay-at-table volume never
    // gets paged through. (Search is eventually consistent — a gift can take
    // up to a minute to appear, which is fine for a tree that polls.)
    await stripe.paymentIntents
      .search({
        query: `status:'succeeded' AND metadata['source']:'donation' AND created>${start - 1} AND created<${end + 1}`,
        limit: 100,
      })
      .autoPagingEach((intent) => {
        cents += intent.amount_received || 0
        return ++seen < MAX_ITEMS
      })
    return cents / 100
  }

  const [monthly, oneOffTotal] = await Promise.all([countMonthly(), sumOneOff()])
  return {
    monthlyCount: monthly.count,
    monthlyTotal: monthly.total,
    oneOffTotal,
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Live totals for a campaign window, or null when Stripe isn't configured (or
 * has never answered). Cheap to call per request — see CACHE_MS above.
 */
export async function getPlateTreeLive(win: PlateTreeWindow): Promise<PlateTreeLive | null> {
  const stripe = getStripeClient()
  if (!stripe) return null

  const key = `${win.startsAt}|${win.endsAt ?? ''}|${win.minMonthly}`
  const entry = cache.get(key) ?? { value: null, fetchedAt: 0, inflight: null }
  cache.set(key, entry)

  // fetchedAt is also stamped on failure, so this backs off errors too.
  if (entry.fetchedAt && Date.now() - entry.fetchedAt < CACHE_MS) return entry.value
  if (entry.inflight) return entry.inflight

  entry.inflight = readFromStripe(stripe, win)
    .then((value) => {
      entry.value = value
      entry.fetchedAt = Date.now()
      return value
    })
    .catch((err) => {
      console.error('[plate-tree] Stripe read failed', err)
      // Back off for a full window so a Stripe outage isn't hammered per request.
      entry.fetchedAt = Date.now()
      return entry.value
    })
    .finally(() => {
      entry.inflight = null
    })
  return entry.inflight
}

type PlateTreeBlockLike = {
  blockType?: string
  campaign?: {
    startsAt?: string | null
    endsAt?: string | null
    minMonthly?: number | null
  } | null
}

export function windowFromBlock(block: PlateTreeBlockLike | undefined): PlateTreeWindow | null {
  const startsAt = block?.campaign?.startsAt
  if (!startsAt) return null
  return {
    startsAt,
    endsAt: block?.campaign?.endsAt || null,
    minMonthly: Math.max(0, block?.campaign?.minMonthly ?? 10),
  }
}

export function findPlateTreeBlock(layout: unknown): PlateTreeBlockLike | undefined {
  if (!Array.isArray(layout)) return undefined
  return layout.find((b: PlateTreeBlockLike) => b?.blockType === 'plateTree')
}

/**
 * The campaign window configured on a *published* page's plate tree. Used by
 * the public polling endpoint, so the window can never be chosen by a caller.
 * Memoised alongside the totals, so polling doesn't hit Postgres per request.
 */
const pageWindows = new Map<string, { win: PlateTreeWindow | null; at: number }>()

export async function publishedPageWindow(slug: string): Promise<PlateTreeWindow | null> {
  const hit = pageWindows.get(slug)
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.win
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    select: { layout: true },
  })
  const win = windowFromBlock(findPlateTreeBlock(docs[0]?.layout))
  pageWindows.set(slug, { win, at: Date.now() })
  return win
}
