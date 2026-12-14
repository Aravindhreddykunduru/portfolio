import type Lenis from 'lenis'

let lenis: Lenis | null = null
export const setLenis = (l: Lenis | null) => {
  lenis = l
}

/** Smoothly scroll to a section by id. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 0.9, offset: 0 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

/** Jump to the very top without animation. */
export function jumpTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true })
  window.scrollTo(0, 0)
}
