import { ArrowRight, FastForward } from 'lucide-react'
import { useEffect, useState } from 'react'
import { T, stageCaption, tl } from './config'

/** Skip / Continue buttons, stage caption and progress. */
export default function IntroControls({ onSkip, onContinue }: { onSkip: () => void; onContinue: () => void }) {
  const [, force] = useState(0)
  useEffect(() => {
    const id = setInterval(() => force((v) => v + 1), 120)
    return () => clearInterval(id)
  }, [])
  const t = tl.t
  const showContinue = t >= T.continueAt
  return (
    <>
      <div className="absolute right-4 top-4 z-10 md:right-8 md:top-7">
        <button data-ui onClick={onSkip} autoFocus className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium tracking-wide text-white transition hover:border-cyan-300/50 hover:text-cyan-100">
          Skip Intro <FastForward size={15} />
        </button>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 pb-6 md:px-10 md:pb-8">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start gap-4">
          <div className="min-w-0">
            <p className="mono text-[12px] tracking-[0.2em] text-cyan-200 uppercase" aria-live="polite">{stageCaption(t)}</p>
          </div>
          {showContinue && (
            <button data-ui onClick={onContinue} className="pointer-events-auto inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-[#04101f] shadow-[0_0_40px_rgba(56,225,255,.35)] transition hover:scale-[1.03]">
              Continue to Portfolio <ArrowRight size={16} />
            </button>
          )}
        </div>
        <div className="mx-auto mt-4 h-px max-w-[1400px] overflow-hidden bg-white/10" aria-hidden="true">
          <div className="h-full bg-gradient-to-r from-cyan-300 to-violet-400" style={{ width: `${Math.min(100, (t / T.hand0) * 100)}%` }} />
        </div>
      </div>
    </>
  )
}
