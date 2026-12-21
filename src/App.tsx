import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import CaseStudy from './pages/CaseStudy'
import Resume from './pages/Resume'
import GithubLab from './pages/GithubLab'
import NotFound from './pages/NotFound'
import { initSmoothScroll, scrollToElement, scrollToTop } from './lib/scroll'

function SmoothScroll() {
  useEffect(() => initSmoothScroll(), [])
  return null
}

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.querySelector<HTMLElement>(hash)
      if (target) {
        scrollToElement(target, -92)
        return
      }
    }
    scrollToTop({ immediate: true })
  }, [pathname, hash])

  return null
}

export default function App() {
  return (
    <>
      <SmoothScroll />
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work/:slug" element={<CaseStudy />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/github-lab" element={<GithubLab />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
