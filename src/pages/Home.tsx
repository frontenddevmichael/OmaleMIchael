import { Nav } from '../components/Nav'
import { Hero } from '../components/Hero'
import { CredibilityStrip } from '../components/CredibilityStrip'
import { Work } from '../components/Work'
import { Experience } from '../components/Experience'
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
          <Experience />
          <div className="pin-room" aria-hidden="true" />
        </main>
      </div>
      <Footer />
    </>
  )
}
