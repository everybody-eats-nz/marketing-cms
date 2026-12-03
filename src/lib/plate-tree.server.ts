import type Stripe from 'stripe'
import { getMonthlyGivingStripeClient, getStripeClient } from '@/lib/stripe'
import { getPayloadClient } from '@/lib/payload'
import type { PlateTreeLive } from '@/lib/plate-tree'
import { CHRISTMAS_DEFAULTS } from '@/blocks/ChristmasCampaign'

// Live giving totals for the Christmas plate tree, read straight from Stripe
// (the source of truth for money) rather than the Donations ledger, which only
// covers one-off gifts and depends on the webhook being configured.
//
//   - Monthly gifts are Stripe Payment Links → subscriptions. They live in the
//     Trust's giving account, which isn't the account the site's own key is
//     for, so they're read with STRIPE_MONTHLY_GIVING_KEY (see
//     getMonthlyGivingStripeClient). We count new
//     subscriptions created inside the campaign window whose monthly amount is
//     at or above the minimum, and that are still live (a gift cancelled before
//     its first payment, or later, drops back off the tree). By default only
//     subscriptions to the prices sold by the monthly Payment Links on the
//     campaign page count, so unrelated subscriptions in the account don't
//     inflate the tree; the block can widen this to every new subscription.
//   - One-off gifts are PaymentIntents from the on-site donate form
//     (metadata.source = 'donation' — the /donate page and the campaign page
//     both use it), read with the site's own key, which created them.
//     Pay-at-table koha for a meal is NOT counted.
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
// Payment Link → price lookups change only when someone edits links in Stripe.
const LINK_PRICES_CACHE_MS = 5 * 60_000

export type PlateTreeWindow = {
  startsAt: string
  endsAt?: string | null
  /** Smallest monthly gift (dollars) that earns a plate. */
  minMonthly: number
  /**
   * When set, only subscriptions to the prices these Stripe Payment Links sell
   * count (as paymentLinkKey tokens). Null counts every new subscription.
   */
  monthlyLinks: string[] | null
  /**
   * When set, only one-off gifts tagged with this campaign (metadata.campaign)
   * count; '' counts none. Null counts every online donation.
   */
  oneOffTag: string | null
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

type PlateTreeClients = {
  /** The site's own account: the on-site donate form's PaymentIntents. */
  oneOff: Stripe
  /** The account that owns the monthly Payment Links and subscriptions. */
  monthly: Stripe
}

async function readFromStripe(
  clients: PlateTreeClients,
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
    const stripe = clients.monthly
    const prices = win.monthlyLinks ? await linkPrices(stripe, win.monthlyLinks) : null
    if (prices && prices.size === 0) return { count: 0, total: 0 }
    // List (not search) — it's strongly consistent and filters by created.
    await stripe.subscriptions
      .list({ created: { gte: start, lte: end }, status: 'all', limit: 100 })
      .autoPagingEach((sub) => {
        const perMonth = monthlyDollars(sub)
        const inScope = !prices || sub.items.data.some((item) => prices.has(item.price.id))
        if (
          inScope &&
          LIVE_SUBSCRIPTION_STATUSES.has(sub.status) &&
          perMonth + 1e-9 >= win.minMonthly
        ) {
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
    if (win.oneOffTag === '') return 0
    // The tag is validated as [a-z0-9-] (see windowFromLayout), so it's safe
    // to put inside the search query's quotes.
    const tagFilter = win.oneOffTag ? ` AND metadata['campaign']:'${win.oneOffTag}'` : ''
    // Search filters by metadata server-side, so pay-at-table volume never
    // gets paged through. (Search is eventually consistent — a gift can take
    // up to a minute to appear, which is fine for a tree that polls.)
    await clients.oneOff.paymentIntents
      .search({
        query: `status:'succeeded' AND metadata['source']:'donation'${tagFilter} AND created>${start - 1} AND created<${end + 1}`,
        limit: 100,
        // The charge carries amount_refunded, so refunds come off the tree.
        expand: ['data.latest_charge'],
      })
      .autoPagingEach((intent) => {
        const charge = typeof intent.latest_charge === 'object' ? intent.latest_charge : null
        cents += Math.max(0, (intent.amount_received || 0) - (charge?.amount_refunded || 0))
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
 * A Payment Link's identity: the token at the end of its URL. It's the same
 * whichever domain serves the link (buy.stripe.com/<token>, or the account's
 * custom checkout domain, e.g. pay.example.org/b/<token>), so a link pasted
 * from either form matches what Stripe reports. Null for anything else,
 * like a `#give` anchor or an ordinary page.
 */
export function paymentLinkKey(url: string): string | null {
  try {
    const u = new URL(url.trim())
    if (u.protocol !== 'https:') return null
    const path = u.pathname.replace(/\/+$/, '')
    const match =
      u.hostname === 'buy.stripe.com'
        ? /^\/([A-Za-z0-9_]{8,})$/.exec(path)
        : /^\/b\/([A-Za-z0-9_]{8,})$/.exec(path)
    return match ? match[1] : null
  } catch {
    return null
  }
}

const linkPriceCache = new Map<string, { prices: Set<string>; at: number }>()

/**
 * The Stripe price ids sold by these Payment Links (paymentLinkKey tokens).
 * Resolved from the links' own line items, so editors only ever paste the
 * links' URLs.
 */
async function linkPrices(stripe: Stripe, keys: string[]): Promise<Set<string>> {
  const key = [...keys].sort().join(' ')
  const hit = linkPriceCache.get(key)
  if (hit && Date.now() - hit.at < LINK_PRICES_CACHE_MS) return hit.prices

  const wanted = new Set(keys)
  const linkIds: string[] = []
  let seen = 0
  // Inactive links included: gifts set up before a link was switched off count.
  await stripe.paymentLinks.list({ limit: 100 }).autoPagingEach((link) => {
    const key = paymentLinkKey(link.url)
    if (key && wanted.has(key)) linkIds.push(link.id)
    return ++seen < MAX_ITEMS
  })
  const prices = new Set<string>()
  for (const id of linkIds) {
    await stripe.paymentLinks.listLineItems(id, { limit: 100 }).autoPagingEach((item) => {
      if (item.price?.id) prices.add(item.price.id)
    })
  }
  if (prices.size === 0) {
    // Say which account was searched and what was found, so the log alone
    // tells a link in another Stripe account (0 matched) apart from a link
    // whose line items carry no price (matched, but no prices).
    const account = await searchedAccount(stripe)
    console.warn(
      `[plate-tree] None of the page’s monthly Payment Links matched a Stripe price: ` +
        `scanned ${seen} Payment Links in Stripe account ${account}, ` +
        `${linkIds.length} of ${keys.length} page links found there. ` +
        (process.env.STRIPE_MONTHLY_GIVING_KEY
          ? 'Check STRIPE_MONTHLY_GIVING_KEY is a key for the account that owns these links.'
          : 'If the links live in another account, set STRIPE_MONTHLY_GIVING_KEY to a read-only key for it.'),
      keys,
    )
  }
  linkPriceCache.set(key, { prices, at: Date.now() })
  return prices
}

/**
 * The id of the account a key belongs to, for diagnostics. Restricted keys
 * usually lack Accounts Read, but Stripe's permission error names the account
 * anyway, so it's taken from there.
 */
async function searchedAccount(stripe: Stripe): Promise<string> {
  try {
    return (await stripe.accounts.retrieveCurrent()).id
  } catch (err) {
    const message = err instanceof Error ? err.message : ''
    return /\bacct_[A-Za-z0-9]+/.exec(message)?.[0] ?? 'unknown'
  }
}

/**
 * Live totals for a campaign window, or null when Stripe isn't configured (or
 * has never answered). Cheap to call per request — see CACHE_MS above.
 */
export async function getPlateTreeLive(win: PlateTreeWindow): Promise<PlateTreeLive | null> {
  const oneOff = getStripeClient()
  // Falls back to the site's own client, so it's set whenever oneOff is.
  const monthly = getMonthlyGivingStripeClient()
  if (!oneOff || !monthly) return null

  const key = [
    win.startsAt,
    win.endsAt ?? '',
    win.minMonthly,
    win.monthlyLinks ? [...win.monthlyLinks].sort().join(' ') : '*',
    win.oneOffTag ?? '*',
  ].join('|')
  const entry = cache.get(key) ?? { value: null, fetchedAt: 0, inflight: null }
  cache.set(key, entry)

  // fetchedAt is also stamped on failure, so this backs off errors too.
  if (entry.fetchedAt && Date.now() - entry.fetchedAt < CACHE_MS) return entry.value
  if (entry.inflight) return entry.inflight

  entry.inflight = readFromStripe({ oneOff, monthly }, win)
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
  primaryCtaUrl?: string | null
  campaign?: {
    startsAt?: string | null
    endsAt?: string | null
    minMonthly?: number | null
    monthlyScope?: 'pageLinks' | 'all' | null
    oneOffScope?: 'all' | 'campaign' | null
    tag?: string | null
  } | null
}

type CampaignGiveBlockLike = {
  blockType?: string
  gifts?: { url?: string | null }[] | null
}

/**
 * The campaign window for a page's plate tree, from its layout. The monthly
 * Payment Links are the ones the page actually offers: the giving block's
 * monthly gifts (or their defaults, as the renderer falls back to them) and
 * the tree's own primary button when it's a Payment Link.
 */
export function windowFromLayout(layout: unknown): PlateTreeWindow | null {
  if (!Array.isArray(layout)) return null
  const tree = layout.find((b: PlateTreeBlockLike) => b?.blockType === 'plateTree') as
    | PlateTreeBlockLike
    | undefined
  const startsAt = tree?.campaign?.startsAt
  if (!tree || !startsAt) return null

  let monthlyLinks: string[] | null = null
  if (tree.campaign?.monthlyScope !== 'all') {
    const urls = new Set<string>()
    const add = (url?: string | null) => {
      const key = url ? paymentLinkKey(url) : null
      if (key) urls.add(key)
    }
    add(tree.primaryCtaUrl || CHRISTMAS_DEFAULTS.plateTree.primaryCtaUrl)
    for (const block of layout as CampaignGiveBlockLike[]) {
      if (block?.blockType !== 'campaignGive') continue
      const gifts = block.gifts?.length ? block.gifts : CHRISTMAS_DEFAULTS.campaignGive.gifts
      for (const gift of gifts) add(gift.url)
    }
    monthlyLinks = [...urls]
  }

  // Only this page's gifts are tagged, and only when the tag is valid, so a
  // campaign-only scope with no valid tag honestly counts nothing.
  const tag = tree.campaign?.tag ?? ''
  const oneOffTag =
    tree.campaign?.oneOffScope === 'campaign' ? (/^[a-z0-9-]{1,40}$/.test(tag) ? tag : '') : null

  return {
    startsAt,
    endsAt: tree.campaign?.endsAt || null,
    minMonthly: Math.max(0, tree.campaign?.minMonthly ?? 10),
    monthlyLinks,
    oneOffTag,
  }
}

/**
 * The campaign window configured on a *published* page's plate tree. Used by
 * the public polling endpoint, so the window can never be chosen by a caller.
 *
 * Memoised so polling doesn't hit Postgres per request. The key is the
 * caller-supplied slug, so the memo is bounded: windows found are kept for
 * CACHE_MS, unknown slugs only for MISS_CACHE_MS (an unknown slug costs one
 * page lookup, the same as any 404), expired entries are swept on insert, and
 * the map never holds more than MAX_PAGE_WINDOWS entries.
 */
const MISS_CACHE_MS = 5_000
const MAX_PAGE_WINDOWS = 200
const pageWindows = new Map<string, { win: PlateTreeWindow | null; expires: number }>()

function rememberWindow(slug: string, win: PlateTreeWindow | null) {
  const now = Date.now()
  for (const [key, entry] of pageWindows) {
    if (entry.expires <= now) pageWindows.delete(key)
  }
  // Still full of live entries: drop the oldest (Maps iterate in insert order).
  while (pageWindows.size >= MAX_PAGE_WINDOWS) {
    const oldest = pageWindows.keys().next().value
    if (oldest === undefined) break
    pageWindows.delete(oldest)
  }
  pageWindows.set(slug, { win, expires: now + (win ? CACHE_MS : MISS_CACHE_MS) })
}

export async function publishedPageWindow(slug: string): Promise<PlateTreeWindow | null> {
  const hit = pageWindows.get(slug)
  if (hit && hit.expires > Date.now()) return hit.win
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    select: { layout: true },
  })
  const win = windowFromLayout(docs[0]?.layout)
  rememberWindow(slug, win)
  return win
}
