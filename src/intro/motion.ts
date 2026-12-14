import { ALL, T, smooth, smoother, type Flat, type Layout } from './config'

export const dissolveAt = (i: number) => T.dissolve0 + i * 0.035
export const startOf = (s: Flat) => T.groupStart[s.g] + s.k * T.stagger

export type NodeState = { x: number; y: number; z: number; scale: number; opacity: number; orb: number; travel: number; appear: number; dis: number }

export function nodeState(s: Flat, L: Layout, t: number): NodeState {
  const t0 = startOf(s)
  const slot = L.slots[s.i]
  const ring = L.ring[s.i]
  const tp = smoother(t0 + 0.1, t0 + 0.95, t)
  const ox = L.cloud.x
  const oy = L.cloud.y
  const dx = slot.x - ox
  const dy = slot.y - oy
  const len = Math.hypot(dx, dy) || 1
  const arc = Math.sin(Math.PI * tp) * len * 0.12
  const tx = ox + dx * tp + (-dy / len) * arc
  const ty = oy + dy * tp + (dx / len) * arc
  const gp = smoother(T.gather0, T.gather1, t)
  const appear = smooth(t0 + 0.4, t0 + 0.9, t)
  const dis = smooth(dissolveAt(s.i), dissolveAt(s.i) + 0.55, t)
  const bob = Math.sin(t * 0.9 + s.i) * 0.07 * appear * (1 - gp)
  return {
    x: tx * (1 - gp) + ring.x * gp,
    y: ty * (1 - gp) + ring.y * gp + bob,
    z: gp * Math.sin(s.i * 1.7) * 0.8,
    scale: (0.3 + 0.7 * appear) * (1 - gp + L.ringScale * gp),
    opacity: appear * (1 - dis),
    orb: smooth(t0, t0 + 0.12, t) * (1 - smooth(t0 + 0.85, t0 + 1.15, t)),
    travel: tp,
    appear,
    dis,
  }
}

export const lastOf = (g: number) => ALL.filter((s) => s.g === g)
