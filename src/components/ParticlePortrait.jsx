import { useEffect, useRef, useState } from 'react'
import { COLS, ROWS, PORTRAIT_DATA } from './portraitData'

// Precomputed sine table to eliminate thousands of Math.sin calls per frame
const SINE_TABLE = new Float32Array(256)
for (let i = 0; i < 256; i++) {
  SINE_TABLE[i] = Math.sin((i / 256) * Math.PI * 2)
}

function createParticleSprite(r, g, b) {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 32
  const x = c.getContext('2d')
  if (!x) return c
  const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16)
  const rgb = `${r},${g},${b}`
  gr.addColorStop(0, `rgba(${rgb},1)`)
  gr.addColorStop(0.28, `rgba(${rgb},0.9)`)
  gr.addColorStop(0.5, `rgba(${rgb},0.18)`)
  gr.addColorStop(1, `rgba(${rgb},0)`)
  x.fillStyle = gr
  x.fillRect(0, 0, 32, 32)
  return c
}

export default function ParticlePortrait() {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [isHovered, setIsHovered] = useState(false)
  const isHoveredRef = useRef(false)
  isHoveredRef.current = isHovered

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const W = 640
    const H = 700
    const PH = 600
    const step = PH / ROWS
    const ox = (W - COLS * step) / 2
    const oy = 60
    // Keep DPR optimized for smooth 60-120fps without excessive GPU fill rate
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35)

    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // 4 tonal tiers of radial gradient particle sprites in luminous cyan & electric blue
    const sprites = [
      createParticleSprite(36, 110, 200),  // Tier 0: deep cyan/indigo
      createParticleSprite(0, 210, 255),   // Tier 1: electric cyan (#00E5FF)
      createParticleSprite(140, 235, 255), // Tier 2: light luminous cyan
      createParticleSprite(245, 253, 255), // Tier 3: bright specular highlight
    ]

    const raw = atob(PORTRAIT_DATA)
    const dots = []

    for (let i = 0; i < raw.length; i++) {
      const v = raw.charCodeAt(i) / 255
      if (v < 0.11) continue // Skip dim background pixels for maximum efficiency

      const hx = ox + (i % COLS) * step
      const hy = oy + Math.floor(i / COLS) * step

      dots.push({
        hx,
        hy,
        x: hx,
        y: hy,
        vx: 0,
        vy: 0,
        pIdx: Math.floor(Math.random() * 256), // Lookup index for fast sine table
        s: step * (1.08 + v * 1.15),
        a: Math.min(1, 0.12 + v * 0.9),
        c: sprites[v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.78 ? 2 : 3],
        settled: true,
      })
    }

    const mouse = { x: -999, y: -999 }
    let frame = 0
    let isVisible = true
    let currentRepulsionRadius = 60
    let phaseTick = 0

    function updateMousePos(clientX, clientY) {
      const r = canvas.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) return
      mouse.x = ((clientX - r.left) * W) / r.width
      mouse.y = ((clientY - r.top) * H) / r.height
    }

    function onPointerMove(e) {
      updateMousePos(e.clientX, e.clientY)
    }

    function onPointerLeave() {
      mouse.x = -999
      mouse.y = -999
    }

    canvas.addEventListener('pointermove', onPointerMove, { passive: true })
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true })
    canvas.addEventListener('pointerup', onPointerLeave, { passive: true })

    function draw(now) {
      const t = now / 1000
      phaseTick = Math.floor(t * 40) & 255

      const targetR = isHoveredRef.current ? 70 : 55
      currentRepulsionRadius += (targetR - currentRepulsionRadius) * 0.15

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'

      const R = currentRepulsionRadius
      const R2 = R * R
      const hasMouse = mouse.x > -100

      for (let j = 0; j < dots.length; j++) {
        const d = dots[j]
        let prox = 0

        if (!still) {
          if (hasMouse) {
            const dx = d.x - mouse.x
            const dy = d.y - mouse.y
            const q = dx * dx + dy * dy

            if (q < R2) {
              const dist = Math.sqrt(q) || 1
              prox = 1 - dist / R
              const f = prox * 0.55
              d.vx += (dx / dist) * f
              d.vy += (dy / dist) * f
              d.settled = false
            }
          }

          if (!d.settled) {
            d.vx = (d.vx + (d.hx - d.x) * 0.035) * 0.82
            d.vy = (d.vy + (d.hy - d.y) * 0.035) * 0.82
            d.x += d.vx
            d.y += d.vy

            // Mark as settled once it returns to equilibrium
            if (
              !hasMouse &&
              Math.abs(d.vx) < 0.008 &&
              Math.abs(d.vy) < 0.008 &&
              Math.abs(d.x - d.hx) < 0.08 &&
              Math.abs(d.y - d.hy) < 0.08
            ) {
              d.x = d.hx
              d.y = d.hy
              d.vx = 0
              d.vy = 0
              d.settled = true
            }
          }
        }

        const wob = still ? 0 : SINE_TABLE[(phaseTick + d.pIdx) & 255]
        const fade = Math.min(1, (oy + PH - d.hy) / 90)
        const alpha = Math.min(1, (d.a + prox * 0.4) * fade * (0.88 + 0.12 * wob))
        const size = d.s * (1 + prox * 0.35)

        ctx.globalAlpha = Math.max(0, alpha)

        const spriteImg = prox > 0.4 ? sprites[3] : prox > 0.15 ? sprites[2] : d.c
        ctx.drawImage(spriteImg, d.x - size / 2 + wob * 0.35, d.y - size / 2, size, size)

        if (prox > 0.35) {
          ctx.globalAlpha = prox * 0.2
          ctx.drawImage(sprites[1], d.x - size * 0.85, d.y - size * 0.85, size * 1.7, size * 1.7)
        }
      }

      // Lightweight ambient cosmic stars (8 points)
      if (!still) {
        for (let k = 0; k < 8; k++) {
          const ang = k * 2.4 + t * 0.05
          const rad = 200 + ((k * 37) % 100)
          const size = 3 + (k % 3) * 2
          ctx.globalAlpha = 0.15 + 0.2 * Math.abs(SINE_TABLE[(phaseTick + k * 30) & 255])
          ctx.drawImage(
            sprites[1 + (k % 3)],
            W / 2 + Math.cos(ang) * rad - size / 2,
            H / 2 + Math.sin(ang) * rad * 1.05 - size / 2,
            size,
            size,
          )
        }
      }

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    function loop(now) {
      if (isVisible) {
        draw(now)
        frame = requestAnimationFrame(loop)
      }
    }

    // IntersectionObserver: cancel animation loop completely when scrolled out of view!
    const watcher = window.IntersectionObserver
      ? new IntersectionObserver(
          ([entry]) => {
            const visible = entry?.isIntersecting ?? true
            if (visible && !isVisible) {
              isVisible = true
              frame = requestAnimationFrame(loop)
            } else if (!visible && isVisible) {
              isVisible = false
              cancelAnimationFrame(frame)
            }
          },
          { threshold: 0.05 }
        )
      : null

    if (watcher) watcher.observe(canvas)

    if (still) {
      draw(0)
    } else {
      frame = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(frame)
      if (watcher) watcher.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointerup', onPointerLeave)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={`hero-portrait-card ${isHovered ? 'has-hover' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="portrait-glow-ambient" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className="portrait-canvas"
        aria-label="Interactive particle portrait of Abhijith"
      />
    </div>
  )
}
