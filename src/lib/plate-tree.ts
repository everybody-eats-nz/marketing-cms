// Shared, client-safe maths for the Christmas "plate tree" campaign: how many
// plates the tree shows, how big the tree is, and the order plates fill in.
// The Stripe-backed live totals live in plate-tree.server.ts; this module stays
// dependency-free so the client tree component can import it.

/** Raw giving totals for the campaign window, read live from Stripe. */
export type PlateTreeLive = {
  /** New monthly gifts at or above the minimum, set up inside the window. */
  monthlyCount: number
  /** Those gifts' combined monthly amount (their first month), in dollars. */
  monthlyTotal: number
  /** Sum of one-off online donations inside the window, in dollars. */
  oneOffTotal: number
  /** ISO time the totals were read from Stripe. */
  updatedAt: string
}

/** The per-page settings that turn live totals into plates. */
export type PlateTreeRules = {
  goal: number
  plateValue: number
  countMonthly: boolean
  /** Dollars given outside the website (bank transfer, cash, matching). */
  offlineAmount: number
}

/**
 * Tree sizes editors can pick. A plate tree is a triangle of rows (1, 2, 3, …
 * plates per row), so its capacity is always a triangular number. Values are
 * strings because Payload select options must be.
 */
export const TREE_SIZES = [55, 78, 105, 120, 136, 171, 210, 253, 300, 406, 500] as const

export const DEFAULT_TREE_SIZE = 120

export function triangular(rows: number): number {
  return (rows * (rows + 1)) / 2
}

/** Smallest number of rows whose triangle holds at least `plates`. */
export function rowsFor(plates: number): number {
  if (plates <= 1) return 1
  return Math.ceil((Math.sqrt(8 * plates + 1) - 1) / 2)
}

/** Every new monthly gift is a plate; one-off and offline dollars pool, and
 *  every `plateValue` of them is a plate. */
export function platesFrom(live: PlateTreeLive | null, rules: PlateTreeRules): number {
  const monthly = live && rules.countMonthly ? live.monthlyCount : 0
  const pooled = (live?.oneOffTotal ?? 0) + Math.max(0, rules.offlineAmount || 0)
  const once = rules.plateValue > 0 ? Math.floor(pooled / rules.plateValue) : 0
  return Math.max(0, monthly + once)
}

/** Dollars raised in the campaign: one-off and offline gifts, plus the first
 *  month of each new monthly gift (what has actually been received). */
export function raisedFrom(live: PlateTreeLive | null, rules: PlateTreeRules): number {
  const monthly = live && rules.countMonthly ? live.monthlyTotal : 0
  return Math.max(0, (live?.oneOffTotal ?? 0) + monthly + Math.max(0, rules.offlineAmount || 0))
}

export type PlateSlot = {
  /** Row from the top (0 = the single plate under the star). */
  row: number
  /** Position within the row, left to right. */
  col: number
  /** Fill position: slot `order` is filled once plates > order. */
  order: number
  /** Which crockery pattern this plate wears (stable per slot). */
  pattern: number
}

export const PLATE_PATTERNS = 6

/**
 * Every slot on a tree of `rows` rows, in fill order. The goal tree (its first
 * `goalRows` rows) builds from the base up, like stacking plates, and each row
 * fills from the middle outward so the silhouette stays balanced while it
 * grows. Past the goal, the tree grows by adding new, wider rows beneath it,
 * so the goal tree under the lit star always stays complete. The star is not
 * a slot.
 */
export function treeSlots(rows: number, goalRows: number = rows): PlateSlot[] {
  const goal = Math.min(goalRows, rows)
  const rowOrder = [
    ...Array.from({ length: goal }, (_, i) => goal - 1 - i),
    ...Array.from({ length: rows - goal }, (_, i) => goal + i),
  ]
  const slots: PlateSlot[] = []
  let order = 0
  for (const row of rowOrder) {
    const count = row + 1
    const mid = (count - 1) / 2
    const cols = Array.from({ length: count }, (_, col) => col).sort(
      (a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b,
    )
    for (const col of cols) {
      slots.push({ row, col, order: order++, pattern: patternFor(row, col) })
    }
  }
  return slots
}

// A small integer hash so each slot keeps the same mismatched-crockery pattern
// on every render and every visitor's screen, without visible repetition.
function patternFor(row: number, col: number): number {
  let h = (row + 1) * 374761393 + (col + 1) * 668265263
  h = (h ^ (h >>> 13)) * 1274126177
  h ^= h >>> 16
  return Math.abs(h) % PLATE_PATTERNS
}

export function formatNzd(amount: number): string {
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    maximumFractionDigits: 0,
  }).format(amount)
}
