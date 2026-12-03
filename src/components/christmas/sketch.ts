// Hand-drawn shapes for the Christmas plate tree, in the style of the brand's
// stacked-plates mark (src/app/apple-icon.png): loops that wobble a little and
// overshoot where the pen closes them. Seeded, so every visitor (and the server
// render) gets exactly the same drawing.

type Point = [number, number]

/** A small, fast seeded PRNG (mulberry32): same seed, same sequence. */
function seeded(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0 || 1
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f = (n: number) => Number(n.toFixed(2))

/** A smooth open path through the points (Catmull-Rom as cubic Béziers). */
function smoothThrough(pts: Point[]): string {
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))]
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`
  }
  return d
}

/**
 * A hand-drawn ellipse: one pen stroke that starts somewhere on the loop, drifts
 * in and out by up to `wobble` of its radius, and runs a little past its start
 * before lifting off.
 */
export function sketchEllipse(rx: number, ry: number, seed: number, wobble = 0.04): string {
  const rand = seeded(seed)
  const start = rand() * Math.PI * 2
  const sweep = Math.PI * 2 + 0.3 + rand() * 0.3
  const knots = Array.from({ length: 6 }, () => 1 + (rand() * 2 - 1) * wobble)
  const steps = 12
  const pts: Point[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const k = t * (knots.length - 1)
    const i0 = Math.floor(k)
    const i1 = Math.min(i0 + 1, knots.length - 1)
    const ease = (1 - Math.cos((k - i0) * Math.PI)) / 2
    const m = knots[i0] * (1 - ease) + knots[i1] * ease
    const a = start + sweep * t
    pts.push([Math.cos(a) * rx * m, Math.sin(a) * ry * m])
  }
  return smoothThrough(pts)
}

/**
 * A hand-drawn open line through the given points, each nudged by up to
 * `jitter` (in SVG units) and joined smoothly.
 */
export function sketchLine(points: Point[], seed: number, jitter: number): string {
  const rand = seeded(seed)
  return smoothThrough(
    points.map(([x, y]): Point => [x + (rand() * 2 - 1) * jitter, y + (rand() * 2 - 1) * jitter]),
  )
}

/** A hand-drawn star outline, its points nudged so it isn't ruler-straight. */
export function sketchStar(outer: number, inner: number, seed: number): string {
  const rand = seeded(seed)
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = (i % 2 === 0 ? outer : inner) * (1 + (rand() * 2 - 1) * 0.06)
    const a = (Math.PI / 5) * i - Math.PI / 2 + (rand() * 2 - 1) * 0.05
    pts.push(`${f(r * Math.cos(a))},${f(r * Math.sin(a))}`)
  }
  return `M${pts.join('L')}Z`
}
