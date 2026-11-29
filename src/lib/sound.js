// ─────────────────────────────────────────────────────────────
// Web Audio API Synthesized Micro-Sound Effects Engine
// Zero external assets or files required. Pure browser oscillators.
// ─────────────────────────────────────────────────────────────

let audioCtx = null
let soundEnabled = false

// Safely initialize AudioContext on user gesture
function getAudioContext() {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

// Persistent sound state in localStorage
if (typeof window !== 'undefined') {
  try {
    const saved = localStorage.getItem('sound_fx_enabled')
    soundEnabled = saved === 'true'
  } catch {
    soundEnabled = false
  }
}

const listeners = new Set()

export function isSoundEnabled() {
  return soundEnabled
}

export function toggleSound() {
  soundEnabled = !soundEnabled
  try {
    localStorage.setItem('sound_fx_enabled', soundEnabled ? 'true' : 'false')
  } catch {}
  if (soundEnabled) {
    getAudioContext()
    playSuccess()
  }
  listeners.forEach((fn) => fn(soundEnabled))
  return soundEnabled
}

export function subscribeSound(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// Subtle high-tech hover tick
export function playHover() {
  if (!soundEnabled) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    const now = ctx.currentTime
    osc.frequency.setValueAtTime(620, now)
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.035)

    gain.gain.setValueAtTime(0.015, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.04)
  } catch {}
}

// Crisp cybernetic click
export function playClick() {
  if (!soundEnabled) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    const now = ctx.currentTime
    osc.frequency.setValueAtTime(940, now)
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.05)

    gain.gain.setValueAtTime(0.035, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.055)
  } catch {}
}

// Resonant harmonic success chord
export function playSuccess() {
  if (!soundEnabled) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const notes = [523.25, 659.25, 783.99] // C5, E5, G5
    const now = ctx.currentTime

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.04)

      gain.gain.setValueAtTime(0.025, now + i * 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.04)
      osc.stop(now + 0.3)
    })
  } catch {}
}

// Smooth tab transition blip
export function playTab() {
  if (!soundEnabled) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    const now = ctx.currentTime
    osc.frequency.setValueAtTime(440, now)
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.06)

    gain.gain.setValueAtTime(0.02, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.065)
  } catch {}
}
