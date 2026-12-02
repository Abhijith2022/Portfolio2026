import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { goTo, openMailSystem } from '../lib/scrollState'
import { profile } from '../data'
import { playClick, playHover, playSuccess, toggleSound, isSoundEnabled } from '../lib/sound'

export default function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('')
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [copied, setCopied] = useState(false)
  const [soundOn, setSoundOn] = useState(isSoundEnabled())
  const inputRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIdx(0)
      setTimeout(() => inputRef.current?.focus(), 60)
    }
  }, [isOpen])

  const items = [
    {
      id: 'home',
      category: 'Navigation',
      label: 'Go to Hero & 3D Stage',
      shortcut: 'H',
      icon: '⚡',
      action: () => {
        goTo('#home')
        onClose()
      },
    },
    {
      id: 'stack',
      category: 'Navigation',
      label: 'Explore Tech Stack & Architecture',
      shortcut: 'S',
      icon: '📦',
      action: () => {
        goTo('#stack')
        onClose()
      },
    },
    {
      id: 'work',
      category: 'Navigation',
      label: 'View Selected Work & Projects',
      shortcut: 'W',
      icon: '🚀',
      action: () => {
        goTo('#work')
        onClose()
      },
    },
    {
      id: 'resume',
      category: 'Navigation',
      label: 'Resume, Experience & Education',
      shortcut: 'R',
      icon: '📄',
      action: () => {
        goTo('#resume')
        onClose()
      },
    },
    {
      id: 'contact',
      category: 'Navigation',
      label: 'Send Direct Mail / Contact Abhijith',
      shortcut: 'C',
      icon: '✉️',
      action: () => {
        openMailSystem()
        onClose()
      },
    },
    {
      id: 'copy-email',
      category: 'Action',
      label: copied ? 'Email Copied to Clipboard!' : `Copy Email (${profile.email})`,
      shortcut: '↵',
      icon: copied ? '✓' : '📋',
      action: () => {
        navigator.clipboard?.writeText(profile.email)
        setCopied(true)
        playSuccess()
        setTimeout(() => setCopied(false), 2000)
      },
    },
    {
      id: 'download-resume',
      category: 'Action',
      label: 'Download Official Resume (PDF)',
      shortcut: '↓',
      icon: '💾',
      action: () => {
        const a = document.createElement('a')
        a.href = profile.resume
        a.download = 'Abhijith-Resume.pdf'
        a.click()
        playSuccess()
        onClose()
      },
    },
    {
      id: 'toggle-sound',
      category: 'Preferences',
      label: soundOn ? 'Sound Effects: [ACTIVE] (Click to Mute)' : 'Sound Effects: [MUTED] (Click to Enable)',
      shortcut: 'M',
      icon: soundOn ? '🔊' : '🔇',
      action: () => {
        const next = toggleSound()
        setSoundOn(next)
      },
    },
    {
      id: 'github',
      category: 'External',
      label: 'Open GitHub Profile',
      shortcut: '↗',
      icon: '🐙',
      action: () => {
        const href = profile.socials?.find((s) => s.label === 'GitHub')?.href || 'https://github.com/Abhijith2022'
        window.open(href, '_blank', 'noopener,noreferrer')
        onClose()
      },
    },
    {
      id: 'linkedin',
      category: 'External',
      label: 'Open LinkedIn Profile',
      shortcut: '↗',
      icon: '💼',
      action: () => {
        const href = profile.socials?.find((s) => s.label === 'LinkedIn')?.href || 'https://www.linkedin.com/in/abhijithea1/'
        window.open(href, '_blank', 'noopener,noreferrer')
        onClose()
      },
    },
  ]

  const filtered = items.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    setSelectedIdx(0)
  }, [query])

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      playHover()
      setSelectedIdx((prev) => (prev + 1) % Math.max(1, filtered.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      playHover()
      setSelectedIdx((prev) => (prev - 1 + filtered.length) % Math.max(1, filtered.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered[selectedIdx]) {
        playClick()
        filtered[selectedIdx].action()
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="cmd-palette-backdrop" onClick={onClose}>
          <motion.div
            className="cmd-palette-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: -24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -24 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="cmd-palette-search">
              <span className="cmd-search-icon">🔍</span>
              <input
                ref={inputRef}
                type="text"
                placeholder="Type a command or jump to section (e.g. Work, Resume, Email)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="cmd-search-input"
              />
              <span className="cmd-esc-badge" onClick={onClose}>ESC</span>
            </div>

            <div className="cmd-palette-list">
              {filtered.length === 0 ? (
                <div className="cmd-empty">No matching commands found.</div>
              ) : (
                filtered.map((item, idx) => {
                  const isSelected = idx === selectedIdx
                  return (
                    <div
                      key={item.id}
                      className={`cmd-item ${isSelected ? 'is-selected' : ''}`}
                      onMouseEnter={() => {
                        setSelectedIdx(idx)
                        playHover()
                      }}
                      onClick={() => {
                        playClick()
                        item.action()
                      }}
                    >
                      <span className="cmd-item-icon">{item.icon}</span>
                      <div className="cmd-item-info">
                        <span className="cmd-item-label">{item.label}</span>
                        <span className="cmd-item-category">{item.category}</span>
                      </div>
                      <span className="cmd-item-shortcut">{item.shortcut}</span>
                    </div>
                  )
                })
              )}
            </div>

            <footer className="cmd-palette-footer">
              <span>Use <kbd>↑</kbd> <kbd>↓</kbd> to navigate</span>
              <span><kbd>↵</kbd> to select</span>
              <span><kbd>ESC</kbd> to close</span>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
