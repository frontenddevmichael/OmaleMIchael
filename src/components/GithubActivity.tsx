import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { resume } from '../data/content'
import { type ContributionDay } from '../data/githubPreview'
import {
  fetchGithubActivity,
  getFallbackActivity,
  type ActivityData,
} from '../lib/github'
import { ArrowCurve, Sparkle } from './Decor'
import '../styles/github-activity.css'

const LEVEL_COLORS = [
  'rgba(11, 12, 14, 0.11)',
  '#a8e6b4',
  '#4ec96c',
  '#2ea04b',
  '#1b6e34',
]

const WEEK_RULER = [
  { label: 'W01', pct: 0 },
  { label: 'W13', pct: (12 / 51) * 100 },
  { label: 'W26', pct: (25 / 51) * 100 },
  { label: 'W39', pct: (38 / 51) * 100 },
  { label: 'W52', pct: 100 },
]

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

/** Deterministic tiny rotation so each slip feels hand-pinned to the wall. */
function slipTilt(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  const frac = x - Math.floor(x)
  return (frac - 0.5) * 7.2
}

function GitBranchSketch({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <circle cx="16" cy="14" r="5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="16" cy="50" r="5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="48" cy="24" r="5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 19v26" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path
        d="M48 29c0 11-12 12-27 17"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="2.5 3.5"
      />
      <circle cx="16" cy="14" r="1.6" fill="currentColor" />
    </svg>
  )
}

export function GithubActivity() {
  const sectionRef = useRef<HTMLElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const pinRefs = useRef<Array<HTMLButtonElement | null>>([])
  const rafRef = useRef(0)

  const [activity, setActivity] = useState<ActivityData>(() => getFallbackActivity())
  const [hovered, setHovered] = useState<ContributionDay | null>(null)
  const [hasInteracted, setHasInteracted] = useState(false)

  // Fetch live public contributions (zero token needed) with silent fallback
  useEffect(() => {
    let mounted = true
    fetchGithubActivity('frontenddevmichael').then((data) => {
      if (mounted) setActivity(data)
    })
    return () => {
      mounted = false
    }
  }, [])

  // Drive the 4-beat scroll story by writing CSS vars directly on ONLY the few macro
  // story nodes (~8 elements total), never cascading through all 364 .nb-pin buttons.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const connectorLine = el.querySelector<HTMLElement>('.nb-connector-line')
    const connectorPin = el.querySelector<HTMLElement>('.nb-connector-pin')
    const boardWipe = el.querySelector<HTMLElement>('.nb-board-wipe')
    const twinePaths = Array.from(el.querySelectorAll<SVGPathElement>('.nb-twine-path'))
    const beats = Array.from(el.querySelectorAll<HTMLElement>('.nb-beat, .nb-note-beat, .nb-tape-beat'))
    const callout = el.querySelector<HTMLElement>('.nb-callout')

    const applyProgress = (progress: number) => {
      const seg = (a: number, b: number) => clamp01((progress - a) / Math.max(b - a, 0.01))

      if (connectorLine) {
        const p = seg(0, 0.16)
        connectorLine.style.transform = `scaleY(${p.toFixed(3)})`
        connectorLine.style.opacity = (0.2 + p * 0.8).toFixed(3)
      }
      if (connectorPin) {
        const p = seg(0.1, 0.18)
        connectorPin.style.transform = `scale(${(0.35 + p * 0.65).toFixed(3)})`
        connectorPin.style.opacity = p.toFixed(3)
      }

      // Single GPU clip-path wipe reveals all 52 weeks smoothly in one layer
      if (boardWipe) {
        const p = seg(0.16, 0.62)
        const rightInset = ((1 - p) * 100).toFixed(2)
        boardWipe.style.clipPath = `inset(-14px ${rightInset}% -14px -14px)`
        boardWipe.style.opacity = (0.35 + p * 0.65).toFixed(3)
      }

      twinePaths.forEach((path, i) => {
        const [a, b] = i === 0 ? [0.14, 0.34] : i === 1 ? [0.56, 0.76] : [0.66, 0.88]
        const p = seg(a, b)
        path.style.strokeDashoffset = (1 - p).toFixed(3)
        path.style.opacity = p.toFixed(3)
      })

      if (callout) {
        callout.style.setProperty('--co-p', seg(0.38, 0.56).toFixed(3))
      }

      for (const node of beats) {
        const a = Number(node.dataset.a ?? 0)
        const b = Number(node.dataset.b ?? 1)
        const p = seg(a, b)
        node.style.setProperty('--p', p.toFixed(3))
      }
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      applyProgress(1)
      return
    }

    let queued = false
    let frame = 0

    const update = () => {
      queued = false
      frame = 0
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const start = vh * 0.78
      const travel = Math.max(rect.height * 0.92, vh * 0.88)
      applyProgress(clamp01((start - rect.top) / travel))
    }

    const onScroll = () => {
      if (queued) return
      queued = true
      frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  // On narrow viewports, start horizontally scrolled to the most recent weeks
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    if (window.innerWidth < 820 && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = scroller.scrollWidth
    }
  }, [activity.days.length])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const applyRipple = (clientX: number, clientY: number) => {
    const board = boardRef.current
    if (!board) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = board.getBoundingClientRect()
    const radius = 84
    if (clientX < rect.left - radius || clientX > rect.right + radius ||
        clientY < rect.top - radius || clientY > rect.bottom + radius) {
      return
    }

    // Compute approximate grid position instead of calling getBoundingClientRect() 364 times
    const padX = 4
    const padY = 8
    const innerW = Math.max(1, rect.width - padX * 2)
    const innerH = Math.max(1, rect.height - padY * 2)
    const colW = innerW / 52
    const rowH = innerH / 7

    const pins = pinRefs.current
    const hoverCol = (clientX - rect.left - padX) / colW
    const hoverRow = (clientY - rect.top - padY) / rowH
    const colSpan = Math.ceil(radius / colW) + 1
    const rowSpan = Math.ceil(radius / rowH) + 1
    const cMin = Math.max(0, Math.floor(hoverCol - colSpan))
    const cMax = Math.min(51, Math.ceil(hoverCol + colSpan))
    const rMin = Math.max(0, Math.floor(hoverRow - rowSpan))
    const rMax = Math.min(6, Math.ceil(hoverRow + rowSpan))

    for (let i = 0; i < pins.length; i += 1) {
      const pin = pins[i]
      if (!pin) continue
      const col = Math.floor(i / 7)
      const row = i % 7
      if (col < cMin || col > cMax || row < rMin || row > rMax) {
        if (pin.style.getPropertyValue('--lift')) pin.style.removeProperty('--lift')
        continue
      }
      const cx = rect.left + padX + (col + 0.5) * colW
      const cy = rect.top + padY + (row + 0.5) * rowH
      const dist = Math.hypot(clientX - cx, clientY - cy)
      if (dist < radius) {
        const falloff = Math.pow(1 - dist / radius, 1.8)
        pin.style.setProperty('--lift', falloff.toFixed(3))
      } else if (pin.style.getPropertyValue('--lift')) {
        pin.style.removeProperty('--lift')
      }
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!hasInteracted) setHasInteracted(true)
    const { clientX, clientY } = event
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => applyRipple(clientX, clientY))
  }

  const clearRipple = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    for (const pin of pinRefs.current) {
      if (pin) pin.style.removeProperty('--lift')
    }
    setHovered(null)
  }

  return (
    <section
      id="activity"
      ref={sectionRef}
      className="nb"
      aria-labelledby="gha-title"
    >
      {/* Beat 0: Dashed thread drops from Experience's NOW cap into the top pushpin */}
      <div className="nb-connector" aria-hidden="true">
        <span className="nb-connector-line" />
        <span className="nb-connector-pin" />
      </div>

      {/* The whole section IS the studio notice board */}
      <div className="nb-wall">
        {/* Scroll-drawn twine strings connecting pinned notes across the wall */}
        <svg className="nb-twine" viewBox="0 0 1200 720" fill="none" preserveAspectRatio="none" aria-hidden="true">
          <path
            className="nb-twine-path nb-twine-path--top"
            pathLength={1}
            d="M270 112 Q 610 158 955 96"
          />
          <path
            className="nb-twine-path nb-twine-path--low-a"
            pathLength={1}
            d="M210 538 Q 410 595 570 552"
          />
          <path
            className="nb-twine-path nb-twine-path--low-b"
            pathLength={1}
            d="M570 552 Q 800 500 1005 568"
          />
        </svg>

        {/* Quiet corner sketches pinned directly on the wall */}
        <span className="nb-sketch nb-sketch-branch" aria-hidden="true">
          <GitBranchSketch />
        </span>
        <span className="nb-sketch nb-sketch-spark" aria-hidden="true">
          <Sparkle />
        </span>

        {/* Beat 0: Pinned manifesto title slip + source profile scrap */}
        <div className="nb-top">
          <div className="nb-title-slip nb-beat" data-a="0.04" data-b="0.24">
            <span className="nb-tape nb-tape--center" aria-hidden="true" />
            <h2 id="gha-title" className="h2 nb-title">
              Shipping <span className="title-dim">in public.</span>
            </h2>
          </div>

          <a
            className="nb-profile-slip nb-beat"
            href={resume.github}
            target="_blank"
            rel="noreferrer"
            data-a="0.12"
            data-b="0.32"
          >
            <span className="nb-tack nb-tack--corner" aria-hidden="true" />
            <span className="nb-profile-kicker">Source profile</span>
            <span className="nb-profile-handle">
              @frontenddevmichael <span aria-hidden="true">↗</span>
            </span>
          </a>
        </div>

        {/* Beat 1: The pinned 52-week contribution wall populates week-by-week on scroll */}
        <div className="nb-board-area">
          <div
            className={`nb-callout${hasInteracted ? ' is-dismissed' : ''}`}
            aria-hidden="true"
          >
            <span className="nb-callout-text">hover to lift</span>
            <ArrowCurve className="nb-callout-arrow" />
          </div>

          {/* Translucent masking tape presses onto the top corners */}
          <span className="nb-tape nb-tape--l nb-tape-beat" data-a="0.18" data-b="0.3" aria-hidden="true" />
          <span className="nb-tape nb-tape--r nb-tape-beat" data-a="0.24" data-b="0.36" aria-hidden="true" />

          <div className="nb-board-row">
            <div className="nb-weekdays" aria-hidden="true">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>

            <div className="nb-scroll" ref={scrollRef}>
              <div className="nb-inner">
                <div className="nb-months" aria-hidden="true">
                  {activity.monthTicks.map((tick) => (
                    <span
                      key={`${tick.label}-${tick.weekIndex}`}
                      className="nb-month-label"
                      style={{ left: `${(tick.weekIndex / 52) * 100}%` }}
                    >
                      {tick.label}
                    </span>
                  ))}
                </div>

                <div className="nb-board-wipe">
                  <div
                    ref={boardRef}
                    className="nb-board"
                    onPointerMove={handlePointerMove}
                    onPointerLeave={clearRipple}
                    role="group"
                    aria-label={`GitHub contribution notice board: ${activity.total} contributions in the past year`}
                  >
                    {activity.days.map((day, idx) => (
                      <button
                        key={day.date}
                        ref={(el) => {
                          pinRefs.current[idx] = el
                        }}
                        type="button"
                        className={`nb-pin${hovered?.date === day.date ? ' is-active' : ''}`}
                        data-level={day.level}
                        style={{ '--tilt': `${slipTilt(idx + day.count * 3).toFixed(2)}deg` } as CSSProperties}
                        aria-label={`${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${day.label}`}
                        onPointerEnter={() => {
                          if (!hasInteracted) setHasInteracted(true)
                          setHovered(day)
                        }}
                        onFocus={() => setHovered(day)}
                        onBlur={() => setHovered(null)}
                      />
                    ))}
                  </div>
                </div>

                <div className="nb-ruler" aria-hidden="true">
                  {WEEK_RULER.map((mark) => (
                    <span
                      key={mark.label}
                      className="nb-ruler-mark"
                      style={{ left: `${mark.pct}%` }}
                    >
                      <i className="nb-ruler-tick" />
                      <span>{mark.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Beat 2: Casual clipped readout & legend scrap pinned under the bottom edge */}
          <div className="nb-readout-row nb-beat" data-a="0.52" data-b="0.68">
            <span className="nb-readout-live">
              {hovered
                ? `${hovered.count} ${hovered.count === 1 ? 'contribution' : 'contributions'} · ${hovered.label} · W${String(hovered.weekIndex + 1).padStart(2, '0')} D${hovered.dayIndex + 1}`
                : `${activity.total.toLocaleString()} contributions · ${activity.activeDays} active days`}
            </span>

            <span className="nb-legend-scrap">
              <span className="nb-source">
                <i className={`nb-source-dot${activity.isLive ? ' is-live' : ''}`} aria-hidden="true" />
                {activity.isLive ? 'Live' : 'Snapshot'}
              </span>
              <span className="nb-legend" aria-hidden="true">
                <span>Less</span>
                {LEVEL_COLORS.map((bg, i) => (
                  <span key={i} className="nb-legend-sw" style={{ background: bg }} />
                ))}
                <span>More</span>
              </span>
            </span>
          </div>
        </div>

        {/* Beat 3: Four sticky notes drop & swing onto the board one by one */}
        <div className="nb-notes">
          <article className="nb-note nb-note--1 nb-note-beat" data-a="0.58" data-b="0.78">
            <span className="nb-tack" aria-hidden="true" />
            <p className="nb-note-label">Last 52 weeks</p>
            <p className="nb-note-val">{activity.total.toLocaleString()}</p>
            <p className="nb-note-sub">Total contributions</p>
          </article>

          <article className="nb-note nb-note--2 nb-note-beat" data-a="0.65" data-b="0.85">
            <span className="nb-tape nb-tape--note" aria-hidden="true" />
            <p className="nb-note-label">Active days</p>
            <p className="nb-note-val">{activity.activeDays}</p>
            <p className="nb-note-sub">Days with shipped commits</p>
          </article>

          <article className="nb-note nb-note--3 nb-note-beat" data-a="0.72" data-b="0.92">
            <span className="nb-tack" aria-hidden="true" />
            <p className="nb-note-label">Longest streak</p>
            <p className="nb-note-val">{activity.longestStreak}d</p>
            <p className="nb-note-sub">Consecutive run</p>
          </article>

          <article className="nb-note nb-note--4 nb-note-beat" data-a="0.79" data-b="0.98">
            <span className="nb-tape nb-tape--note" aria-hidden="true" />
            <p className="nb-note-label">Peak day</p>
            <p className="nb-note-val">{activity.peakDay.count}</p>
            <p className="nb-note-sub">{activity.peakDay.label}</p>
          </article>
        </div>
      </div>
    </section>
  )
}
