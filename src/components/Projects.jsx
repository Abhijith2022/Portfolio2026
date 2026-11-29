import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { projects } from '../data'
import { playHover, playClick, playTab } from '../lib/sound'

// High-tech developer interface mockups tailored to each project type
function ProjectMockup({ project }) {
  if (project.image) {
    return <img src={project.image} alt={`${project.title} screenshot`} loading="lazy" />
  }

  if (project.demoType === 'ecommerce') {
    return (
      <div className="mockup-window" style={{ '--c': project.color }}>
        <div className="mockup-bar">
          <div className="mockup-dots"><span /><span /><span /></div>
          <span className="mockup-url">storefront.app/checkout</span>
          <span className="mockup-badge">LIVE DEMO</span>
        </div>
        <div className="mockup-body ecommerce-body">
          <div className="ecom-card">
            <div className="ecom-img-ph" />
            <div className="ecom-details">
              <span className="ecom-tag">NEW RELEASE</span>
              <h4>Ultra Light Chrono</h4>
              <div className="ecom-price-row">
                <span className="ecom-price">$189.00</span>
                <span className="ecom-status">✓ Razorpay Secure</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (project.demoType === 'kanban') {
    return (
      <div className="mockup-window" style={{ '--c': project.color }}>
        <div className="mockup-bar">
          <div className="mockup-dots"><span /><span /><span /></div>
          <span className="mockup-url">taskboard.io/sprint-4</span>
          <span className="mockup-badge">WEBSOCKET SYNC</span>
        </div>
        <div className="mockup-body kanban-body">
          <div className="kanban-col">
            <span className="col-title">In Progress</span>
            <div className="kanban-card">
              <span className="kb-tag p1">High</span>
              <p>JWT Auth Gateway</p>
            </div>
            <div className="kanban-card">
              <span className="kb-tag p2">Feature</span>
              <p>Drag & Drop UX</p>
            </div>
          </div>
          <div className="kanban-col">
            <span className="col-title">Review</span>
            <div className="kanban-card completed">
              <span className="kb-tag p3">Done</span>
              <p>Socket Pipeline</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (project.demoType === 'ai') {
    return (
      <div className="mockup-window" style={{ '--c': project.color }}>
        <div className="mockup-bar">
          <div className="mockup-dots"><span /><span /><span /></div>
          <span className="mockup-url">ai-notes.engine/claude</span>
          <span className="mockup-badge">CLAUDE 3.5</span>
        </div>
        <div className="mockup-body ai-body">
          <div className="ai-bubble user">
            <span className="bubble-label">Prompt</span>
            <p>&ldquo;Summarize Q3 Architecture Roadmap and benchmark metrics.&rdquo;</p>
          </div>
          <div className="ai-bubble ai">
            <span className="bubble-label">Claude AI</span>
            <p>✓ 4 key milestones summarized. Latency reduced by 42% via Redis caching.</p>
          </div>
        </div>
      </div>
    )
  }

  // Dashboard / Analytics
  return (
    <div className="mockup-window" style={{ '--c': project.color }}>
      <div className="mockup-bar">
        <div className="mockup-dots"><span /><span /><span /></div>
        <span className="mockup-url">pulse-metrics.io/cluster</span>
        <span className="mockup-badge">99.9% UPTIME</span>
      </div>
      <div className="mockup-body analytics-body">
        <div className="metric-row">
          <div className="metric-box">
            <span className="m-label">API Throughput</span>
            <span className="m-val">12.4k req/s</span>
          </div>
          <div className="metric-box">
            <span className="m-label">Avg Response</span>
            <span className="m-val highlight">18ms</span>
          </div>
        </div>
        <div className="mini-chart">
          <span style={{ height: '35%' }} />
          <span style={{ height: '60%' }} />
          <span style={{ height: '45%' }} />
          <span style={{ height: '85%' }} />
          <span style={{ height: '70%' }} />
          <span style={{ height: '95%' }} />
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// 3D Holographic Cylinder Card (Inspired by Diego Gomes)
// ─────────────────────────────────────────────────────────────
function HoloCard({ project, index, activeIndex, total, onSelect }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const cardRef = useRef(null)

  const offset = index - activeIndex
  const isActive = offset === 0

  // 3D Cylinder ribbon coordinates
  const angle = offset * 24
  const translateX = offset * 320
  const translateZ = isActive ? 60 : -Math.abs(offset) * 150
  const rotateY = -offset * 20
  const scale = isActive ? 1.04 : Math.max(0.72, 1 - Math.abs(offset) * 0.14)
  const opacity = isActive ? 1 : Math.max(0.35, 1 - Math.abs(offset) * 0.28)
  const zIndex = 20 - Math.abs(offset)

  // Interactive 3D tilt & zoom on mouse move
  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    setTilt({
      rx: -(y / (rect.height / 2)) * 8, // max 8 deg
      ry: (x / (rect.width / 2)) * 8,
    })
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
    playHover()
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    setTilt({ rx: 0, ry: 0 })
  }

  return (
    <div
      ref={cardRef}
      className={`holo-card ${isActive ? 'is-active' : ''} ${isHovered ? 'is-hovered' : ''}`}
      style={{
        transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY + tilt.ry}deg) rotateX(${tilt.rx}deg) scale(${scale * (isHovered ? 1.06 : 1.0)})`,
        opacity,
        zIndex,
        '--card-color': project.color,
      }}
      onClick={() => onSelect(index)}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* 1. Diego Gomes Style Top Holographic HUD Bar */}
      <div className="holo-hud-bar">
        <div className="holo-hud-tag">
          <span className="holo-hud-dot" />
          <span className="holo-hud-fig">FIG. 0{index + 1}</span>
          <span className="holo-hud-sep">—</span>
          <span className="holo-hud-cat">{project.category.toUpperCase()}</span>
        </div>
        <div className="holo-hud-spec">
          <span>{project.metric?.split(' ')[0] || 'MERN'} • 1920 × 1080</span>
        </div>
      </div>

      {/* 2. Cyber HUD Corner Brackets */}
      <span className="holo-corner tl" />
      <span className="holo-corner tr" />
      <span className="holo-corner bl" />
      <span className="holo-corner br" />

      {/* 3. Hologram Scanline & Sheen Overlay */}
      <div className="holo-scanlines" aria-hidden="true" />
      <div className="holo-sheen" aria-hidden="true" />

      {/* 4. Project Mockup Screen */}
      <div className="holo-preview">
        <ProjectMockup project={project} />
      </div>

      {/* 5. Card Footer Info */}
      <div className="holo-card-footer">
        <div className="holo-title-row">
          <h3 className="holo-title">{project.title}</h3>
          <span className="holo-year">{project.year}</span>
        </div>
        <p className="holo-desc">{project.description}</p>

        {/* Tech Chips */}
        <div className="holo-chips">
          {project.tags.map((t) => (
            <span key={t} className="holo-chip">
              {t}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="holo-actions">
          <a
            href={project.live}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => {
              e.stopPropagation()
              playClick()
            }}
            className="holo-btn holo-btn--live"
          >
            <span>Live Site ↗</span>
          </a>
          <a
            href={project.repo}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => {
              e.stopPropagation()
              playClick()
            }}
            className="holo-btn holo-btn--code"
          >
            <span>Source Code &lt;/&gt;</span>
          </a>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MAIN SELECTED WORK SECTION WITH 3D HOLOGRAPHIC SHOWROOM
// ─────────────────────────────────────────────────────────────
export default function Projects() {
  const [filter, setFilter] = useState('All')
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragStartX, setDragStartX] = useState(null)
  const reduce = useReducedMotion()

  const categories = ['All', 'E-commerce', 'Productivity', 'AI Tool', 'Dashboard']

  const filteredProjects =
    filter === 'All'
      ? projects
      : projects.filter((p) => p.category.toLowerCase() === filter.toLowerCase())

  // Keep activeIndex valid when filter changes
  useEffect(() => {
    setActiveIndex(0)
  }, [filter])

  // Keyboard navigation (Left / Right Arrow Keys)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => Math.max(0, prev - 1))
        playClick()
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => Math.min(filteredProjects.length - 1, prev + 1))
        playClick()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [filteredProjects.length])

  const handlePrev = () => {
    setActiveIndex((prev) => Math.max(0, prev - 1))
    playClick()
  }

  const handleNext = () => {
    setActiveIndex((prev) => Math.min(filteredProjects.length - 1, prev + 1))
    playClick()
  }

  const handleFilter = (cat) => {
    setFilter(cat)
    playTab()
  }

  // Pointer drag to rotate cylinder
  const handlePointerDown = (e) => {
    setDragStartX(e.clientX)
  }

  const handlePointerUp = (e) => {
    if (dragStartX === null) return
    const delta = e.clientX - dragStartX
    if (delta > 50) {
      handlePrev()
    } else if (delta < -50) {
      handleNext()
    }
    setDragStartX(null)
  }

  const activeProject = filteredProjects[activeIndex] || filteredProjects[0]

  return (
    <section id="work" className="work holo-showroom-section">
      {/* 1. Header & Filters */}
      <div className="wrap work-head">
        <div className="work-header-top">
          <div>
            <span className="section-badge">Featured Portfolio</span>
            <h2 className="section-title">Selected work</h2>
            <p className="section-lead">
              Full-stack systems, real-time engines, and AI applications built for production.
            </p>
          </div>

          <div className="work-filter-tabs">
            {categories.map((cat) => {
              const isActive = filter === cat
              return (
                <button
                  key={cat}
                  className={`work-filter-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleFilter(cat)}
                >
                  <span>{cat}</span>
                  {isActive && (
                    <motion.div
                      layoutId="work-tab-pill"
                      className="work-filter-pill-bg"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 2. Giant Cinematic Typography Watermark in Background (Diego Gomes Style) */}
      <div className="holo-watermark-wrap" aria-hidden="true">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProject?.title}
            className="holo-watermark"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {activeProject?.title}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 3. 3D Cylindrical Holographic Stage */}
      <div
        className="holo-stage-container"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div className="holo-stage-cylinder">
          {filteredProjects.map((p, idx) => (
            <HoloCard
              key={p.title}
              project={p}
              index={idx}
              activeIndex={activeIndex}
              total={filteredProjects.length}
              onSelect={(i) => {
                setActiveIndex(i)
                playClick()
              }}
            />
          ))}
        </div>

        {/* 4. Glossy Showroom Floor Reflection & Lighting */}
        <div className="holo-floor-reflection" aria-hidden="true" />
        <div className="holo-floor-spotlight" aria-hidden="true" />
      </div>

      {/* 5. Navigation Bar & Telemetry Controls */}
      <div className="wrap holo-nav-container">
        <button
          className="holo-nav-btn holo-nav-prev"
          onClick={handlePrev}
          disabled={activeIndex === 0}
          aria-label="Previous Project"
        >
          <span>←</span>
          <span className="holo-nav-text">PREV</span>
        </button>

        <div className="holo-pagination">
          <div className="holo-pagination-dots">
            {filteredProjects.map((_, i) => (
              <button
                key={i}
                className={`holo-dot ${i === activeIndex ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveIndex(i)
                  playClick()
                }}
                aria-label={`Go to project ${i + 1}`}
              />
            ))}
          </div>
          <span className="holo-counter">
            <strong className="holo-counter-curr">0{activeIndex + 1}</strong>
            <span className="holo-counter-sep">/</span>
            <span className="holo-counter-total">0{filteredProjects.length}</span>
          </span>
        </div>

        <button
          className="holo-nav-btn holo-nav-next"
          onClick={handleNext}
          disabled={activeIndex === filteredProjects.length - 1}
          aria-label="Next Project"
        >
          <span className="holo-nav-text">NEXT</span>
          <span>→</span>
        </button>
      </div>

      {/* 6. Subtle Keyboard & Gesture Hint */}
      <div className="holo-hint" aria-hidden="true">
        <span>Click card or drag to rotate</span>
        <span className="holo-hint-sep">•</span>
        <span className="holo-hint-kbd">
          <kbd>←</kbd> <kbd>→</kbd> Navigate
        </span>
      </div>
    </section>
  )
}
