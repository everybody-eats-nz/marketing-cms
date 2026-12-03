import type { SVGProps } from 'react'
import { sketchEllipse, sketchLine } from './sketch'

// The dinner plates the Christmas tree is built from, hand-drawn in the style
// of the brand's stacked-plates mark (the app icon, src/app/apple-icon.png):
// alabaster pen lines that wobble a little and overshoot where they close.
//
// Top-down plates (the tree) are a rim and a well, in six mismatched op-shop
// patterns so the tree reads as everyone's crockery brought to one table, with
// gold and cranberry accent rings like ornaments. Side-on plates (the trunk)
// are the mark itself: an oval rim over a bowl with a flat foot.
//
// A tree can show hundreds of plates, so the hand-drawn loops are defined once
// per SVG (<PlateSymbols>) in a few variants, and each plate reuses one at its
// own rotation. Colours are the `.festive` palette (christmas/festive.css).

export const PLATE_R = 20

/** Line weights, matched to the trunk's mark at the tree's scale. */
const RIM_LINE = 2.2
const WELL_LINE = 1.5
const RIM_R = PLATE_R - RIM_LINE / 2
const INNER_RIM_R = PLATE_R - RIM_LINE - 2.2
const WELL_R = PLATE_R * 0.56
/** The accent ring sits midway between the rim and the well. */
const ACCENT_R = (RIM_R + WELL_R) / 2

/** How many hand-drawn takes of each loop there are to share. */
const VARIANTS = 6

const LOOPS = {
  rim: (v: number) => sketchEllipse(RIM_R, RIM_R, 11 + v, 0.035),
  inner: (v: number) => sketchEllipse(INNER_RIM_R, INNER_RIM_R, 31 + v, 0.04),
  accent: (v: number) => sketchEllipse(ACCENT_R, ACCENT_R, 51 + v, 0.04),
  well: (v: number) => sketchEllipse(WELL_R, WELL_R, 71 + v, 0.05),
}
type Loop = keyof typeof LOOPS

// Computed once per module, not per plate.
const LOOP_PATHS = Object.fromEntries(
  (Object.keys(LOOPS) as Loop[]).map((loop) => [
    loop,
    Array.from({ length: VARIANTS }, (_, v) => LOOPS[loop](v)),
  ]),
) as Record<Loop, string[]>

const loopId = (ids: string, loop: Loop, v: number) => `${ids}-${loop}-${v}`

/** The shared hand-drawn loops. Render once inside the SVG's <defs>. */
export function PlateSymbols({ ids }: { ids: string }) {
  return (
    <>
      {(Object.keys(LOOP_PATHS) as Loop[]).flatMap((loop) =>
        LOOP_PATHS[loop].map((d, v) => <path key={`${loop}-${v}`} id={loopId(ids, loop, v)} d={d} />),
      )}
    </>
  )
}

/**
 * One top-down plate. `seed` picks which hand-drawn take it uses and how far
 * it's turned, so neighbouring plates never look stamped out.
 */
export function PlateArt({ pattern, seed, ids }: { pattern: number; seed: number; ids: string }) {
  const v = seed % VARIANTS
  const turn = (seed * 137) % 360
  const use = (loop: Loop, props: SVGProps<SVGUseElement>) => (
    <use href={`#${loopId(ids, loop, v)}`} {...props} />
  )
  return (
    <g
      transform={`rotate(${turn})`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* A faint wash lifts a filled plate off the spruce empty places. */}
      {use('rim', {
        strokeWidth: RIM_LINE,
        className: 'fill-festive-alabaster/[0.14] stroke-festive-alabaster',
      })}
      {pattern === 1 && use('accent', { strokeWidth: 1.6, className: 'stroke-festive-gold' })}
      {pattern === 2 && use('accent', { strokeWidth: 2.4, className: 'stroke-festive-cranberry' })}
      {pattern === 3 &&
        // A second, inner rim: the double line of a banded dinner plate.
        use('inner', { strokeWidth: 0.9, className: 'stroke-festive-alabaster' })}
      {pattern === 4 &&
        use('accent', {
          strokeWidth: 2.2,
          strokeDasharray: '0.01 3.9',
          className: 'stroke-festive-gold',
        })}
      {pattern === 5 &&
        use('accent', {
          strokeWidth: 2.6,
          strokeDasharray: '0.01 4.4',
          className: 'stroke-festive-cranberry',
        })}
      {/* The well: a solid alabaster centre, outlined by the same pen. */}
      {use('well', {
        strokeWidth: WELL_LINE,
        className: 'fill-festive-alabaster stroke-festive-alabaster',
      })}
    </g>
  )
}

/** An empty place on the tree, waiting for a plate. */
export function EmptyPlace() {
  return (
    <circle
      r={PLATE_R - 1}
      strokeWidth={0.8}
      className="fill-festive-spruce stroke-festive-alabaster/[0.08]"
    />
  )
}

// Proportions of the stacked-plates mark in the app icon, as fractions of a
// plate's width.
const STACK_RIM_RY = 0.085 // half-height of the rim's oval
const STACK_BOWL = 0.2 // rim centre down to the flat foot
const STACK_FOOT = 0.27 // half-width of the foot
/** How far each plate sits below the one above it, as a fraction of width. */
export const STACK_STEP = 0.22
/** Line weight of the mark, in SVG units. */
const STACK_LINE = 3.4

/**
 * One plate of the brand's stacked-plates mark, side-on, centred on its rim:
 * a hand-drawn oval rim over a bowl that curves in to a flat foot. Filled with
 * the panel colour, so in a stack (drawn bottom-up) each plate hides the back
 * of the one beneath it.
 */
export function StackedPlate({ width, seed }: { width: number; seed: number }) {
  const rx = width / 2
  const ry = width * STACK_RIM_RY
  const foot = width * STACK_FOOT
  const bowl = width * STACK_BOWL
  const bowlPath = sketchLine(
    [
      [-rx, 0],
      [-rx * 0.86, bowl * 0.6],
      [-foot * 1.12, bowl * 0.97],
      [0, bowl * 1.01],
      [foot * 1.12, bowl * 0.97],
      [rx * 0.86, bowl * 0.6],
      [rx, 0],
    ],
    seed,
    width * 0.012,
  )
  return (
    <g
      strokeWidth={STACK_LINE}
      strokeLinejoin="round"
      strokeLinecap="round"
      className="fill-festive-pine stroke-festive-alabaster"
    >
      <path d={bowlPath} />
      <path d={sketchEllipse(rx, ry, seed + 101, 0.03)} />
    </g>
  )
}

/** Height below the rim centre that a single StackedPlate reaches. */
export function stackedPlateDrop(width: number): number {
  return width * STACK_BOWL * 1.03 + STACK_LINE / 2
}

/** Half-height of a StackedPlate's rim, for placing the top plate. */
export function stackedPlateRimRy(width: number): number {
  return width * STACK_RIM_RY * 1.04 + STACK_LINE / 2
}

/** A single plate as a small inline icon. Decorative. */
export function PlateGlyph({ pattern = 1, className }: { pattern?: number; className?: string }) {
  const ids = `plate-glyph-${pattern}`
  return (
    <svg viewBox="-22 -22 44 44" className={className} aria-hidden focusable="false">
      <defs>
        <PlateSymbols ids={ids} />
      </defs>
      <PlateArt pattern={pattern} seed={pattern + 2} ids={ids} />
    </svg>
  )
}
