import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useActiveSection } from '../lib/hooks'
import { sectionClick } from '../lib/scroll'

const SECTIONS = ['hero', 'projects', 'experience', 'activity', 'contact'] as const

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4.5" />
    </svg>
  )
}

function ProjectsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 7.5h6l2 2h8v9H4z" />
    </svg>
  )
}

function ExperienceIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="3.75" y="7.25" width="16.5" height="12" rx="2.5" />
      <path d="M9 7.25V5.75a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5v1.5M3.75 12.5h16.5" />
    </svg>
  )
}

function ActivityIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </svg>
  )
}

function ContactIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="3.75" y="5.5" width="16.5" height="13" rx="2.75" />
      <path d="m4.75 7.75 6.2 4.6a1.75 1.75 0 0 0 2.1 0l6.2-4.6" />
    </svg>
  )
}

function ResumeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7 3.5h7l4 4v13H7z" />
      <path d="M14 3.5v4h4M10 12h5M10 15.5h5" />
    </svg>
  )
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {open ? (
        <path d="M7 7l10 10M17 7L7 17" />
      ) : (
        <path d="M5.5 9h13M5.5 15h13" />
      )}
    </svg>
  )
}

type NavItem = {
  key: string
  label: string
  icon: ReactNode
  href?: string
  to?: string
  active: boolean
}

const RING_R = 13.5
const RING_C = 2 * Math.PI * RING_R

export function Nav() {
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const activeSection = useActiveSection(SECTIONS)

  const projectsActive =
    pathname.startsWith('/work') || (onHome && activeSection === 'projects')
  const experienceActive = onHome && activeSection === 'experience'
  const activityActive = onHome && activeSection === 'activity'
  const contactActive = onHome && activeSection === 'contact'
  const resumePage = pathname === '/resume'

  const items: NavItem[] = [
    {
      key: 'projects',
      label: 'Projects',
      icon: <ProjectsIcon />,
      href: onHome ? '#projects' : '/#projects',
      active: projectsActive,
    },
    {
      key: 'experience',
      label: 'Experience',
      icon: <ExperienceIcon />,
      href: onHome ? '#experience' : '/#experience',
      active: experienceActive,
    },
    {
      key: 'activity',
      label: 'Shipping',
      icon: <ActivityIcon />,
      href: onHome ? '#activity' : '/#activity',
      active: activityActive,
    },
    {
      key: 'contact',
      label: 'Contact',
      icon: <ContactIcon />,
      href: onHome ? '#contact' : '/#contact',
      active: contactActive,
    },
    {
      key: 'resume',
      label: 'Resume',
      icon: <ResumeIcon />,
      to: '/resume',
      active: resumePage,
    },
  ]

  const [hovered, setHovered] = useState<number | null>(null)
  const [pointerIn, setPointerIn] = useState(false)
  const [atWater, setAtWater] = useState(false)
  const [scrollReveal, setScrollReveal] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [pill, setPill] = useState({ left: 0, width: 0, opacity: 0 })
  const [linksWidth, setLinksWidth] = useState<number | null>(null)

  const navRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const linksRef = useRef<HTMLDivElement>(null)
  const compactRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<Array<HTMLElement | null>>([])
  const ringRef = useRef<SVGCircleElement>(null)
  const leaveTimer = useRef<number | null>(null)

  const activeIndex = items.findIndex((item) => item.active)
  const targetIndex = hovered ?? activeIndex
  const atHero = onHome && (activeSection === 'hero' || activeSection === null)
  const forceExpanded = atHero || atWater || !onHome
  const activeItem = activeIndex >= 0 ? items[activeIndex]! : null
  const activeLabel = activeItem ? activeItem.label : 'Michael'

  // Expanded at hero, footer water, non-home pages, hover/focus, deliberate scroll-up, or manual toggle
  const expanded = forceExpanded || pointerIn || hovered !== null || scrollReveal || menuOpen

  // 60fps scroll-progress ring + smooth scroll-direction reveal (zero React re-renders per frame)
  useEffect(() => {
    let lastY = window.scrollY
    let upAccum = 0
    let downAccum = 0
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      )
      const progress = Math.max(0, Math.min(1, y / maxScroll))

      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = (RING_C * (1 - progress)).toFixed(2)
      }

      const delta = y - lastY
      lastY = y

      if (y < 48) {
        upAccum = 0
        downAccum = 0
        setScrollReveal(false)
        return
      }

      if (delta < -1.5) {
        upAccum += -delta
        downAccum = 0
        if (upAccum > 44) setScrollReveal(true)
      } else if (delta > 1.5) {
        downAccum += delta
        upAccum = 0
        if (downAccum > 30) setScrollReveal(false)
      }
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [pathname])

  // Adaptive polarity: Light Liquid Glass over paper -> Dark Liquid Glass over WebGL water
  useEffect(() => {
    const water = document.querySelector<HTMLElement>('.footer-water')
    if (!water || !('IntersectionObserver' in window)) {
      setAtWater(false)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => setAtWater(Boolean(entry?.isIntersecting)),
      { threshold: 0.08 },
    )
    observer.observe(water)
    return () => observer.disconnect()
  }, [pathname])

  // Escape & outside-tap dismissal
  useEffect(() => {
    if (!menuOpen) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      toggleRef.current?.focus()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current?.contains(event.target as Node)) return
      setMenuOpen(false)
    }

    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [menuOpen])

  const handlePointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return
    if (leaveTimer.current) {
      window.clearTimeout(leaveTimer.current)
      leaveTimer.current = null
    }
    setPointerIn(true)
  }

  const handlePointerLeave = () => {
    if (leaveTimer.current) window.clearTimeout(leaveTimer.current)
    leaveTimer.current = window.setTimeout(() => {
      setPointerIn(false)
      if (!navRef.current?.contains(document.activeElement)) setHovered(null)
    }, 150)
  }

  useEffect(
    () => () => {
      if (leaveTimer.current) window.clearTimeout(leaveTimer.current)
    },
    [],
  )

  // Measure the full links row & compact chip ONCE per state change so there is
  // zero layout-thrashing max-width:0 animation and zero pill chase jitter.
  useLayoutEffect(() => {
    const measure = () => {
      const linksEl = linksRef.current
      const compactEl = compactRef.current
      if (!linksEl) return

      if (expanded) {
        setLinksWidth(linksEl.scrollWidth)
        const item = targetIndex >= 0 ? itemRefs.current[targetIndex] : null
        if (item) {
          setPill({ left: item.offsetLeft, width: item.offsetWidth, opacity: 1 })
        } else {
          setPill((c) => ({ ...c, opacity: 0 }))
        }
      } else if (compactEl) {
        setLinksWidth(compactEl.offsetWidth)
      }
    }

    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [expanded, targetIndex, pathname, activeSection, activeLabel])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div
      ref={navRef}
      className={`nav-wrap${expanded ? ' is-expanded' : ''}${atWater ? ' is-dark' : ''}${menuOpen ? ' is-sheet-open' : ''}`}
    >
      {/* Mobile-only subtle backdrop scrim when action sheet is open */}
      <div
        className="nav-scrim"
        aria-hidden="true"
        onClick={closeMenu}
      />

      {/* Mobile-only Apple Liquid Glass sheet rising above the bottom thumb dock */}
      <div className="nav-sheet" id="nav-mobile-sheet" aria-hidden={!menuOpen}>
        <div className="nav-sheet-head">
          <div className="nav-sheet-id">
            <span className="nav-sheet-name">Michael Omale</span>
            <span className="nav-sheet-role">Frontend &amp; UI/UX</span>
          </div>
          <span className="nav-sheet-status">
            <i className="nav-live-dot" aria-hidden="true" />
            Lagos
          </span>
        </div>

        <div className="nav-sheet-list">
          {items.map((item) =>
            item.to ? (
              <Link
                key={item.key}
                to={item.to}
                className={`nav-sheet-item${item.active ? ' is-active' : ''}`}
                onClick={closeMenu}
              >
                <span className="nav-island-icon">{item.icon}</span>
                <span>{item.label}</span>
                <span className="nav-sheet-trailing" aria-hidden="true">↗</span>
              </Link>
            ) : (
              <a
                key={item.key}
                href={item.href}
                className={`nav-sheet-item${item.active ? ' is-active' : ''}`}
                onClick={(event) => {
                  if (item.href?.startsWith('#')) sectionClick(event)
                  closeMenu()
                }}
              >
                <span className="nav-island-icon">{item.icon}</span>
                <span>{item.label}</span>
                {item.active ? <span className="nav-sheet-check" aria-hidden="true" /> : null}
              </a>
            ),
          )}
        </div>
      </div>

      <nav
        className="nav-island"
        aria-label="Primary"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        {/* Left: Monogram + live scroll progress ring */}
        <a
          href={onHome ? '#hero' : '/'}
          className="nav-brand"
          aria-label={onHome ? 'Back to top' : 'Back to home'}
          onClick={(event) => {
            if (onHome) sectionClick(event)
            closeMenu()
          }}
        >
          <svg className="nav-progress-ring" viewBox="0 0 32 32" aria-hidden="true">
            <circle className="nav-ring-track" cx="16" cy="16" r={RING_R} />
            <circle
              ref={ringRef}
              className="nav-ring-fill"
              cx="16"
              cy="16"
              r={RING_R}
              strokeDasharray={RING_C}
              strokeDashoffset={RING_C}
            />
          </svg>
          <span className="nav-monogram" aria-hidden="true">M</span>
        </a>

        {/* Mobile compact label */}
        <button
          type="button"
          className="nav-mobile-current"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle navigation menu"
        >
          <span className="nav-island-icon">
            {activeItem ? activeItem.icon : <HomeIcon />}
          </span>
          <span>{activeLabel}</span>
        </button>

        {/* Desktop & Tablet morphing center chamber (width transitions smoothly in 1 layer) */}
        <div
          className="nav-chamber"
          style={linksWidth ? ({ width: `${linksWidth}px` } as CSSProperties) : undefined}
        >
          {/* Compact reading pill (shown when collapsed) */}
          <button
            ref={compactRef}
            type="button"
            className="nav-compact-chip"
            tabIndex={expanded ? -1 : 0}
            aria-hidden={expanded}
            onClick={() => setMenuOpen(true)}
          >
            <span className="nav-island-icon">
              {activeItem ? activeItem.icon : <HomeIcon />}
            </span>
            <span>{activeLabel}</span>
          </button>

          {/* Full segmented Liquid Glass links (shown when expanded) */}
          <div
            className="nav-island-links"
            id="nav-island-links"
            ref={linksRef}
            aria-hidden={!expanded}
          >
            <span
              className="nav-island-pill"
              aria-hidden="true"
              style={
                {
                  transform: `translate3d(${pill.left}px, 0, 0)`,
                  width: `${pill.width}px`,
                  opacity: pill.opacity,
                } as CSSProperties
              }
            />

            {items.map((item, index) =>
              item.to ? (
                <Link
                  key={item.key}
                  ref={(node) => {
                    itemRefs.current[index] = node
                  }}
                  to={item.to}
                  tabIndex={expanded ? 0 : -1}
                  className={`nav-island-item${item.active ? ' is-active' : ''}`}
                  aria-current={item.active ? 'page' : undefined}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') setHovered(index)
                  }}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  onClick={closeMenu}
                >
                  <span className="nav-island-icon">{item.icon}</span>
                  <span className="nav-island-label">{item.label}</span>
                </Link>
              ) : (
                <a
                  key={item.key}
                  ref={(node) => {
                    itemRefs.current[index] = node
                  }}
                  href={item.href}
                  tabIndex={expanded ? 0 : -1}
                  className={`nav-island-item${item.active ? ' is-active' : ''}`}
                  aria-current={item.active ? 'location' : undefined}
                  onClick={(event) => {
                    if (item.href?.startsWith('#')) sectionClick(event)
                    closeMenu()
                  }}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') setHovered(index)
                  }}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                >
                  <span className="nav-island-icon">{item.icon}</span>
                  <span className="nav-island-label">{item.label}</span>
                </a>
              ),
            )}
          </div>
        </div>

        {/* Tablet & Mobile menu toggle */}
        <button
          ref={toggleRef}
          type="button"
          className="nav-island-toggle"
          aria-expanded={menuOpen}
          aria-controls="nav-mobile-sheet"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MenuIcon open={menuOpen} />
        </button>
      </nav>
    </div>
  )
}
