import { useState, useRef } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { stack } from '../data'
import Logo from './Logos'
import { playHover, playTab } from '../lib/sound'

function StackCard({ item, index, progress }) {
  const shift = index % 2 ? 40 : -25
  const y = useTransform(progress, [0, 1], [shift, -shift])

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <motion.li
      className="stack-card"
      style={{ y, '--c': item.color }}
      onMouseMove={onMove}
      onMouseEnter={() => playHover()}
      data-hover
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      <div className="stack-card-glow" aria-hidden="true" />
      <div className="stack-card-top">
        <div className="stack-icon-wrap" style={{ '--icon-glow': item.color }}>
          <Logo id={item.id} size={50} />
        </div>
        <div className="stack-badges">
          <span className="stack-category-badge">{item.category}</span>
          <span className="stack-level-badge">{item.level}</span>
        </div>
      </div>

      <div className="stack-card-content">
        <h3>{item.name}</h3>
        <p>{item.note}</p>
      </div>

      {item.highlights && (
        <div className="stack-card-chips">
          {item.highlights.map((h) => (
            <span key={h} className="stack-chip">
              {h}
            </span>
          ))}
        </div>
      )}
    </motion.li>
  )
}

export default function TechStack() {
  const [filter, setFilter] = useState('All')
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })

  const categories = ['All', 'Frontend', 'Backend', 'Database', 'AI & LLM']

  const filteredStack = filter === 'All'
    ? stack
    : stack.filter((s) => s.category.toLowerCase() === filter.toLowerCase())

  const handleFilter = (cat) => {
    setFilter(cat)
    playTab()
  }

  return (
    <section id="stack" className="section stack" ref={ref}>
      <div className="wrap">
        <div className="stack-header">
          <div>
            <span className="section-badge">Core Architecture</span>
            <h2 className="section-title">The stack I build with</h2>
            <p className="section-lead">
              High-performance full-stack architectures built on MongoDB, Express, React, Next.js, and Node.js — accelerated by Anthropic Claude for AI pipelines.
            </p>
          </div>

          <div className="stack-filter-tabs">
            {categories.map((cat) => {
              const isActive = filter === cat
              return (
                <button
                  key={cat}
                  className={`stack-filter-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleFilter(cat)}
                >
                  <span>{cat}</span>
                  {isActive && (
                    <motion.div
                      layoutId="stack-tab-pill"
                      className="filter-pill-bg"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <motion.ul className="stack-grid" layout>
          <AnimatePresence>
            {filteredStack.map((item, i) => (
              <StackCard key={item.id} item={item} index={i} progress={scrollYProgress} />
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
    </section>
  )
}
