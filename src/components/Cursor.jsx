import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { profile } from '../data'

// A Figma-style multiplayer cursor: arrow plus a name tag that follows the pointer.
export default function Cursor() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 520, damping: 42, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 520, damping: 42, mass: 0.4 })
  const [fine, setFine] = useState(false)
  const [overLink, setOverLink] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    setFine(mq.matches)
    if (!mq.matches) return undefined

    document.documentElement.classList.add('has-custom-cursor')
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setOverLink(Boolean(e.target.closest && e.target.closest('a, button, [data-hover]')))
    }
    window.addEventListener('mousemove', move)
    return () => {
      window.removeEventListener('mousemove', move)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [x, y])

  if (!fine) return null

  const color = overLink ? '#1ABCFE' : '#A259FF'

  return (
    <motion.div className="cursor" style={{ x: sx, y: sy }} aria-hidden="true">
      <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
        <path d="M2 1l15 8.5-6.6 1.9L7.3 19z" fill={color} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span className="cursor-tag" style={{ background: color }}>
        {overLink ? 'Open' : profile.cursorName}
      </span>
    </motion.div>
  )
}
