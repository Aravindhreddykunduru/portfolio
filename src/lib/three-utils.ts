import * as THREE from 'three'

let tex: THREE.CanvasTexture | null = null
/** Soft round sprite used for glowing points. */
export function sprite(): THREE.CanvasTexture {
  if (tex) return tex
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  gr.addColorStop(0, 'rgba(255,255,255,1)')
  gr.addColorStop(0.35, 'rgba(255,255,255,0.55)')
  gr.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, 64, 64)
  tex = new THREE.CanvasTexture(c)
  return tex
}

/** Camera distance needed so a half-width x half-height box is fully visible. */
export function fitDistance(fovDeg: number, aspect: number, halfW: number, halfH: number): number {
  const t = Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2)
  return Math.max(halfH / t, halfW / (t * aspect))
}

export function scrollProgress(): number {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  return THREE.MathUtils.clamp(window.scrollY / max, 0, 1)
}
