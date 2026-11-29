import { useState, useEffect } from 'react'
import Lenis from 'lenis'
import { motion, useScroll, useSpring } from 'framer-motion'
import { scrollState } from './lib/scrollState'
import Scene from './components/Scene'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import CommandPalette from './components/CommandPalette'
import Hero from './components/Hero'
import TechStack from './components/TechStack'
import Projects from './components/Projects'
import Resume from './components/Resume'
import Contact from './components/Contact'

export default function App() {
  const [cmdOpen, setCmdOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const barScale = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      scrollState.progress = max > 0 ? window.scrollY / max : 0
    }

    // Reduced motion: native scrolling, but the 3D scene still follows the page.
    if (reduce) {
      window.addEventListener('scroll', onScroll, { passive: true })
      return () => window.removeEventListener('scroll', onScroll)
    }

    const lenis = new Lenis({
      lerp: 0.12,
      duration: 1.0,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      smoothWheel: true,
      smoothTouch: false,
    })
    scrollState.lenis = lenis
    lenis.on('scroll', onScroll)
    let id
    const raf = (t) => {
      lenis.raf(t)
      id = requestAnimationFrame(raf)
    }
    id = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(id)
      lenis.destroy()
      scrollState.lenis = null
    }
  }, [])

  return (
    <>
      <motion.div className="progress" style={{ scaleX: barScale }} aria-hidden="true" />
      <Scene />
      <Cursor />
      <Navbar onOpenCmd={() => setCmdOpen(true)} />
      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />
      <main className="page">
        <Hero />
        <TechStack />
        <Projects />
        <Resume />
        <Contact />
      </main>
    </>
  )
}
