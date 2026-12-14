import { useReducedMotion } from 'framer-motion'
import { ArrowRight, Box, Mail, MapPin, RotateCcw } from 'lucide-react'
import { useRef, type CSSProperties, type ReactNode } from 'react'
import { profile } from '../data/content'
import { HERO_H, HERO_W, PORTRAIT, STACK_TOP } from '../intro/config'
import { jumpTop, scrollToId } from '../lib/scroll'
import { useStore } from '../lib/store'
import { Globe } from './art'
import { CloudInfraPanel, DataPipelinePanel, MedallionPanel } from './HoloPanel'

/** Position/size in % of the 1512 × 801 composition. */
const at = (x: number, y: number, w?: number, h?: number): CSSProperties => ({ position: 'absolute', left: `${(x / HERO_W) * 100}%`, top: `${(y / HERO_H) * 100}%`, ...(w ? { width: `${(w / HERO_W) * 100}%` } : {}), ...(h ? { height: `${(h / HERO_H) * 100}%` } : {}) })
/** Length that scales with the stage, in cqw. */
const cq = (px: number) => `${(px / HERO_W) * 100}cqw`
/** Font size that scales with the stage but never drops below ~72% (stays readable on narrow desktops). */
const fs = (px: number) => `max(${Math.round(px * 0.72)}px, ${(px / HERO_W) * 100}cqw)`

const BASE = import.meta.env.BASE_URL
const PORTRAIT_SRC = `${BASE}portrait/portrait-hoodie.webp`
const PORTRAIT_FALLBACK = `${BASE}portrait/portrait-hoodie.png`
const cta = 'inline-flex items-center justify-center gap-2.5 rounded-full font-medium transition hover:scale-[1.04]'

function Portrait({ className = '', style }: { className?: string; style?: CSSProperties }) {
  // The extracted portrait: original pixels, alpha cut-out only. Only an outer glow follows its silhouette.
  return (
    <img
      src={PORTRAIT_SRC}
      width={PORTRAIT.w}
      height={PORTRAIT.h}
      alt="Portrait of Aravindhreddy Kunduru"
      fetchPriority="high"
      decoding="async"
      draggable={false}
      onError={(e) => { const i = e.currentTarget; if (!i.src.endsWith('.png')) i.src = PORTRAIT_FALLBACK }}
      className={className}
      style={{ filter: 'drop-shadow(0 0 12px rgba(37,99,235,.45))', ...style }}
    />
  )
}

function Platform({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={style} aria-hidden="true">
      <div className="absolute inset-x-[-6%] bottom-[10%] h-[70%] rounded-[50%]" style={{ background: 'radial-gradient(ellipse, rgba(70,150,255,.6), transparent 68%)', filter: 'blur(14px)' }} />
      {[{ i: 0, o: 1 }, { i: 9, o: 0.85 }, { i: 20, o: 0.7 }].map(({ i, o }) => (
        <div key={i} className="absolute rounded-[50%]" style={{ left: `${i}%`, right: `${i}%`, top: `${i * 0.5}%`, bottom: `${i * 0.5}%`, border: '2.5px solid rgba(150,225,255,1)', opacity: o, background: 'linear-gradient(180deg, rgba(70,140,255,.5), rgba(8,20,70,.85))', boxShadow: '0 0 18px rgba(56,189,248,.6), inset 0 0 14px rgba(140,215,255,.4)' }} />
      ))}
    </div>
  )
}

/** Panel with pointer parallax (outer) and a gentle idle float (inner). */
function Floating({ x, y, w, h, depth, delay, children }: { x: number; y: number; w: number; h: number; depth: number; delay: number; children: ReactNode }) {
  return (
    <div className="holo-parallax" style={{ ...at(x, y, w, h), ['--d' as string]: depth }}>
      <div className="holo-float h-full w-full" style={{ animationDelay: `${delay}s` }}>{children}</div>
    </div>
  )
}

function Name({ big, small }: { big: string; small: string }) {
  return (
    <>
      <span className="block whitespace-nowrap font-display font-bold uppercase text-white" style={{ fontSize: small, lineHeight: 1.05, letterSpacing: '-0.01em' }}>{profile.first}</span>
      <span className="block whitespace-nowrap bg-gradient-to-r from-[#38bdf8] to-[#818cf8] bg-clip-text font-display font-extrabold uppercase italic text-transparent" style={{ fontSize: big, lineHeight: 1, letterSpacing: '-0.01em', paddingRight: '0.08em' }}>{profile.last}</span>
    </>
  )
}

export default function HeroSection() {
  const replay = useStore((s) => s.replayIntro)
  const reduce = useReducedMotion()
  const stage = useRef<HTMLDivElement>(null)
  const onReplay = () => { jumpTop(); replay() }
  // Pointer-responsive lighting + parallax: write CSS variables directly (no React re-render per move).
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stage.current
    if (!el || reduce) return
    const r = el.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width
    const ny = (e.clientY - r.top) / r.height
    el.style.setProperty('--px', String((nx - 0.5) * 2))
    el.style.setProperty('--py', String((ny - 0.5) * 2))
    el.style.setProperty('--lx', `${nx * 100}%`)
    el.style.setProperty('--ly', `${ny * 100}%`)
  }

  const openPill = (small: boolean) => (
    <p className="inline-flex items-center rounded-full border border-white/20 bg-[#0a1230]/60 backdrop-blur-md" style={small ? { gap: 10, padding: '8px 16px', fontSize: 15 } : { gap: cq(10), padding: `${cq(9)} ${cq(20)}`, fontSize: fs(18) }}>
      <span className="pulse-dot rounded-full bg-emerald-400" style={small ? { width: 10, height: 10 } : { width: cq(11), height: cq(11) }} aria-hidden="true" />Open to Connect
    </p>
  )
  const de = (small: boolean) => (
    <p className="flex items-center self-stretch" style={{ gap: small ? 14 : cq(16) }}>
      <span className="h-px flex-1" style={{ background: 'linear-gradient(90deg, transparent, #38e1ff)' }} aria-hidden="true" />
      <span className="whitespace-nowrap font-display text-[#93c5fd]" style={{ fontSize: small ? 15 : fs(29), letterSpacing: small ? '0.3em' : '0.3em', fontWeight: 600 }}>DATA ENGINEER</span>
      <span className="h-px flex-1" style={{ background: 'linear-gradient(90deg, #9a7cff, transparent)' }} aria-hidden="true" />
    </p>
  )
  const company = (small: boolean) => (
    <p className="flex items-center font-display font-medium text-white" style={{ gap: small ? 10 : cq(14), fontSize: small ? 21 : fs(31), letterSpacing: '0.01em' }}>
      <Box size={small ? 28 : undefined} style={small ? undefined : { width: cq(38), height: cq(38) }} className="text-sky-400 drop-shadow-[0_0_8px_rgba(60,150,255,.9)]" aria-hidden="true" /> LOW CODE LABS
    </p>
  )
  const loc = (small: boolean) => (
    <p className="flex items-center text-slate-50" style={{ gap: small ? 8 : cq(10), fontSize: small ? 18 : fs(24) }}>
      <MapPin size={small ? 20 : undefined} style={small ? undefined : { width: cq(26), height: cq(26) }} aria-hidden="true" /> {profile.location}
    </p>
  )
  const para = (small: boolean) => <p className="text-[#d1d5db]" style={{ fontSize: small ? 17 : fs(22), lineHeight: 1.55 }}>Building <strong className="font-semibold text-[#22d3ee]">scalable data solutions</strong>, transforming data into <em className="font-semibold text-white">intelligent insights</em>.</p>
  const buttons = (small: boolean) => (
    <div className="flex flex-wrap items-center" style={{ gap: small ? 12 : cq(22) }}>
      <button data-ui type="button" onClick={() => scrollToId('oasis')} className={`${cta} text-white`} style={{ background: 'linear-gradient(180deg,#2f7bff,#1647d8)', border: '1px solid rgba(140,190,255,.8)', ...(small ? { padding: '15px 26px', fontSize: 17 } : { height: `max(48px, ${cq(62)})`, padding: `0 ${cq(34)}`, fontSize: fs(20) }) }}>
        Explore Projects <ArrowRight size={small ? 19 : undefined} style={small ? undefined : { width: cq(23), height: cq(23) }} aria-hidden="true" />
      </button>
      <button data-ui type="button" onClick={() => scrollToId('contact')} className={`${cta} border border-white/70 bg-[#0a1230]/50 text-white backdrop-blur-md hover:border-cyan-300 hover:shadow-[0_0_30px_rgba(56,225,255,.35)]`} style={small ? { padding: '15px 26px', fontSize: 17 } : { height: `max(48px, ${cq(62)})`, padding: `0 ${cq(34)}`, fontSize: fs(20) }}>
        <Mail size={small ? 18 : undefined} style={small ? undefined : { width: cq(22), height: cq(22) }} aria-hidden="true" /> Contact Me
      </button>
    </div>
  )
  const replayBtn = (small: boolean) => (
    <button data-ui type="button" onClick={onReplay} className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-cyan-200" style={{ fontSize: small ? 15 : fs(16) }}>
      <RotateCcw size={15} aria-hidden="true" /> Replay animation
    </button>
  )

  return (
    <section id="top" aria-label="Introduction" className="relative z-10 flex min-h-svh flex-col justify-center overflow-x-clip" style={{ background: 'radial-gradient(ellipse 70% 80% at 60% 55%, #0b1a46 0%, #0b1120 45%, #020617 100%)' }}>
      <h1 className="sr-only">{profile.name} — {profile.title}, {profile.company}, {profile.location}</h1>

      {/* ───────── Desktop: two-column composition ───────── */}
      <div ref={stage} onPointerMove={onMove} className="relative mx-auto hidden w-full min-[1180px]:block" style={{ maxWidth: `calc(100svh * ${HERO_W / HERO_H})`, aspectRatio: `${HERO_W} / ${HERO_H}`, containerType: 'inline-size', overflow: 'hidden' }}>
        <div aria-hidden="true" className="absolute inset-0" style={{ WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 16%)', maskImage: 'linear-gradient(180deg, transparent 0, #000 16%)' }}>
          <Globe style={{ ...at(660, 70, 660, 660), opacity: 0.8 }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(2,4,16,.9) 0%, rgba(2,4,16,.72) 32%, rgba(2,4,16,0) 50%)' }} />
          <div className="absolute inset-x-0 bottom-0 h-[22%]" style={{ background: 'linear-gradient(0deg, rgba(40,110,255,.35), transparent)' }} />
          {/* pointer-following light */}
          <div className="absolute inset-0 mix-blend-screen" style={{ background: 'radial-gradient(circle at var(--lx, 62%) var(--ly, 40%), rgba(90,170,255,.20), transparent 38%)' }} />
        </div>

        <Floating x={590} y={78} w={210} h={146} depth={10} delay={0}><DataPipelinePanel className="h-full w-full" style={{ transform: 'perspective(900px) rotateY(10deg) rotateZ(-7deg)' }} /></Floating>
        <Floating x={1220} y={106} w={226} h={200} depth={14} delay={-2.2}><CloudInfraPanel className="h-full w-full" style={{ transform: 'perspective(900px) rotateY(-12deg) rotateZ(-3deg)' }} /></Floating>
        <Floating x={1200} y={338} w={284} h={204} depth={18} delay={-4.4}><MedallionPanel className="h-full w-full" style={{ transform: 'perspective(900px) rotateY(-12deg) rotateZ(-4deg)' }} /></Floating>

        <Portrait className="absolute" style={{ ...at(PORTRAIT.x, PORTRAIT.y, PORTRAIT.w, PORTRAIT.h), height: 'auto' }} />
        <Platform style={at(420, 725, 960, 90)} />

        <div style={{ ...at(80, 150), width: cq(580), display: 'flex', flexDirection: 'column', gap: cq(14), alignItems: 'flex-start' }}>
          {openPill(false)}
          <h2 className="font-display" style={{ margin: 0, fontWeight: 'inherit' }} aria-hidden="true"><Name big={fs(104)} small={fs(68)} /></h2>
          {de(false)}
          {company(false)}
          {loc(false)}
          {para(false)}
          <div style={{ marginTop: cq(4) }}>{buttons(false)}</div>
          <div>{replayBtn(false)}</div>
        </div>
      </div>

      {/* ───────── Tablet / phone: stacked ───────── */}
      <div className="relative overflow-hidden min-[1180px]:hidden" style={{ paddingTop: STACK_TOP }}>
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Globe style={{ top: STACK_TOP - 20, width: '84%', aspectRatio: '1', maxWidth: 520 }} className="left-1/2 -translate-x-1/2" />
        </div>
        <div className="relative mx-auto" style={{ width: 'min(82vw, 400px)' }}>
          <Portrait className="relative block h-auto w-full" />
          <Platform className="absolute -bottom-3 left-[-8%] h-[14%] w-[116%]" />
        </div>
        <div className="relative mx-auto flex max-w-[680px] flex-col gap-4 px-5 pb-10 pt-12">
          {openPill(true)}
          <h2 className="font-display" style={{ margin: 0, fontWeight: 'inherit' }} aria-hidden="true"><Name big="clamp(3rem, 14.5vw, 6rem)" small="clamp(2.1rem, 9.8vw, 3.9rem)" /></h2>
          {de(true)}
          {company(true)}
          {loc(true)}
          {para(true)}
          <div className="mt-2">{buttons(true)}</div>
          <div>{replayBtn(true)}</div>
        </div>
        <div className="relative hide-scroll flex snap-x gap-4 overflow-x-auto px-5 pb-12">
          <DataPipelinePanel className="h-[160px] w-[250px] shrink-0 snap-center" />
          <CloudInfraPanel className="h-[200px] w-[250px] shrink-0 snap-center" />
          <MedallionPanel className="h-[195px] w-[290px] shrink-0 snap-center" />
        </div>
      </div>
    </section>
  )
}
