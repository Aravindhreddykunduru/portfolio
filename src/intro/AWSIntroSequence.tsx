import { Canvas, useFrame } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AWSIntroScene from './AWSIntroScene'
import IntroControls from './IntroControls'
import { FOV, SILHOUETTE_CENTER, T, heroRect, makeLayout, smooth, tl } from './config'

function Driver({ start, frozen, onEnd, ended, rootRef, skipAt, center }: { start: React.MutableRefObject<number>; frozen: number | null; onEnd: () => void; ended: React.MutableRefObject<boolean>; rootRef: React.RefObject<HTMLDivElement | null>; skipAt: React.MutableRefObject<number>; center: { cx: number; cy: number; vw: number; vh: number } }) {
  useFrame(() => {
    const now = performance.now()
    const ov = (window as unknown as { __introT?: number }).__introT
    const t = ov != null ? ov : frozen != null ? frozen : start.current > 0 ? Math.min(T.end + 1, (now - start.current) / 1000) : 0
    tl.t = t
    tl.frozen = frozen != null || ov != null
    const root = rootRef.current
    // Reveal: an iris mask opens on the overlay (centred on the figure) so the unchanged hero image shows through.
    // Only the overlay is masked/faded — the hero image underneath is never touched.
    const p = smooth(T.hand0, T.hand1, t)
    let o = 1 - smooth(T.hand1 - 0.35, T.hand1 + 0.1, t)
    if (skipAt.current > 0) o = Math.min(o, Math.max(0, 1 - (now - skipAt.current) / 650))
    if (root) {
      root.style.opacity = String(o)
      root.style.pointerEvents = p > 0.2 || o < 0.6 ? 'none' : 'auto'
      if (p > 0 && skipAt.current === 0) {
        const feather = Math.max(center.vw, center.vh) * 0.22
        const maxR = Math.hypot(Math.max(center.cx, center.vw - center.cx), Math.max(center.cy, center.vh - center.cy)) + feather
        const r = p * maxR
        const m = `radial-gradient(circle at ${center.cx}px ${center.cy}px, transparent ${Math.max(0, r - feather)}px, #000 ${r}px)`
        root.style.maskImage = m
        root.style.setProperty('-webkit-mask-image', m)
      }
    }
    if (frozen == null && ov == null && !ended.current && (t >= T.end || (skipAt.current > 0 && now - skipAt.current > 700))) onEnd()
  }, -5)
  return null
}

/** Full-screen cinematic opening: AWS cloud → service groups → particles → my portrait. Lazy-loaded; skippable at any time. */
export default function AWSIntroSequence({ onReveal, onEnd }: { onReveal: () => void; onEnd: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const start = useRef(0)
  const skipAt = useRef(0)
  const revealed = useRef(false)
  const ended = useRef(false)
  const q = useMemo(() => new URLSearchParams(window.location.search), [])
  const frozen = q.has('introT') ? parseFloat(q.get('introT') || '0') : null
  const [dim, setDim] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const f = () => setDim({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  const L = useMemo(() => makeLayout(dim.w, dim.h), [dim])
  const mobile = dim.w < 820
  const center = useMemo(() => {
    const r = heroRect(dim.w, dim.h)
    return { cx: r.left + SILHOUETTE_CENTER.x * r.w, cy: r.top + SILHOUETTE_CENTER.y * r.h, vw: dim.w, vh: dim.h }
  }, [dim])

  const reveal = useCallback(() => {
    if (revealed.current) return
    revealed.current = true
    onReveal()
  }, [onReveal])
  /** The one way out. Idempotent: reveals the hero and removes the overlay exactly once, whoever calls it. */
  const finish = useCallback(() => {
    if (ended.current) return
    ended.current = true
    reveal()
    onEnd()
  }, [reveal, onEnd])
  const skip = useCallback(() => {
    if (skipAt.current === 0) { skipAt.current = performance.now(); reveal() }
  }, [reveal])
  const onReady = useCallback(() => { if (start.current === 0) start.current = performance.now() }, [])
  // Failsafes that do not depend on the WebGL frame loop: a stalled/throttled renderer can never trap a visitor on the intro.
  useEffect(() => {
    if (frozen != null || q.has('introT')) return
    const hard = setTimeout(finish, 32000) // never became ready (fonts/GPU problems)
    const watch = setInterval(() => {
      if (start.current > 0 && performance.now() - start.current > (T.end + 4) * 1000) finish() // timeline should be long over
    }, 500)
    return () => { clearTimeout(hard); clearInterval(watch) }
  }, [frozen, q, finish])

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') skip() }
    window.addEventListener('keydown', k)
    window.scrollTo(0, 0)
    document.documentElement.classList.add('intro-lock')
    return () => { window.removeEventListener('keydown', k); document.documentElement.classList.remove('intro-lock') }
  }, [skip])
  // reveal the hero text slightly before the overlay finishes fading
  useEffect(() => {
    if (frozen != null) return
    const id = setInterval(() => { if (tl.t >= T.hand0 - 0.15) reveal() }, 100)
    return () => clearInterval(id)
  }, [frozen, reveal])

  return (
    <div ref={rootRef} role="dialog" aria-modal="true" aria-label="Opening animation: AWS services transform into a professional identity" className="fixed inset-0 z-[80] bg-[#02030a]">
      <Canvas onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); finish() })} dpr={mobile ? [1, 1.25] : [1, 1.5]} camera={{ fov: FOV, near: 0.1, far: 200, position: [0, 0, L.Z] }} gl={{ antialias: false, powerPreference: 'high-performance' }} className="!absolute inset-0">
        <Driver start={start} frozen={frozen} onEnd={finish} ended={ended} rootRef={rootRef} skipAt={skipAt} center={center} />
        <AWSIntroScene L={L} mobile={mobile} onReady={onReady} />
      </Canvas>
      <IntroControls onSkip={skip} onContinue={skip} />
    </div>
  )
}
