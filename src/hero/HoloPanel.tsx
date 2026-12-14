import type { CSSProperties, ReactNode } from 'react'
import { Bars, CloudArt, Cylinder, Gear, Rack } from './art'

/** Transparent holographic glass panel. Everything inside is sized in `cqw` (relative to the panel's own width), so it scales anywhere. */
export function HoloPanel({ title, children, style, className = '' }: { title: string; children: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <div className={className} style={{ containerType: 'inline-size', ...style }}>
      <div className="relative h-full w-full" style={{ borderRadius: '7cqw', padding: '6cqw 7cqw', border: '1.5px solid rgba(120,190,255,.7)', background: 'linear-gradient(150deg, rgba(40,110,255,.30), rgba(12,40,120,.22) 55%, rgba(60,40,160,.2))', backdropFilter: 'blur(7px)', WebkitBackdropFilter: 'blur(7px)', boxShadow: '0 0 5cqw rgba(60,140,255,.55), inset 0 0 6cqw rgba(90,170,255,.28)' }}>
        <p className="font-display text-white" style={{ fontSize: '7.4cqw', fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.01em', textShadow: '0 0 10px rgba(120,190,255,.7)' }}>{title}</p>
        {children}
      </div>
    </div>
  )
}

const arrow = <span aria-hidden="true" style={{ color: '#7fe7ff', fontSize: '9cqw', lineHeight: 1, textShadow: '0 0 8px #38e1ff' }}>→</span>

export function DataPipelinePanel(p: { style?: CSSProperties; className?: string }) {
  return (
    <HoloPanel title="Data Pipeline" {...p}>
      <div className="flex items-center justify-between" style={{ marginTop: '9cqw' }}>
        <Cylinder tone="blue" className="holo-pipe-icon" />
        {arrow}<Gear className="holo-pipe-icon" />{arrow}<Bars className="holo-pipe-icon" />
      </div>
    </HoloPanel>
  )
}
export function CloudInfraPanel(p: { style?: CSSProperties; className?: string }) {
  return (
    <HoloPanel title="Cloud Infrastructure" {...p}>
      <div className="flex items-end justify-center" style={{ marginTop: '4cqw', gap: '3cqw' }}>
        <Rack className="holo-rack" />
        <CloudArt className="holo-cloud" />
        <Rack className="holo-rack" />
      </div>
    </HoloPanel>
  )
}

export function MedallionPanel(p: { style?: CSSProperties; className?: string }) {
  const item = (tone: 'bronze' | 'silver' | 'gold', label: string, color: string) => (
    <div className="flex flex-col items-center" style={{ gap: '1cqw' }}>
      <div className="relative holo-coin">
        <Cylinder tone={tone} h={14} className="absolute inset-x-0 bottom-[44%] w-full" />
        <Cylinder tone={tone} h={14} className="absolute inset-x-0 bottom-[22%] w-full" />
        <Cylinder tone={tone} h={14} className="absolute inset-x-0 bottom-0 w-full" />
      </div>
      <span className="font-display" style={{ fontSize: '6.6cqw', fontWeight: 600, color, textShadow: `0 0 10px ${color}` }}>{label}</span>
    </div>
  )
  return (
    <HoloPanel title="Medallion Architecture" {...p}>
      <div className="flex items-end justify-between" style={{ marginTop: '5cqw' }}>
        {item('bronze', 'Bronze', '#ffd0a6')}{arrow}{item('silver', 'Silver', '#e6eeff')}{arrow}{item('gold', 'Gold', '#ffe27a')}
      </div>
    </HoloPanel>
  )
}
