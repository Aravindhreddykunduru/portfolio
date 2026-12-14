import Lenis from 'lenis'
import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { About, Experience } from './components/Story'
import { Education, Contact } from './components/Closing'
import HeroSection from './hero/HeroSection'
import Loader from './components/Loader'
import Nav from './components/Nav'
import { Ecosystem, Flow, Oasis, Veda } from './components/Projects'
import Skills from './components/Skills'
import { hasWebGL, prefersReducedMotion } from './lib/env'
import { setLenis } from './lib/scroll'
import { useStore } from './lib/store'

const World = lazy(() => import('./scenes/World'))
const AWSIntroSequence = lazy(() => import('./intro/AWSIntroSequence'))

/** If anything in the intro throws (shader, WebGL, lazy chunk), drop it and show the hero instead of a blank page. */
class IntroBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { useStore.getState().endIntro() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function App() {
  const webgl = useStore((s) => s.webgl)
  const intro = useStore((s) => s.intro)
  const introKey = useStore((s) => s.introKey)
  useEffect(() => {
    const st = useStore.getState()
    if (!hasWebGL()) {
      st.setWebgl(false)
      st.setReady(true)
    }
    // Never let the loader hold the content hostage.
    const t = setTimeout(() => useStore.getState().setReady(true), 6000)
    let lenis: Lenis | null = null
    let raf = 0
    if (!prefersReducedMotion()) {
      lenis = new Lenis({ lerp: 0.18, wheelMultiplier: 1 })
      setLenis(lenis)
      lenis.on('scroll', ScrollTrigger.update)
      const loop = (time: number) => {
        lenis?.raf(time)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    }
    return () => {
      clearTimeout(t)
      cancelAnimationFrame(raf)
      lenis?.destroy()
      setLenis(null)
    }
  }, [])

  // Without WebGL, sections can't be tracked by the camera rig — track them with the DOM.
  useEffect(() => {
    if (webgl) return
    const ids = ['top', 'about', 'experience', 'skills', 'ecosystem', 'oasis', 'veda', 'flow', 'education', 'contact']
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && useStore.getState().setSection(e.target.id)), { rootMargin: '-45% 0px -45% 0px' })
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [webgl])

  return (
    <>
      <a href="#about" className="sr-only-focus fixed left-4 top-4 z-[100] rounded bg-cyan-300 px-4 py-2 text-black">Skip to content</a>
      {webgl ? (
        <Suspense fallback={<div className="noscript-bg" />}>
          <World />
        </Suspense>
      ) : (
        <div className="noscript-bg" aria-hidden="true" />
      )}
      <Nav />
      <Loader />
      {intro === 'playing' && webgl && (
        <IntroBoundary key={introKey}>
          <Suspense fallback={<div className="fixed inset-0 z-[80] bg-[#02030a]" />}>
            <AWSIntroSequence onReveal={() => useStore.getState().setReveal(true)} onEnd={() => useStore.getState().endIntro()} />
          </Suspense>
        </IntroBoundary>
      )}
      <main>
        <HeroSection />
        <About />
        <Experience />
        <Skills />
        <Ecosystem />
        <Oasis />
        <Veda />
        <Flow />
        <Education />
        <Contact />
      </main>
    </>
  )
}
