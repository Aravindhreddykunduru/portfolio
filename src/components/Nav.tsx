import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { nav } from '../data/content'
import { scrollToId } from '../lib/scroll'
import { useStore } from '../lib/store'
import ResumeButton from './ResumeButton'

const resumeCls = 'inline-flex items-center gap-2 rounded-full border border-white/45 bg-[#0a1230]/50 px-5 py-2.5 text-[clamp(.9375rem,1vw,1.0625rem)] font-medium text-white backdrop-blur-md transition hover:border-cyan-300 hover:text-cyan-100'

/** Real anchor links (href="#id") that scroll smoothly; active item gets a glowing blue border. */
export default function Nav() {
  const section = useStore((s) => s.section)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const f = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      setProgress(Math.min(1, window.scrollY / max))
      setScrolled(window.scrollY > 40)
    }
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    setOpen(false)
    scrollToId(id)
  }
  const activeId = ({ ecosystem: 'oasis', flow: 'veda' } as Record<string, string>)[section] ?? section
  const glow = { border: '1px solid #4d8dff', boxShadow: '0 0 16px rgba(60,125,255,.8), inset 0 0 12px rgba(60,125,255,.4)', background: 'rgba(20,55,150,.28)' }

  return (
    <>
      <header data-ui className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? 'border-b border-white/10 bg-[#02030a]/75 backdrop-blur-xl' : 'border-b border-transparent'}`}>
        <nav aria-label="Primary" className="relative mx-auto flex h-[72px] max-w-[1700px] items-center justify-between gap-4 px-5 lg:px-[3.3vw]">
          <a href="#top" onClick={(e) => go(e, 'top')} className="flex items-center gap-3" aria-label="Aravindhreddy Kunduru — home">
            <span className="font-display text-[30px] font-extrabold italic leading-none tracking-tight" style={{ background: 'linear-gradient(120deg,#3b82ff,#9a7cff)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 8px rgba(80,140,255,.6))' }}>AK</span>
            <span className="hidden text-[clamp(1rem,1.1vw,1.125rem)] font-medium text-white sm:inline">Aravindhreddy Kunduru</span>
          </a>
          <ul className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={(e) => go(e, n.id)} aria-current={activeId === n.id ? 'true' : undefined} style={activeId === n.id ? glow : { border: '1px solid transparent' }} className={`block rounded-full px-[clamp(12px,1.1vw,18px)] py-2 text-[clamp(.9375rem,1vw,1.0625rem)] font-medium transition-colors ${activeId === n.id ? 'text-white' : 'text-slate-200 hover:text-cyan-200'}`}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4">
            <span className="hidden h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_3px_#38e1ff] lg:block" aria-hidden="true" />
            <span className="hidden lg:inline-flex"><ResumeButton className={resumeCls} /></span>
            <button className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-slate-100 lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          <span className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400" style={{ width: `${progress * 100}%` }} aria-hidden="true" />
        </nav>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div data-ui initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-[#02030a]/90 backdrop-blur-xl lg:hidden">
            <ul className="flex h-full flex-col justify-center gap-1 px-8 pt-16">
              {nav.map((n, i) => (
                <motion.li key={n.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <a href={`#${n.id}`} onClick={(e) => go(e, n.id)} className={`font-display block w-full py-2.5 text-left text-3xl font-medium tracking-tight ${activeId === n.id ? 'aurora-text' : 'text-white/80'}`}>{n.label}</a>
                </motion.li>
              ))}
              <li className="pt-5"><ResumeButton className={resumeCls} onDone={() => setOpen(false)} /></li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      <div data-ui className="pointer-events-none fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 xl:flex" aria-hidden="true">
        {nav.map((n) => (
          <span key={n.id} className={`block h-1.5 rounded-full transition-all duration-500 ${activeId === n.id ? 'h-5 w-1.5 bg-cyan-300 shadow-[0_0_12px_#38e1ff]' : 'w-1.5 bg-white/25'}`} />
        ))}
      </div>
    </>
  )
}
