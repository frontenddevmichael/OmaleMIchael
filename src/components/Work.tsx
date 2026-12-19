import { Fragment, useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { projects, type Project } from '../data/content'
import { Folder, type FolderItem } from './ui/Folder'

type FolderTone = {
  base: string
  tab: string
  front: string
}

/* Saturated folder tints: the section should feel like a set of bright
   physical folders, not a stack of grey paper. */
const TONES: FolderTone[] = [
  { base: '#7de3cc', tab: '#43cbb0', front: '#d2f9ef' },
  { base: '#8db8ff', tab: '#5d93ff', front: '#dceaff' },
  { base: '#ffc46b', tab: '#f2a93b', front: '#ffe9bd' },
  { base: '#ff9ed2', tab: '#ef6fb4', front: '#ffd8ec' },
  { base: '#9fe58c', tab: '#6dcc57', front: '#def8d4' },
  { base: '#7fd0ff', tab: '#45aef0', front: '#d8f0ff' },
]

const BOUQUET = [
  { x: -2.5, y: 0.9, r: -18, z: 1 },
  { x: -1.5, y: 0.2, r: -9, z: 2 },
  { x: -0.5, y: -0.35, r: -3, z: 3 },
  { x: 0.5, y: -0.35, r: 3, z: 4 },
  { x: 1.5, y: 0.2, r: 9, z: 5 },
  { x: 2.5, y: 0.9, r: 18, z: 6 },
]

function overflowItems(count: number, colors: string[]): FolderItem[] {
  return Array.from({ length: count }, (_, index) => ({
    content: (
      <span
        className="folder-overflow"
        style={{ background: colors[index % colors.length] } as CSSProperties}
      />
    ),
  }))
}

function ProjectChild({ project, index }: { project: Project; index: number }) {
  const tone = TONES[index % TONES.length]!
  const spot = BOUQUET[index]!

  return (
    <Link
      to={`/work/${project.slug}`}
      className="bouquet-folder"
      style={
        {
          '--i': index,
          '--x': spot.x,
          '--y': spot.y,
          '--r': `${spot.r}deg`,
          '--z': spot.z,
        } as CSSProperties
      }
    >
      <span className="bouquet-folder-inner">
        <Folder
          className="child-folder"
          items={overflowItems(2, [tone.front, '#ffffff'])}
          interactive={false}
          size={0.95}
          variant="matte"
          theme="light"
          color={tone.base}
          paperColor="#ffffff"
          tabPosition="right"
          frontContent={
            <span className="child-front">
              <span className="child-front-status">{project.status}</span>
              <span className="child-front-name">{project.name}</span>
            </span>
          }
        />
      </span>
    </Link>
  )
}

function TitleLetters() {
  const parts = [
    { text: 'Products I\u2019ve', dim: false },
    { text: 'built.', dim: true },
  ]
  let order = 0

  return (
    <h2 id="work-title" className="work-title" aria-label="Products I\u2019ve built.">
      {parts.map((part, partIndex) => {
        const words = part.text.split(' ')
        return (
          <span key={part.text} className={part.dim ? 'title-dim' : undefined} aria-hidden="true">
            {words.map((word, wordIndex) => (
              <Fragment key={`${word}-${wordIndex}`}>
                <span className="work-word">
                  {Array.from(word).map((char, charIndex) => (
                    <span
                      key={`${char}-${charIndex}`}
                      className="work-char"
                      style={{ '--i': order++ } as CSSProperties}
                    >
                      {char}
                    </span>
                  ))}
                </span>
                {wordIndex < words.length - 1 ? <span className="work-space"> </span> : null}
              </Fragment>
            ))}
            {partIndex < parts.length - 1 ? <span className="work-space"> </span> : null}
          </span>
        )
      })}
    </h2>
  )
}

export function Work() {
  const rootRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    const stage = stageRef.current
    if (!root || !track || !stage) return

    const pinnedQuery = window.matchMedia(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
    )
    const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)')

    let pinned = false
    let frame = 0
    let observer: IntersectionObserver | null = null

    const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
    const segment = (value: number, start: number, end: number) =>
      clamp01((value - start) / (end - start))
    const smooth = (value: number) => value * value * (3 - 2 * value)

    const setVar = (name: string, value: number) => {
      root.style.setProperty(name, value.toFixed(4))
    }

    const clearVars = () => {
      for (const name of ['--wp', '--we', '--mx', '--cx', '--tp']) {
        root.style.removeProperty(name)
      }
    }

    const setRevealed = (next: boolean) => root.classList.toggle('is-revealed', next)

    const draw = () => {
      frame = 0
      if (!pinned) return

      const rect = track.getBoundingClientRect()
      const stageHeight = stage.offsetHeight || window.innerHeight || 1
      const travel = Math.max(rect.height - stageHeight, 1)
      const progress = clamp01(-rect.top / travel)

      setVar('--wp', progress)
      setVar('--we', smooth(segment(progress, 0.08, 0.52)))
      setVar('--mx', smooth(segment(progress, 0.16, 0.42)))
      setVar('--cx', smooth(segment(progress, 0.26, 0.56)))

      /* the heading scrubs in while the section approaches, then stays put */
      const entry = clamp01((window.innerHeight - rect.top) / (window.innerHeight * 0.9))
      setVar('--tp', Math.max(entry, smooth(segment(progress, 0, 0.16))))

      setRevealed(progress >= 0.26)
    }

    const queue = () => {
      if (pinned && !frame) frame = requestAnimationFrame(draw)
    }

    const observe = () => {
      observer?.disconnect()
      observer = null

      if (!motionQuery.matches || !('IntersectionObserver' in window)) {
        setRevealed(true)
        return
      }

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) setRevealed(entry.isIntersecting)
        },
        { threshold: 0.04, rootMargin: '0px 0px -8% 0px' },
      )
      observer.observe(root)
    }

    const syncMode = () => {
      pinned = pinnedQuery.matches
      observer?.disconnect()
      observer = null

      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }

      if (pinned) {
        root.classList.add('is-pinned')
        draw()
        return
      }

      root.classList.remove('is-pinned', 'is-revealed')
      clearVars()
      observe()
    }

    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    pinnedQuery.addEventListener('change', syncMode)
    motionQuery.addEventListener('change', syncMode)
    syncMode()

    return () => {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      pinnedQuery.removeEventListener('change', syncMode)
      motionQuery.removeEventListener('change', syncMode)
      observer?.disconnect()
      if (frame) cancelAnimationFrame(frame)
      root.classList.remove('is-pinned', 'is-revealed')
      clearVars()
    }
  }, [])

  return (
    <section id="projects" ref={rootRef} className="work-unfold" aria-labelledby="work-title">
      <div className="work-track" ref={trackRef}>
        <div className="work-stage" ref={stageRef}>
          <div className="work-heading">
            <TitleLetters />
          </div>

          <div className="work-frame">
            <div className="work-mother" aria-hidden="true">
              <Folder
                className="mother-folder"
                label="Projects"
                items={overflowItems(5, TONES.map((tone) => tone.front))}
                interactive={false}
                size={1.6}
                variant="matte"
                theme="light"
                color="#8f7bff"
                paperColor="#ffffff"
                tabPosition="right"
                style={{ '--folder-tab-ink': 'rgba(255, 255, 255, 0.92)' } as CSSProperties}
                frontContent={
                  <span className="mother-front-note">
                    <span>Scroll to open</span>
                    <span className="mother-front-arrow" aria-hidden="true">
                      ↓
                    </span>
                  </span>
                }
              />
            </div>

            <div className="work-bouquet">
              {projects.map((project, index) => (
                <ProjectChild key={project.slug} project={project} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
