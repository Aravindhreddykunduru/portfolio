export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const isMobile = (): boolean =>
  typeof window !== 'undefined' && (window.innerWidth < 820 || /Android|iPhone|iPad/i.test(navigator.userAgent))

/** Pointer position in [-1, 1], smoothed, shared by the camera rig and scenes. */
export const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    },
    { passive: true },
  )
}

/** Opening animation plays once per page session (unless ?introT=… scrubbing or Replay). Skipped for reduced motion / no WebGL / ?nointro. */
export function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false
  const q = new URLSearchParams(window.location.search)
  if (q.has('nointro')) return false
  if (q.has('introT')) return true
  if (prefersReducedMotion() || !hasWebGL()) return false
  try {
    if (sessionStorage.getItem('intro-seen')) return false
  } catch { /* storage blocked */ }
  return true
}
