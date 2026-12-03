// The dinner plate the Christmas tree is built from, drawn top-down and centred
// on (0, 0). Six mismatched op-shop patterns, so the tree reads as everyone's
// crockery brought to one table rather than a factory set: alabaster plates
// with gold and cranberry bands, so a filled tree reads as hung with
// ornaments. Shared by the tree and the small "adds a plate" glyphs, so they
// always match. Colours are the `.festive` palette (christmas/festive.css).

export const PLATE_R = 20

/** Ring radius / stroke for the pattern bands, relative to PLATE_R. */
const BAND = PLATE_R - 3.2

export function PlateArt({ pattern }: { pattern: number }) {
  return (
    <>
      {/* Contact shadow, offset down so the plate sits proud of the panel. */}
      <circle cy={2.2} r={PLATE_R} className="fill-forest-900/50" />
      <circle r={PLATE_R} className="fill-festive-alabaster" />
      {pattern === 1 && (
        <circle r={BAND} fill="none" strokeWidth={2.4} className="stroke-festive-gold" />
      )}
      {pattern === 2 && (
        <circle r={BAND} fill="none" strokeWidth={2.4} className="stroke-festive-cranberry" />
      )}
      {pattern === 3 && (
        <>
          <circle r={PLATE_R - 2.2} fill="none" strokeWidth={0.9} className="stroke-festive-gold" />
          <circle r={PLATE_R - 4.6} fill="none" strokeWidth={0.9} className="stroke-festive-gold" />
        </>
      )}
      {pattern === 4 && (
        <circle
          r={BAND}
          fill="none"
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeDasharray="0.01 4.45"
          className="stroke-festive-gold"
        />
      )}
      {pattern === 5 && (
        <circle
          r={BAND}
          fill="none"
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeDasharray="0.01 4.45"
          className="stroke-festive-cranberry"
        />
      )}
      {/* The well of the plate, with a fine gilt edge. */}
      <circle r={PLATE_R * 0.6} strokeWidth={0.8} className="fill-festive-alabaster stroke-festive-gold/45" />
      {/* Glaze highlight on the upper-left rim. */}
      <path
        d={arc(PLATE_R - 1.3, 200, 250)}
        fill="none"
        strokeWidth={1.3}
        strokeLinecap="round"
        className="stroke-white/80"
      />
    </>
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

// Proportions of the stacked-plates mark in the Everybody Eats app icon
// (src/app/apple-icon.png), as fractions of a plate's width.
const STACK_RIM_RY = 0.085 // half-height of the rim's oval
const STACK_BOWL = 0.2 // rim centre down to the flat foot
const STACK_FOOT = 0.27 // half-width of the foot
/** How far each plate sits below the one above it, as a fraction of width. */
export const STACK_STEP = 0.22
/** Line weight of the mark, in SVG units. */
const STACK_LINE = 3.4

/**
 * One plate of the brand's stacked-plates mark, drawn the way the app icon
 * draws it: line art, a flat oval rim over a bowl that curves in to a flat
 * foot. Centred on the rim. Filled with the panel colour, so in a stack (drawn
 * bottom-up) each plate hides the back of the one beneath it.
 */
export function StackedPlate({ width }: { width: number }) {
  const rx = width / 2
  const ry = width * STACK_RIM_RY
  const foot = width * STACK_FOOT
  const bowl = width * STACK_BOWL
  const bowlPath = `M ${-rx} 0 C ${-rx * 0.92} ${bowl * 0.8} ${-foot * 1.3} ${bowl} ${-foot} ${bowl} L ${foot} ${bowl} C ${foot * 1.3} ${bowl} ${rx * 0.92} ${bowl * 0.8} ${rx} 0 Z`
  return (
    <g
      strokeWidth={STACK_LINE}
      strokeLinejoin="round"
      strokeLinecap="round"
      className="fill-festive-pine stroke-festive-alabaster"
    >
      <path d={bowlPath} />
      <ellipse rx={rx} ry={ry} />
    </g>
  )
}

/** Height below the rim centre that a single StackedPlate reaches. */
export function stackedPlateDrop(width: number): number {
  return width * STACK_BOWL + STACK_LINE / 2
}

/** Half-height of a StackedPlate's rim, for placing the top plate. */
export function stackedPlateRimRy(width: number): number {
  return width * STACK_RIM_RY + STACK_LINE / 2
}

function arc(r: number, fromDeg: number, toDeg: number): string {
  const p = (deg: number) => {
    const rad = (deg * Math.PI) / 180
    return `${(r * Math.cos(rad)).toFixed(2)} ${(r * Math.sin(rad)).toFixed(2)}`
  }
  return `M ${p(fromDeg)} A ${r} ${r} 0 0 1 ${p(toDeg)}`
}

/** A single plate as a small inline icon. Decorative. */
export function PlateGlyph({ pattern = 1, className }: { pattern?: number; className?: string }) {
  return (
    <svg viewBox="-23 -22 46 47" className={className} aria-hidden focusable="false">
      <PlateArt pattern={pattern} />
    </svg>
  )
}
