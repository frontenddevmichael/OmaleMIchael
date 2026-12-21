import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { IsometricSkyline } from '../components/github/IsometricSkyline'
import { ReliefPinBoard } from '../components/github/ReliefPinBoard'
import { TopographicTerrain } from '../components/github/TopographicTerrain'
import { previewRepos, previewStats } from '../data/githubPreview'
import '../styles/github-lab.css'

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values, 1)
  const w = 68
  const h = 22
  const d = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w
      const y = h - 2 - (v / max) * (h - 4)
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg className="ghl-spark" viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  )
}

export default function GithubLab() {
  return (
    <div className="ghl-page">
      <div className="ghl-shell">
        <header className="ghl-nav">
          <Link to="/" className="ghl-back">
            <span aria-hidden="true">←</span> Back to portfolio
          </Link>

          <nav className="ghl-jumps" aria-label="Contribution concepts">
            <a className="ghl-jump" href="#opt-skyline">
              01 Skyline
            </a>
            <a className="ghl-jump" href="#opt-relief">
              02 Relief
            </a>
            <a className="ghl-jump" href="#opt-terrain">
              03 Terrain
            </a>
            <a className="ghl-jump" href="#opt-cards">
              04 Cards
            </a>
          </nav>
        </header>

        <section className="ghl-hero">
          <p className="eyebrow ghl-eyebrow">GitHub Contributions Lab</p>
          <h1 className="ghl-title">
            Three ways to show <span className="title-dim">your year.</span>
          </h1>
          <p className="ghl-lede">
            Interactive monochrome concepts built to sit between the Experience drafting route and
            the WebGL water footer. Test each one, replay its entrance, and pick the direction
            you want wired to your live GitHub data.
          </p>
          <p className="ghl-notice">
            <span className="ghl-notice-dot" aria-hidden="true" />
            Preview uses deterministic sample data · no GitHub token needed
          </p>
        </section>

        <IsometricSkyline />
        <ReliefPinBoard />
        <TopographicTerrain />

        <section id="opt-cards" className="ghl-section" aria-labelledby="cards-title">
          <div className="ghl-section-head">
            <div>
              <p className="eyebrow ghl-section-kicker">
                <span className="ghl-tag">04</span>
                <span>Paired underneath</span>
              </p>
              <h2 id="cards-title" className="ghl-section-title">
                Stats strip &amp; <span className="title-dim">repo index cards.</span>
              </h2>
              <p className="ghl-section-desc">
                Any of the three visualizations above can pair cleanly with this hairline stats
                colophon and 3 tactile index cards leading into the Footer.
              </p>
            </div>
          </div>

          <div className="ghl-stats">
            <div className="ghl-stat">
              <p className="ghl-stat-label">Contributions</p>
              <p className="ghl-stat-val">{previewStats.total.toLocaleString()}</p>
              <p className="ghl-stat-sub">Last 52 weeks</p>
            </div>
            <div className="ghl-stat">
              <p className="ghl-stat-label">Longest streak</p>
              <p className="ghl-stat-val">{previewStats.longestStreak}d</p>
              <p className="ghl-stat-sub">Consecutive shipping days</p>
            </div>
            <div className="ghl-stat">
              <p className="ghl-stat-label">Current streak</p>
              <p className="ghl-stat-val">{previewStats.currentStreak}d</p>
              <p className="ghl-stat-sub">Ongoing run</p>
            </div>
            <div className="ghl-stat">
              <p className="ghl-stat-label">Public repos</p>
              <p className="ghl-stat-val">{previewStats.publicRepos}</p>
              <p className="ghl-stat-sub">@frontenddevmichael</p>
            </div>
          </div>

          <div className="ghl-repos">
            {previewRepos.map((repo, index) => {
              const tilt = index === 0 ? '-0.6deg' : index === 1 ? '0.4deg' : '-0.35deg'
              return (
                <a
                  key={repo.name}
                  href={repo.href}
                  target="_blank"
                  rel="noreferrer"
                  className="ghl-repo"
                  style={{ '--tilt': tilt } as CSSProperties}
                >
                  <div>
                    <div className="ghl-repo-head">
                      <span className="ghl-repo-name">{repo.name}</span>
                      <span className="ghl-repo-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </div>
                    <p className="ghl-repo-desc">{repo.description}</p>
                  </div>

                  <div className="ghl-repo-foot">
                    <span className="ghl-repo-meta">
                      {repo.language} · {repo.updated}
                    </span>
                    <Sparkline values={repo.spark} />
                  </div>
                </a>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
