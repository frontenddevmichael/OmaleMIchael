import { useEffect, useRef, type CSSProperties } from 'react'
import { timeline, type TimelineEntry } from '../data/content'
import { Book, Briefcase, IconSketch } from './Decor'
import { ExpArt } from './ExpArt'
import { LetterReveal } from './LetterReveal'

type YearGroup = {
  when: string
  entries: TimelineEntry[]
  current: boolean
}

const years = timeline.reduce<YearGroup[]>((groups, entry) => {
  const last = groups[groups.length - 1]

  if (last && last.when === entry.when) {
    last.entries.push(entry)
    last.current = last.current || Boolean(entry.current)
  } else {
    groups.push({
      when: entry.when,
      entries: [entry],
      current: Boolean(entry.current),
    })
  }

  return groups
}, [])

const YEAR_META: Record<string, { stage: string; headline: string }> = {
  '2024': { stage: 'Foundations', headline: 'Learning the craft.' },
  '2025': { stage: 'Studio', headline: 'Building a studio.' },
  '2026': { stage: 'Security', headline: 'Leaning into security.' },
}

function metaFor(group: YearGroup) {
  return YEAR_META[group.when] ?? { stage: 'Timeline', headline: group.when }
}

/* ---------- drafting route, measured from the real stations ---------- */

const SVG_NS = 'http://www.w3.org/2000/svg'

type Pt = { x: number; y: number }

type RouteGeometry = {
  centerPath: SVGPathElement
  totalLen: number
  inkPath: SVGPathElement
  inkLen: number
  nodes: SVGGElement[]
  stationFractions: number[]
}

/** Three soft echoes behind the travel marker: [lag in px, resting opacity]. */
const PUCK_ECHOES: Array<{ lag: number; alpha: number; className: string }> = [
  { lag: 32, alpha: 0.16, className: 'exp-puck--far' },
  { lag: 16, alpha: 0.3, className: 'exp-puck--near' },
  { lag: 0, alpha: 1, className: 'exp-puck--head' },
]

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag)
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, String(value))
  }
  return node
}

/** A rectilinear path with soft rounded elbows, like a circuit trace. */
function roundedTraceD(points: Pt[], radius: number): string {
  const filtered: Pt[] = []
  for (const point of points) {
    const last = filtered[filtered.length - 1]
    if (!last || Math.hypot(point.x - last.x, point.y - last.y) > 0.5) filtered.push(point)
  }
  if (filtered.length < 2) return ''

  const first = filtered[0]!
  let d = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`

  for (let i = 1; i < filtered.length - 1; i++) {
    const prev = filtered[i - 1]!
    const cur = filtered[i]!
    const next = filtered[i + 1]!
    const v1x = prev.x - cur.x
    const v1y = prev.y - cur.y
    const v2x = next.x - cur.x
    const v2y = next.y - cur.y
    const len1 = Math.hypot(v1x, v1y) || 1
    const len2 = Math.hypot(v2x, v2y) || 1
    const r = Math.min(radius, len1 / 2, len2 / 2)
    const beforeX = cur.x + (v1x / len1) * r
    const beforeY = cur.y + (v1y / len1) * r
    const afterX = cur.x + (v2x / len2) * r
    const afterY = cur.y + (v2y / len2) * r
    d += ` L ${beforeX.toFixed(1)} ${beforeY.toFixed(1)}`
    d += ` Q ${cur.x.toFixed(1)} ${cur.y.toFixed(1)} ${afterX.toFixed(1)} ${afterY.toFixed(1)}`
  }

  const last = filtered[filtered.length - 1]!
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`
  return d
}

function buildRoute(
  track: HTMLElement,
  roadSvg: SVGSVGElement,
  roadLayer: SVGGElement,
  stations: HTMLElement[],
): RouteGeometry | null {
  const trackRect = track.getBoundingClientRect()
  if (trackRect.width <= 0 || trackRect.height <= 0 || stations.length === 0) return null

  const isDesktop = window.innerWidth >= 1024
  const stationPts: Pt[] = stations.map((station) => {
    const rect = station.getBoundingClientRect()
    return {
      x: rect.left + rect.width / 2 - trackRect.left,
      y: rect.top + rect.height / 2 - trackRect.top,
    }
  })

  const firstStation = stationPts[0]!
  const lastStation = stationPts[stationPts.length - 1]!
  const centreX = isDesktop ? trackRect.width / 2 : firstStation.x
  const startPt: Pt = { x: centreX, y: isDesktop ? 18 : 8 }
  const endPt: Pt = {
    x: centreX,
    y: Math.max(trackRect.height - 20, lastStation.y + (isDesktop ? 62 : 46)),
  }

  // Stair-step between stations: descend, slide sideways, descend through the node.
  const waypoints: Pt[] = [startPt]
  let anchor: Pt = startPt
  stationPts.forEach((stationPt, index) => {
    const gap = stationPt.y - anchor.y
    const doglegY = anchor.y + gap * (index === 0 ? 0.4 : 0.46)
    if (Math.abs(stationPt.x - anchor.x) > 2) {
      waypoints.push({ x: anchor.x, y: doglegY })
      waypoints.push({ x: stationPt.x, y: doglegY })
    }
    waypoints.push({ x: stationPt.x, y: stationPt.y })
    anchor = { x: stationPt.x, y: stationPt.y }
  })
  const endDoglegY = anchor.y + (endPt.y - anchor.y) * 0.44
  if (Math.abs(endPt.x - anchor.x) > 2) {
    waypoints.push({ x: anchor.x, y: endDoglegY })
    waypoints.push({ x: endPt.x, y: endDoglegY })
  }
  waypoints.push(endPt)

  roadSvg.setAttribute('viewBox', `0 0 ${trackRect.width.toFixed(0)} ${trackRect.height.toFixed(0)}`)
  roadLayer.replaceChildren()

  const traceD = roundedTraceD(waypoints, isDesktop ? 18 : 11)
  const centerPath = svgEl('path', { d: traceD, fill: 'none', stroke: 'none' })
  roadLayer.appendChild(centerPath)

  const totalLen = centerPath.getTotalLength()
  if (!Number.isFinite(totalLen) || totalLen <= 1) return null

  // The route ahead is a light dotted trace; ink draws over it as you scroll.
  roadLayer.appendChild(svgEl('path', { class: 'exp-trace-ghost', d: traceD }))
  const inkPath = svgEl('path', { class: 'exp-trace-ink', d: traceD })
  roadLayer.appendChild(inkPath)
  const inkLen = inkPath.getTotalLength()
  inkPath.style.strokeDasharray = `${inkLen}`
  inkPath.style.strokeDashoffset = `${inkLen}`

  // survey ticks on straight vertical stretches + little registration marks
  const decor = svgEl('g', { class: 'exp-trace-decor' })
  const stationFractions: number[] = []
  for (const stationPt of stationPts) {
    let bestDist = 0
    let bestError = Infinity
    for (let k = 0; k <= 200; k++) {
      const dist = (k / 200) * totalLen
      const sample = centerPath.getPointAtLength(dist)
      const error = Math.hypot(sample.x - stationPt.x, sample.y - stationPt.y)
      if (error < bestError) {
        bestError = error
        bestDist = dist
      }
    }
    stationFractions.push(bestDist / totalLen)
  }

  const tickCount = isDesktop ? 26 : 18
  for (let index = 1; index < tickCount; index++) {
    const dist = (index / tickCount) * totalLen
    const nearestStation = stationFractions.reduce(
      (min, fraction) => Math.min(min, Math.abs(fraction * totalLen - dist)),
      Infinity,
    )
    if (nearestStation < 28) continue
    const point = centerPath.getPointAtLength(dist)
    const next = centerPath.getPointAtLength(Math.min(totalLen, dist + 2))
    const dx = next.x - point.x
    const dy = next.y - point.y
    const len = Math.hypot(dx, dy) || 1
    const ux = dx / len
    const uy = dy / len
    if (Math.abs(uy) < 0.92) continue
    const nx = -uy
    const ny = ux
    const reach = index % 2 === 0 ? 4.5 : 3
    decor.appendChild(
      svgEl('path', {
        class: 'exp-trace-tick',
        d: `M ${(point.x + nx * 7).toFixed(1)} ${(point.y + ny * 7).toFixed(1)} L ${(point.x + nx * (7 + reach)).toFixed(1)} ${(point.y + ny * (7 + reach)).toFixed(1)}`,
      }),
    )
  }

  // little plus marks beside a couple of horizontal runs
  ;[0.27, 0.58, 0.82].forEach((fraction, index) => {
    const dist = fraction * totalLen
    const point = centerPath.getPointAtLength(dist)
    const next = centerPath.getPointAtLength(Math.min(totalLen, dist + 2))
    const dx = next.x - point.x
    const dy = next.y - point.y
    const len = Math.hypot(dx, dy) || 1
    const side = index % 2 === 0 ? 1 : -1
    const nx = -dy / len
    const ny = dx / len
    if (Math.abs(dy / len) > 0.7) return
    const cx = point.x + nx * side * (isDesktop ? 20 : 13)
    const cy = point.y + ny * side * (isDesktop ? 20 : 13)
    decor.appendChild(
      svgEl('path', {
        class: 'exp-trace-tick',
        d: `M ${(cx - 3).toFixed(1)} ${cy.toFixed(1)} L ${(cx + 3).toFixed(1)} ${cy.toFixed(1)} M ${cx.toFixed(1)} ${(cy - 3).toFixed(1)} L ${cx.toFixed(1)} ${(cy + 3).toFixed(1)}`,
      }),
    )
  })
  roadLayer.appendChild(decor)

  // station nodes + numbered tags
  const nodes: SVGGElement[] = []
  stations.forEach((station, index) => {
    const onRoute = centerPath.getPointAtLength(stationFractions[index]! * totalLen)
    const node = svgEl('g', {
      class: 'exp-node',
      'data-route-node': String(index),
      transform: `translate(${onRoute.x.toFixed(1)} ${onRoute.y.toFixed(1)})`,
    })
    const haloR = isDesktop ? 13 : 9
    node.appendChild(svgEl('circle', { class: 'exp-node-halo', r: haloR }))
    const diamond = svgEl('rect', {
      class: 'exp-node-diamond',
      x: '-4.4',
      y: '-4.4',
      width: '8.8',
      height: '8.8',
      rx: '1.2',
    })
    diamond.setAttribute('transform', 'rotate(45)')
    node.appendChild(diamond)
    node.appendChild(svgEl('circle', { class: 'exp-node-dot', r: isDesktop ? '2.7' : '2' }))

    if (isDesktop) {
      const side = onRoute.x <= trackRect.width / 2 ? 1 : -1
      const tagW = 26
      const tagH = 16
      const leader = side > 0 ? 15 : -15
      const boxX = side > 0 ? 25 : -25 - tagW
      const centreOfTag = boxX + tagW / 2
      node.appendChild(
        svgEl('path', {
          class: 'exp-node-leader',
          d: `M ${leader} 0 L ${side > 0 ? 25 : -25} 0`,
        }),
      )
      node.appendChild(
        svgEl('rect', {
          class: 'exp-node-tag',
          x: boxX,
          y: -tagH / 2,
          width: tagW,
          height: tagH,
          rx: '1.5',
        }),
      )
      const label = svgEl('text', {
        class: 'exp-node-num',
        x: centreOfTag,
        y: 3.5,
        'text-anchor': 'middle',
      })
      label.textContent = station.dataset.stepNum ?? `0${index + 1}`
      node.appendChild(label)
    }

    roadLayer.appendChild(node)
    nodes.push(node)
  })

  // start and end caps + mono labels
  const caps = svgEl('g', { class: 'exp-route-caps' })
  caps.appendChild(
    svgEl('circle', { class: 'exp-route-cap', cx: startPt.x.toFixed(1), cy: startPt.y.toFixed(1), r: '3' }),
  )
  caps.appendChild(
    svgEl('circle', { class: 'exp-route-cap', cx: endPt.x.toFixed(1), cy: endPt.y.toFixed(1), r: '3' }),
  )
  caps.appendChild(
    svgEl('path', {
      class: 'exp-route-cap-line',
      d: `M ${(endPt.x - 10).toFixed(1)} ${(endPt.y + 9).toFixed(1)} Q ${endPt.x.toFixed(1)} ${(endPt.y + 11).toFixed(1)} ${(endPt.x + 10).toFixed(1)} ${(endPt.y + 9).toFixed(1)}`,
    }),
  )
  if (isDesktop) {
    const startLabel = svgEl('text', {
      class: 'exp-route-label',
      x: (startPt.x + 14).toFixed(1),
      y: (startPt.y + 4).toFixed(1),
    })
    startLabel.textContent = 'START'
    caps.appendChild(startLabel)
    const endLabel = svgEl('text', {
      class: 'exp-route-label',
      x: (endPt.x - 14).toFixed(1),
      y: (endPt.y + 4).toFixed(1),
      'text-anchor': 'end',
    })
    endLabel.textContent = 'NOW'
    caps.appendChild(endLabel)
  }
  roadLayer.appendChild(caps)

  return { centerPath, totalLen, inkPath, inkLen, nodes, stationFractions }
}

function RoutePuck() {
  return (
    <svg className="exp-puck-svg exp-nib-svg" viewBox="0 0 44 44" fill="none" aria-hidden="true" focusable="false">
      {/* soft ink halo behind the nib */}
      <circle className="exp-puck-halo" cx="22" cy="22" r="15" />
      {/* classic drafting fountain nib pointing in direction of travel (up = -Y) */}
      <g className="exp-nib-body">
        {/* collar / ferrule */}
        <path className="exp-nib-collar" d="M16.5 31.5 H27.5 L26 26 H18 Z" />
        {/* split nib wings */}
        <path
          className="exp-nib-blade"
          d="M17.8 26 L14.5 19.5 L22 5.5 L29.5 19.5 L26.2 26 Z"
        />
        {/* center ink slit */}
        <path className="exp-nib-slit" d="M22 6.5 V18.5" />
        {/* breather hole */}
        <circle className="exp-nib-hole" cx="22" cy="20" r="2.1" />
        {/* wet ink bead right at the tip */}
        <circle className="exp-nib-drop" cx="22" cy="5.5" r="1.8" />
      </g>
    </svg>
  )
}

export function Experience() {
  const trackRef = useRef<HTMLDivElement>(null)
  const roadSvgRef = useRef<SVGSVGElement>(null)
  const roadLayerRef = useRef<SVGGElement>(null)
  const stepRefs = useRef<Array<HTMLLIElement | null>>([])
  const stationRefs = useRef<Array<HTMLDivElement | null>>([])
  const echoRefs = useRef<Array<HTMLSpanElement | null>>([])

  useEffect(() => {
    const track = trackRef.current
    const roadSvg = roadSvgRef.current
    const roadLayer = roadLayerRef.current
    if (!track || !roadSvg || !roadLayer) return

    const stations = stationRefs.current.filter((el): el is HTMLDivElement => el !== null)
    const steps = stepRefs.current.filter((el): el is HTMLLIElement => el !== null)
    const echoes = echoRefs.current.filter((el): el is HTMLSpanElement => el !== null)
    if (stations.length !== years.length || steps.length !== years.length) return

    const hasMotion = document.documentElement.classList.contains('has-motion')
    let route: RouteGeometry | null = buildRoute(track, roadSvg, roadLayer, stations)
    const lead = 0.085
    let queued = false
    let frame = 0

    const update = () => {
      queued = false
      frame = 0
      const rect = track.getBoundingClientRect()
      if (rect.height <= 0) return
      if (!route) route = buildRoute(track, roadSvg, roadLayer, stations)

      const vh = window.innerHeight || 1
      const anchor = vh * 0.58
      const progress = hasMotion ? clamp01((anchor - rect.top) / rect.height) : 1

      if (route) {
        track.classList.add('has-route')
        const dist = progress * route.totalLen

        echoes.forEach((marker, index) => {
          const echo = PUCK_ECHOES[index] ?? PUCK_ECHOES[PUCK_ECHOES.length - 1]!
          const echoDist = Math.max(0, dist - echo.lag)
          const point = route!.centerPath.getPointAtLength(echoDist)
          const ahead = route!.centerPath.getPointAtLength(Math.min(route!.totalLen, echoDist + 3))
          // Head nib points directly forward along the path, leaving the ink line behind its tip
          const angle =
            Math.atan2(ahead.y - point.y, ahead.x - point.x) * (180 / Math.PI) + 90
          const visible = echo.lag === 0 || dist > echo.lag + 2
          marker.style.transform = `translate3d(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(2)}deg)`
          marker.style.opacity = visible ? String(echo.alpha) : '0'
        })

        route.inkPath.style.strokeDashoffset = `${(route.inkLen * (1 - progress)).toFixed(1)}`
      }

      let currentIndex = -1
      steps.forEach((step, index) => {
        const stationFraction = route?.stationFractions[index] ?? (index + 0.5) / steps.length
        const start = Math.max(0, stationFraction - lead)
        const end = Math.min(1, stationFraction + lead)
        const local =
          end > start
            ? clamp01((progress - start) / (end - start))
            : progress >= stationFraction
              ? 1
              : 0
        step.style.setProperty('--tp', local.toFixed(4))
        const reached = progress >= stationFraction - 0.015
        step.classList.toggle('is-reached', reached)
        route?.nodes[index]?.classList.toggle('is-reached', reached)
        if (reached) currentIndex = index
      })

      steps.forEach((step, index) => {
        step.classList.toggle('is-current', index === currentIndex)
        step.classList.toggle('is-past', index < currentIndex)
      })
    }

    const requestUpdate = () => {
      if (queued) return
      queued = true
      frame = requestAnimationFrame(update)
    }

    const rebuild = () => {
      route = buildRoute(track, roadSvg, roadLayer, stations)
      update()
    }

    let resizeFrame = 0
    const requestRebuild = () => {
      if (resizeFrame) return
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0
        rebuild()
      })
    }

    let observer: ResizeObserver | undefined
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(requestRebuild)
      observer.observe(track)
    }
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestRebuild)
    window.addEventListener('load', requestRebuild, { once: true })
    update()

    return () => {
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestRebuild)
      window.removeEventListener('load', requestRebuild)
      observer?.disconnect()
      if (frame) cancelAnimationFrame(frame)
      if (resizeFrame) cancelAnimationFrame(resizeFrame)
      track.classList.remove('has-route')
      roadLayer.replaceChildren()
    }
  }, [])

  return (
    <section id="experience" className="exp" aria-labelledby="exp-title">
      <div className="exp-head">
        <p className="eyebrow exp-eyebrow">Experience</p>
        <LetterReveal
          id="exp-title"
          className="h2 exp-title"
          parts={[{ text: 'Building' }, { text: 'since 2024.', className: 'title-dim' }]}
        />
      </div>

      <div className="exp-track" ref={trackRef}>
        <svg className="exp-road" ref={roadSvgRef} aria-hidden="true" focusable="false">
          <g ref={roadLayerRef} />
        </svg>

        {PUCK_ECHOES.map((echo, index) => (
          <span
            key={echo.className}
            className={`exp-puck ${echo.className}`}
            ref={(el) => {
              echoRefs.current[index] = el
            }}
            aria-hidden="true"
          >
            <RoutePuck />
          </span>
        ))}

        <ol className="exp-steps">
          {years.map((group, index) => {
            const meta = metaFor(group)
            const stepNumber = String(index + 1).padStart(2, '0')

            return (
              <li
                className={`exp-step exp-step--${index + 1}${group.current ? ' is-current-year' : ''}`}
                key={group.when}
                ref={(el) => {
                  stepRefs.current[index] = el
                }}
              >
                <div className="exp-road-col" aria-hidden="true">
                  <div
                    className="exp-station"
                    data-step-num={stepNumber}
                    ref={(el) => {
                      stationRefs.current[index] = el
                    }}
                  />
                </div>

                <div className="exp-copy">
                  <div
                    className="exp-meta exp-fx"
                    style={{ '--a': 0.08, '--b': 0.3 } as CSSProperties}
                  >
                    <span className="exp-stage">{meta.stage}</span>
                    {group.current ? <span className="exp-now">Now</span> : null}
                  </div>

                  <h3
                    className="exp-num exp-fx"
                    style={{ '--a': 0.1, '--b': 0.36 } as CSSProperties}
                  >
                    {group.when}
                  </h3>

                  <p
                    className="exp-headline exp-fx"
                    style={{ '--a': 0.16, '--b': 0.42 } as CSSProperties}
                  >
                    {meta.headline}
                  </p>

                  <ul className="exp-entries">
                    {group.entries.map((entry, entryIndex) => {
                      const start = 0.26 + entryIndex * 0.07
                      return (
                        <li
                          className="exp-entry exp-fx"
                          key={entry.title}
                          style={{ '--a': start, '--b': start + 0.28 } as CSSProperties}
                        >
                          <span className="exp-entry-icon" aria-hidden="true">
                            {entry.kind === 'school' ? (
                              <Book />
                            ) : entry.kind === 'work' ? (
                              <Briefcase />
                            ) : (
                              <IconSketch />
                            )}
                          </span>
                          <span className="exp-entry-body">
                            <span className="exp-entry-title">{entry.title}</span>
                            {entry.detail ? (
                              <span className="exp-entry-detail">{entry.detail}</span>
                            ) : null}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <div
                  className="exp-visual exp-fx"
                  style={{ '--a': 0.2, '--b': 0.52 } as CSSProperties}
                  aria-hidden="true"
                >
                  <ExpArt step={index} />
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
