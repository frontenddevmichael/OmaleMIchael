import {
  Children,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import './Folder.css'

/* Adapted from the React Bits Folder component for this site:
   same folder silhouette and page behavior, flat CSS material,
   no WebGL glass renderer. */

export type FolderItemObject = {
  title?: string
  description?: string
  image?: string
  alt?: string
  content?: ReactNode
}

export type FolderItem = ReactNode | FolderItemObject

export type FolderProps = {
  items?: FolderItem[]
  children?: ReactNode
  mode?: 'flap' | 'book'
  variant?: 'solid' | 'glass' | 'matte'
  layout?: 'spread' | 'stack' | 'row'
  color?: string
  paperColor?: string
  label?: string
  tabPosition?: 'left' | 'center' | 'right'
  openOn?: 'click' | 'hover'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onItemClick?: (item: FolderItem, index: number) => void
  size?: number
  theme?: 'dark' | 'light'
  className?: string
  style?: CSSProperties
  interactive?: boolean
  frontContent?: ReactNode
}

const DEFAULT_ITEMS: FolderItem[] = [
  { title: 'Brand guidelines' },
  { title: 'Launch plan' },
  { title: 'Moodboard' },
]

const FLAP_REST = [
  { x: 0.16, rise: 0, r: 3 },
  { x: -0.17, rise: 0.05, r: -3.5 },
  { x: 0, rise: 0.1, r: 0.5 },
  { x: 0.25, rise: 0.08, r: 5 },
  { x: -0.25, rise: 0.09, r: -5.5 },
  { x: 0.08, rise: 0.12, r: 1.5 },
]

const BOOK_REST = [
  { x: 0.14, y: -0.004, r: 1.4 },
  { x: 0.115, y: 0.008, r: -1.1 },
  { x: 0.09, y: 0, r: 0.6 },
]

const SPREAD_TURN = [4, -5, 3, -6, 5, -3]
const SPREAD_DROP = [0.03, -0.04, 0.05, -0.02, 0.04, -0.05]

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const measureFolder = (
  book: boolean,
  scale: number,
  labelWidth: number,
  hasLabel: boolean,
  tabPosition: 'left' | 'center' | 'right',
) => {
  const w = (book ? 180 : 224) * scale
  const h = (book ? 232 : 176) * scale
  const tabH = 20 * scale
  const r = 12 * scale
  const shoulder = tabH * 0.75
  const frontTop = book ? tabH : tabH + h * 0.3
  const corners = book ? [0, r, r, 0] : [r, r, r, r]
  const maxTab = w - corners[0]! - corners[1]! - shoulder * 2 - 10 * scale
  const tabW = clamp(
    hasLabel ? labelWidth + 14 * scale + shoulder : w * 0.34,
    Math.min(w * 0.3, maxTab),
    maxTab,
  )
  const tabX =
    tabPosition === 'left'
      ? corners[0]! + 5 * scale + shoulder
      : tabPosition === 'center'
        ? (w - tabW) / 2
        : w - corners[1]! - 5 * scale - shoulder - tabW
  const docW = book ? w * 0.8 : w * 0.54

  return {
    book,
    scale,
    w,
    h,
    tabH,
    r,
    shoulder,
    corners,
    tabW,
    tabX,
    frontTop,
    frontH: tabH + h - frontTop,
    docW,
    docH: docW * (book ? 1.28 : 1.22),
  }
}

const backPath = (g: ReturnType<typeof measureFolder>) => {
  const { w, h, tabX, tabW, tabH, shoulder } = g
  const [tl, tr, br, bl] = g.corners as [number, number, number, number]
  const top = tabH
  const bottom = tabH + h

  return [
    `M 0 ${top + tl}`,
    `Q 0 ${top} ${tl} ${top}`,
    `L ${tabX - shoulder} ${top}`,
    `C ${tabX} ${top} ${tabX} 0 ${tabX + shoulder} 0`,
    `L ${tabX + tabW - shoulder} 0`,
    `C ${tabX + tabW} 0 ${tabX + tabW} ${top} ${tabX + tabW + shoulder} ${top}`,
    `L ${w - tr} ${top}`,
    `Q ${w} ${top} ${w} ${top + tr}`,
    `L ${w} ${bottom - br}`,
    `Q ${w} ${bottom} ${w - br} ${bottom}`,
    `L ${bl} ${bottom}`,
    `Q 0 ${bottom} 0 ${bottom - bl}`,
    'Z',
  ].join(' ')
}

function DocumentCard({ title, description }: { title?: string; description?: string }) {
  return (
    <div className="folder-doc">
      {title ? <span className="folder-doc-title">{title}</span> : <span className="folder-doc-heading" />}
      {description && <span className="folder-doc-text">{description}</span>}
      <span className="folder-doc-line" style={{ width: '92%' }} />
      <span className="folder-doc-line" style={{ width: '84%' }} />
      <span className="folder-doc-line" style={{ width: '88%' }} />
      <span className="folder-doc-block" />
      <span className="folder-doc-line" style={{ width: '80%' }} />
      <span className="folder-doc-line" style={{ width: '62%' }} />
    </div>
  )
}

const isItemObject = (item: FolderItem): item is FolderItemObject =>
  typeof item === 'object' && item !== null && !isValidElement(item) && !Array.isArray(item)

function renderItem(item: FolderItem) {
  if (isValidElement(item)) return item
  if (typeof item === 'string' || typeof item === 'number') {
    return <DocumentCard title={String(item)} />
  }
  if (isItemObject(item)) {
    if (item.image) {
      return (
        <div className="folder-photo">
          <img src={item.image} alt={item.alt ?? item.title ?? ''} draggable={false} />
        </div>
      )
    }
    if (item.content) return item.content
    return <DocumentCard title={item.title} description={item.description} />
  }
  return <DocumentCard />
}

export function Folder({
  items,
  children,
  mode = 'flap',
  variant = 'solid',
  color = '#3d8bff',
  paperColor = '#ffffff',
  label,
  tabPosition = 'right',
  openOn = 'click',
  open,
  defaultOpen = false,
  onOpenChange,
  onItemClick,
  size = 1,
  theme = 'dark',
  className = '',
  style,
  interactive = true,
  frontContent,
}: FolderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLSpanElement>(null)
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const [hover, setHover] = useState(false)
  const [labelWidth, setLabelWidth] = useState(0)

  const controlled = open !== undefined
  const isOpen = controlled ? Boolean(open) : internalOpen
  const wide = isOpen || (openOn === 'hover' && hover)
  const book = mode === 'book'

  const entries = useMemo(() => {
    const custom = Children.toArray(children).filter(isValidElement)
    const source = custom.length ? custom : items ? items : DEFAULT_ITEMS
    return source.slice(0, 6)
  }, [children, items])

  const count = entries.length
  const scale = Math.max(0.3, Number(size) || 1)
  const g = measureFolder(book, scale, labelWidth, Boolean(label), tabPosition)
  const shape = backPath(g)

  useEffect(() => {
    const node = measureRef.current
    if (!node) return

    const measure = () => setLabelWidth(node.offsetWidth)
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [label, scale])

  useEffect(() => setInternalOpen(defaultOpen), [defaultOpen])

  const setWide = (next: boolean) => {
    if (!controlled) setInternalOpen(next)
    onOpenChange?.(next)
  }

  const toggle = () => {
    if (openOn === 'hover') return
    setWide(!isOpen)
  }

  const onStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggle()
      return
    }
    if (event.key === 'Escape' && wide) setWide(false)
  }

  const openSlot = (rank: number) => {
    if (book) {
      const fit = count > 4 ? 0.52 : count > 3 ? 0.6 : 0.7
      const span = count === 2 ? g.w : Math.min(g.w * 1.55, g.w * 0.6 * (count - 1))
      const x = count > 1 ? -span / 2 + (rank * span) / (count - 1) : g.w * 0.5
      return {
        x: g.w / 2 + x,
        y: g.frontTop + g.frontH / 2 + SPREAD_DROP[rank]! * g.h,
        r: SPREAD_TURN[rank] ?? 0,
        s: fit,
      }
    }

    const fit = count > 4 ? 0.52 : count > 3 ? 0.6 : 0.7
    const span = count === 2 ? g.w : Math.min(g.w * 1.55, g.w * 0.6 * (count - 1))
    const x = count > 1 ? -span / 2 + (rank * span) / (count - 1) : 0
    return {
      x: g.w / 2 + x,
      y: g.frontTop + g.frontH / 2 + SPREAD_DROP[rank]! * g.h,
      r: (SPREAD_TURN[rank] ?? 0) * 0.9,
      s: fit,
    }
  }

  const restSlot = (rank: number) => {
    if (book) {
      const offset = BOOK_REST[rank] ?? { x: 0.06, y: 0, r: 0 }
      return {
        x: g.w / 2 + offset.x * g.w,
        y: g.frontTop + g.frontH / 2 + offset.y * g.h,
        r: offset.r,
        s: 1,
      }
    }

    const rest = FLAP_REST[rank] ?? FLAP_REST[FLAP_REST.length - 1]!
    const floor = g.tabH + g.h - 5 * g.scale - g.docH / 2
    return {
      x: g.w / 2 + rest.x * g.w,
      y: floor - rest.rise * g.h,
      r: rest.r,
      s: 1,
    }
  }

  const vars = {
    '--folder-w': `${g.w}px`,
    '--folder-h': `${g.h}px`,
    '--folder-tab-h': `${g.tabH}px`,
    '--folder-front-y': `${g.frontTop}px`,
    '--folder-front-h': `${g.frontH}px`,
    '--folder-r': `${g.r}px`,
    '--folder-front-radius': book ? `0 ${g.r}px ${g.r}px 0` : `${g.r}px`,
    '--folder-doc-w': `${g.docW}px`,
    '--folder-doc-h': `${g.docH}px`,
    '--folder-base': color,
    '--folder-paper': paperColor,
    '--folder-scale': scale,
    '--folder-depth': `${Math.round(Math.max(g.w, g.h) * 5)}px`,
    '--folder-tab-ink': 'rgba(11, 12, 14, 0.72)',
    '--folder-paper-text': '#0b0c0e',
    '--folder-paper-ink': 'rgba(11, 12, 14, 0.16)',
    '--folder-paper-ink-strong': 'rgba(11, 12, 14, 0.32)',
    ...style,
  } as CSSProperties

  const frontTransform = book
    ? `rotateY(${wide ? -155 : 0}deg)`
    : `translateY(${wide ? g.h * 0.055 : 0}px) rotateX(${wide ? -14 : 0}deg)`

  const stageProps = interactive
    ? {
        role: 'button' as const,
        tabIndex: 0,
        'aria-expanded': wide,
        'aria-label': label ? `${label} folder` : 'Folder',
        onClick: toggle,
        onKeyDown: onStageKeyDown,
      }
    : {}

  return (
    <div
      ref={rootRef}
      className={`folder-root${className ? ` ${className}` : ''}`}
      data-mode={book ? 'book' : 'flap'}
      data-variant={variant}
      data-theme={theme}
      data-open={wide ? '' : undefined}
      data-static={interactive ? undefined : ''}
      style={vars}
    >
      <div
        className="folder-stage"
        {...stageProps}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch' && interactive) setHover(true)
        }}
        onPointerLeave={() => setHover(false)}
      >
        <span className="folder-layer folder-ground" aria-hidden="true" />

        <div className="folder-layer folder-back" aria-hidden="true">
          <div className="folder-back-fill" style={{ clipPath: `path('${shape}')` }} />
          <svg className="folder-back-rim" width={g.w} height={g.tabH + g.h}>
            <path className="folder-focus" d={shape} />
          </svg>
          {label && (
            <span className="folder-tab-text" style={{ left: g.tabX, width: g.tabW }}>
              {label}
            </span>
          )}
        </div>

        {entries.map((item, index) => {
          const slot = wide ? openSlot(index) : restSlot(index)
          const z = wide
            ? 50 + Math.round((count - Math.abs(index - (count - 1) / 2)) * 2)
            : 10 + count - index
          const itemInteractive = interactive && wide

          return (
            <div
              key={isValidElement(item) && item.key != null ? item.key : index}
              className="folder-layer folder-item"
              role={itemInteractive ? 'button' : undefined}
              tabIndex={itemInteractive ? 0 : -1}
              onClick={(event) => {
                if (!itemInteractive) return
                event.stopPropagation()
                onItemClick?.(item, index)
              }}
              onKeyDown={(event) => {
                if (!itemInteractive || (event.key !== 'Enter' && event.key !== ' ')) return
                event.preventDefault()
                event.stopPropagation()
                onItemClick?.(item, index)
              }}
              style={{
                zIndex: z,
                transform: `translate(${slot.x}px, ${slot.y}px) rotate(${slot.r}deg) scale(${slot.s}) translate(${-g.docW / 2}px, ${-g.docH / 2}px)`,
              }}
            >
              {renderItem(item)}
            </div>
          )
        })}

        <div
          className="folder-front"
          aria-hidden="true"
          style={{ transform: frontTransform, opacity: wide ? 0.88 : 1 }}
        >
          <div className="folder-face" />
          {frontContent && <div className="folder-front-content">{frontContent}</div>}
        </div>
      </div>

      {label && (
        <span ref={measureRef} className="folder-tab-text folder-measure" aria-hidden="true">
          {label}
        </span>
      )}
    </div>
  )
}

export default Folder
