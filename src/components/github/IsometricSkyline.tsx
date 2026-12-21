import { useEffect, useRef, useState } from 'react'
import { previewDays, previewStats, type ContributionDay } from '../../data/githubPreview'

const LEVEL_COLORS = [
  'rgba(11, 12, 14, 0.05)',
  'rgba(11, 12, 14, 0.19)',
  'rgba(11, 12, 14, 0.40)',
  'rgba(11, 12, 14, 0.68)',
  'rgba(11, 12, 14, 0.96)',
]

// palette for extruded monochrome prisms (light from top-left)
const PRISM_FACES = [
  { top: '#e9e9e5', left: '#d9d9d4', right: '#cbcbc6' }, // 0
  { top: '#d2d3d0', left: '#aeb0b2', right: '#8d9094' }, // 1
  { top: '#a7a9ad', left: '#75787e', right: '#55585e' }, // 2
  { top: '#6d7076', left: '#3e4147', right: '#232529' }, // 3
  { top: '#2c2f34', left: '#16181b', right: '#0b0c0e' }, // 4
]

type ProjectedCol = {
  day: ContributionDay
  cx: number
  cy: number
  topY: number
  tileW: number
  tileH: number
}

function drawIsoPrism(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tw: number,
  th: number,
  h: number,
  level: 0 | 1 | 2 | 3 | 4,
  active: boolean,
) {
  const hw = tw / 2
  const hh = th / 2
  const face = PRISM_FACES[level]!

  // top diamond corners
  const topN = { x, y: y - h - hh }
  const topE = { x: x + hw, y: y - h }
  const topS = { x, y: y - h + hh }
  const topW = { x: x - hw, y: y - h }

  // base corners (only left/right visible)
  const botE = { x: x + hw, y }
  const botS = { x, y: y + hh }
  const botW = { x: x - hw, y }

  if (h > 0.5) {
    // left face
    ctx.beginPath()
    ctx.moveTo(topW.x, topW.y)
    ctx.lineTo(topS.x, topS.y)
    ctx.lineTo(botS.x, botS.y)
    ctx.lineTo(botW.x, botW.y)
    ctx.closePath()
    ctx.fillStyle = active ? '#1f2226' : face.left
    ctx.fill()

    // right face (shadow side)
    ctx.beginPath()
    ctx.moveTo(topS.x, topS.y)
    ctx.lineTo(topE.x, topE.y)
    ctx.lineTo(botE.x, botE.y)
    ctx.lineTo(botS.x, botS.y)
    ctx.closePath()
    ctx.fillStyle = active ? '#0b0c0e' : face.right
    ctx.fill()
  }

  // top face
  ctx.beginPath()
  ctx.moveTo(topN.x, topN.y)
  ctx.lineTo(topE.x, topE.y)
  ctx.lineTo(topS.x, topS.y)
  ctx.lineTo(topW.x, topW.y)
  ctx.closePath()
  ctx.fillStyle = active ? '#0b0c0e' : face.top
  ctx.fill()

  ctx.strokeStyle = active
    ? '#fafaf9'
    : level === 0
      ? 'rgba(11,12,14,0.08)'
      : 'rgba(255,255,255,0.16)'
  ctx.lineWidth = active ? 1.2 : 0.55
  ctx.stroke()
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

export function IsometricSkyline() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hovered, setHovered] = useState<ContributionDay | null>(null)
  const [waveKey, setWaveKey] = useState(0)

  const pointerRef = useRef({ x: -9999, y: -9999, nx: 0, ny: 0, inside: false })
  const colsRef = useRef<ProjectedCol[]>([])
  const activeKeyRef = useRef<string | null>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let startTime = performance.now()
    let tiltX = 0
    let tiltY = 0

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = wrap.getBoundingClientRect()
      width = Math.max(200, rect.width)
      height = Math.max(200, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }

    const render = (now: number) => {
      const elapsed = reduced ? 10 : (now - startTime) / 1000

      // smoothly interpolate subtle pointer tilt
      const targetTx = pointerRef.current.inside ? pointerRef.current.nx : 0
      const targetTy = pointerRef.current.inside ? pointerRef.current.ny : 0
      tiltX += (targetTx - tiltX) * 0.08
      tiltY += (targetTy - tiltY) * 0.08

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Compute isometric tile size to fit 52x7 grid nicely with breathing room
      const span = 52 + 7
      const tileW = Math.min((width * 0.92) / (span * 0.5), 24)
      const tileH = tileW * (0.48 + tiltY * 0.045)
      const hw = tileW / 2
      const hh = tileH / 2
      const maxBarH = Math.min(height * 0.44, 152)

      // center grid in canvas
      const gridMidW = (51 - 6) * hw
      const gridMidH = (51 + 6) * hh
      const originX = width / 2 - gridMidW / 2 + tiltX * 14
      const originY = height * 0.56 - gridMidH / 2 + maxBarH * 0.32 + tiltY * 8

      // soft architectural ground shadow beneath the slab
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(originX, originY - hh + 10)
      ctx.lineTo(originX + 52 * hw, originY + 52 * hh - hh + 10)
      ctx.lineTo(originX + (52 - 7) * hw, originY + (52 + 7) * hh - hh + 10)
      ctx.lineTo(originX - 7 * hw, originY + 7 * hh - hh + 10)
      ctx.closePath()
      ctx.fillStyle = 'rgba(11, 12, 14, 0.05)'
      ctx.filter = 'blur(8px)'
      ctx.fill()
      ctx.restore()

      // hit-test nearest column (only if pointer is inside)
      let hit: ContributionDay | null = null
      if (pointerRef.current.inside && colsRef.current.length > 0) {
        let bestDist = tileW * 0.9
        for (let i = colsRef.current.length - 1; i >= 0; i -= 1) {
          const col = colsRef.current[i]!
          const dy = pointerRef.current.y - col.topY
          const dx = pointerRef.current.x - col.cx
          const dist = Math.hypot(dx, dy * 0.85)
          if (dist < bestDist) {
            bestDist = dist
            hit = col.day
          }
        }
      }

      const nextActiveKey = hit ? hit.date : null
      if (nextActiveKey !== activeKeyRef.current) {
        activeKeyRef.current = nextActiveKey
        setHovered(hit)
      }

      // Draw back-to-front (painter's algorithm: week + day ascending)
      const projected: ProjectedCol[] = []
      const gap = 0.86

      for (const day of previewDays) {
        const w = day.weekIndex
        const d = day.dayIndex
        const cx = originX + (w - d) * hw
        const cy = originY + (w + d) * hh

        // wave grows from oldest week to newest
        const delay = w * 0.022 + d * 0.015
        const t = reduced ? 1 : Math.max(0, Math.min(1, (elapsed - delay) / 0.72))
        const growth = easeOutCubic(t)

        const isActive = day.date === activeKeyRef.current
        const baseHeight = day.count === 0 ? 2 : 6 + (day.count / 22) * maxBarH
        const lift = isActive ? 14 : 0
        const h = baseHeight * growth + lift

        drawIsoPrism(ctx, cx, cy, tileW * gap, tileH * gap, h, day.level, isActive)

        projected.push({
          day,
          cx,
          cy,
          topY: cy - h,
          tileW,
          tileH,
        })
      }

      colsRef.current = projected

      // draw subtle crosshair callout stem above active column
      if (hit) {
        const activeCol = projected.find((c) => c.day.date === hit!.date)
        if (activeCol) {
          ctx.beginPath()
          ctx.moveTo(activeCol.cx, activeCol.topY - tileH * 0.5)
          ctx.lineTo(activeCol.cx, Math.max(18, activeCol.topY - 38))
          ctx.strokeStyle = 'rgba(11, 12, 14, 0.55)'
          ctx.lineWidth = 1
          ctx.setLineDash([2, 3])
          ctx.stroke()
          ctx.setLineDash([])

          ctx.beginPath()
          ctx.arc(activeCol.cx, Math.max(18, activeCol.topY - 38), 2.8, 0, Math.PI * 2)
          ctx.fillStyle = '#0b0c0e'
          ctx.fill()
        }
      }

      raf = requestAnimationFrame(render)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(wrap)
    resize()
    startTime = performance.now()
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [waveKey])

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    pointerRef.current = {
      x,
      y,
      nx: (x / rect.width - 0.5) * 2,
      ny: (y / rect.height - 0.5) * 2,
      inside: true,
    }
  }

  const handleLeave = () => {
    pointerRef.current.inside = false
    activeKeyRef.current = null
    setHovered(null)
  }

  return (
    <section id="opt-skyline" className="ghl-section" aria-labelledby="skyline-title">
      <div className="ghl-section-head">
        <div>
          <p className="eyebrow ghl-section-kicker">
            <span className="ghl-tag">01</span>
            <span>Isometric commit skyline</span>
          </p>
          <h2 id="skyline-title" className="ghl-section-title">
            Your year as <span className="title-dim">architecture.</span>
          </h2>
          <p className="ghl-section-desc">
            52 weeks tilted into a monochrome extruded skyline on Canvas 2D. Move across the
            blocks to inspect any day and tilt the light.
          </p>
        </div>

        <button type="button" className="ghl-replay" onClick={() => setWaveKey((k) => k + 1)}>
          <span aria-hidden="true">↻</span> Replay wave
        </button>
      </div>

      <div className="ghl-stage">
        <div
          className="iso-wrap"
          ref={wrapRef}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
          role="img"
          aria-label={`Isometric contribution skyline showing ${previewStats.total} commits across the past year`}
        >
          <canvas ref={canvasRef} className="iso-canvas" />
        </div>

        <div className="ghl-readout">
          <span className="ghl-readout-primary">
            {hovered
              ? `${hovered.count} ${hovered.count === 1 ? 'commit' : 'commits'} · ${hovered.label} · W${String(hovered.weekIndex + 1).padStart(2, '0')}`
              : 'Hover a column to inspect'}
          </span>
          <span className="ghl-readout-meta">
            <span>{previewStats.total.toLocaleString()} total / yr</span>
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
