/**
 * Shared scrolling. Lenis is initialized once at the app root; route changes,
 * nav links and the footer's back-to-top all use the same instance.
 */
import type Lenis from 'lenis'
import type { MouseEvent } from 'react'

let instance: Lenis | null = null

export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined') return () => {}
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  let lenis: Lenis | null = null
  let frame = 0
  let cancelled = false

  void import('lenis').then(({ default: LenisClass }) => {
    if (cancelled) return
    lenis = new LenisClass({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.4,
    })
    instance = lenis

    const loop = (time: number) => {
      lenis?.raf(time)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
  })

  return () => {
    cancelled = true
    cancelAnimationFrame(frame)
    if (instance === lenis) instance = null
    lenis?.destroy()
  }
}

export function scrollToTop(options?: { immediate?: boolean }) {
  if (instance) {
    instance.scrollTo(0, { immediate: options?.immediate })
    return
  }

  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({
    top: 0,
    behavior: reduce || options?.immediate ? 'auto' : 'smooth',
  })
}

export function scrollToElement(target: HTMLElement, offset = 0) {
  if (instance) {
    instance.scrollTo(target, { offset })
    return
  }
  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/**
 * In-page section links scroll without writing the hash into the URL, so
 * reloading the page always starts at the top instead of jumping back to
 * whichever section was last clicked.
 */
export function sectionClick(event: MouseEvent<HTMLAnchorElement>) {
  const href = event.currentTarget.getAttribute('href')
  if (!href || !href.startsWith('#')) return

  const target = document.getElementById(href.slice(1))
  if (!target) return

  event.preventDefault()
  scrollToElement(target, -92)
}
