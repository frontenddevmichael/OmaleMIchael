import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useActiveSection } from '../lib/hooks'
import { sectionClick } from '../lib/scroll'

const SECTIONS = ['hero', 'projects', 'experience', 'contact'] as const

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

function ResumeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7 3.5h7l4 4v13H7z" />
      <path d="M14 3.5v4h4M10 12h5M10 15.5h5" />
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

type IslandItem = {
  key: string
  label: string
  icon: ReactNode
  href?: string
  to?: string
  section?: string
  active: boolean
}

export function Nav() {
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const activeSection = useActiveSection(SECTIONS)

  const projectsActive =
    pathname.startsWith('/work') || (onHome && activeSection === 'projects')
  const experienceActive = onHome && activeSection === 'experience'
  const contactActive = onHome && activeSection === 'contact'
  const resumePage = pathname === '/resume'

  const items: IslandItem[] = [
    {
      key: 'projects',
      label: 'Projects',
      icon: <ProjectsIcon />,
      href: onHome ? '#projects' : '/#projects',
      section: 'projects',
      active: projectsActive,
    },
    {
      key: 'experience',
      label: 'Experience',
      icon: <ExperienceIcon />,
      href: onHome ? '#experience' : '/#experience',
      section: 'experience',
      active: experienceActive,
    },
    resumePage
      ? {
          key: 'resume',
          label: 'Resume',
          icon: <ResumeIcon />,
          to: '/resume',
          active: true,
        }
      : {
          key: 'contact',
          label: 'Contact',
          icon: <ContactIcon />,
          href: onHome ? '#contact' : '/#contact',
          section: 'contact',
          active: contactActive,
        },
  ]

  const [hovered, setHovered] = useState<number | null>(null)
  const [compact, setCompact] = useState(false)
  const [atWater, setAtWater] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [pill, setPill] = useState({ left: 0, width: 0, opacity: 0 })

  const navRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const linksRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLElement | null>>([])

  const activeIndex = items.findIndex((item) => item.active)
  const targetIndex = hovered ?? activeIndex
  const atHero = onHome && activeSection === 'hero'
  const forceExpanded = atHero || atWater
  const currentItem = activeIndex >= 0 ? items[activeIndex] : null

  useEffect(() => {
    let lastY = window.scrollY
    let ticking = false

    const update = () => {
      ticking = false
      const y = window.scrollY
      if (y > lastY + 8 && y > 120) setCompact(true)
      else if (y < lastY - 8) setCompact(false)
      lastY = y
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const water = document.querySelector<HTMLElement>('.footer-water')
    if (!water || !('IntersectionObserver' in window)) {
      setAtWater(false)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => setAtWater(Boolean(entry?.isIntersecting)),
      { threshold: 0.12 },
    )
    observer.observe(water)
    return () => observer.disconnect()
  }, [pathname])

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

  useEffect(() => {
    const measure = () => {
      const link = linksRef.current
      const item = targetIndex >= 0 ? itemRefs.current[targetIndex] : null
      if (!link || !item) {
        setPill((current) => ({ ...current, opacity: 0 }))
        return
      }
      setPill({
        left: item.offsetLeft,
        width: item.offsetWidth,
        opacity: 1,
      })
    }

    measure()
    const observer = linksRef.current ? new ResizeObserver(measure) : null
    if (linksRef.current && observer) observer.observe(linksRef.current)
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [targetIndex, compact, pathname, activeSection])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div
      ref={navRef}
      className={`nav-wrap${compact && activeIndex >= 0 && !forceExpanded ? ' is-compact' : ''}`}
    >
      <nav
        className="nav-island"
        aria-label="Primary"
      >
        <div
          className="nav-island-links"
          ref={linksRef}
          onPointerLeave={() => setHovered(null)}
        >
          <span
            className="nav-island-pill"
            aria-hidden="true"
            style={
              {
                left: `${pill.left}px`,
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
                className={`nav-island-item${item.active ? ' is-active' : ''}`}
                aria-current={item.active ? 'page' : undefined}
                onPointerEnter={() => setHovered(index)}
                onFocus={() => setHovered(index)}
                onBlur={() => setHovered(null)}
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
                className={`nav-island-item${item.active ? ' is-active' : ''}`}
                aria-current={item.active ? 'location' : undefined}
                onClick={item.href?.startsWith('#') ? sectionClick : undefined}
                onPointerEnter={() => setHovered(index)}
                onFocus={() => setHovered(index)}
                onBlur={() => setHovered(null)}
              >
                <span className="nav-island-icon">{item.icon}</span>
                <span className="nav-island-label">{item.label}</span>
              </a>
            ),
          )}
        </div>

        <span className="nav-island-mobile-current" aria-hidden="true">
          {currentItem && <span className="nav-island-icon">{currentItem.icon}</span>}
          <span>{currentItem?.label ?? 'Menu'}</span>
        </span>

        <button
          ref={toggleRef}
          type="button"
          className="nav-island-toggle"
          aria-expanded={menuOpen}
          aria-controls="nav-island-panel"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
      </nav>

      <div
        id="nav-island-panel"
        className={`nav-island-panel${menuOpen ? ' is-open' : ''}`}
      >
        <div className="nav-island-panel-links">
          {items.map((item) =>
            item.to ? (
              <Link
                key={item.key}
                to={item.to}
                className={`nav-island-panel-item${item.active ? ' is-active' : ''}`}
                aria-current={item.active ? 'page' : undefined}
                onClick={closeMenu}
              >
                <span className="nav-island-icon">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ) : (
              <a
                key={item.key}
                href={item.href}
                className={`nav-island-panel-item${item.active ? ' is-active' : ''}`}
                aria-current={item.active ? 'location' : undefined}
                onClick={(event) => {
                  if (item.href?.startsWith('#')) sectionClick(event)
                  closeMenu()
                }}
              >
                <span className="nav-island-icon">{item.icon}</span>
                <span>{item.label}</span>
              </a>
            ),
          )}
        </div>
      </div>
    </div>
  )
}
