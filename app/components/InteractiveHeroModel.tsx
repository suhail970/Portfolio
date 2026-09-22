"use client";
/* eslint-disable react/no-unknown-property */

import {
  Component,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, PerspectiveCamera, useGLTF, useProgress } from '@react-three/drei'
import {
  ACESFilmicToneMapping,
  Box3,
  MathUtils,
  Mesh,
  SRGBColorSpace,
  Vector3,
  type Group,
} from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'

const MODEL_URL = '/models/suhailfinal.glb'
const MAX_TILT = MathUtils.degToRad(24)
const CURSOR_TILT_X = MathUtils.degToRad(3)
const CURSOR_TILT_Y = MathUtils.degToRad(5)

class InteractionController {
  dragging = false
  pointerId: number | null = null
  private lastX = 0
  private lastY = 0
  private lastTime = 0
  private pointerX = 0
  private pointerY = 0
  private targetX = 0
  private targetY = 0
  private velocityX = 0
  private velocityY = 0
  private idleAngle = 0
  private idleStrength = 0
  private resumeAt = 0

  setPointer(clientX: number, clientY: number, bounds: DOMRect) {
    this.pointerX = MathUtils.clamp(((clientX - bounds.left) / Math.max(bounds.width, 1)) * 2 - 1, -1, 1)
    this.pointerY = MathUtils.clamp(((clientY - bounds.top) / Math.max(bounds.height, 1)) * 2 - 1, -1, 1)
  }

  begin(pointerId: number, clientX: number, clientY: number) {
    this.dragging = true
    this.pointerId = pointerId
    this.lastX = clientX
    this.lastY = clientY
    this.lastTime = performance.now()
    this.velocityX = 0
    this.velocityY = 0
    this.idleStrength = 0
    this.resumeAt = Number.POSITIVE_INFINITY
  }

  move(pointerId: number, clientX: number, clientY: number) {
    if (!this.dragging || this.pointerId !== pointerId) return
    const now = performance.now()
    const elapsed = Math.max((now - this.lastTime) / 1000, 1 / 120)
    const deltaX = clientX - this.lastX
    const deltaY = clientY - this.lastY

    this.targetX = MathUtils.clamp(this.targetX + deltaY * 0.006, -MAX_TILT, MAX_TILT)
    this.targetY += deltaX * 0.008
    this.velocityX = MathUtils.clamp((deltaY * 0.006) / elapsed, -2.2, 2.2)
    this.velocityY = MathUtils.clamp((deltaX * 0.008) / elapsed, -3.4, 3.4)
    this.lastX = clientX
    this.lastY = clientY
    this.lastTime = now
  }

  finish(pointerId: number) {
    if (!this.dragging || this.pointerId !== pointerId) return false
    this.dragging = false
    this.pointerId = null
    this.resumeAt = performance.now() + 1900
    return true
  }

  leave() {
    if (!this.dragging) {
      this.pointerX = 0
      this.pointerY = 0
    }
  }

  nudge(key: string, largeStep: boolean) {
    const step = largeStep ? 0.22 : 0.1
    if (key === 'ArrowLeft') this.targetY -= step
    else if (key === 'ArrowRight') this.targetY += step
    else if (key === 'ArrowUp') this.targetX = Math.max(-MAX_TILT, this.targetX - step)
    else if (key === 'ArrowDown') this.targetX = Math.min(MAX_TILT, this.targetX + step)
    else return false

    this.resumeAt = performance.now() + 1900
    this.idleStrength = 0
    return true
  }

  frame(delta: number, reducedMotion: boolean, now: number) {
    if (!this.dragging) {
      this.targetY += this.velocityY * delta
      this.targetX = MathUtils.clamp(this.targetX + this.velocityX * delta, -MAX_TILT, MAX_TILT)
      this.velocityX = MathUtils.damp(this.velocityX, 0, 7.5, delta)
      this.velocityY = MathUtils.damp(this.velocityY, 0, 6.5, delta)
    }

    const shouldIdle = !reducedMotion && !this.dragging && now >= this.resumeAt
    this.idleStrength = MathUtils.damp(this.idleStrength, shouldIdle ? 1 : 0, shouldIdle ? 1.4 : 8, delta)
    this.idleAngle += delta * 0.075 * this.idleStrength

    const followStrength = this.dragging || reducedMotion ? 0 : 1
    return {
      x: MathUtils.clamp(this.targetX + this.pointerY * CURSOR_TILT_X * followStrength, -MAX_TILT, MAX_TILT),
      y: this.targetY + this.idleAngle + this.pointerX * CURSOR_TILT_Y * followStrength,
      floatStrength: this.idleStrength,
    }
  }
}

type ModelMetrics = {
  center: Vector3
  scale: number
  width: number
  height: number
  depth: number
  floorY: number
}

function CameraFitter({ width, height, depth }: Omit<ModelMetrics, 'center' | 'scale' | 'floorY'>) {
  const { size } = useThree()
  const verticalFov = MathUtils.degToRad(32)
  const aspect = Math.max(size.width / Math.max(size.height, 1), 0.35)
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect)
  const verticalDistance = height / (2 * Math.tan(verticalFov / 2))
  const horizontalDistance = width / (2 * Math.tan(horizontalFov / 2))
  const distance = Math.max(verticalDistance, horizontalDistance) * 1.26 + depth * 0.4

  return (
    <PerspectiveCamera
      makeDefault
      fov={32}
      near={Math.max(0.01, distance / 100)}
      far={Math.max(50, distance * 20)}
      position={[0, 0.04, Math.max(3.8, distance)]}
    />
  )
}

function ModelAsset({
  interaction,
  reducedMotion,
  onReady,
}: {
  interaction: InteractionController
  reducedMotion: boolean
  onReady: () => void
}) {
  const animatedGroup = useRef<Group>(null)
  const { scene } = useGLTF(MODEL_URL)
  const model = useMemo(() => clone(scene), [scene])

  const metrics = useMemo<ModelMetrics>(() => {
    const bounds = new Box3().setFromObject(model)
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    const largestDimension = Math.max(size.x, size.y, size.z, 0.001)
    const normalizedSize = 3.15
    const scale = normalizedSize / largestDimension

    return {
      center,
      scale,
      width: size.x * scale,
      height: size.y * scale,
      depth: size.z * scale,
      floorY: (bounds.min.y - center.y) * scale,
    }
  }, [model])

  useEffect(() => {
    model.traverse((object) => {
      if (object instanceof Mesh) {
        object.castShadow = true
        object.receiveShadow = true
        object.frustumCulled = true
      }
    })
    onReady()
  }, [model, onReady])

  useFrame((state, rawDelta) => {
    const group = animatedGroup.current
    if (!group) return

    const delta = Math.min(rawDelta, 0.05)
    const next = interaction.frame(delta, reducedMotion, performance.now())

    group.rotation.x = MathUtils.damp(group.rotation.x, next.x, 8.5, delta)
    group.rotation.y = MathUtils.damp(group.rotation.y, next.y, 7.5, delta)
    group.rotation.z = MathUtils.damp(group.rotation.z, 0, 8, delta)
    group.position.y = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 0.72) * 0.035 * next.floatStrength
  })

  return (
    <>
      <CameraFitter width={metrics.width} height={metrics.height} depth={metrics.depth} />
      <group ref={animatedGroup}>
        <group scale={metrics.scale}>
          <primitive
            object={model}
            position={[-metrics.center.x, -metrics.center.y, -metrics.center.z]}
            dispose={null}
          />
        </group>
      </group>
      <ContactShadows
        position={[0, metrics.floorY - 0.035, 0]}
        opacity={0.28}
        scale={Math.max(2.2, metrics.width * 2.3)}
        blur={2.8}
        far={3.5}
        resolution={256}
        frames={1}
        color="#020609"
      />
    </>
  )
}

function Scene({
  interaction,
  reducedMotion,
  onReady,
}: {
  interaction: InteractionController
  reducedMotion: boolean
  onReady: () => void
}) {
  return (
    <>
      <ambientLight intensity={0.42} />
      <hemisphereLight args={['#dffaff', '#11131b', 1.15]} />
      <directionalLight
        castShadow
        position={[4.5, 5.5, 5]}
        intensity={2.4}
        color="#fff7ee"
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <directionalLight position={[-4, 1.5, 3]} intensity={1.25} color="#74dff5" />
      <pointLight position={[2.8, 2.5, -3.5]} intensity={16} distance={9} color="#8c73ff" />
      <ModelAsset interaction={interaction} reducedMotion={reducedMotion} onReady={onReady} />
    </>
  )
}

function LoadingStatus({ ready }: { ready: boolean }) {
  const { active, progress } = useProgress()
  const visible = active || !ready

  return (
    <div className={`model-loading ${visible ? '' : 'model-loading--hidden'}`} role="status" aria-live="polite">
      <span className="model-loading__spinner" aria-hidden="true" />
      <span>Loading 3D model{progress > 0 && progress < 100 ? ` ${Math.round(progress)}%` : '…'}</span>
    </div>
  )
}

class ModelErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.error('Unable to render the 3D model.', error)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="model-error" role="status">
          <strong>Unable to load 3D model.</strong>
          <span>The rest of the page is still available.</span>
        </div>
      )
    }

    return this.props.children
  }
}

export default function InteractiveHeroModel() {
  const interaction = useMemo(() => new InteractionController(), [])
  const [ready, setReady] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(query.matches)
    updatePreference()
    query.addEventListener('change', updatePreference)
    return () => query.removeEventListener('change', updatePreference)
  }, [])

  const updatePointerPosition = (event: ReactPointerEvent<HTMLDivElement>) => {
    interaction.setPointer(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect())
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    interaction.begin(event.pointerId, event.clientX, event.clientY)
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    updatePointerPosition(event)
    interaction.move(event.pointerId, event.clientX, event.clientY)
  }

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!interaction.finish(event.pointerId)) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setDragging(false)
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!interaction.nudge(event.key, event.shiftKey)) return
    event.preventDefault()
  }

  return (
    <ModelErrorBoundary>
      <div
        className={`model-viewport ${ready ? 'model-viewport--ready' : ''} ${dragging ? 'is-dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={() => interaction.leave()}
        onKeyDown={handleKeyDown}
        role="button"
        aria-roledescription="interactive 3D viewer"
        tabIndex={0}
        aria-label="Interactive 3D character. Drag horizontally to rotate, drag vertically to tilt, or use the arrow keys."
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ fov: 32, near: 0.01, far: 100, position: [0, 0, 5] }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0)
            gl.outputColorSpace = SRGBColorSpace
            gl.toneMapping = ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
          }}
        >
          <Scene interaction={interaction} reducedMotion={reducedMotion} onReady={() => setReady(true)} />
        </Canvas>
        <LoadingStatus ready={ready} />
        <div className="model-controls-hint" aria-hidden="true">
          <span className="model-controls-hint__mouse" />
          Drag to rotate
        </div>
      </div>
    </ModelErrorBoundary>
  )
}
