import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { profile } from '../data'
import { goTo, openMailSystem, scrollState } from '../lib/scrollState'
import { playClick, playSuccess, playHover, playTab } from '../lib/sound'

const topics = [
  'Full-Time Role',
  'Web Architecture',
  'AI Integration',
  'Contract / Freelance',
  'Technical Advisory',
]

const navLinks = [
  { label: 'Home', target: '#home' },
  { label: 'Core Stack', target: '#stack' },
  { label: 'Selected Work', target: '#work' },
  { label: 'Experience', target: '#resume' },
  { label: 'Contact', target: '#contact' },
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [honeypot, setHoneypot] = useState('')
  const [activeTopic, setActiveTopic] = useState('Full-Time Role')
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'error'
  const [errorMsg, setErrorMsg] = useState('')
  const [lastSent, setLastSent] = useState(null)
  const [copied, setCopied] = useState(false)
  const [highlighted, setHighlighted] = useState(false)
  const [localTime, setLocalTime] = useState('')

  const githubHref = profile.socials?.find((s) => s.label === 'GitHub')?.href || 'https://github.com/Abhijith2022'
  const linkedinHref = profile.socials?.find((s) => s.label === 'LinkedIn')?.href || 'https://www.linkedin.com/in/abhijithea1/'

  useEffect(() => {
    let timer
    const onOpenMail = () => {
      setStatus((prev) => (prev === 'sending' ? prev : 'idle'))
      setErrorMsg('')
      setHighlighted(true)
      clearTimeout(timer)
      timer = setTimeout(() => setHighlighted(false), 1400)
    }
    window.addEventListener('open-mail-system', onOpenMail)
    return () => {
      window.removeEventListener('open-mail-system', onOpenMail)
      clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    const updateTime = () => {
      try {
        const ist = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date())
        setLocalTime(ist)
      } catch {
        setLocalTime('')
      }
    }
    updateTime()
    const timer = setInterval(updateTime, 10000)
    return () => clearInterval(timer)
  }, [])

  const set = (k) => (e) => {
    if (status === 'error') setStatus('idle')
    setForm((f) => ({ ...f, [k]: e.target.value }))
  }

  const copyEmail = () => {
    navigator.clipboard?.writeText(profile.email)
    setCopied(true)
    playSuccess()
    setTimeout(() => setCopied(false), 2400)
  }

  const openMailtoFallback = () => {
    playClick()
    const subject = encodeURIComponent(`[${activeTopic}] Inquiry from ${form.name || 'Portfolio Visitor'}`)
    const body = encodeURIComponent(
      `Hello ${profile.name},\n\nTopic: ${activeTopic}\n\n${form.message}\n\n---\nSender: ${form.name}\nEmail: ${form.email}`
    )
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  }

  const submit = async (e) => {
    e.preventDefault()
    if (status === 'sending' || honeypot) return

    const cleanName = form.name.trim()
    const cleanEmail = form.email.trim()
    const cleanMessage = form.message.trim()

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setErrorMsg('Please fill out your name, email, and message before sending.')
      setStatus('error')
      return
    }

    playClick()
    setStatus('sending')
    setErrorMsg('')

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 20000)

    try {
      let delivered = false

      // 1. Try dedicated Vercel SMTP mailer (/api/contact) backed by your sender/dummy mail ID
      const apiRes = await fetch('/api/contact', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          topic: activeTopic,
          message: cleanMessage,
          _honey: honeypot,
        }),
      }).catch((err) => {
        if (err?.name === 'AbortError') throw err
        return null
      })

      if (apiRes) {
        if (apiRes.ok) {
          delivered = true
        } else if (apiRes.status !== 404 && apiRes.status !== 503) {
          const errData = await apiRes.json().catch(() => ({}))
          throw new Error(errData?.error || 'Mail server rejected the submission.')
        }
      }

      // 2. Fallback to FormSubmit AJAX if /api/contact isn't running or SMTP env vars aren't set yet
      if (!delivered) {
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(profile.email)}`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: cleanName,
            email: cleanEmail,
            topic: activeTopic,
            message: cleanMessage,
            _subject: `[Portfolio // ${activeTopic}] New message from ${cleanName}`,
            _replyto: cleanEmail,
            _template: 'table',
            _captcha: 'false',
          }),
        })

        const data = await res.json().catch(() => ({}))
        if (!res.ok || data?.success === false || data?.success === 'false') {
          throw new Error(data?.message || 'Unable to deliver mail right now.')
        }
      }

      setLastSent({ name: cleanName, email: cleanEmail, topic: activeTopic })
      setForm({ name: '', email: '', message: '' })
      setStatus('sent')
      playSuccess()
    } catch (err) {
      const msg =
        err?.name === 'AbortError'
          ? 'Mail service timed out. Please retry or use your mail client below.'
          : err?.message || 'Unable to reach mail service. Please try again.'
      setErrorMsg(msg)
      setStatus('error')
    } finally {
      clearTimeout(timeoutId)
    }
  }

  const scrollToTop = () => {
    playClick()
    if (scrollState.lenis) {
      scrollState.lenis.scrollTo(0, { duration: 1.2 })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <section id="contact" className="section veil veil--deep contact-section">
      <div className="wrap">
        {/* Section Header */}
        <div className="contact-header">
          <div className="contact-badge">
            <span className="contact-badge-ping" />
            <span>DIRECT DISPATCH // INBOX</span>
          </div>
          <h2 className="contact-title">
            Let&apos;s build something <span className="contact-title-accent">extraordinary.</span>
          </h2>
          <p className="contact-lead">
            Whether you are scouting an engineering lead, have a project in mind, or want to discuss modern full-stack &amp; AI architecture — send a direct message straight to my inbox.
          </p>
        </div>

        {/* Main Grid: Telemetry & Direct Connect (Left) + Executive Form (Right) */}
        <div className="contact-grid">
          {/* Left Column: Direct Connect & Telemetry */}
          <div className="contact-hub">
            {/* Quick Copy Email Card */}
            <div className="contact-email-card">
              <div className="email-card-header">
                <span className="email-status-indicator" />
                <span className="email-card-label">PRIMARY INBOX</span>
              </div>
              <a
                className="email-address-link"
                href="#contact-mailer"
                onClick={(e) => {
                  e.preventDefault()
                  playClick()
                  openMailSystem()
                }}
              >
                {profile.email}
              </a>
              <div className="email-actions">
                <button
                  type="button"
                  className={`btn-email-action ${copied ? 'copied' : ''}`}
                  onClick={copyEmail}
                  onMouseEnter={() => playHover()}
                  title="Copy email to clipboard"
                >
                  {copied ? (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Email Copied!</span>
                    </>
                  ) : (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      <span>Copy Address</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn-email-action"
                  onClick={() => {
                    playClick()
                    openMailSystem()
                  }}
                  onMouseEnter={() => playHover()}
                  title="Send a direct message right here"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  <span>Write Message →</span>
                </button>
              </div>
            </div>

            {/* Live Telemetry & Availability Card */}
            <div className="contact-telemetry-card">
              <div className="telemetry-row">
                <div className="telemetry-icon-wrap">
                  <span className="telemetry-ping" />
                  <span className="telemetry-dot" />
                </div>
                <div className="telemetry-content">
                  <span className="telemetry-label">LOCATION &amp; LOCAL TIME</span>
                  <span className="telemetry-value">
                    {profile.location} (IST) {localTime ? `• ${localTime}` : '• UTC+5:30'}
                  </span>
                </div>
              </div>

              <div className="telemetry-divider" />

              <div className="telemetry-row">
                <div className="telemetry-icon-wrap">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div className="telemetry-content">
                  <span className="telemetry-label">TURNAROUND SLA</span>
                  <span className="telemetry-value">Average response time &lt; 24 hours</span>
                </div>
              </div>

              <div className="telemetry-divider" />

              <div className="telemetry-row">
                <div className="telemetry-icon-wrap">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <div className="telemetry-content">
                  <span className="telemetry-label">CURRENT AVAILABILITY</span>
                  <span className="telemetry-value">Open to Full-Time &amp; Select Contract Roles</span>
                </div>
              </div>
            </div>

            {/* Social Links Network Strip */}
            <div className="contact-social-grid">
              <a
                href={githubHref}
                target="_blank"
                rel="noreferrer"
                className="social-card"
                onMouseEnter={() => playHover()}
              >
                <div className="social-card-left">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  <span>GitHub</span>
                </div>
                <span className="social-arrow">↗</span>
              </a>

              <a
                href={linkedinHref}
                target="_blank"
                rel="noreferrer"
                className="social-card"
                onMouseEnter={() => playHover()}
              >
                <div className="social-card-left">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.8v8.37h-2.8v-8.37M7.86 6.54a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28z" />
                  </svg>
                  <span>LinkedIn</span>
                </div>
                <span className="social-arrow">↗</span>
              </a>

              <a
                href="#contact-mailer"
                className="social-card"
                onClick={(e) => {
                  e.preventDefault()
                  playClick()
                  openMailSystem()
                }}
                onMouseEnter={() => playHover()}
              >
                <div className="social-card-left">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span>Email</span>
                </div>
                <span className="social-arrow">→</span>
              </a>
            </div>
          </div>

          {/* Right Column: Executive Glass Direct-Mail Console */}
          <div id="contact-mailer" className="contact-form-container">
            <div className={`contact-glass-card ${highlighted ? 'is-highlighted' : ''}`}>
              {/* Terminal-Style Card Header */}
              <div className="form-card-topbar">
                <div className="form-card-dots">
                  <span className="dot-red" />
                  <span className="dot-yellow" />
                  <span className="dot-green" />
                </div>
                <div className="form-card-protocol">
                  <span className="protocol-text">
                    {status === 'sent'
                      ? 'DISPATCH CONFIRMED // SENT TO INBOX'
                      : status === 'sending'
                      ? 'DISPATCHING PAYLOAD...'
                      : 'INBOX DISPATCH // DIRECT MAIL'}
                  </span>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {status === 'sent' && lastSent ? (
                  <motion.div
                    key="sent-view"
                    className="form-sent-state"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="sent-icon-ring">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <h3>Message Dispatched!</h3>
                    <p>
                      Thanks, <strong>{lastSent.name}</strong>. Your inquiry has been emailed directly to{' '}
                      <span className="sent-highlight">{profile.email}</span>.
                    </p>

                    <div className="sent-receipt">
                      <div>
                        <span>TOPIC</span>
                        <strong>{lastSent.topic}</strong>
                      </div>
                      <div>
                        <span>REPLY-TO</span>
                        <strong>{lastSent.email}</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-prime-contact"
                      onClick={() => {
                        setStatus('idle')
                        playClick()
                      }}
                    >
                      <span>Send Another Message</span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="form-view"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Topic / Intent Filter Pills */}
                    <div className="intent-section">
                      <span className="intent-label">SELECT INQUIRY TOPIC</span>
                      <div className="intent-pills">
                        {topics.map((t) => {
                          const isActive = activeTopic === t
                          return (
                            <button
                              key={t}
                              type="button"
                              className={`intent-pill ${isActive ? 'active' : ''}`}
                              onClick={() => {
                                setActiveTopic(t)
                                playTab()
                              }}
                            >
                              {t}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Direct-Mail Form */}
                    <form className="contact-form-body" onSubmit={submit}>
                      {/* Silent honeypot field to deter bots */}
                      <input
                        type="text"
                        name="_honey"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                        className="form-honeypot"
                        aria-hidden="true"
                      />

                      <div className="form-row-dual">
                        <div className="form-field">
                          <label htmlFor="contact-name">
                            <span>Your Name</span>
                            <span className="req-star">*</span>
                          </label>
                          <div className="input-wrap">
                            <input
                              id="contact-name"
                              name="name"
                              required
                              placeholder="e.g. Shibu"
                              value={form.name}
                              onChange={set('name')}
                              autoComplete="name"
                            />
                          </div>
                        </div>

                        <div className="form-field">
                          <label htmlFor="contact-email">
                            <span>Work Email</span>
                            <span className="req-star">*</span>
                          </label>
                          <div className="input-wrap">
                            <input
                              id="contact-email"
                              name="email"
                              required
                              type="email"
                              placeholder="e.g. name@company.com"
                              value={form.email}
                              onChange={set('email')}
                              autoComplete="email"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="form-field">
                        <label htmlFor="contact-message">
                          <span>Project Details / Message</span>
                          <span className="req-star">*</span>
                        </label>
                        <div className="input-wrap">
                          <textarea
                            id="contact-message"
                            name="message"
                            required
                            rows="4"
                            placeholder="Outline your timeline, goals, tech stack, or engineering inquiry..."
                            value={form.message}
                            onChange={set('message')}
                          />
                        </div>
                      </div>

                      {status === 'error' && errorMsg && (
                        <div className="form-error-banner" role="alert">
                          <span>{errorMsg}</span>
                          <button type="button" className="btn-fallback-mail" onClick={openMailtoFallback}>
                            Open Mail App ↗
                          </button>
                        </div>
                      )}

                      <div className="form-submit-row">
                        <button
                          className="btn-prime-contact"
                          type="submit"
                          disabled={status === 'sending'}
                        >
                          {status === 'sending' ? (
                            <>
                              <span className="dispatch-spinner" aria-hidden="true" />
                              <span>Sending Mail...</span>
                            </>
                          ) : (
                            <>
                              <span>Send Message</span>
                              <svg className="btn-send-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="22" y1="2" x2="11" y2="13" />
                                <polygon points="22 2 15 22 11 13 2 9 22 2" />
                              </svg>
                            </>
                          )}
                        </button>

                        <div className="form-disclaimer">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          </svg>
                          <span>Delivered straight to {profile.email}</span>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* ───── Executive Footer ───── */}
      <footer className="footer-executive">
        <div className="footer-glow-bar" aria-hidden="true" />

        <div className="wrap footer-content">
          <div className="footer-grid">
            {/* Column 1: Brand & Philosophy */}
            <div className="footer-col footer-col--brand">
              <div className="footer-brand">
                <span className="footer-brand-name">{profile.name}</span>
                <span className="footer-brand-dot" />
              </div>
              <p className="footer-tagline">
                Full-Stack &amp; AI Systems Engineer architecting high-performance web applications, real-time engines, and intelligent developer workflows.
              </p>
              <div className="footer-status-badge">
                <span className="footer-status-pulse" />
                <span>All systems nominal • Ready for production</span>
              </div>
            </div>

            {/* Column 2: Fast Navigation */}
            <div className="footer-col">
              <span className="footer-col-title">NAVIGATION</span>
              <ul className="footer-links">
                {navLinks.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.target}
                      onClick={(e) => {
                        e.preventDefault()
                        playClick()
                        goTo(item.target)
                      }}
                      onMouseEnter={() => playHover()}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Resources & Profiles */}
            <div className="footer-col">
              <span className="footer-col-title">RESOURCES</span>
              <ul className="footer-links">
                <li>
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noreferrer"
                    onMouseEnter={() => playHover()}
                  >
                    GitHub Profile ↗
                  </a>
                </li>
                <li>
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noreferrer"
                    onMouseEnter={() => playHover()}
                  >
                    LinkedIn Network ↗
                  </a>
                </li>
                <li>
                  <a
                    href="#contact-mailer"
                    onClick={(e) => {
                      e.preventDefault()
                      playClick()
                      openMailSystem()
                    }}
                    onMouseEnter={() => playHover()}
                  >
                    Direct Email →
                  </a>
                </li>
                <li>
                  <a
                    href={profile.resume}
                    download
                    onClick={() => playClick()}
                    onMouseEnter={() => playHover()}
                  >
                    Download Resume (PDF) ↓
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar: Copyright, Tech Credit & Back to Top */}
          <div className="footer-bottom-bar">
            <span className="footer-copy">
              &copy; {new Date().getFullYear()} {profile.name}. All rights reserved.
            </span>

            <span className="footer-built">
              Crafted with React, Three.js, Vite &amp; Framer Motion.
            </span>

            <button
              type="button"
              className="btn-back-to-top"
              onClick={scrollToTop}
              onMouseEnter={() => playHover()}
              title="Scroll smoothly back to top"
            >
              <span>Back to top</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
            </button>
          </div>
        </div>
      </footer>
    </section>
  )
}
