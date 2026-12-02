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

// Compute exact on-screen draw box matching `.portrait-canvas` (object-fit: contain)
function getPortraitScreenBox(canvas, w, h) {
  const rect = canvas.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return null
  const scale = Math.min(rect.width / w, rect.height / h)
  const drawW = w * scale
  const drawH = h * scale
  return {
    left: rect.left + (rect.width - drawW) / 2,
    top: rect.top + (rect.height - drawH) / 2,
    scale,
    bottom: rect.bottom,
    topEdge: rect.top,
  }
}

export default function ParticlePortrait() {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [isHovered, setIsHovered] = useState(false)
  const [assembled, setAssembled] = useState(false)
  const isHoveredRef = useRef(false)
  isHoveredRef.current = isHovered

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const W = 640
    const H = 650
    const PH = 600
    const step = PH / ROWS
    const ox = (W - COLS * step) / 2
    const oy = 22
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25)

    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return undefined

    const still = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const shouldPlayIntro = !still && window.scrollY < 180

    // 4 tonal tiers of radial gradient particle sprites in luminous cyan & electric blue
    const sprites = [
      createParticleSprite(36, 110, 200),  // Tier 0: deep cyan/indigo
      createParticleSprite(0, 210, 255),   // Tier 1: electric cyan (#00E5FF)
      createParticleSprite(140, 235, 255), // Tier 2: light luminous cyan
      createParticleSprite(245, 253, 255), // Tier 3: bright specular highlight
    ]

    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 720

    const raw = atob(PORTRAIT_DATA)
    const dots = []

    for (let i = 0; i < raw.length; i++) {
      const v = raw.charCodeAt(i) / 255
      if (v < 0.11) continue

      const hx = ox + (i % COLS) * step
      const hy = oy + Math.floor(i / COLS) * step

      // Scatter origin across the entire webpage viewport for initial particle creation
      let sx = 0
      let sy = 0
      const stream = Math.random()
      if (stream < 0.52) {
        // Sweep across from the left & center hero webpage region
        sx = -40 + Math.random() * (vw * 0.64)
        sy = -20 + Math.random() * (vh + 40)
      } else if (stream < 0.78) {
        // Drift from upper & lower horizon streams
        sx = Math.random() * (vw + 60) - 30
        sy = Math.random() < 0.5 ? -35 + Math.random() * (vh * 0.25) : vh * 0.78 + Math.random() * (vh * 0.28)
      } else {
        // Orbital halo around the portrait zone
        const ang = Math.random() * Math.PI * 2
        const rad = 180 + Math.random() * 420
        sx = vw * 0.72 + Math.cos(ang) * rad
        sy = vh * 0.48 + Math.sin(ang) * rad
      }

      // Vertical bottom fade matching CSS mask on `.portrait-canvas`
      const bottomMask = hy / H > 0.8 ? Math.max(0, 1 - (hy / H - 0.8) / 0.2) : 1
      const fade = Math.min(1, (oy + PH - hy) / 90)

      // Stagger wave slightly biased so highlight structure leads softly
      const delay = 0.04 + (1 - v) * 0.34 + Math.random() * 0.32
      const dur = 1.3 + Math.random() * 0.45

      dots.push({
        hx,
        hy,
        x: hx,
        y: hy,
        vx: 0,
        vy: 0,
        sx,
        sy,
        driftX: (Math.random() - 0.35) * 32,
        driftY: (Math.random() - 0.5) * 28,
        swirl: (Math.random() < 0.5 ? -1 : 1) * (45 + Math.random() * 145),
        delay,
        dur,
        v,
        fade,
        bottomMask,
        pIdx: Math.floor(Math.random() * 256),
        s: step * (1.08 + v * 1.15),
        a: Math.min(1, 0.12 + v * 0.9),
        c: sprites[v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.78 ? 2 : 3],
        settled: true,
      })
    }

    // Pre-render the settled portrait once so idle/scrolling blits in 1 draw instead of ~8,000 sprites
    const idleCanvas = document.createElement('canvas')
    idleCanvas.width = canvas.width
    idleCanvas.height = canvas.height
    const idleCtx = idleCanvas.getContext('2d', { alpha: true })
    if (idleCtx) {
      idleCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      idleCtx.globalCompositeOperation = 'lighter'
      for (let j = 0; j < dots.length; j++) {
        const d = dots[j]
        idleCtx.globalAlpha = Math.max(0, Math.min(1, d.a * d.fade * 0.92))
        idleCtx.drawImage(d.c, d.hx - d.s / 2, d.hy - d.s / 2, d.s, d.s)
      }
      idleCtx.globalAlpha = 1
      idleCtx.globalCompositeOperation = 'source-over'
    }
    let isAllSettled = true

    // Create full-viewport intro overlay canvas so particles fly across the whole webpage unobstructed
    let overlayCanvas = null
    let overlayCtx = null
    let overlayDpr = 1
    let introActive = shouldPlayIntro

    if (introActive) {
      overlayCanvas = document.createElement('canvas')
      overlayCanvas.className = 'portrait-intro-overlay'
      overlayCanvas.setAttribute('aria-hidden', 'true')
      overlayDpr = Math.min(window.devicePixelRatio || 1, 1.25)
      overlayCanvas.width = Math.round(vw * overlayDpr)
      overlayCanvas.height = Math.round(vh * overlayDpr)
      overlayCtx = overlayCanvas.getContext('2d', { alpha: true })

      if (overlayCtx) {
        canvas.style.opacity = '0'
        document.body.appendChild(overlayCanvas)
      } else {
        introActive = false
        setAssembled(true)
      }
    } else {
      setAssembled(true)
    }

    const resizeOverlay = () => {
      if (!overlayCanvas || !introActive) return
      const w = window.innerWidth || vw
      const h = window.innerHeight || vh
      overlayCanvas.width = Math.round(w * overlayDpr)
      overlayCanvas.height = Math.round(h * overlayDpr)
    }
    if (introActive) {
      window.addEventListener('resize', resizeOverlay, { passive: true })
    }

    const mouse = { x: -999, y: -999 }
    let frame = 0
    let isVisible = true
    let currentRepulsionRadius = 60
    let phaseTick = 0
    let startTime = null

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

    function cleanupOverlay() {
      window.removeEventListener('resize', resizeOverlay)
      if (overlayCanvas && overlayCanvas.parentNode) {
        overlayCanvas.parentNode.removeChild(overlayCanvas)
      }
      overlayCanvas = null
      overlayCtx = null
    }

    function drawIntro(now) {
      if (startTime === null) startTime = now
      const elapsed = (now - startTime) / 1000
      const box = getPortraitScreenBox(canvas, W, H)
      const curVH = window.innerHeight || vh
      const curVW = window.innerWidth || vw

      // Cancel intro cleanly if user scrolled hero completely out of view
      if (!box || box.bottom < 40 || box.topEdge > curVH) {
        introActive = false
        canvas.style.opacity = '1'
        setAssembled(true)
        cleanupOverlay()
        drawLocal(now)
        return
      }

      phaseTick = Math.floor((now / 1000) * 40) & 255
      overlayCtx.setTransform(overlayDpr, 0, 0, overlayDpr, 0, 0)
      overlayCtx.clearRect(0, 0, curVW, curVH)
      overlayCtx.globalCompositeOperation = 'lighter'

      let settledCount = 0

      for (let j = 0; j < dots.length; j++) {
        const d = dots[j]
        const tx = box.left + d.hx * box.scale
        const ty = box.top + d.hy * box.scale
        const rawT = (elapsed - d.delay) / d.dur
        const wob = SINE_TABLE[(phaseTick + d.pIdx) & 255]

        let curX
        let curY
        let sizeScale = 1
        let alphaMult = 1
        let spriteImg = d.c

        if (rawT <= 0) {
          // Gentle pre-convergence stardust drift across the webpage
          curX = d.sx + d.driftX * elapsed
          curY = d.sy + d.driftY * elapsed
          const birth = Math.min(1, elapsed / 0.25)
          alphaMult = birth * (0.42 + 0.18 * wob)
          sizeScale = 1.15
          if (d.v > 0.55) spriteImg = sprites[2]
        } else if (rawT >= 1) {
          settledCount++
          curX = tx + wob * 0.35 * box.scale
          curY = ty
          alphaMult = d.fade * d.bottomMask * (0.88 + 0.12 * wob)
        } else {
          // Smooth curved vortex convergence toward final portrait coordinates
          const startX = d.sx + d.driftX * d.delay
          const startY = d.sy + d.driftY * d.delay
          const dx = tx - startX
          const dy = ty - startY
          const dist = Math.hypot(dx, dy) || 1
          const perpX = -dy / dist
          const perpY = dx / dist

          // Quintic-quartic ease-out for magnetic lock-in
          const inv = 1 - rawT
          const ease = 1 - inv * inv * inv * inv
          const arc = Math.sin(ease * Math.PI) * d.swirl

          curX = startX + dx * ease + perpX * arc
          curY = startY + dy * ease + perpY * arc

          // Subtle mid-flight flare + smooth bottom mask blend near landing
          const flightPeak = Math.sin(rawT * Math.PI)
          sizeScale = 1 + flightPeak * 0.45
          const landingBlend = rawT > 0.72 ? (rawT - 0.72) / 0.28 : 0
          const targetAlpha = d.fade * d.bottomMask * (0.88 + 0.12 * wob)
          alphaMult = (0.55 + flightPeak * 0.45) * (1 - landingBlend) + targetAlpha * landingBlend

          if (flightPeak > 0.45 && d.v > 0.45) spriteImg = sprites[2]
        }

        const drawSize = d.s * box.scale * sizeScale
        const finalAlpha = Math.max(0, Math.min(1, d.a * alphaMult))
        overlayCtx.globalAlpha = finalAlpha
        overlayCtx.drawImage(spriteImg, curX - drawSize / 2, curY - drawSize / 2, drawSize, drawSize)
      }

      overlayCtx.globalAlpha = 1
      overlayCtx.globalCompositeOperation = 'source-over'

      // Hand off seamlessly to interactive portrait canvas the moment all particles converge
      if (settledCount === dots.length) {
        introActive = false
        drawLocal(now)
        canvas.style.opacity = '1'
        setAssembled(true)
        cleanupOverlay()
      }
    }

    function drawLocal(now) {
      const t = now / 1000
      phaseTick = Math.floor(t * 40) & 255

      const targetR = isHoveredRef.current ? 70 : 55
      currentRepulsionRadius += (targetR - currentRepulsionRadius) * 0.15

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)

      const R = currentRepulsionRadius
      const R2 = R * R
      const hasMouse = mouse.x > -100

      if (isAllSettled && !hasMouse && !still && idleCtx) {
        ctx.drawImage(idleCanvas, 0, 0, W, H)
        ctx.globalCompositeOperation = 'lighter'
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
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
        return
      }

      ctx.globalCompositeOperation = 'lighter'

      let anyUnsettled = false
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
            anyUnsettled = true
            d.vx = (d.vx + (d.hx - d.x) * 0.035) * 0.82
            d.vy = (d.vy + (d.hy - d.y) * 0.035) * 0.82
            d.x += d.vx
            d.y += d.vy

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
        const alpha = Math.min(1, (d.a + prox * 0.4) * d.fade * (0.88 + 0.12 * wob))
        const size = d.s * (1 + prox * 0.35)

        ctx.globalAlpha = Math.max(0, alpha)

        const spriteImg = prox > 0.4 ? sprites[3] : prox > 0.15 ? sprites[2] : d.c
        ctx.drawImage(spriteImg, d.x - size / 2 + wob * 0.35, d.y - size / 2, size, size)

        if (prox > 0.35) {
          ctx.globalAlpha = prox * 0.2
          ctx.drawImage(sprites[1], d.x - size * 0.85, d.y - size * 0.85, size * 1.7, size * 1.7)
        }
      }

      isAllSettled = !hasMouse && !anyUnsettled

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
        if (introActive) {
          drawIntro(now)
        } else {
          drawLocal(now)
        }
        frame = requestAnimationFrame(loop)
      }
    }

    let inView = true
    const updateVisibility = () => {
      const next = inView && !document.hidden
      if (next && !isVisible) {
        isVisible = true
        frame = requestAnimationFrame(loop)
      } else if (!next && isVisible) {
        isVisible = false
        cancelAnimationFrame(frame)
      }
    }

    const watcher = window.IntersectionObserver
      ? new IntersectionObserver(
          ([entry]) => {
            inView = entry?.isIntersecting ?? true
            updateVisibility()
          },
          { threshold: 0.05 }
        )
      : null

    if (watcher) watcher.observe(canvas)
    document.addEventListener('visibilitychange', updateVisibility)

    if (still) {
      drawLocal(0)
    } else {
      frame = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(frame)
      if (watcher) watcher.disconnect()
      document.removeEventListener('visibilitychange', updateVisibility)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointerup', onPointerLeave)
      cleanupOverlay()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={`hero-portrait-card ${isHovered ? 'has-hover' : ''} ${assembled ? 'is-assembled' : 'is-assembling'}`}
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
