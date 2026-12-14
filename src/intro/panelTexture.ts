import * as THREE from 'three'
import type { Flat, Glyph, Group } from './config'

const W = 512
const H = 256

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}

/** Generic, neutral glyphs (NOT AWS logos). Drawn centred on (0,0) in a ±40 box. */
const GLYPHS: Record<Glyph, (c: CanvasRenderingContext2D) => void> = {
  cube: (c) => {
    c.beginPath(); c.moveTo(0, -36); c.lineTo(32, -18); c.lineTo(32, 18); c.lineTo(0, 36); c.lineTo(-32, 18); c.lineTo(-32, -18); c.closePath()
    c.moveTo(-32, -18); c.lineTo(0, 0); c.lineTo(32, -18); c.moveTo(0, 0); c.lineTo(0, 36); c.stroke()
  },
  bolt: (c) => {
    c.beginPath(); c.moveTo(8, -38); c.lineTo(-20, 4); c.lineTo(-2, 4); c.lineTo(-8, 38); c.lineTo(22, -8); c.lineTo(2, -8); c.closePath(); c.stroke()
  },
  cylinder: (c) => {
    c.beginPath(); c.ellipse(0, -24, 28, 10, 0, 0, Math.PI * 2); c.moveTo(-28, -24); c.lineTo(-28, 24); c.ellipse(0, 24, 28, 10, 0, Math.PI, 0, true); c.moveTo(28, 24); c.lineTo(28, -24)
    c.moveTo(-28, 0); c.ellipse(0, 0, 28, 10, 0, Math.PI, 0, true); c.stroke()
  },
  bucket: (c) => {
    c.beginPath(); c.ellipse(0, -22, 30, 11, 0, 0, Math.PI * 2); c.moveTo(-30, -22); c.lineTo(-22, 32); c.ellipse(0, 32, 22, 8, 0, Math.PI, 0, true); c.lineTo(30, -22); c.stroke()
  },
  hana: (c) => {
    c.beginPath(); c.moveTo(-34, -26); c.lineTo(34, -26); c.moveTo(-34, 0); c.lineTo(34, 0); c.moveTo(-34, 26); c.lineTo(34, 26)
    c.moveTo(-34, -26); c.lineTo(-34, 26); c.moveTo(34, -26); c.lineTo(34, 26); c.moveTo(-8, -26); c.lineTo(-8, 26); c.stroke()
  },
  flow: (c) => {
    for (const [x, y] of [[-26, -18], [26, 0], [-26, 18]]) { c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.stroke() }
    c.beginPath(); c.moveTo(-18, -16); c.lineTo(18, -3); c.moveTo(-18, 16); c.lineTo(18, 3); c.stroke()
  },
  query: (c) => {
    c.beginPath(); c.arc(-6, -6, 22, 0, Math.PI * 2); c.moveTo(10, 10); c.lineTo(32, 32); c.stroke()
    c.beginPath(); c.moveTo(-18, -6); c.lineTo(6, -6); c.moveTo(-18, 4); c.lineTo(0, 4); c.stroke()
  },
  crawler: (c) => {
    c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.stroke()
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); c.lineTo(Math.cos(a) * 32, Math.sin(a) * 32); c.stroke(); c.beginPath(); c.arc(Math.cos(a) * 32, Math.sin(a) * 32, 3.5, 0, Math.PI * 2); c.stroke() }
  },
  spark: (c) => {
    c.beginPath()
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2; const r = i % 2 === 0 ? 36 : 12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) }
    c.closePath(); c.stroke()
  },
  wave: (c) => {
    c.beginPath(); c.moveTo(-36, 0); c.lineTo(-18, 0); c.lineTo(-10, -26); c.lineTo(4, 26); c.lineTo(12, 0); c.lineTo(36, 0); c.stroke()
  },
  bell: (c) => {
    c.beginPath(); c.moveTo(-26, 20); c.quadraticCurveTo(-26, -8, -18, -18); c.quadraticCurveTo(0, -38, 18, -18); c.quadraticCurveTo(26, -8, 26, 20); c.closePath(); c.moveTo(-8, 28); c.arc(0, 28, 8, Math.PI, 0, true); c.stroke()
  },
  queue: (c) => {
    for (let i = 0; i < 4; i++) { c.beginPath(); rr(c, -34 + i * 18, -20, 12, 40, 3); c.stroke() }
  },
  network: (c) => {
    const p: [number, number][] = [[0, -30], [30, -10], [18, 26], [-18, 26], [-30, -10]]
    c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.moveTo(0, -30); c.lineTo(18, 26); c.moveTo(0, -30); c.lineTo(-18, 26); c.stroke()
    p.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill() })
  },
  chart: (c) => {
    c.beginPath(); c.moveTo(-34, 30); c.lineTo(-34, -30); c.moveTo(-34, 30); c.lineTo(36, 30); c.stroke()
    c.beginPath(); c.moveTo(-26, 16); c.lineTo(-10, -4); c.lineTo(4, 8); c.lineTo(30, -22); c.stroke()
  },
  trail: (c) => {
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-28, -24 + i * 16, 3.5, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(-18, -24 + i * 16); c.lineTo(32 - i * 6, -24 + i * 16); c.stroke() }
  },
  brain: (c) => {
    const p: [number, number][] = [[-26, -8], [-8, -26], [14, -22], [28, -2], [12, 22], [-12, 24], [0, 0]]
    c.beginPath(); p.forEach(([x, y]) => { c.moveTo(0, 0); c.lineTo(x, y) }); c.stroke()
    p.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.stroke() })
    c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill()
  },
}

export type PanelTex = { texture: THREE.CanvasTexture; canvas: HTMLCanvasElement }

export function makePanelTexture(s: Flat, g: Group, iconImg?: HTMLImageElement): PanelTex {
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const c = cv.getContext('2d', { willReadFrequently: true })!
  const [c1, c2] = g.colors
  // glass body
  rr(c, 6, 6, W - 12, H - 12, 26)
  const bg = c.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, 'rgba(14,24,52,0.92)')
  bg.addColorStop(1, 'rgba(6,12,30,0.86)')
  c.fillStyle = bg
  c.fill()
  // border
  rr(c, 6, 6, W - 12, H - 12, 26)
  const bd = c.createLinearGradient(0, 0, W, 0)
  bd.addColorStop(0, c1)
  bd.addColorStop(1, c2)
  c.strokeStyle = bd
  c.lineWidth = 4
  c.stroke()
  // glyph tile
  rr(c, 28, 62, 132, 132, 22)
  c.fillStyle = 'rgba(255,255,255,0.05)'
  c.fill()
  c.save()
  c.translate(94, 128)
  c.scale(1.35, 1.35)
  c.strokeStyle = c1
  c.fillStyle = c1
  c.lineWidth = 3.2
  c.lineJoin = 'round'
  c.lineCap = 'round'
  if (iconImg) c.drawImage(iconImg, -40, -40, 80, 80)
  else GLYPHS[s.glyph](c)
  c.restore()
  // text
  c.textBaseline = 'alphabetic'
  c.fillStyle = '#f3f7ff'
  const name = s.name
  let size = 40
  c.font = `600 ${size}px "Sora Variable", Sora, Inter, sans-serif`
  while (c.measureText(name).width > 300 && size > 24) {
    size -= 2
    c.font = `600 ${size}px "Sora Variable", Sora, Inter, sans-serif`
  }
  // wrap in two lines if still too wide
  const words = name.split(' ')
  if (c.measureText(name).width > 300 && words.length > 1) {
    const mid = Math.ceil(words.length / 2)
    c.font = '600 34px "Sora Variable", Sora, Inter, sans-serif'
    c.fillText(words.slice(0, mid).join(' '), 184, 118)
    c.fillText(words.slice(mid).join(' '), 184, 160)
  } else c.fillText(name, 184, 138)
  c.font = '500 19px "IBM Plex Mono", ui-monospace, monospace'
  c.fillStyle = c2
  c.fillText(g.id.toUpperCase().replace('NETAI', 'NET · MON · AI'), 184, 206)
  const texture = new THREE.CanvasTexture(cv)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return { texture, canvas: cv }
}

export function makeTitleTexture(title: string, color: string) {
  const cv = document.createElement('canvas')
  cv.width = 1024
  cv.height = 96
  const c = cv.getContext('2d')!
  c.font = '600 54px "IBM Plex Mono", ui-monospace, monospace'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  ;(c as unknown as { letterSpacing: string }).letterSpacing = '5px'
  c.fillStyle = color
  c.fillText(title, 512, 50)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export const PANEL_PX = { W, H }
