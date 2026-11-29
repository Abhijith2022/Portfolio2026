import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { goTo } from '../lib/scrollState'
import { isSoundEnabled, toggleSound, subscribeSound, playClick } from '../lib/sound'

const links = [
  { id: 'home', label: 'Home' },
  { id: 'stack', label: 'Stack' },
  { id: 'work', label: 'Work' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
]

export default function Navbar({ onOpenCmd }) {
  const [active, setActive] = useState('home')
  const [soundOn, setSoundOn] = useState(isSoundEnabled())
  const [cmdSymbol, setCmdSymbol] = useState('Ctrl K')

  useEffect(() => {
    const isMac = typeof navigator !== 'undefined' && /(Mac|iPhone|iPod|iPad)/i.test(navigator.userAgent || navigator.platform || '')
    setCmdSymbol(isMac ? '⌘K' : 'Ctrl K')
  }, [])

  useEffect(() => {
    return subscribeSound((val) => setSoundOn(val))
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    links.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  // Listen for Cmd+K / Ctrl+K globally
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onOpenCmd?.()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onOpenCmd])

  return (
    <motion.nav
      className="nav"
      aria-label="Main"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.9, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="nav-links">
        {links.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            className={active === id ? 'nav-link is-active' : 'nav-link'}
            aria-current={active === id ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault()
              playClick()
              goTo(`#${id}`)
            }}
          >
            {active === id && (
              <motion.span
                layoutId="nav-active"
                className="nav-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 34 }}
              />
            )}
            <span className="nav-text">{label}</span>
          </a>
        ))}
      </div>

      <div className="nav-divider" />

      <div className="nav-tools">
        {/* Command Palette Trigger */}
        <button
          className="nav-tool-btn nav-cmd-btn"
          onClick={() => {
            playClick()
            onOpenCmd?.()
          }}
          title={`Quick Menu & Actions (${cmdSymbol})`}
          aria-label="Open Command Menu"
        >
          <span className="cmd-symbol">{cmdSymbol}</span>
        </button>

        {/* Audio Toggle */}
        <button
          className={`nav-tool-btn nav-sound-btn ${soundOn ? 'sound-active' : ''}`}
          onClick={() => toggleSound()}
          title={soundOn ? 'Mute Sound FX' : 'Enable Web Audio SFX'}
          aria-label="Toggle Sound Effects"
        >
          <span>{soundOn ? '🔊' : '🔇'}</span>
        </button>
      </div>
    </motion.nav>
  )
}
