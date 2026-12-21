import { useEffect, useMemo, useState } from 'react'
import {
  previewMonthTicks,
  previewStats,
  previewWeeks,
  type ContributionDay,
} from '../../data/githubPreview'

const VIEW_W = 920
const VIEW_H = 330
const PAD_X = 28
const TOP_Y = 38
const BOT_Y = 290

function smoothPath(points: Array<{ x: number; y: number }>) {
  if (points.length < 2) return ''
  let d = `M ${points[0]!.x.toFixed(1)} ${points[0]!.y.toFixed(1)}`
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)]!
    const p1 = points[i]!
    const p2 = points[i + 1]!
    const p3 = points[Math.min(points.length - 1, i + 2)]!
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

export function TopographicTerrain() {
  const [drawing, setDrawing] = useState(true)
  const [activeWeek, setActiveWeek] = useState<number | null>(null)

  const replay = () => {
    setDrawing(true)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setDrawing(false))
    })
  }

  useEffect(() => {
    replay()
  }, [])

  // Build 7 overlapping contour ridges (one per weekday) across all 52 weeks
  const { ridges, weekTotals, weekPeaks } = useMemo(() => {
    const usableW = VIEW_W - PAD_X * 2
    const bandSpacing = (BOT_Y - TOP_Y - 56) / 6

    const totals = previewWeeks.map((week) => week.reduce((s, d) => s + d.count, 0))
    const peaks: ContributionDay[] = previewWeeks.map((week) =>
      week.reduce((best, cur) => (cur.count > best.count ? cur : best), week[0]!),
    )

    const ridgeList = Array.from({ length: 7 }, (_, dayIdx) => {
      const baseLine = TOP_Y + 56 + dayIdx * bandSpacing
      const pts = previewWeeks.map((week, wIdx) => {
        const day = week[dayIdx]!
        const x = PAD_X + (wIdx / 51) * usableW
        // subtle smoothing with neighbors so it looks like a hand-plotted mountain ridge
        const prev = previewWeeks[Math.max(0, wIdx - 1)]?.[dayIdx]?.count ?? day.count
        const next = previewWeeks[Math.min(51, wIdx + 1)]?.[dayIdx]?.count ?? day.count
        const smoothed = prev * 0.2 + day.count * 0.6 + next * 0.2
        const y = baseLine - Math.min(smoothed, 20) * 3.1
        return { x, y }
      })

      const lineD = smoothPath(pts)
      const areaD = `${lineD} L ${pts[pts.length - 1]!.x.toFixed(1)} ${(baseLine + 14).toFixed(1)} L ${pts[0]!.x.toFixed(1)} ${(baseLine + 14).toFixed(1)} Z`

      return { dayIdx, pts, lineD, areaD, baseLine }
    })

    return { ridges: ridgeList, weekTotals: totals, weekPeaks: peaks }
  }, [])

  const handleScrub = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const frac = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
    const idx = Math.round(frac * 51)
    setActiveWeek(idx)
  }

  const caliperX =
    activeWeek === null ? null : PAD_X + (activeWeek / 51) * (VIEW_W - PAD_X * 2)

  return (
    <section id="opt-terrain" className="ghl-section" aria-labelledby="terrain-title">
      <div className="ghl-section-head">
        <div>
          <p className="eyebrow ghl-section-kicker">
            <span className="ghl-tag">03</span>
            <span>Topographic commit terrain</span>
          </p>
          <h2 id="terrain-title" className="ghl-section-title">
            Contour lines of <span className="title-dim">shipped code.</span>
          </h2>
          <p className="ghl-section-desc">
            Seven overlapping SVG ridges—one per weekday—plotted across 52 weeks like the
            hand-drawn sketches in Experience. Drag or hover to scrub the drafting caliper.
          </p>
        </div>

        <button type="button" className="ghl-replay" onClick={replay}>
          <span aria-hidden="true">↻</span> Redraw terrain
        </button>
      </div>

      <div className="ghl-stage">
        <div
          className={`topo-wrap${drawing ? ' is-drawing' : ''}`}
          onPointerMove={handleScrub}
          onPointerDown={handleScrub}
          onPointerLeave={() => setActiveWeek(null)}
        >
          <svg
            className="topo-svg"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="img"
            aria-label={`Topographic commit ridgeline spanning 52 weeks with ${previewStats.total} total commits`}
          >
            {ridges.map((ridge, i) => {
              const strokeOpacity = 0.34 + (i / 6) * 0.66
              return (
                <g key={ridge.dayIdx}>
                  <path className="topo-area" d={ridge.areaD} />
                  <path
                    className="topo-line"
                    pathLength={1}
                    d={ridge.lineD}
                    style={{
                      strokeWidth: 1.05 + (i / 6) * 0.65,
                      opacity: strokeOpacity,
                      transitionDelay: `${i * 80}ms`,
                    }}
                  />
                </g>
              )
            })}

            {previewMonthTicks.map((tick) => {
              const x = PAD_X + (tick.weekIndex / 51) * (VIEW_W - PAD_X * 2)
              return (
                <text key={`${tick.label}-${tick.weekIndex}`} className="topo-month-text" x={x} y={316}>
                  {tick.label}
                </text>
              )
            })}

            {activeWeek !== null && caliperX !== null ? (
              <g>
                <line
                  className="topo-caliper"
                  x1={caliperX}
                  x2={caliperX}
                  y1={16}
                  y2={BOT_Y + 8}
                />
                {ridges.map((ridge) => {
                  const pt = ridge.pts[activeWeek]!
                  return (
                    <circle
                      key={ridge.dayIdx}
                      className="topo-peak-dot"
                      cx={pt.x}
                      cy={pt.y}
                      r={3}
                    />
                  )
                })}
              </g>
            ) : null}
          </svg>
        </div>

        <div className="ghl-readout">
          <span className="ghl-readout-primary">
            {activeWeek !== null
              ? `Week ${String(activeWeek + 1).padStart(2, '0')} · ${weekTotals[activeWeek]} commits · Peak ${weekPeaks[activeWeek]?.label} (${weekPeaks[activeWeek]?.count})`
              : 'Scrub horizontally to move the drafting caliper'}
          </span>
          <span className="ghl-readout-meta">
            <span>Peak day: {previewStats.peakDay.count} commits</span>
            <span>{previewStats.longestStreak}d longest streak</span>
          </span>
        </div>
      </div>
    </section>
  )
}
