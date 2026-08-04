"use client"

import { useEffect, useRef, useCallback } from "react"

// ── Dala palette for particles ──────────────────────────────────────────
const PARTICLE_COLORS = [
  "#8052ff", // Electric Iris (violet)
  "#8052ff",
  "#9b7aff", // lighter violet
  "#ffb829", // Saffron Spark (amber)
  "#15846e", // Deep Verdant (teal)
  "#e84393", // magenta
  "#6c5ce7", // deep purple
  "#74b9ff", // light blue
  "#a29bfe", // soft purple
  "#fd79a8", // pink
  "#00cec9", // cyan-teal
  "#ffeaa7", // pale gold
  "#55efc4", // mint
  "#ff7675", // coral
]

// ── Brain silhouette defined as overlapping ellipses ────────────────────
function isInsideBrain(
  px: number,
  py: number,
  cx: number,
  cy: number,
  scale: number
): boolean {
  // Normalize to brain-local coordinates
  const x = (px - cx) / scale
  const y = (py - cy) / scale

  // Left hemisphere
  const lx = x + 0.22
  const ly = y + 0.05
  const inLeft = (lx * lx) / (0.42 * 0.42) + (ly * ly) / (0.52 * 0.52) < 1

  // Right hemisphere
  const rx = x - 0.22
  const ry = y + 0.05
  const inRight = (rx * rx) / (0.42 * 0.42) + (ry * ry) / (0.52 * 0.52) < 1

  // Cerebellum (bottom back)
  const cbx = x
  const cby = y - 0.35
  const inCerebellum = (cbx * cbx) / (0.28 * 0.28) + (cby * cby) / (0.18 * 0.18) < 1

  // Central bridge
  const bx = x
  const by = y + 0.08
  const inBridge = Math.abs(bx) < 0.12 && Math.abs(by) < 0.35

  return inLeft || inRight || inCerebellum || inBridge
}

// ── Particle (outlined triangle) ────────────────────────────────────────
interface Particle {
  x: number
  y: number
  baseX: number
  baseY: number
  size: number
  rotation: number
  rotationSpeed: number
  color: string
  alpha: number
  driftX: number
  driftY: number
  phase: number
  isBrain: boolean
}

function createParticle(
  canvasW: number,
  canvasH: number,
  brainCx: number,
  brainCy: number,
  brainScale: number,
  forceBrain: boolean
): Particle {
  let x: number, y: number, isBrain: boolean

  if (forceBrain) {
    // Place inside brain shape
    let attempts = 0
    do {
      x = brainCx + (Math.random() - 0.5) * brainScale * 1.2
      y = brainCy + (Math.random() - 0.5) * brainScale * 1.2
      attempts++
    } while (!isInsideBrain(x, y, brainCx, brainCy, brainScale) && attempts < 100)
    isBrain = true
  } else {
    // Ambient particle — anywhere on canvas, but NOT inside brain
    x = Math.random() * canvasW
    y = Math.random() * canvasH
    isBrain = false
  }

  const color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)]

  return {
    x,
    y,
    baseX: x,
    baseY: y,
    size: isBrain ? 1.5 + Math.random() * 3 : 0.8 + Math.random() * 2,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.015,
    color,
    alpha: isBrain ? 0.5 + Math.random() * 0.5 : 0.08 + Math.random() * 0.15,
    driftX: (Math.random() - 0.5) * 0.3,
    driftY: (Math.random() - 0.5) * 0.3,
    phase: Math.random() * Math.PI * 2,
    isBrain,
  }
}

function drawTriangle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.globalAlpha = alpha
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.lineTo(-size * 0.866, size * 0.5)
  ctx.lineTo(size * 0.866, size * 0.5)
  ctx.closePath()
  ctx.stroke()
  ctx.restore()
}

// ── Main component ─────────────────────────────────────────────────────
interface BrainConstellationProps {
  className?: string
}

export function BrainConstellation({ className }: BrainConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const mouseRef = useRef({ x: -9999, y: -9999 })
  const animIdRef = useRef(0)

  const init = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const w = container.clientWidth
    const h = container.clientHeight
    canvas.width = w
    canvas.height = h

    // Brain center and scale — positioned in the right portion
    const brainCx = w * 0.55
    const brainCy = h * 0.48
    const brainScale = Math.min(w, h) * 0.7

    const particles: Particle[] = []

    // Brain particles (dense)
    const brainCount = Math.min(2200, Math.floor(w * h / 350))
    for (let i = 0; i < brainCount; i++) {
      particles.push(createParticle(w, h, brainCx, brainCy, brainScale, true))
    }

    // Ambient particles (sparse)
    const ambientCount = Math.min(300, Math.floor(w * h / 3000))
    for (let i = 0; i < ambientCount; i++) {
      particles.push(createParticle(w, h, brainCx, brainCy, brainScale, false))
    }

    particlesRef.current = particles
  }, [])

  useEffect(() => {
    init()

    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const handleResize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      canvas.width = w
      canvas.height = h
      init()
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    const handleMouseLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 }
    }

    window.addEventListener("resize", handleResize)
    canvas.addEventListener("mousemove", handleMouseMove)
    canvas.addEventListener("mouseleave", handleMouseLeave)

    let time = 0

    const animate = () => {
      const w = canvas.width
      const h = canvas.height
      time += 0.008

      // Clear with pure black
      ctx.fillStyle = "#000000"
      ctx.fillRect(0, 0, w, h)

      const mx = mouseRef.current.x
      const my = mouseRef.current.y

      for (const p of particlesRef.current) {
        // Organic drifting
        const driftOffsetX = Math.sin(time + p.phase) * (p.isBrain ? 1.5 : 3)
        const driftOffsetY = Math.cos(time * 0.7 + p.phase) * (p.isBrain ? 1.5 : 3)

        p.x = p.baseX + driftOffsetX + p.driftX * time * 2
        p.y = p.baseY + driftOffsetY + p.driftY * time * 2

        // Mouse interaction — subtle gravitational pull for brain particles,
        // push-away for ambient
        const dx = mx - p.x
        const dy = my - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < 200 && dist > 0) {
          const force = (200 - dist) / 200
          if (p.isBrain) {
            // Subtle scatter
            p.x -= (dx / dist) * force * 8
            p.y -= (dy / dist) * force * 8
          } else {
            // Push away
            p.x -= (dx / dist) * force * 15
            p.y -= (dy / dist) * force * 15
          }
        }

        // Slowly return ambient particles to canvas bounds
        if (!p.isBrain) {
          if (p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) {
            p.baseX = Math.random() * w
            p.baseY = Math.random() * h
            p.phase = Math.random() * Math.PI * 2
          }
        }

        // Rotate
        p.rotation += p.rotationSpeed

        // Pulsing alpha
        const pulseAlpha = p.alpha * (0.7 + 0.3 * Math.sin(time * 2 + p.phase))

        drawTriangle(ctx, p.x, p.y, p.size, p.rotation, p.color, pulseAlpha)
      }

      // Add subtle glow at brain center
      const brainCx = w * 0.55
      const brainCy = h * 0.48
      const gradient = ctx.createRadialGradient(brainCx, brainCy, 0, brainCx, brainCy, Math.min(w, h) * 0.3)
      gradient.addColorStop(0, "rgba(128, 82, 255, 0.03)")
      gradient.addColorStop(0.5, "rgba(128, 82, 255, 0.01)")
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, w, h)

      animIdRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animIdRef.current)
      window.removeEventListener("resize", handleResize)
      canvas.removeEventListener("mousemove", handleMouseMove)
      canvas.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [init])

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden ${className || ""}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  )
}
