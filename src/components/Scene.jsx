import { Component } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { scrollState } from '../lib/scrollState'

// Subtle camera parallax responding to mouse pointer and scroll progress
function SpaceCamera() {
  useFrame((state, dt) => {
    const p = scrollState.progress
    const cam = state.camera

    const camX = Math.sin(p * Math.PI * 2) * 0.8 + state.pointer.x * 0.35
    const camY = state.pointer.y * 0.25 - p * 0.5
    const camZ = 8.0 - p * 1.5

    cam.position.x = THREE.MathUtils.damp(cam.position.x, camX, 2.5, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, camY, 2.5, dt)
    cam.position.z = THREE.MathUtils.damp(cam.position.z, camZ, 2.5, dt)
    cam.lookAt(0, 0, 0)
  })

  return null
}

// Error Boundary to prevent any WebGL issues from affecting the DOM
class SceneErrorBoundary extends Component {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error) {
    console.error('Scene rendering error:', error)
  }
  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

// ─────────────────────────────────────────────────────────────
// Clean Ambient 3D Space Background (CMD & floating logos removed)
// ─────────────────────────────────────────────────────────────
export default function Scene() {
  return (
    <SceneErrorBoundary>
      <div className="scene" aria-hidden="true">
        <Canvas
          dpr={[1, 1.25]}
          camera={{ position: [0, 0, 8], fov: 45 }}
          gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', depth: false, stencil: false }}
        >
          <fog attach="fog" args={['#07070A', 8.5, 22]} />
          <ambientLight intensity={0.5} />

          <SpaceCamera />

          {/* Deep ambient cosmic dust and stars - optimized vertex count */}
          <Sparkles count={60} scale={[18, 14, 14]} size={2.0} speed={0.25} color="#00F0FF" opacity={0.45} />
          <Sparkles count={35} scale={[16, 12, 12]} size={1.8} speed={0.2} color="#A259FF" opacity={0.35} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  )
}
