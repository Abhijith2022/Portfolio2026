import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { projects } from '../data'
import { scrollState } from '../lib/scrollState'
import { playHover, playClick, playTab, playSuccess } from '../lib/sound'

const CATEGORIES = ['All', 'Civic Tech', 'E-commerce', 'Real Estate']

function getDomainLabel(url) {
  if (!url || url === '#') return 'live-preview.app'
  try {
    return new URL(url).hostname
  } catch {
    return url.replace(/^https?:\/\//, '').split('/')[0]
  }
}

// ─────────────────────────────────────────────────────────────
// Card Visual Previews (Framed Live Website Screenshots + Fallback Mockups)
// ─────────────────────────────────────────────────────────────
function ProjectMockup({ project, isActive }) {
  if (project.image) {
    const domain = getDomainLabel(project.live)
    return (
      <div className="holo-shot-frame" style={{ '--c': project.color }}>
        <div className="holo-shot-bar">
          <div className="holo-shot-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="holo-shot-url">{domain}</span>
          <span className="holo-shot-live">
            <span className="holo-shot-live-dot" />
            LIVE
          </span>
        </div>
        <div className="holo-shot-media">
          <img src={project.image} alt={`${project.title} screenshot`} loading="eager" />
          <div className="holo-shot-vignette" aria-hidden="true" />
          {isActive && (
            <span className="holo-shot-expand-pill" aria-hidden="true">
              Expand Showcase ✦
            </span>
          )}
        </div>
      </div>
    )
  }

  if (project.demoType === 'ecommerce') {
    return (
      <div className="hmock hmock--ecom" style={{ '--c': project.color }}>
        <div className="hmock-top">
          <span className="hmock-url">storefront.app/checkout</span>
          <span className="hmock-live-pill">LIVE PAY</span>
        </div>
        <div className="ecom-card">
          <div className="ecom-img-ph">
            <span className="ecom-swatch" />
          </div>
          <div className="ecom-details">
            <span className="ecom-tag">NEW DROP // 2026</span>
            <h4>Ultra Light Chrono</h4>
            <div className="ecom-price-row">
              <span className="ecom-price">$189.00</span>
              <span className="ecom-status">✓ Razorpay Verified</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (project.demoType === 'kanban') {
    return (
      <div className="hmock hmock--kanban" style={{ '--c': project.color }}>
        <div className="hmock-top">
          <span className="hmock-url">taskboard.io/sprint-4</span>
          <span className="hmock-live-pill">WS SYNC</span>
        </div>
        <div className="kanban-body">
          <div className="kanban-col">
            <span className="col-title">In Progress</span>
            <div className="kanban-card">
              <span className="kb-tag p1">High</span>
              <p>JWT Auth Gateway</p>
            </div>
            <div className="kanban-card">
              <span className="kb-tag p2">Feature</span>
              <p>Drag &amp; Drop UX</p>
            </div>
          </div>
          <div className="kanban-col">
            <span className="col-title">Review</span>
            <div className="kanban-card completed">
              <span className="kb-tag p3">Synced</span>
              <p>Socket Pipeline</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (project.demoType === 'ai') {
    return (
      <div className="hmock hmock--ai" style={{ '--c': project.color }}>
        <div className="hmock-top">
          <span className="hmock-url">ai-notes.engine/claude</span>
          <span className="hmock-live-pill">CLAUDE 3.5</span>
        </div>
        <div className="ai-body">
          <div className="ai-bubble user">
            <span className="bubble-label">Prompt</span>
            <p>&ldquo;Summarize Q3 Architecture Roadmap metrics.&rdquo;</p>
          </div>
          <div className="ai-bubble ai">
            <span className="bubble-label">Claude Sonnet</span>
            <p>✓ 4 milestones synthesized. Latency -42% via Redis cache.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="hmock hmock--analytics" style={{ '--c': project.color }}>
      <div className="hmock-top">
        <span className="hmock-url">pulse-metrics.io/cluster</span>
        <span className="hmock-live-pill">99.9% SLA</span>
      </div>
      <div className="analytics-body">
        <div className="metric-row">
          <div className="metric-box">
            <span className="m-label">Throughput</span>
            <span className="m-val">12.4k req/s</span>
          </div>
          <div className="metric-box">
            <span className="m-label">P95 Latency</span>
            <span className="m-val highlight">18ms</span>
          </div>
        </div>
        <div className="mini-chart">
          <span style={{ height: '38%' }} />
          <span style={{ height: '62%' }} />
          <span style={{ height: '48%' }} />
          <span style={{ height: '86%' }} />
          <span style={{ height: '72%' }} />
          <span style={{ height: '96%' }} />
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Interactive Live Showcase & Fallback Sandbox (Inside Modal)
// ─────────────────────────────────────────────────────────────
function InteractiveSandbox({ project }) {
  const [zoomed, setZoomed] = useState(false)
  // Fallback mockup states when no screenshot image is configured
  const [variant, setVariant] = useState(0)
  const [bagCount, setBagCount] = useState(1)
  const [paid, setPaid] = useState(false)

  // Taskboard interactive state
  const [tasks, setTasks] = useState([
    { id: 1, title: 'JWT Auth Gateway', col: 'In Progress', tag: 'High' },
    { id: 2, title: 'Optimistic Drag & Drop', col: 'In Progress', tag: 'Feature' },
    { id: 3, title: 'Socket.io Room Sync', col: 'Done', tag: 'Synced' },
  ])

  // Notes with AI interactive state
  const aiPrompts = [
    {
      label: 'Summarize Roadmap',
      prompt: 'Summarize Q3 Architecture Roadmap & Redis impact.',
      reply:
        '4 key milestones completed on schedule. Edge caching reduced read p95 latency by 42% (from 68ms → 39ms) with zero cache stampedes.',
      tokens: '312 tok • 410ms',
    },
    {
      label: 'Audit API Bottlenecks',
      prompt: 'Identify slowest REST endpoints in auth gateway.',
      reply:
        'POST /api/session refresh performs 2 redundant DB lookups. Consolidating into a single lean projection cuts query time by 58%.',
      tokens: '284 tok • 360ms',
    },
    {
      label: 'Generate Release Note',
      prompt: 'Draft v2.4 changelog highlights for stakeholders.',
      reply:
        'v2.4 ships streaming Claude synthesis, workspace RBAC roles, and automated CSV stream exports supporting 100k+ rows seamlessly.',
      tokens: '248 tok • 320ms',
    },
  ]
  const [activePromptIdx, setActivePromptIdx] = useState(0)

  // Pulse Analytics interactive state
  const windows = {
    '1H': { rps: '12.4k req/s', p95: '18ms', err: '0.01%', bars: [38, 62, 54, 88, 72, 95, 82, 91] },
    '24H': { rps: '18.9k req/s', p95: '21ms', err: '0.02%', bars: [52, 74, 65, 92, 85, 78, 96, 88] },
    '7D': { rps: '15.2k req/s', p95: '19ms', err: '0.008%', bars: [45, 58, 71, 68, 84, 90, 79, 94] },
  }
  const [win, setWin] = useState('1H')

  if (project.image) {
    const hasLive = project.live && project.live !== '#'
    return (
      <div className="sandbox-shell sandbox-shot-shell">
        <div className="sandbox-toolbar">
          <div className="sandbox-url-pill">
            <span className="holo-shot-live-dot" />
            <span>{getDomainLabel(project.live)}</span>
          </div>
          <div className="sandbox-win-tabs">
            <button
              type="button"
              className={`sandbox-chip-btn ${zoomed ? 'is-active' : ''}`}
              onClick={() => {
                setZoomed((z) => !z)
                playTab()
              }}
            >
              {zoomed ? 'Fit View' : 'Zoom 1.2x'}
            </button>
            {hasLive && (
              <a
                href={project.live}
                target="_blank"
                rel="noreferrer"
                className="sandbox-chip-btn sandbox-chip-btn--live"
                onClick={() => playClick()}
              >
                Open Live URL ↗
              </a>
            )}
          </div>
        </div>
        <div
          className={`modal-shot-viewport ${zoomed ? 'is-zoomed' : ''}`}
          onClick={() => {
            setZoomed((z) => !z)
            playClick()
          }}
          title={zoomed ? 'Click to reset zoom' : 'Click to zoom in'}
        >
          <img src={project.image} alt={`${project.title} full showcase`} />
        </div>
      </div>
    )
  }

  if (project.demoType === 'ecommerce') {
    const swatches = [
      { name: 'Solar Chrono', price: '$189.00', bg: 'linear-gradient(135deg, #f24e1e, #ff7262)' },
      { name: 'Stealth Slate', price: '$199.00', bg: 'linear-gradient(135deg, #334155, #0f172a)' },
      { name: 'Emerald Frost', price: '$209.00', bg: 'linear-gradient(135deg, #0acf83, #00e5ff)' },
    ]
    const current = swatches[variant]
    return (
      <div className="sandbox-shell">
        <div className="sandbox-toolbar">
          <span className="sandbox-live-tag">INTERACTIVE CHECKOUT SANDBOX</span>
          <span className="sandbox-meta">Bag ({bagCount})</span>
        </div>
        <div className="sandbox-ecom">
          <div className="sandbox-ecom-visual" style={{ background: current.bg }}>
            <span>{current.name}</span>
          </div>
          <div className="sandbox-ecom-controls">
            <div>
              <span className="sandbox-kicker">EDITION SELECTOR</span>
              <h4>{current.name}</h4>
              <p className="sandbox-price">{current.price}</p>
            </div>
            <div className="sandbox-swatches">
              {swatches.map((s, idx) => (
                <button
                  key={s.name}
                  type="button"
                  className={`sandbox-chip-btn ${variant === idx ? 'is-active' : ''}`}
                  onClick={() => {
                    setVariant(idx)
                    setPaid(false)
                    playTab()
                  }}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <div className="sandbox-btn-row">
              <button
                type="button"
                className="sandbox-action-btn"
                onClick={() => {
                  setBagCount((c) => c + 1)
                  playClick()
                }}
              >
                + Add to Bag
              </button>
              <button
                type="button"
                className={`sandbox-action-btn sandbox-action-btn--accent ${paid ? 'is-done' : ''}`}
                onClick={() => {
                  setPaid(true)
                  playSuccess()
                }}
              >
                {paid ? '✓ Razorpay Verified!' : 'Simulate Instant Pay'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (project.demoType === 'kanban') {
    const cycleStatus = (id) => {
      playClick()
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t
          const nextCol = t.col === 'In Progress' ? 'Review' : t.col === 'Review' ? 'Done' : 'In Progress'
          return { ...t, col: nextCol }
        })
      )
    }

    return (
      <div className="sandbox-shell">
        <div className="sandbox-toolbar">
          <span className="sandbox-live-tag">INTERACTIVE BOARD — CLICK ANY TASK TO ADVANCE</span>
          <span className="sandbox-meta">WS: Connected</span>
        </div>
        <div className="sandbox-kanban-grid">
          {['In Progress', 'Review', 'Done'].map((colName) => (
            <div key={colName} className="sandbox-kb-col">
              <div className="sandbox-kb-head">
                <span>{colName}</span>
                <span>{tasks.filter((t) => t.col === colName).length}</span>
              </div>
              <div className="sandbox-kb-list">
                {tasks
                  .filter((t) => t.col === colName)
                  .map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      className="sandbox-kb-item"
                      onClick={() => cycleStatus(task.id)}
                    >
                      <span className="sandbox-kb-tag">{task.tag}</span>
                      <strong>{task.title}</strong>
                      <small>Click to move →</small>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (project.demoType === 'ai') {
    const active = aiPrompts[activePromptIdx]
    return (
      <div className="sandbox-shell">
        <div className="sandbox-toolbar">
          <span className="sandbox-live-tag">CLAUDE SONNET PROMPT SANDBOX</span>
          <span className="sandbox-meta">{active.tokens}</span>
        </div>
        <div className="sandbox-ai-pills">
          {aiPrompts.map((p, idx) => (
            <button
              key={p.label}
              type="button"
              className={`sandbox-chip-btn ${activePromptIdx === idx ? 'is-active' : ''}`}
              onClick={() => {
                setActivePromptIdx(idx)
                playTab()
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="sandbox-ai-output">
          <div className="sandbox-ai-msg user">
            <span>PROMPT INPUT</span>
            <p>&ldquo;{active.prompt}&rdquo;</p>
          </div>
          <motion.div
            key={activePromptIdx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="sandbox-ai-msg assistant"
          >
            <span>CLAUDE 3.5 SYNTHESIS</span>
            <p>{active.reply}</p>
          </motion.div>
        </div>
      </div>
    )
  }

  const currentWin = windows[win]
  return (
    <div className="sandbox-shell">
      <div className="sandbox-toolbar">
        <span className="sandbox-live-tag">LIVE CLUSTER TELEMETRY SANDBOX</span>
        <div className="sandbox-win-tabs">
          {Object.keys(windows).map((k) => (
            <button
              key={k}
              type="button"
              className={`sandbox-chip-btn ${win === k ? 'is-active' : ''}`}
              onClick={() => {
                setWin(k)
                playTab()
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="sandbox-metrics-row">
        <div className="sandbox-stat">
          <span>THROUGHPUT</span>
          <strong>{currentWin.rps}</strong>
        </div>
        <div className="sandbox-stat">
          <span>AVG P95</span>
          <strong className="accent">{currentWin.p95}</strong>
        </div>
        <div className="sandbox-stat">
          <span>ERROR RATE</span>
          <strong>{currentWin.err}</strong>
        </div>
      </div>
      <div className="sandbox-bars">
        {currentWin.bars.map((val, i) => (
          <motion.div
            key={`${win}-${i}`}
            className="sandbox-bar"
            initial={{ height: '15%' }}
            animate={{ height: `${val}%` }}
            transition={{ duration: 0.4, delay: i * 0.03, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Interactive 3D Case Study & Sandbox Modal
// ─────────────────────────────────────────────────────────────
function ProjectModal({ project, index, total, onClose, onStep }) {
  const [tab, setTab] = useState('demo')
  const hasRealLive = project.live && project.live !== '#'
  const hasRealRepo = project.repo && project.repo !== '#'

  useEffect(() => {
    scrollState.lenis?.stop()
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      scrollState.lenis?.start()
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onStep(-1)
      if (e.key === 'ArrowRight') onStep(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onStep])

  return (
    <motion.div
      className="hmodal-backdrop"
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="hmodal-panel"
        data-lenis-prevent
        style={{ '--card-color': project.color }}
        initial={{ opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} Inspector`}
      >
        {/* Pinned Top Inspector Bar */}
        <div className="hmodal-topbar">
          <div className="hmodal-id">
            <span className="holo-hud-dot" style={{ background: project.color, boxShadow: `0 0 10px ${project.color}` }} />
            <span>FIG. 0{index + 1} // {project.category.toUpperCase()}</span>
            <span className="hmodal-index-badge">0{index + 1} / 0{total}</span>
          </div>
          <div className="hmodal-top-actions">
            <button type="button" className="hmodal-step-btn" onClick={() => onStep(-1)} aria-label="Previous project">
              ←
            </button>
            <button type="button" className="hmodal-step-btn" onClick={() => onStep(1)} aria-label="Next project">
              →
            </button>
            <button type="button" className="hmodal-close-btn" onClick={onClose}>
              CLOSE <kbd>ESC</kbd>
            </button>
          </div>
        </div>

        {/* Dedicated Internal Scroll Area */}
        <div className="hmodal-scroll" data-lenis-prevent>
          {/* Title & Summary */}
          <div className="hmodal-hero">
            <div className="hmodal-title-block">
              <span className="hmodal-role">{project.role || 'Full-Stack Engineering'} • {project.year}</span>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
            </div>
            <div className="hmodal-tabs">
              <button
                type="button"
                className={`hmodal-tab ${tab === 'demo' ? 'is-active' : ''}`}
                onClick={() => {
                  setTab('demo')
                  playTab()
                }}
              >
                {project.image ? 'Live Screenshot' : 'Interactive Preview'}
              </button>
              <button
                type="button"
                className={`hmodal-tab ${tab === 'specs' ? 'is-active' : ''}`}
                onClick={() => {
                  setTab('specs')
                  playTab()
                }}
              >
                Architecture &amp; Specs
              </button>
            </div>
          </div>

          {/* Tab Body */}
          <div className="hmodal-body">
            {tab === 'demo' ? (
              <InteractiveSandbox key={project.title} project={project} />
            ) : (
              <div className="hmodal-specs">
                <div className="hmodal-arch-box">
                  <span className="sandbox-kicker">SYSTEM PIPELINE</span>
                  <p>{project.architecture}</p>
                </div>
                <div className="hmodal-highlights">
                  <span className="sandbox-kicker">ENGINEERING HIGHLIGHTS</span>
                  <ul>
                    {(project.highlights || []).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* KPI Strip */}
            {project.kpis && (
              <div className="hmodal-kpi-grid">
                {project.kpis.map((kpi) => (
                  <div key={kpi.label} className="hmodal-kpi">
                    <span>{kpi.label}</span>
                    <strong>{kpi.val}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pinned Footer Strip */}
        <div className="hmodal-footer">
          <div className="holo-chips">
            {project.tags.map((t) => (
              <span key={t} className="holo-chip">
                {t}
              </span>
            ))}
          </div>
          <div className="hmodal-footer-links">
            <button
              type="button"
              className="holo-btn holo-btn--code"
              onClick={() => {
                setTab(tab === 'demo' ? 'specs' : 'demo')
                playTab()
              }}
            >
              {tab === 'demo' ? 'Architecture & Specs →' : `← Back to ${project.image ? 'Screenshot' : 'Preview'}`}
            </button>
            {hasRealLive && (
              <a href={project.live} target="_blank" rel="noreferrer" className="holo-btn holo-btn--live">
                Open Live Site ↗
              </a>
            )}
            {hasRealRepo && (
              <a href={project.repo} target="_blank" rel="noreferrer" className="holo-btn holo-btn--code">
                View Source &lt;/&gt;
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────
// Shared 3D Magnetic Tilt Hook Behavior
// ─────────────────────────────────────────────────────────────
function useMagneticTilt(disabled) {
  const cardRef = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [hovered, setHovered] = useState(false)

  const onMouseMove = (e) => {
    if (disabled || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    cardRef.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    cardRef.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
    setTilt({
      rx: -((py - 0.5) * 14),
      ry: (px - 0.5) * 16,
    })
  }

  const onMouseEnter = () => {
    setHovered(true)
    playHover()
  }

  const onMouseLeave = () => {
    setHovered(false)
    setTilt({ rx: 0, ry: 0 })
  }

  return { cardRef, tilt, hovered, onMouseMove, onMouseEnter, onMouseLeave }
}

// Shared action buttons for both 3D Stage cards and Spatial Grid cards
function ProjectActions({ project, index, isActive = true, onFocus, onInspect }) {
  const hasRealLive = project.live && project.live !== '#'
  const hasRealRepo = project.repo && project.repo !== '#'

  return (
    <div className="holo-actions">
      {hasRealLive ? (
        <a
          href={project.live}
          target="_blank"
          rel="noreferrer"
          className="holo-btn holo-btn--live"
          onClick={(e) => {
            e.stopPropagation()
            playClick()
          }}
        >
          <span>Live Site ↗</span>
        </a>
      ) : (
        <button
          type="button"
          className="holo-btn holo-btn--live"
          onClick={(e) => {
            e.stopPropagation()
            playClick()
            if (!isActive && onFocus) onFocus(index)
            onInspect(index)
          }}
        >
          <span>Interactive Demo ✦</span>
        </button>
      )}

      {hasRealRepo ? (
        <a
          href={project.repo}
          target="_blank"
          rel="noreferrer"
          className="holo-btn holo-btn--code"
          onClick={(e) => {
            e.stopPropagation()
            playClick()
          }}
        >
          <span>Source &lt;/&gt;</span>
        </a>
      ) : (
        <button
          type="button"
          className="holo-btn holo-btn--code"
          onClick={(e) => {
            e.stopPropagation()
            playClick()
            if (!isActive && onFocus) onFocus(index)
            onInspect(index)
          }}
        >
          <span>Preview &amp; Specs ✦</span>
        </button>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// 3D Cylindrical Hologram Card (Zero Ghost Bleed + Real Z-Depth)
// ─────────────────────────────────────────────────────────────
function HoloCard({ project, index, activeIndex, total, stageWidth, reduceMotion, onFocus, onInspect }) {
  const { cardRef, tilt, hovered, onMouseMove, onMouseEnter, onMouseLeave } = useMagneticTilt(reduceMotion)
  const pointerDownPos = useRef(null)

  let offset = index - activeIndex
  if (total >= 3) {
    if (offset > total / 2) offset -= total
    if (offset < -total / 2) offset += total
  }
  const absOffset = Math.abs(offset)
  const isActive = offset === 0
  const isVisible = absOffset <= 2

  // Cylindrical arc positioning tuned so cards form a symmetrical left-center-right 3D triptych
  const isCompact = stageWidth < 720
  const isTablet = stageWidth >= 720 && stageWidth < 1100
  const arcRadius = isCompact ? 560 : isTablet ? 740 : 920
  const angleStepDeg = isCompact ? 34 : 30
  const theta = (offset * angleStepDeg * Math.PI) / 180

  const translateX = Math.sin(theta) * arcRadius
  const translateZ = (Math.cos(theta) - 1) * (isCompact ? 340 : 520) + (isActive ? 75 : -35) + (hovered && !isActive ? 28 : 0)
  const slotRotateY = -offset * (isCompact ? 18 : 22)
  const baseScale = isActive ? 1 : Math.max(0.72, 1 - absOffset * 0.13)
  const hoverZoom = hovered ? (isActive ? 1.03 : 1.04) : 1
  const tiltY = isActive ? tilt.ry : tilt.ry * 0.45
  const tiltX = isActive ? tilt.rx : tilt.rx * 0.45
  const zIndex = 30 - absOffset * 5

  // Dim inactive cards via opaque dark scrim rather than CSS opacity < 1 so cards never bleed through!
  const dimAlpha = isActive ? 0 : Math.min(0.62, absOffset * 0.34)

  const handlePointerDown = (e) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY }
  }

  const handleCardClick = (e) => {
    if (e.target.closest('a, button')) return
    if (pointerDownPos.current) {
      const dx = Math.abs(e.clientX - pointerDownPos.current.x)
      const dy = Math.abs(e.clientY - pointerDownPos.current.y)
      if (dx > 8 || dy > 8) return
    }
    if (isActive) {
      playClick()
      onInspect(index)
    } else {
      playClick()
      onFocus(index)
    }
  }

  return (
    <div
      className="holo-slot"
      style={{
        transform: `translate3d(${translateX.toFixed(1)}px, 0px, ${translateZ.toFixed(1)}px) rotateY(${slotRotateY.toFixed(2)}deg) scale(${baseScale.toFixed(3)})`,
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
        zIndex,
      }}
    >
      <div
        ref={cardRef}
        data-hover
        className={`holo-card ${isActive ? 'is-active' : 'is-flank'} ${hovered ? 'is-hovered' : ''}`}
        style={{
          transform: `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale(${hoverZoom.toFixed(3)})`,
          '--card-color': project.color,
        }}
        onPointerDown={handlePointerDown}
        onClick={handleCardClick}
        onMouseMove={onMouseMove}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {/* Dynamic Cursor-Tracked Specular Glare */}
        <div className="holo-spotlight-sheen" aria-hidden="true" />
        <div className="holo-scanlines" aria-hidden="true" />

        {/* Distance Dimming Veil (keeps card solid obsidian behind it!) */}
        {!isActive && (
          <div
            className="holo-dim-veil"
            style={{ opacity: hovered ? dimAlpha * 0.55 : dimAlpha }}
            aria-hidden="true"
          />
        )}

        {/* Corner Targeting Brackets */}
        <span className="holo-corner tl" aria-hidden="true" />
        <span className="holo-corner tr" aria-hidden="true" />
        <span className="holo-corner bl" aria-hidden="true" />
        <span className="holo-corner br" aria-hidden="true" />

        {/* 1. Unified HUD Header (3D elevated layer) */}
        <div className="holo-hud-bar">
          <div className="holo-hud-tag">
            <span className="holo-hud-dot" />
            <span className="holo-hud-fig">FIG. 0{index + 1}</span>
            <span className="holo-hud-sep">//</span>
            <span className="holo-hud-cat">{project.category.toUpperCase()}</span>
          </div>
          <div className="holo-hud-spec">
            <span>{project.kpis?.[0]?.val || project.year}</span>
          </div>
        </div>

        {/* 2. Elevated 3D Preview Stage */}
        <div className="holo-preview-stage">
          <ProjectMockup project={project} isActive={isActive} />
          {!isActive && (
            <div className="holo-flank-prompt">
              <span>Focus Card ↵</span>
            </div>
          )}
        </div>

        {/* 3. Card Details & Interactive Actions */}
        <div className="holo-card-footer">
          <div className="holo-title-row">
            <div>
              <h3 className="holo-title">{project.title}</h3>
              <span className="holo-role-sub">{project.metric}</span>
            </div>
            <span className="holo-year">{project.year}</span>
          </div>

          <p className="holo-desc">{project.description}</p>

          <div className="holo-chips">
            {project.tags.map((t) => (
              <span key={t} className="holo-chip">
                {t}
              </span>
            ))}
          </div>

          <ProjectActions project={project} index={index} isActive={isActive} onFocus={onFocus} onInspect={onInspect} />
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Spatial 3D Bento Grid Card (Alternate View Mode)
// ─────────────────────────────────────────────────────────────
function SpatialGridCard({ project, index, reduceMotion, onInspect }) {
  const { cardRef, tilt, hovered, onMouseMove, onMouseEnter, onMouseLeave } = useMagneticTilt(reduceMotion)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      className="spatial-grid-slot"
    >
      <article
        ref={cardRef}
        data-hover
        className={`spatial-grid-card ${hovered ? 'is-hovered' : ''}`}
        style={{
          '--card-color': project.color,
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(${hovered ? 12 : 0}px)`,
        }}
        onMouseMove={onMouseMove}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onClick={() => {
          playClick()
          onInspect(index)
        }}
      >
        <div className="holo-spotlight-sheen" aria-hidden="true" />
        <div className="holo-hud-bar">
          <div className="holo-hud-tag">
            <span className="holo-hud-dot" />
            <span className="holo-hud-fig">FIG. 0{index + 1}</span>
            <span className="holo-hud-sep">//</span>
            <span className="holo-hud-cat">{project.category.toUpperCase()}</span>
          </div>
          <span className="holo-year">{project.year}</span>
        </div>

        <div className="holo-preview-stage spatial-preview">
          <ProjectMockup project={project} isActive />
        </div>

        <div className="holo-card-footer">
          <div className="holo-title-row">
            <div>
              <h3 className="holo-title">{project.title}</h3>
              <span className="holo-role-sub">{project.metric}</span>
            </div>
            <span className="spatial-inspect-badge">Inspect 3D ↗</span>
          </div>
          <p className="holo-desc">{project.description}</p>
          <div className="holo-chips">
            {project.tags.map((t) => (
              <span key={t} className="holo-chip">
                {t}
              </span>
            ))}
          </div>
          <ProjectActions project={project} index={index} isActive onInspect={onInspect} />
        </div>
      </article>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────
// MAIN SELECTED WORK SECTION
// ─────────────────────────────────────────────────────────────
export default function Projects() {
  const [filter, setFilter] = useState('All')
  const [viewMode, setViewMode] = useState('3d') // '3d' | 'grid'
  const [activeIndex, setActiveIndex] = useState(0)
  const [inspectedIndex, setInspectedIndex] = useState(null)
  const [stageWidth, setStageWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1280)
  const dragStartRef = useRef(null)
  const reduce = useReducedMotion()

  const filteredProjects =
    filter === 'All'
      ? projects
      : projects.filter((p) => p.category.toLowerCase() === filter.toLowerCase())

  useEffect(() => {
    const onResize = () => setStageWidth(window.innerWidth)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    setActiveIndex(0)
  }, [filter])

  const canWrap = filteredProjects.length >= 3

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) =>
      canWrap ? (prev - 1 + filteredProjects.length) % filteredProjects.length : Math.max(0, prev - 1)
    )
    playClick()
  }, [canWrap, filteredProjects.length])

  const handleNext = useCallback(() => {
    setActiveIndex((prev) =>
      canWrap ? (prev + 1) % filteredProjects.length : Math.min(filteredProjects.length - 1, prev + 1)
    )
    playClick()
  }, [canWrap, filteredProjects.length])

  // Keyboard navigation only when modal isn't open (modal has its own handler)
  useEffect(() => {
    if (inspectedIndex !== null || viewMode !== '3d') return undefined
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.key === 'ArrowLeft') handlePrev()
      if (e.key === 'ArrowRight') handleNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inspectedIndex, viewMode, handlePrev, handleNext])

  const handleStagePointerDown = (e) => {
    if (e.target.closest('a, button')) return
    dragStartRef.current = e.clientX
  }

  const handleStagePointerUp = (e) => {
    if (dragStartRef.current === null) return
    const delta = e.clientX - dragStartRef.current
    dragStartRef.current = null
    if (delta > 52) handlePrev()
    else if (delta < -52) handleNext()
  }

  const handleStepModal = useCallback(
    (dir) => {
      setInspectedIndex((curr) => {
        if (curr === null) return null
        const next = (curr + dir + filteredProjects.length) % filteredProjects.length
        setActiveIndex(next)
        return next
      })
      playClick()
    },
    [filteredProjects.length]
  )

  const activeProject = filteredProjects[activeIndex] || filteredProjects[0]
  const inspectedProject = inspectedIndex !== null ? filteredProjects[inspectedIndex] : null

  return (
    <section
      id="work"
      className="work holo-showroom-section"
      style={{ '--active-color': activeProject?.color || '#00e5ff' }}
    >
      {/* 1. Executive Header + Mode Switcher + Category Filter */}
      <div className="wrap work-head">
        <div className="work-header-top">
          <div>
            <span className="section-badge">Featured Portfolio</span>
            <h2 className="section-title">Selected work</h2>
            <p className="section-lead">
              Full-stack systems, real-time engines, and AI applications built for production.
            </p>
          </div>

          <div className="work-controls-cluster">
            {/* View Mode Toggle: 3D Stage vs Spatial Grid */}
            <div className="work-mode-toggle" role="group" aria-label="View Mode">
              <button
                type="button"
                className={`mode-btn ${viewMode === '3d' ? 'is-active' : ''}`}
                onClick={() => {
                  setViewMode('3d')
                  playTab()
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
                <span>3D Stage</span>
              </button>
              <button
                type="button"
                className={`mode-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => {
                  setViewMode('grid')
                  playTab()
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
                <span>Spatial Grid</span>
              </button>
            </div>

            {/* Category Filters */}
            <div className="work-filter-tabs">
              {CATEGORIES.map((cat) => {
                const isActive = filter === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`work-filter-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      setFilter(cat)
                      playTab()
                    }}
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
      </div>

      {/* 2. View Mode: 3D Holographic Stage vs Spatial Grid */}
      {viewMode === '3d' ? (
        <>
          <div
            className="holo-stage-container"
            onPointerDown={handleStagePointerDown}
            onPointerUp={handleStagePointerUp}
          >
            {/* 3D Perspective Wireframe Hologram Floor */}
            <div className="holo-floor-plane" aria-hidden="true" />
            <div className="holo-floor-spotlight" aria-hidden="true" />

            {/* Lower-Horizon Diego Gomes Style Cinematic Watermark */}
            <div className="holo-watermark-wrap" aria-hidden="true">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject?.title}
                  className="holo-watermark"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35 }}
                >
                  {activeProject?.title}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Left / Right Quick Stage Arrows */}
            {filteredProjects.length > 1 && (
              <>
                <button
                  type="button"
                  className="holo-edge-arrow holo-edge-arrow--prev"
                  onClick={handlePrev}
                  disabled={!canWrap && activeIndex === 0}
                  aria-label="Previous project"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="holo-edge-arrow holo-edge-arrow--next"
                  onClick={handleNext}
                  disabled={!canWrap && activeIndex === filteredProjects.length - 1}
                  aria-label="Next project"
                >
                  ›
                </button>
              </>
            )}

            {/* 3D Cylinder Carousel */}
            <div className="holo-stage-cylinder">
              {filteredProjects.map((p, idx) => (
                <HoloCard
                  key={p.title}
                  project={p}
                  index={idx}
                  activeIndex={activeIndex}
                  total={filteredProjects.length}
                  stageWidth={stageWidth}
                  reduceMotion={Boolean(reduce)}
                  onFocus={(i) => setActiveIndex(i)}
                  onInspect={(i) => setInspectedIndex(i)}
                />
              ))}
            </div>
          </div>

          {/* 3. Telemetry Navigation Bar & Scrubber */}
          <div className="wrap holo-nav-container">
            <button
              type="button"
              className="holo-nav-btn holo-nav-prev"
              onClick={handlePrev}
              disabled={!canWrap && activeIndex === 0}
              aria-label="Previous Project"
            >
              <span>←</span>
              <span className="holo-nav-text">PREV</span>
            </button>

            <div className="holo-pagination">
              <div className="holo-pagination-dots">
                {filteredProjects.map((p, i) => (
                  <button
                    key={p.title}
                    type="button"
                    className={`holo-dot ${i === activeIndex ? 'is-active' : ''}`}
                    onClick={() => {
                      setActiveIndex(i)
                      playClick()
                    }}
                    aria-label={`Focus ${p.title}`}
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
              type="button"
              className="holo-nav-btn holo-nav-next"
              onClick={handleNext}
              disabled={!canWrap && activeIndex === filteredProjects.length - 1}
              aria-label="Next Project"
            >
              <span className="holo-nav-text">NEXT</span>
              <span>→</span>
            </button>
          </div>

          <div className="holo-hint" aria-hidden="true">
            <span>Click center card for Full Preview &amp; Specs</span>
            <span className="holo-hint-sep">•</span>
            <span>Drag stage or use <kbd>←</kbd> <kbd>→</kbd></span>
          </div>
        </>
      ) : (
        /* Spatial 3D Grid Mode */
        <div className="wrap">
          <div className="spatial-grid">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((p, idx) => (
                <SpatialGridCard
                  key={p.title}
                  project={p}
                  index={idx}
                  reduceMotion={Boolean(reduce)}
                  onInspect={(i) => setInspectedIndex(i)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* 4. Interactive 3D Case Study & Sandbox Modal (Portaled to body above Navbar) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {inspectedProject && (
              <ProjectModal
                project={inspectedProject}
                index={inspectedIndex}
                total={filteredProjects.length}
                onClose={() => {
                  setInspectedIndex(null)
                  playClick()
                }}
                onStep={handleStepModal}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  )
}
