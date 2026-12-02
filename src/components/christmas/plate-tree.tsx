'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  formatNzd,
  platesFrom,
  raisedFrom,
  rowsFor,
  treeSlots,
  type PlateTreeLive,
  type PlateTreeRules,
} from '@/lib/plate-tree'
import { EmptyPlace, PlateArt, PLATE_R } from './plate-art'
import './plate-tree.css'

// How often the tree asks for fresh totals while it's on screen. The server
// memoises Stripe reads for 30s too, so polling faster wouldn't be fresher.
const POLL_MS = 30_000

// Tree geometry, in SVG user units. Plates sit on a hex grid: each row is
// offset half a plate from the one above, so the rows nest like stacked
// crockery and the outline reads as a tree.
const PITCH = PLATE_R * 2 + 6
const ROW_H = PITCH * 0.87
const STAR_R = 22
const STAR_ZONE = STAR_R * 2 + 14
const TRUNK_SLAB = 9
const TRUNK_GAP = 2.5
const TRUNK_SLABS = 3
const PAD = 8

type Labels = {
  raisedLabel: string
}

type Props = {
  live: PlateTreeLive | null
  rules: PlateTreeRules
  labels: Labels
  /** Page slug for polling; omit to render a static tree. */
  pageSlug?: string
  /** Campaign end (ISO). Once passed, the tree stops polling. */
  endsAt?: string | null
}

export function PlateTree({ live: initialLive, rules, labels, pageSlug, endsAt }: Props) {
  const [polled, setPolled] = useState<PlateTreeLive | null>(null)
  const live = polled ?? initialLive

  useEffect(() => {
    if (!pageSlug) return
    if (endsAt && Date.parse(endsAt) < Date.now()) return
    let cancelled = false
    const tick = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const res = await fetch(`/api/public/plate-tree?page=${encodeURIComponent(pageSlug)}`)
        if (!res.ok) return
        const data = (await res.json()) as { live: PlateTreeLive | null }
        if (!cancelled && data.live) setPolled(data.live)
      } catch {
        // A missed poll just means the tree catches up on the next one.
      }
    }
    const id = window.setInterval(tick, POLL_MS)
    // Catch up straight away when someone comes back to the tab.
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [pageSlug, endsAt])

  const plates = platesFrom(live, rules)
  const raised = raisedFrom(live, rules)
  const goal = rules.goal
  const full = plates >= goal
  const goalRows = rowsFor(goal)
  const rows = Math.max(goalRows, rowsFor(plates))
  const slots = useMemo(() => treeSlots(rows, goalRows), [rows, goalRows])

  // Plates already on screen. On the first paint that's none, so the earned
  // plates settle in from the base up in one quick sweep; later only the plates
  // a new gift adds animate, one after another.
  const [counted, setCounted] = useState(0)
  const [shown, setShown] = useState(0)
  if (plates !== counted) {
    setShown(counted)
    setCounted(plates)
  }
  const introStep = Math.min(16, 1100 / Math.max(plates, 1))
  const delayFor = (order: number) =>
    shown === 0 ? order * introStep : Math.max(0, order - shown) * 140

  const width = rows * PITCH
  const treeTop = STAR_ZONE
  const treeBottom = treeTop + (rows - 1) * ROW_H + PITCH
  const trunkW = Math.max(PITCH * 2.2, width * 0.15)
  const height = treeBottom + 6 + TRUNK_SLABS * (TRUNK_SLAB + TRUNK_GAP) + PAD
  const cx = width / 2
  const starCy = STAR_R + 6


  return (
    <figure className="plate-tree">
      <svg
        viewBox={`${-PAD} 0 ${width + PAD * 2} ${height}`}
        className="mx-auto block h-auto w-full max-h-[70vh] lg:max-h-[min(30rem,58vh)]"
        role="img"
        aria-label={`A Christmas tree made of dinner plates: ${plates.toLocaleString('en-NZ')} of ${goal.toLocaleString('en-NZ')} plates.`}
      >
        <defs>
          <filter id="plate-tree-star-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>

        {/* Star: an outline until the tree is full, then it lights. */}
        <g transform={`translate(${cx} ${starCy})`}>
          <circle
            r={STAR_R * 1.5}
            className="star-lit fill-sun-200/60"
            filter="url(#plate-tree-star-glow)"
            style={{ opacity: full ? 1 : 0 }}
          />
          <path
            d={starPath(STAR_R, STAR_R * 0.43)}
            strokeWidth={1.6}
            strokeLinejoin="round"
            className="fill-none stroke-sun-200/55"
          />
          <path
            d={starPath(STAR_R, STAR_R * 0.43)}
            strokeWidth={1.6}
            strokeLinejoin="round"
            className="star-lit fill-sun-200 stroke-sun-200"
            style={{ opacity: full ? 1 : 0 }}
          />
        </g>

        {/* Places and plates. Filled and empty slots are different elements,
            so a slot that gains a plate remounts and plays its arrival. */}
        {slots.map((slot) => {
          const x = cx + (slot.col - slot.row / 2) * PITCH
          const y = treeTop + slot.row * ROW_H + PLATE_R
          const filled = slot.order < plates
          return (
            <g key={`${filled ? 'p' : 'e'}-${slot.row}-${slot.col}`} transform={`translate(${x} ${y})`}>
              {filled ? (
                <g
                  className="plate-in"
                  style={{ ['--plate-delay' as string]: `${Math.round(delayFor(slot.order))}ms` }}
                >
                  <PlateArt pattern={slot.pattern} />
                </g>
              ) : (
                <EmptyPlace />
              )}
            </g>
          )
        })}

        {/* Trunk: a side-on stack of plates. */}
        {Array.from({ length: TRUNK_SLABS }, (_, i) => {
          const y = treeBottom + 6 + i * (TRUNK_SLAB + TRUNK_GAP)
          const w = trunkW * (1 - i * 0.04)
          return (
            <g key={i}>
              <rect
                x={cx - w / 2}
                y={y + 1.6}
                width={w}
                height={TRUNK_SLAB}
                rx={TRUNK_SLAB / 2}
                className="fill-forest-900/50"
              />
              <rect
                x={cx - w / 2}
                y={y}
                width={w}
                height={TRUNK_SLAB}
                rx={TRUNK_SLAB / 2}
                className={i % 2 ? 'fill-cream-200' : 'fill-clay-200'}
              />
            </g>
          )
        })}
      </svg>

      <figcaption className="mt-6 text-center lg:mt-4">
        {/* The total is announced politely when a new gift lands. */}
        <p aria-live="polite" aria-atomic="true">
          <span className="display block text-6xl sm:text-8xl lg:text-7xl font-light leading-none tabular-nums text-cream-50">
            {formatNzd(raised)}
          </span>
          <span className="mt-3 block text-base text-cream-50/85">{labels.raisedLabel}</span>
        </p>
        {live && (live.monthlyCount > 0 || live.oneOffTotal > 0) && (
          <p className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-cream-50/65">
            {rules.countMonthly && live.monthlyCount > 0 && (
              <span>
                {live.monthlyCount.toLocaleString('en-NZ')} new monthly{' '}
                {live.monthlyCount === 1 ? 'gift' : 'gifts'}
              </span>
            )}
            {live.oneOffTotal > 0 && <span>{formatNzd(live.oneOffTotal)} given once</span>}
          </p>
        )}
      </figcaption>
    </figure>
  )
}

function starPath(outer: number, inner: number): string {
  const points: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (Math.PI / 5) * i - Math.PI / 2
    points.push(`${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${points.join('L')}Z`
}
