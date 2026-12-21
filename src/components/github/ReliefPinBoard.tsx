import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  previewDays,
  previewMonthTicks,
  previewStats,
  type ContributionDay,
} from '../../data/githubPreview'

const LEVEL_COLORS = [
  'rgba(11, 12, 14, 0.05)',
  'rgba(11, 12, 14, 0.19)',
  'rgba(11, 12, 14, 0.40)',
  'rgba(11, 12, 14, 0.68)',
  'rgba(11, 12, 14, 0.96)',
]

export function ReliefPinBoard() {
  const boardRef = useRef<HTMLDivElement>(null)
  const pinRefs = useRef<Array<HTMLButtonElement | null>>([])
  const rafRef = useRef(0)
  const [hovered, setHovered] = useState<ContributionDay | null>(null)
  const [sweeping, setSweeping] = useState(true)

  const runSweep = () => {
    setSweeping(true)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setSweeping(false))
    })
  }

  useEffect(() => {
    runSweep()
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
    const pins = pinRefs.current

    for (let i = 0; i < pins.length; i += 1) {
      const pin = pins[i]
      if (!pin) continue
      const pr = pin.getBoundingClientRect()
      const cx = pr.left + pr.width / 2
      const cy = pr.top + pr.height / 2
      const dist = Math.hypot(clientX - cx, clientY - cy)

      if (dist < radius && clientX >= rect.left - radius && clientX <= rect.right + radius) {
        const falloff = Math.pow(1 - dist / radius, 1.8)
        pin.style.setProperty('--lift', falloff.toFixed(3))
      } else if (pin.style.getPropertyValue('--lift')) {
        pin.style.removeProperty('--lift')
      }
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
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
    <section id="opt-relief" className="ghl-section" aria-labelledby="relief-title">
      <div className="ghl-section-head">
        <div>
          <p className="eyebrow ghl-section-kicker">
            <span className="ghl-tag">02</span>
            <span>Tactile relief pin-board</span>
          </p>
          <h2 id="relief-title" className="ghl-section-title">
            Pressed into <span className="title-dim">the paper.</span>
          </h2>
          <p className="ghl-section-desc">
            A Braun-inspired mechanical surface where every day is a raised peg. Sweep your
            cursor over the grid to send a magnetic elevation ripple right before the water
            footer.
          </p>
        </div>

        <button type="button" className="ghl-replay" onClick={runSweep}>
          <span aria-hidden="true">↻</span> Replay sweep
        </button>
      </div>

      <div className="ghl-stage">
        <div className="relief-scroll">
          <div className="relief-inner">
            <div className="relief-months" aria-hidden="true">
              {previewMonthTicks.map((tick) => (
                <span
                  key={`${tick.label}-${tick.weekIndex}`}
                  className="relief-month-label"
                  style={{ left: `${(tick.weekIndex / 52) * 100}%` }}
                >
                  {tick.label}
                </span>
              ))}
            </div>

            <div
              ref={boardRef}
              className={`relief-board${sweeping ? ' is-sweeping' : ''}`}
              onPointerMove={handlePointerMove}
              onPointerLeave={clearRipple}
              role="group"
              aria-label={`Contribution relief grid: ${previewStats.total} commits in the past year`}
            >
              {previewDays.map((day, idx) => (
                <button
                  key={day.date}
                  ref={(el) => {
                    pinRefs.current[idx] = el
                  }}
                  type="button"
                  className={`relief-pin${hovered?.date === day.date ? ' is-active' : ''}`}
                  data-level={day.level}
                  style={
                    {
                      '--sweep-delay': `${day.weekIndex * 14 + day.dayIndex * 10}ms`,
                    } as CSSProperties
                  }
                  aria-label={`${day.count} commits on ${day.label}`}
                  onPointerEnter={() => setHovered(day)}
                  onFocus={() => setHovered(day)}
                  onBlur={() => setHovered(null)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="ghl-readout">
          <span className="ghl-readout-primary">
            {hovered
              ? `${hovered.count} ${hovered.count === 1 ? 'commit' : 'commits'} · ${hovered.label} · W${String(hovered.weekIndex + 1).padStart(2, '0')} D${hovered.dayIndex + 1}`
              : 'Move across the pins to feel the ripple'}
          </span>
          <span className="ghl-readout-meta">
            <span>{previewStats.activeDays} active days</span>
            <span className="ghl-legend" aria-hidden="true">
              <span>Less</span>
              {LEVEL_COLORS.map((bg, i) => (
                <span key={i} className="ghl-legend-sw" style={{ background: bg }} />
              ))}
              <span>More</span>
            </span>
          </span>
        </div>
      </div>
    </section>
  )
}
