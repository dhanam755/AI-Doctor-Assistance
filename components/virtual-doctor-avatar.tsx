"use client"

import { useEffect, useRef, useState } from "react"

export type AvatarExpression = "friendly" | "calm" | "concerned"

interface VirtualDoctorAvatarProps {
  isSpeaking: boolean
  isListening: boolean
  expression: AvatarExpression
  statusLabel: string
}

// Minimal runtime typings for global window.THREE loaded via layout.tsx
interface ThreeObject3D {
  position: { set: (x: number, y: number, z: number) => void; x: number; y: number; z: number }
  rotation: { set: (x: number, y: number, z: number) => void; x: number; y: number; z: number }
  scale: { set: (x: number, y: number, z: number) => void; x: number; y: number; z: number }
  add: (...objs: ThreeObject3D[]) => void
}

interface ThreeLike {
  Scene: new () => ThreeObject3D & { background: unknown }
  Color: new (c: number | string) => unknown
  PerspectiveCamera: new (fov: number, aspect: number, near: number, far: number) => ThreeObject3D & {
    aspect: number
    updateProjectionMatrix: () => void
    lookAt: (x: number, y: number, z: number) => void
  }
  WebGLRenderer: new (opts: { antialias: boolean; alpha: boolean }) => {
    setSize: (w: number, h: number) => void
    setPixelRatio: (r: number) => void
    render: (scene: unknown, camera: unknown) => void
    dispose: () => void
    domElement: HTMLCanvasElement
  }
  Group: new () => ThreeObject3D
  Mesh: new (geo: unknown, mat: unknown) => ThreeObject3D
  SphereGeometry: new (r: number, w?: number, h?: number) => unknown
  CylinderGeometry: new (rt: number, rb: number, h: number, seg?: number) => unknown
  BoxGeometry: new (w: number, h: number, d: number) => unknown
  TorusGeometry: new (r: number, tube: number, radSeg?: number, tubSeg?: number, arc?: number) => unknown
  MeshStandardMaterial: new (opts: Record<string, unknown>) => unknown
  AmbientLight: new (c: number, i: number) => ThreeObject3D
  DirectionalLight: new (c: number, i: number) => ThreeObject3D
  PointLight: new (c: number, i: number, d?: number) => ThreeObject3D
}

declare global {
  interface Window {
    THREE?: ThreeLike
  }
}

export function VirtualDoctorAvatar({
  isSpeaking,
  isListening,
  expression,
  statusLabel,
}: VirtualDoctorAvatarProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglReady, setWebglReady] = useState(false)

  const stateRef = useRef({ isSpeaking, isListening, expression })
  stateRef.current = { isSpeaking, isListening, expression }

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof window === "undefined") return

    let animationId = 0
    let disposed = false
    let cleanupRenderer: (() => void) | null = null

    const initThree = () => {
      const THREE = window.THREE
      if (!THREE || !container || disposed) return false

      try {
        const width = container.clientWidth || 480
        const height = container.clientHeight || 360

        const scene = new THREE.Scene()
        scene.background = new THREE.Color(0xe2e8f0)

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100)
        camera.position.set(0, 1.38, 3.65)
        camera.lookAt(0, 1.18, 0)

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(width, height)
        container.innerHTML = ""
        container.appendChild(renderer.domElement)

        // Clinical studio lighting
        scene.add(new THREE.AmbientLight(0xffffff, 0.72))
        const keyLight = new THREE.DirectionalLight(0xfff8f0, 0.9)
        keyLight.position.set(2.2, 3.5, 3.2)
        scene.add(keyLight)

        const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.45)
        rimLight.position.set(-2.5, 2.2, -1.8)
        scene.add(rimLight)

        const warmFill = new THREE.PointLight(0xfbe1d1, 0.4, 8)
        warmFill.position.set(0, 1.2, 2.5)
        scene.add(warmFill)

        // Subtle clinical backdrop panel
        const backdrop = new THREE.Mesh(
          new THREE.BoxGeometry(6.5, 4.2, 0.1),
          new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.92 }),
        )
        backdrop.position.set(0, 1.2, -1.6)
        scene.add(backdrop)

        // Root doctor group
        const doctorGroup = new THREE.Group()
        scene.add(doctorGroup)

        // Torso / White Lab Coat
        const coatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 })
        const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.6 })
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a07c, roughness: 0.55 })
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x1f2329, roughness: 0.8 })
        const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
        const irisMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.2 })
        const mouthMat = new THREE.MeshStandardMaterial({ color: 0x9b4d4d, roughness: 0.5 })
        const stethMat = new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.45 })
        const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.75 })

        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 1.25, 32), coatMat)
        torso.position.set(0, 0.25, 0)
        doctorGroup.add(torso)

        // Inner clinical shirt V-panel
        const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.7, 20), shirtMat)
        shirt.position.set(0, 0.55, 0.36)
        doctorGroup.add(shirt)

        // Stethoscope tubing draped over shoulders
        const stethTube = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.026, 12, 32, Math.PI * 1.15), stethMat)
        stethTube.position.set(0, 0.82, 0.28)
        stethTube.rotation.set(0.35, 0, Math.PI * 0.92)
        doctorGroup.add(stethTube)

        const chestpiece = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.025, 20), metalMat)
        chestpiece.position.set(0.24, 0.42, 0.56)
        chestpiece.rotation.set(Math.PI / 2, 0, 0)
        doctorGroup.add(chestpiece)

        // Neck
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.28, 24), skinMat)
        neck.position.set(0, 0.94, 0)
        doctorGroup.add(neck)

        // Head group (rotates for natural head movement, nodding, listening tilt)
        const headGroup = new THREE.Group()
        headGroup.position.set(0, 1.32, 0)
        doctorGroup.add(headGroup)

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.37, 32, 32), skinMat)
        head.scale.set(0.92, 1.06, 0.96)
        headGroup.add(head)

        // Hair cap
        const hair = new THREE.Mesh(new THREE.SphereGeometry(0.385, 28, 28), hairMat)
        hair.position.set(0, 0.08, -0.04)
        hair.scale.set(0.95, 0.92, 0.98)
        headGroup.add(hair)

        // Ears
        const leftEar = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), skinMat)
        leftEar.position.set(-0.34, -0.01, 0)
        leftEar.scale.set(0.55, 1.1, 0.7)
        headGroup.add(leftEar)

        const rightEar = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), skinMat)
        rightEar.position.set(0.34, -0.01, 0)
        rightEar.scale.set(0.55, 1.1, 0.7)
        headGroup.add(rightEar)

        // Eyes + Pupils + Eyelids (for blinking)
        const leftEyeGroup = new THREE.Group()
        leftEyeGroup.position.set(-0.125, 0.04, 0.31)
        headGroup.add(leftEyeGroup)
        leftEyeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), eyeWhiteMat))
        const leftPupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 14, 14), irisMat)
        leftPupil.position.set(0, 0, 0.032)
        leftEyeGroup.add(leftPupil)

        const rightEyeGroup = new THREE.Group()
        rightEyeGroup.position.set(0.125, 0.04, 0.31)
        headGroup.add(rightEyeGroup)
        rightEyeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), eyeWhiteMat))
        const rightPupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 14, 14), irisMat)
        rightPupil.position.set(0, 0, 0.032)
        rightEyeGroup.add(rightPupil)

        // Eyebrows (expression driven)
        const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.025), hairMat)
        leftBrow.position.set(-0.125, 0.12, 0.33)
        headGroup.add(leftBrow)

        const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.025), hairMat)
        rightBrow.position.set(0.125, 0.12, 0.33)
        headGroup.add(rightBrow)

        // Nose
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 14), skinMat)
        nose.position.set(0, -0.04, 0.35)
        nose.scale.set(0.8, 1.1, 0.9)
        headGroup.add(nose)

        // Articulated Mouth (lip-sync driven)
        const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 16), mouthMat)
        mouth.position.set(0, -0.155, 0.32)
        mouth.scale.set(1.35, 0.28, 0.45)
        headGroup.add(mouth)

        // Subtle status halo ring behind head when listening/speaking
        const haloMat = new THREE.MeshStandardMaterial({
          color: 0xfbe1d1,
          emissive: 0x17191c,
          emissiveIntensity: 0.1,
          roughness: 0.4,
        })
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.016, 12, 48), haloMat)
        halo.position.set(0, 1.32, -0.35)
        doctorGroup.add(halo)

        let nextBlinkAt = performance.now() + 2600
        let blinkEndAt = 0

        const handleResize = () => {
          if (!container) return
          const w = container.clientWidth || 480
          const h = container.clientHeight || 360
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h)
        }
        window.addEventListener("resize", handleResize)

        const animate = (now: number) => {
          if (disposed) return
          animationId = requestAnimationFrame(animate)

          const t = now * 0.001
          const { isSpeaking: speaking, isListening: listening, expression: expr } = stateRef.current

          // Subtle breathing motion on torso
          doctorGroup.position.y = Math.sin(t * 1.4) * 0.015

          // Natural head movement (idle sway / listening tilt / speaking nod)
          const targetRotY = speaking
            ? Math.sin(t * 2.1) * 0.09
            : listening
              ? Math.sin(t * 0.9) * 0.05
              : Math.sin(t * 0.6) * 0.06
          const targetRotX = speaking
            ? Math.sin(t * 3.4) * 0.04
            : listening
              ? 0.05 + Math.sin(t * 1.8) * 0.025
              : Math.sin(t * 0.5) * 0.02
          const targetRotZ = listening ? 0.06 : Math.sin(t * 0.45) * 0.02

          headGroup.rotation.y += (targetRotY - headGroup.rotation.y) * 0.08
          headGroup.rotation.x += (targetRotX - headGroup.rotation.x) * 0.08
          headGroup.rotation.z += (targetRotZ - headGroup.rotation.z) * 0.08

          // Natural periodic blinking
          if (now >= nextBlinkAt) {
            blinkEndAt = now + 150
            nextBlinkAt = now + 2600 + Math.random() * 2800
          }
          const isBlinking = now < blinkEndAt
          const eyeScaleY = isBlinking ? 0.08 : 1
          leftEyeGroup.scale.y += (eyeScaleY - leftEyeGroup.scale.y) * 0.45
          rightEyeGroup.scale.y += (eyeScaleY - rightEyeGroup.scale.y) * 0.45

          // Facial expression eyebrows
          if (expr === "concerned") {
            leftBrow.rotation.z = 0.22
            rightBrow.rotation.z = -0.22
            leftBrow.position.y = 0.135
            rightBrow.position.y = 0.135
          } else if (expr === "friendly") {
            leftBrow.rotation.z = -0.05
            rightBrow.rotation.z = 0.05
            leftBrow.position.y = 0.128
            rightBrow.position.y = 0.128
          } else {
            leftBrow.rotation.z = 0
            rightBrow.rotation.z = 0
            leftBrow.position.y = 0.12
            rightBrow.position.y = 0.12
          }

          // Real-time lip-sync mouth articulation during TTS playback
          const lipOpen = speaking
            ? 0.28 + Math.abs(Math.sin(t * 14.5) * 0.45 + Math.sin(t * 9.2) * 0.25)
            : expr === "friendly"
              ? 0.24
              : 0.18
          mouth.scale.y += (lipOpen - mouth.scale.y) * 0.35
          mouth.scale.x = speaking ? 1.25 + Math.sin(t * 11.0) * 0.15 : 1.35

          // Listening / speaking halo pulse
          const haloScale = listening || speaking ? 1 + Math.sin(t * 4.2) * 0.045 : 1
          halo.scale.set(haloScale, haloScale, 1)

          renderer.render(scene, camera)
        }

        animationId = requestAnimationFrame(animate)
        setWebglReady(true)

        cleanupRenderer = () => {
          window.removeEventListener("resize", handleResize)
          cancelAnimationFrame(animationId)
          renderer.dispose()
        }
        return true
      } catch {
        setWebglReady(false)
        return false
      }
    }

    if (!initThree()) {
      // Retry briefly if CDN Three.js script is still loading
      const retryTimer = window.setInterval(() => {
        if (initThree()) {
          window.clearInterval(retryTimer)
        }
      }, 300)
      const stopRetry = window.setTimeout(() => window.clearInterval(retryTimer), 6000)
      return () => {
        disposed = true
        window.clearInterval(retryTimer)
        window.clearTimeout(stopRetry)
        cleanupRenderer?.()
      }
    }

    return () => {
      disposed = true
      cleanupRenderer?.()
    }
  }, [])

  return (
    <div className="relative w-full h-[320px] sm:h-[380px] rounded-3xl overflow-hidden border border-[#ececec] bg-[#e2e8f0]">
      <div ref={containerRef} className="w-full h-full" />

      {!webglReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#e2e8f0] text-center p-6">
          <div
            className={`w-28 h-28 rounded-full bg-[#f0f9ff] border-4 border-white shadow flex items-center justify-center transition-transform ${
              isSpeaking ? "scale-105" : isListening ? "ring-4 ring-[#0369a1]/20" : ""
            }`}
          >
            <span className="text-3xl font-serif text-[#0369a1]">AI</span>
          </div>
          <p className="text-xs text-[#4b5563] mt-3">Preparing Virtual Consultation...</p>
        </div>
      )}

      {/* Live Avatar Status Pill */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-[#ececec] text-xs font-medium text-[#17191c]">
          <span
            className={`h-2 w-2 rounded-full ${
              isSpeaking
                ? "bg-green-600 animate-pulse"
                : isListening
                  ? "bg-amber-500 animate-ping"
                  : "bg-[#777b86]"
            }`}
          />
          {statusLabel}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-[#17191c]/85 text-white text-[11px] font-medium">
          AI Virtual Doctor
        </span>
      </div>
    </div>
  )
}
