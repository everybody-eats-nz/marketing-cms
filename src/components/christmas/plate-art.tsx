// The dinner plate the Christmas tree is built from, drawn top-down and centred
// on (0, 0). Six mismatched op-shop patterns, so the tree reads as everyone's
// crockery brought to one table rather than a factory set. Shared by the tree
// and the small "adds a plate" glyphs, so they always match.

export const PLATE_R = 20

/** Ring radius / stroke for the pattern bands, relative to PLATE_R. */
const BAND = PLATE_R - 3.2

export function PlateArt({ pattern }: { pattern: number }) {
  return (
    <>
      {/* Contact shadow, offset down so the plate sits proud of the panel. */}
      <circle cy={2.2} r={PLATE_R} className="fill-forest-900/50" />
      <circle r={PLATE_R} className="fill-cream-50" />
      {pattern === 1 && (
        <circle r={BAND} fill="none" strokeWidth={2.4} className="stroke-forest-300" />
      )}
      {pattern === 2 && (
        <circle r={BAND} fill="none" strokeWidth={2.4} className="stroke-clay-200" />
      )}
      {pattern === 3 && (
        <>
          <circle r={PLATE_R - 2.2} fill="none" strokeWidth={0.9} className="stroke-forest-500" />
          <circle r={PLATE_R - 4.6} fill="none" strokeWidth={0.9} className="stroke-forest-500" />
        </>
      )}
      {pattern === 4 && (
        <circle
          r={BAND}
          fill="none"
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeDasharray="0.01 4.45"
          className="stroke-forest-400"
        />
      )}
      {pattern === 5 && (
        <circle
          r={BAND}
          fill="none"
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeDasharray="0.01 4.45"
          className="stroke-clay-300"
        />
      )}
      {/* The well of the plate. */}
      <circle r={PLATE_R * 0.6} strokeWidth={0.8} className="fill-cream-100 stroke-cream-300" />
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
      strokeWidth={1.2}
      strokeDasharray="2.4 3.4"
      className="fill-cream-50/[0.03] stroke-cream-50/25"
    />
  )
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
