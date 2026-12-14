import { useId, useMemo } from 'react'
import { mulberry } from '../intro/config'

/** Coin-stack / database cylinder in three tones. */
export function Cylinder({ tone, h = 34, className = '' }: { tone: 'bronze' | 'silver' | 'gold' | 'blue'; h?: number; className?: string }) {
  const id = useId()
  const T = {
    bronze: ['#f2b98a', '#c9743a', '#6e3512', '#ffcf9f'],
    silver: ['#f4f8ff', '#9db6e6', '#3d5a9a', '#ffffff'],
    gold: ['#fff0a8', '#ffc43a', '#a8690a', '#fff7c8'],
    blue: ['#bfe4ff', '#4d9cff', '#14409a', '#e6f4ff'],
  }[tone]
  return (
    <svg viewBox={`0 0 60 ${h + 20}`} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={T[2]} /><stop offset=".35" stopColor={T[0]} /><stop offset=".6" stopColor={T[1]} /><stop offset="1" stopColor={T[2]} />
        </linearGradient>
      </defs>
      <path d={`M4 14 V${h + 4} a26 9 0 0 0 52 0 V14`} fill={`url(#${id})`} />
      {[0.33, 0.66].map((f) => <path key={f} d={`M4 ${14 + (h - 10) * f} a26 9 0 0 0 52 0`} fill="none" stroke={T[3]} strokeOpacity=".35" strokeWidth="1" />)}
      <ellipse cx="30" cy="14" rx="26" ry="9" fill={T[3]} fillOpacity=".9" />
      <ellipse cx="30" cy="14" rx="26" ry="9" fill="none" stroke="#fff" strokeOpacity=".5" />
    </svg>
  )
}

export function Gear({ className = '' }: { className?: string }) {
  const gid = useId()
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs><linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7ff0ff" /><stop offset="1" stopColor="#2a79ff" /></linearGradient></defs>
      <g fill={`url(#${gid})`}>
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x="27" y="2" width="10" height="14" rx="2" transform={`rotate(${i * 45} 32 32)`} />)}
        <circle cx="32" cy="32" r="21" />
      </g>
      <circle cx="32" cy="32" r="9" fill="#06173d" /><circle cx="32" cy="32" r="9" fill="none" stroke="#9ff3ff" strokeOpacity=".8" strokeWidth="2" />
    </svg>
  )
}

export function Bars({ className = '' }: { className?: string }) {
  const gid = useId()
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs><linearGradient id={gid} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1e5dff" /><stop offset="1" stopColor="#7ff0ff" /></linearGradient></defs>
      {[[6, 36, 14], [25, 22, 28], [44, 6, 44]].map(([x, y, h]) => <rect key={x} x={x} y={y + 8} width="14" height={h} rx="2" fill={`url(#${gid})`} />)}
    </svg>
  )
}

export function CloudArt({ className = '' }: { className?: string }) {
  const gid = useId()
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe8ff" /><stop offset=".5" stopColor="#4fa6ff" /><stop offset="1" stopColor="#1646c8" /></linearGradient></defs>
      <path d="M30 64 a20 20 0 0 1 -2 -39 a26 26 0 0 1 50 -6 a22 22 0 0 1 14 42 z" fill={`url(#${gid})`} stroke="#d9f3ff" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M45 64 v-14 M60 64 v-20 M75 64 v-12" stroke="#fff" strokeOpacity=".75" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="45" cy="48" r="2.5" fill="#fff" /><circle cx="60" cy="42" r="2.5" fill="#fff" /><circle cx="75" cy="50" r="2.5" fill="#fff" />
    </svg>
  )
}

export function Rack({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 70" className={className} aria-hidden="true">
      <rect x="1" y="1" width="28" height="68" rx="2" fill="#0a1d52" fillOpacity=".7" stroke="#6fb4ff" strokeOpacity=".85" />
      {Array.from({ length: 6 }, (_, i) => <g key={i}><rect x="4" y={6 + i * 10.5} width="22" height="7" rx="1" fill="#10307a" stroke="#4d8cff" strokeOpacity=".6" strokeWidth=".6" /><circle cx="22" cy={9.5 + i * 10.5} r="1.1" fill={i % 3 === 0 ? '#5dffb0' : '#7fe7ff'} /></g>)}
    </svg>
  )
}

/** Procedural night skyline (seeded, deterministic): dark towers with neon edges and lit windows. */
export function Skyline({ className = '' }: { className?: string }) {
  const gid = useId()
  const bs = useMemo(() => {
    const r = mulberry(2026)
    const out: { x: number; w: number; h: number; win: { x: number; y: number; c: string; o: number }[] }[] = []
    let x = -10
    while (x < 1512) {
      const w = 26 + r() * 46
      const env = 70 + 250 * (Math.exp(-x / 170) + Math.exp(-(1512 - x) / 250)) + (x > 330 && x < 620 ? 150 : 0)
      const h = Math.min(360, env * (0.5 + r() * 0.7))
      const win: { x: number; y: number; c: string; o: number }[] = []
      for (let wy = 10; wy < h - 6; wy += 11) for (let wx = 5; wx < w - 6; wx += 8) {
        if (r() < 0.34) win.push({ x: wx, y: wy, c: r() < 0.12 ? '#ffc866' : r() < 0.5 ? '#6fe6ff' : '#e8f6ff', o: 0.35 + r() * 0.6 })
      }
      out.push({ x, w, h, win })
      x += w + r() * 6
    }
    return out
  }, [])
  return (
    <svg viewBox="0 0 1512 801" preserveAspectRatio="none" className={className} aria-hidden="true">
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d2a6e" /><stop offset="1" stopColor="#040b26" /></linearGradient></defs>
      {bs.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${801 - b.h})`}>
          <rect width={b.w} height={b.h + 40} fill={`url(#${gid})`} stroke="#4f95ff" strokeOpacity=".55" strokeWidth=".8" />
          {b.win.map((w, k) => <rect key={k} x={w.x} y={w.y} width="3.2" height="4.5" fill={w.c} opacity={w.o} />)}
        </g>
      ))}
    </svg>
  )
}

/** Dotted-grid digital planet with a bright atmosphere rim and a few city lights. */
export function Globe({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  const lights = useMemo(() => { const r = mulberry(7); return Array.from({ length: 46 }, () => ({ x: 0.1 + r() * 0.5, y: 0.25 + r() * 0.5, s: 1 + r() * 2.2 })) }, [])
  return (
    <div className={`absolute rounded-full ${className}`} style={{ background: 'radial-gradient(circle at 32% 28%, rgba(70,150,255,.42), rgba(22,70,190,.30) 40%, rgba(5,20,80,.18) 68%, rgba(2,8,40,.05))', boxShadow: 'inset 0 0 70px 10px rgba(70,160,255,.75), 0 0 90px 10px rgba(40,120,255,.4)', ...style }}>
      <div className="absolute inset-0 rounded-full" style={{ backgroundImage: 'radial-gradient(rgba(150,210,255,.7) 1px, transparent 1.4px)', backgroundSize: '9px 9px', WebkitMaskImage: 'radial-gradient(circle at 40% 40%, #000 0%, rgba(0,0,0,.55) 45%, transparent 75%)', maskImage: 'radial-gradient(circle at 40% 40%, #000 0%, rgba(0,0,0,.55) 45%, transparent 75%)' }} />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {lights.map((l, i) => <circle key={i} cx={l.x * 100} cy={l.y * 100} r={l.s * 0.35} fill={i % 4 === 0 ? '#ffd27a' : '#ffb04a'} opacity=".8" />)}
      </svg>
    </div>
  )
}
