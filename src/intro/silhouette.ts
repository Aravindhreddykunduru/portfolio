import { HERO_H, HERO_W } from './config'

/**
 * A generic, hand-defined human bust outline (head + shoulders) in hero-image pixel coordinates.
 *
 * IMPORTANT: this is NOT derived from the photograph. The image is never loaded, sampled, traced or redrawn
 * by the particle system. The outline only marks *where* the person stands in the finalized hero image so the
 * particles can gather around that spot before the original, untouched image is revealed.
 */
const HEAD = { cx: 915, cy: 232, rx: 112, ry: 142 }
const BODY: [number, number][] = [
  [838, 372], [792, 398], [742, 430], [694, 478], [660, 548], [648, 640], [650, 742],
  [1225, 742], [1226, 640], [1216, 560], [1176, 482], [1114, 428], [1042, 396], [992, 372],
]

export type SilPoint = { x: number; y: number; z: number; kind: 0 | 1 | 2 }

function pointInPoly(x: number, y: number, poly: [number, number][]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const inHead = (x: number, y: number) => ((x - HEAD.cx) / HEAD.rx) ** 2 + ((y - HEAD.cy) / HEAD.ry) ** 2 <= 1

/** Outline polyline: the head ellipse, then the shoulders/torso. Parameterised by arc length. */
function outline(): { pts: [number, number][]; cum: number[] } {
  const pts: [number, number][] = []
  // head — skip the part hidden inside the neck/shoulders (bottom arc), draw the upper ~300°
  for (let i = 0; i <= 120; i++) {
    const a = (-Math.PI * 0.62) + (i / 120) * (Math.PI * 2 - Math.PI * 0.76)
    pts.push([HEAD.cx + Math.cos(a) * HEAD.rx, HEAD.cy + Math.sin(a) * HEAD.ry])
  }
  const body = [...BODY, BODY[0]]
  for (const p of body) pts.push(p)
  const cum = [0]
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  return { pts, cum }
}

/** n particle targets, in image-normalised coordinates (x,y ∈ 0–1; y downwards). kind 0 = outline, 1 = inner glow, 2 = halo. */
export function buildSilhouette(n: number, rand: () => number): SilPoint[] {
  const { pts, cum } = outline()
  const total = cum[cum.length - 1]
  const out: SilPoint[] = []
  const nOutline = Math.floor(n * 0.5)
  const nFill = Math.floor(n * 0.32)
  for (let i = 0; i < nOutline; i++) {
    const d = rand() * total
    let k = 1
    while (k < cum.length - 1 && cum[k] < d) k++
    const f = (d - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1])
    const x = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f + (rand() - 0.5) * 7
    const y = pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f + (rand() - 0.5) * 7
    out.push({ x: x / HERO_W, y: y / HERO_H, z: (rand() - 0.5) * 0.3, kind: 0 })
  }
  let guard = 0
  while (out.length < nOutline + nFill && guard++ < n * 40) {
    const x = 640 + rand() * 600
    const y = 90 + rand() * 660
    if (inHead(x, y) || pointInPoly(x, y, BODY)) out.push({ x: x / HERO_W, y: y / HERO_H, z: (rand() - 0.5) * 0.6, kind: 1 })
  }
  while (out.length < n) {
    // halo: a loose elliptical energy ring around the whole figure
    const a = rand() * Math.PI * 2
    const r = 1.04 + rand() * 0.26
    const x = 937 + Math.cos(a) * 345 * r
    const y = 420 + Math.sin(a) * 365 * r
    out.push({ x: x / HERO_W, y: y / HERO_H, z: (rand() - 0.5) * 0.8, kind: 2 })
  }
  return out
}
