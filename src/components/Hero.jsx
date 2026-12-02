import { motion, useScroll, useTransform } from 'framer-motion'
import { profile } from '../data'
import { goTo, openMailSystem } from '../lib/scrollState'
import { playClick } from '../lib/sound'
import ParticlePortrait from './ParticlePortrait'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }
const line = { hidden: { y: '115%' }, show: { y: 0, transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] } } }
const fade = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } } }

export default function Hero() {
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 520], [1, 0])
  const y = useTransform(scrollY, [0, 520], [0, -75])
  const words = profile.name.split(' ')

  return (
    <section id="home" className="hero">
      <motion.div className="hero-inner" style={{ opacity, y }} variants={container} initial="hidden" animate="show">
        <div className="hero-grid">
          {/* Left Column: Developer Profile Details & CTAs */}
          <div className="hero-content">
            {profile.status && (
              <motion.div className="hero-status-pill" variants={fade}>
                <span className="status-ping-wrap">
                  <span className="status-ping" />
                  <span className="status-dot" />
                </span>
                <span className="status-text">
                  <strong>Available</strong> for projects & engineering roles
                </span>
              </motion.div>
            )}

            <h1 className="hero-name" aria-label={profile.name}>
              {words.map((w) => (
                <span className="mask" key={w} aria-hidden="true">
                  <motion.span className="mask-inner" variants={line}>
                    {w}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.div className="hero-role-row" variants={fade}>
              <span className="hero-role-title">{profile.role}</span>
              <span className="hero-role-divider" />
              <span className="hero-role-chips">
                <span>MERN</span>
                <span className="chip-dot">•</span>
                <span>Next.js</span>
                <span className="chip-dot">•</span>
                <span>AI Workflows</span>
              </span>
            </motion.div>

            <motion.p className="hero-lead" variants={fade}>
              I design and build web apps end to end with <strong>MongoDB</strong>, <strong>Express</strong>, <strong>React</strong>, <strong>Next.js</strong>, and <strong>Node</strong>, with <strong>Claude</strong> in my workflow.
            </motion.p>

            <motion.div className="hero-actions" variants={fade}>
              <a
                className="btn-prime"
                href="#work"
                onClick={(e) => {
                  e.preventDefault()
                  goTo('#work')
                }}
              >
                <span>View my work</span>
                <svg className="btn-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>

              <a className="btn-glass" href={profile.resume} download>
                <span>Download resume</span>
                <svg className="btn-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 3.5V11M8 11L4.5 7.5M8 11L11.5 7.5M3 13.5H13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </motion.div>

            {/* Social Links */}
            <motion.div className="hero-social-strip" variants={fade}>
              <span className="social-label">Connect:</span>
              <div className="social-buttons">
                <a
                  className="social-btn"
                  href={profile.socials?.find((s) => s.label === 'GitHub')?.href || 'https://github.com/Abhijith2022'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub Profile"
                  title="GitHub"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                </a>

                <a
                  className="social-btn"
                  href={profile.socials?.find((s) => s.label === 'LinkedIn')?.href || 'https://www.linkedin.com/in/abhijithea1/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn Profile"
                  title="LinkedIn"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.8v8.37h-2.8v-8.37M7.86 6.54a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28z" />
                  </svg>
                </a>

                <a
                  className="social-btn"
                  href="#contact-mailer"
                  aria-label="Send Direct Mail"
                  title="Send Mail Directly"
                  onClick={(e) => {
                    e.preventDefault()
                    playClick()
                    openMailSystem()
                  }}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </a>
              </div>
            </motion.div>

            {/* High-Tech Telemetry Stats Panel */}
            <motion.div className="hero-stats-panel" variants={fade}>
              <div className="stat-card">
                <span className="stat-card-value">4+ Years</span>
                <span className="stat-card-label">Engineering Experience</span>
              </div>
              <div className="stat-card-divider" />
              <div className="stat-card">
                <span className="stat-card-value">Full-Stack</span>
                <span className="stat-card-label">MERN & Next.js Core</span>
              </div>
              <div className="stat-card-divider" />
              <div className="stat-card">
                <span className="stat-card-value">AI-Powered</span>
                <span className="stat-card-label">Claude API & Agents</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Interactive Particle Portrait with Scatter-to-Form Intro */}
          <div className="hero-portrait-col">
            <ParticlePortrait />
          </div>
        </div>
      </motion.div>

      <motion.p className="hero-scroll" style={{ opacity }}>
        Scroll to explore
      </motion.p>
    </section>
  )
}
