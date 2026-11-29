import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { experience, profile } from '../data'
import { playClick } from '../lib/sound'

const dots = ['#00f0ff', '#a855f7', '#22c55e']

export default function Resume() {
  const timelineRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start 75%', 'end 60%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })

  return (
    <section id="resume" className="section veil">
      <div className="wrap resume">
        {/* Left Column: Career Overview & Actions */}
        <div className="resume-side">
          <div className="resume-badge">Career & Experience</div>
          <h2 className="section-title">Work Experience</h2>
          <p className="section-lead">
            Over 4+ years building production web apps, engineering robust APIs, and optimizing modern AI workflows.
          </p>

          <div className="resume-actions">
            <a
              className="btn btn--primary"
              href={profile.resume}
              download
              onClick={() => playClick()}
            >
              Download resume ↓
            </a>
            <a
              className="btn btn--ghost"
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              onClick={() => playClick()}
            >
              Open in new tab ↗
            </a>
          </div>

          <div className="resume-highlights-card">
            <div className="highlight-item">
              <span className="hl-num">4+</span>
              <span className="hl-desc">Years of Frontend & Full-Stack Experience</span>
            </div>
            <div className="highlight-item">
              <span className="hl-num">100%</span>
              <span className="hl-desc">Clean Architecture & Modern React/Next.js Standards</span>
            </div>
            <div className="highlight-item">
              <span className="hl-num">AI+</span>
              <span className="hl-desc">Accelerated with Claude API & Agentic Workflows</span>
            </div>
          </div>
        </div>

        {/* Right Column: Work Experience Timeline */}
        <div className="resume-main">
          <div className="work-exp-header">
            <div className="work-exp-title-row">
              <h3 className="work-exp-title">Roles & Impact</h3>
              <span className="work-exp-pill">{experience.length} Production Roles</span>
            </div>
            <span className="work-exp-meta">2021 – Present</span>
          </div>

          <div className="resume-timeline-container">
            <ol className="timeline" ref={timelineRef}>
              <span className="timeline-rail" aria-hidden="true" />
              <motion.span className="timeline-fill" style={{ scaleY: fill }} aria-hidden="true" />
              {experience.map((job, i) => (
                <li key={job.title + job.period} className="timeline-item">
                  <span
                    className="timeline-dot"
                    style={{
                      background: dots[i % dots.length],
                      boxShadow: `0 0 16px ${dots[i % dots.length]}`,
                    }}
                    aria-hidden="true"
                  />
                  <div className="timeline-header">
                    <div>
                      <h3>{job.title}</h3>
                      <p className="timeline-meta">
                        <span className="org-name">{job.org}</span> • <span className="period-tag">{job.period}</span>
                      </p>
                    </div>
                  </div>
                  <ul className="timeline-points">
                    {job.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
