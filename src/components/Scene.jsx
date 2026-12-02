import { useEffect, useRef, Component } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader.js'
import { CopyShader } from 'three/examples/jsm/shaders/CopyShader.js'
import { scrollState } from '../lib/scrollState'

// ─────────────────────────────────────────────────────────────
// Starfield Close Fixed Parameters
// ─────────────────────────────────────────────────────────────
const CONFIG = {
  bgColor: '#060714',      // deep obsidian space tint
  flameColor: '#aee9ff',   // corner-flame color A
  flameColor2: '#c79bff',  // corner-flame color B
  flameAmt: 0.12,          // corner-flame intensity (subtle ambient flare)
  colorA: '#aef6cf',       // star tint A (mint)
  colorB: '#5fe6a0',       // star tint B (jade)
  colorC: '#f1f5f9',       // star tint C (diamond bone)
  opacity: 1.8,
  pointSize: 26,           // crisp stardust scale (no giant blurry blobs)
  brightness: 1.6,
  drift: 2.2,              // steady tunnel speed
  twinkle: 1,
  spin: 0.025,             // barrel rotation rate
  repelRadius: 5,
  repelStrength: 0.35,
  scrollPush: 8,           // forward camera dive on scroll
  scrollDrift: 6,          // extra drift surge on scroll
  scrollSpin: 0.1,         // extra spin on scroll
  parallax: 0.5,           // cursor camera offset
}

// Helpers
const lerp = (a, b, t) => a + (b - a) * t
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
function hexToVec3(hex) {
  const n = parseInt(hex.slice(1), 16)
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

class SceneErrorBoundary extends Component {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error) {
    console.error('Starfield Scene Error:', error)
  }
  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

function StarfieldCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.VSMShadowMap

    // Scene & Fog
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x000000)
    scene.fog = new THREE.Fog(0x000000, 0, 15)

    // Camera
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 80)
    camera.position.set(0, 0, 5)

    // Layers
    const LAYERS = { NONE: 0, TORUS_SCENE: 1, BLOOM_SCENE: 2, ENTIRE_SCENE: 3 }
    camera.layers.enable(LAYERS.TORUS_SCENE)
    camera.layers.enable(LAYERS.BLOOM_SCENE)
    camera.layers.enable(LAYERS.ENTIRE_SCENE)
    scene.add(camera)

    // Starfield Geometry
    const count = 4200
    const depth = 30
    const positions = new Float32Array(count * 3)
    const palette   = new Float32Array(count)
    const bright    = new Float32Array(count)
    const scales    = new Float32Array(count)
    const phases    = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3]     = (Math.random() - 0.5) * 24  // x: box width 24
      positions[i3 + 1] = (Math.random() - 0.5) * 16  // y: box height 16
      positions[i3 + 2] = (Math.random() - 0.5) * 30  // z: box depth 30
      palette[i] = Math.floor(Math.random() * 3)      // 0 / 1 / 2 -> tint A / B / C
      bright[i]  = 0.7 + Math.random() * 0.6
      scales[i]  = 0.5 + Math.pow(Math.random(), 1.4) * 2.5
      phases[i]  = Math.random()
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    geometry.setAttribute('aPalette', new THREE.BufferAttribute(palette, 1))
    geometry.setAttribute('aBright', new THREE.BufferAttribute(bright, 1))

    // Starfield Material & Shaders
    const uniforms = {
      uTime: { value: 0 },
      uSize: { value: CONFIG.pointSize },
      uOpacity: { value: 0 },
      uDrift: { value: 0 },
      uDepth: { value: depth },
      uTwinkle: { value: CONFIG.twinkle },
      uCursor: { value: new THREE.Vector3() },
      uRepelRadius: { value: CONFIG.repelRadius },
      uRepelStrength: { value: CONFIG.repelStrength },
      uActivity: { value: 0 },
      uColorA: { value: hexToVec3(CONFIG.colorA) },
      uColorB: { value: hexToVec3(CONFIG.colorB) },
      uColorC: { value: hexToVec3(CONFIG.colorC) },
      uBrightness: { value: CONFIG.brightness },
    }

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: `
        uniform float uTime; uniform float uSize; uniform float uDrift; uniform float uDepth; uniform float uTwinkle;
        uniform vec3 uCursor; uniform float uRepelRadius; uniform float uRepelStrength; uniform float uActivity;
        uniform vec3 uColorA; uniform vec3 uColorB; uniform vec3 uColorC;
        attribute float aScale; attribute float aPhase; attribute float aPalette; attribute float aBright;
        varying vec3 vColor; varying float vTwinkle;
        void main() {
          vec3 pos = position;
          // Endless drift toward +Z with mod-wrap.
          pos.z = mod(pos.z + uDrift + (uDepth * 0.5), uDepth) - (uDepth * 0.5);

          float tw = sin(uTime * 1.6 + aPhase * 6.2831);
          vTwinkle = (1.0 - uTwinkle) + uTwinkle * (0.55 + 0.45 * tw);

          vec4 modelPosition = modelMatrix * vec4(pos, 1.0);

          vec3 toParticle = modelPosition.xyz - uCursor;
          float dist = length(toParticle);
          float falloff = smoothstep(uRepelRadius, 0.0, dist);
          modelPosition.xyz += normalize(toParticle + vec3(0.0001)) * falloff * uRepelStrength * uActivity;

          vec4 viewPosition = viewMatrix * modelPosition;
          gl_Position = projectionMatrix * viewPosition;
          gl_PointSize = clamp(uSize * aScale * (1.0 / -viewPosition.z), 1.0, 22.0);

          vec3 base = aPalette < 0.5 ? uColorA : (aPalette < 1.5 ? uColorB : uColorC);
          vColor = base * aBright;
        }
      `,
      fragmentShader: `
        uniform float uOpacity; uniform float uBrightness;
        varying vec3 vColor; varying float vTwinkle;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float strength = pow(1.0 - d * 2.0, 4.0);
          vec3 color = mix(vec3(0.0), vColor, strength);
          gl_FragColor = vec4(color * uBrightness, strength * uOpacity * vTwinkle);
        }
      `,
    })

    const points = new THREE.Points(geometry, material)
    points.layers.enable(LAYERS.ENTIRE_SCENE)

    const group = new THREE.Group()
    group.add(points)
    scene.add(group)

    // Composers
    const renderScene = new RenderPass(scene, camera)

    // Torus Composer
    const torusComposer = new EffectComposer(renderer)
    torusComposer.renderToScreen = false
    torusComposer.addPass(renderScene)
    torusComposer.addPass(new ShaderPass(GammaCorrectionShader))
    torusComposer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.15, 0.2, 0))
    torusComposer.addPass(new ShaderPass(CopyShader))

    // Bloom Composer
    const bloomComposer = new EffectComposer(renderer)
    bloomComposer.renderToScreen = false
    bloomComposer.addPass(renderScene)
    bloomComposer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.25, 0.45, 0))
    bloomComposer.addPass(new ShaderPass(GammaCorrectionShader))

    // Final Pass Shader
    const FinalPassShader = {
      uniforms: {
        iTime:        { value: 0 },
        tDiffuse:     { value: null },
        torusTexture: { value: null },
        bloomTexture: { value: null },
        haloTexture:  { value: new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1) },
        uBg:       { value: hexToVec3(CONFIG.bgColor) },
        uFlameA:   { value: hexToVec3(CONFIG.flameColor) },
        uFlameB:   { value: hexToVec3(CONFIG.flameColor2) },
        uFlameAmt: { value: CONFIG.flameAmt },
      },
      vertexShader: `
        varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform float iTime; uniform sampler2D tDiffuse; uniform sampler2D bloomTexture; uniform sampler2D torusTexture; uniform sampler2D haloTexture;
        uniform vec3 uBg; uniform vec3 uFlameA; uniform vec3 uFlameB; uniform float uFlameAmt;
        varying vec2 vUv;
        vec3 warp3d(vec3 pos, float t){ float curv=.8,a=1.9,b=0.7; pos*=2.;
          pos.x+=curv*sin(t+a*pos.y)+t*b; pos.y+=curv*cos(t+a*pos.x);
          pos.z+=curv*sin(t+a*pos.z)+t*b; pos.z+=curv*cos(t+a*pos.y);
          pos.z+=curv*sin(t+a*pos.x)+t*b; pos.x+=curv*cos(t+a*pos.z);
          return 0.5+0.5*cos(pos.xyz+vec3(1,2,4)); }
        void main(){
          vec2 uv = 2.*vUv - 1.;
          vec3 w = pow(warp3d(vec3(uv.x, sin(uv.y), uv.y), iTime*1.5), vec3(1.5));
          vec3 flame = 1.5*uFlameA*w.x; flame*=w.y; flame += uFlameB*w.z;
          flame *= smoothstep(0.25, 1., abs(uv.y));
          float md = smoothstep(-0.7, 1., -uv.y*uv.x); flame *= md*md;
          vec3 bg = uBg * (1.0 - 0.4 * length(uv));
          vec3 halo = texture2D(haloTexture, vUv).xyz;
          gl_FragColor = vec4(bg + flame*uFlameAmt + texture2D(bloomTexture, vUv).xyz + texture2D(torusTexture, vUv).xyz + texture2D(tDiffuse, vUv).xyz + halo, 1.);
        }
      `,
    }

    const finalPass = new ShaderPass(FinalPassShader)
    finalPass.uniforms.bloomTexture.value = bloomComposer.renderTarget1.texture
    finalPass.uniforms.torusTexture.value = torusComposer.renderTarget1.texture

    const finalComposer = new EffectComposer(renderer)
    finalComposer.addPass(renderScene)
    finalComposer.addPass(finalPass)

    // Pointer Interaction (World-space cursor void)
    const mouseTarget = { x: 0, y: 0 }
    const mouseSmooth = { x: 0, y: 0 }
    const POINTER = { world: new THREE.Vector3(), activity: 0, active: false, lastMove: performance.now() }

    const onMouseMove = (e) => {
      mouseTarget.x = (e.clientX / window.innerWidth) * 2 - 1
      mouseTarget.y = -((e.clientY / window.innerHeight) * 2 - 1)
      POINTER.active = true
      POINTER.lastMove = performance.now()
    }
    const onMouseOut = () => {
      POINTER.active = false
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mouseout', onMouseOut, { passive: true })

    const _ndc = new THREE.Vector3(), _dir = new THREE.Vector3(), _tgt = new THREE.Vector3()
    function updatePointer() {
      _tgt.set(0, 0, 0)
      if (POINTER.active) {
        _ndc.set(mouseSmooth.x, mouseSmooth.y, 0.5).unproject(camera)
        _dir.copy(_ndc).sub(camera.position).normalize()
        const dn = _dir.z
        if (Math.abs(dn) > 1e-4) {
          const tt = -camera.position.z / dn
          if (tt > 0 && Number.isFinite(tt)) _tgt.copy(camera.position).addScaledVector(_dir, tt)
        }
      }
      POINTER.world.lerp(_tgt, 0.12)
      const idle = (performance.now() - POINTER.lastMove) / 1000
      const want = (POINTER.active && idle < 3) ? 1 : 0
      POINTER.activity += (want - POINTER.activity) * 0.06
      uniforms.uCursor.value.copy(POINTER.world)
      uniforms.uActivity.value = POINTER.activity
    }

    // Scroll Input
    let scrollTarget = 0, scrollSmooth = 0, scrollCurrent = 0
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      scrollTarget = max > 0 ? clamp(window.scrollY / max, 0, 1) : (scrollState.progress || 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    // State
    let driftAcc = 0
    const appearStart = performance.now()
    let t0 = performance.now() / 1000

    // Window Resize
    const onResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const curDpr = Math.min(window.devicePixelRatio || 1, 1.5)
      renderer.setPixelRatio(curDpr)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()

      torusComposer.setPixelRatio(curDpr)
      torusComposer.setSize(w, h)
      bloomComposer.setPixelRatio(curDpr)
      bloomComposer.setSize(w, h)
      finalComposer.setPixelRatio(curDpr)
      finalComposer.setSize(w, h)
      onScroll()
    }
    window.addEventListener('resize', onResize)
    onResize()

    // Main Render Loop
    let animId
    function animate() {
      animId = requestAnimationFrame(animate)

      const t = performance.now() / 1000
      const dt = Math.min(0.05, t - t0)
      t0 = t

      finalPass.uniforms.iTime.value = t

      if (scrollState.progress !== undefined) {
        scrollTarget = clamp(scrollState.progress, 0, 1)
      }

      scrollSmooth  = lerp(scrollSmooth, scrollTarget, 0.10)
      scrollCurrent = lerp(scrollCurrent, scrollSmooth, 0.06)
      mouseSmooth.x = lerp(mouseSmooth.x, mouseTarget.x, 0.06)
      mouseSmooth.y = lerp(mouseSmooth.y, mouseTarget.y, 0.06)

      updatePointer()

      // Per-frame scene update
      uniforms.uTime.value = t
      driftAcc += dt * (CONFIG.drift + scrollCurrent * CONFIG.scrollDrift)
      uniforms.uDrift.value = driftAcc

      camera.position.set(
        mouseSmooth.x * CONFIG.parallax,
        mouseSmooth.y * CONFIG.parallax,
        5 - scrollCurrent * CONFIG.scrollPush
      )
      camera.lookAt(mouseSmooth.x * CONFIG.parallax, mouseSmooth.y * CONFIG.parallax, -10)

      const elapsed = performance.now() - appearStart
      const fade = clamp((elapsed - 300) / 1400, 0, 1)
      uniforms.uOpacity.value = fade * CONFIG.opacity

      group.rotation.z += dt * (CONFIG.spin + scrollCurrent * CONFIG.scrollSpin)

      // Keep finalPass textures synced with active composer buffers
      finalPass.uniforms.bloomTexture.value = bloomComposer.readBuffer.texture || bloomComposer.renderTarget1.texture
      finalPass.uniforms.torusTexture.value = torusComposer.readBuffer.texture || torusComposer.renderTarget1.texture

      camera.layers.set(LAYERS.TORUS_SCENE)
      torusComposer.render()
      camera.layers.set(LAYERS.BLOOM_SCENE)
      bloomComposer.render()
      camera.layers.set(LAYERS.ENTIRE_SCENE)
      finalComposer.render()
    }
    animId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseout', onMouseOut)
      renderer.dispose()
      geometry.dispose()
      material.dispose()
      torusComposer.dispose()
      bloomComposer.dispose()
      finalComposer.dispose()
    }
  }, [])

  return (
    <div className="scene" aria-hidden="true">
      <canvas
        ref={canvasRef}
        style={{
          width: '100vw',
          height: '100vh',
          display: 'block',
          position: 'fixed',
          inset: 0,
        }}
      />
    </div>
  )
}

export default function Scene() {
  return (
    <SceneErrorBoundary>
      <StarfieldCanvas />
    </SceneErrorBoundary>
  )
}
