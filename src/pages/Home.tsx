import { Nav } from '../components/Nav'
import { Hero } from '../components/Hero'
import { CredibilityStrip } from '../components/CredibilityStrip'
import { Work } from '../components/Work'
import { Experience } from '../components/Experience'
import { GithubActivity } from '../components/GithubActivity'
import { Footer } from '../components/Footer'

export default function Home() {
  return (
    <>
      <Nav />
      <div className="page">
        <main className="stack">
          <Hero />
          <CredibilityStrip />
          <Work />
          <div className="journey-canvas">
            <div className="journey-bar" aria-hidden="true">
              <span className="journey-frame-tag">
                <span className="journey-diamond" />
                <span>experience-and-shipping</span>
              </span>
              <span className="journey-zoom">2024 → LIVE · 100%</span>
            </div>
            <Experience />
            <GithubActivity />
          </div>
        </main>
      </div>
      <Footer />
    </>
  )
}
