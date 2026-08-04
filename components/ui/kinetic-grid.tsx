"use client"
import React, { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const CELL_SIZE = 55
const INFLUENCE_RADIUS = 260
const DOT_SPACING = 28

interface KineticGridProps {
  children?: React.ReactNode
  className?: string
}

export default function KineticGrid({ children, className }: KineticGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let width = container.clientWidth
    let height = container.clientHeight
    canvas.width = width
    canvas.height = height

    let mouseX = -1000
    let mouseY = -1000
    let targetMouseX = -1000
    let targetMouseY = -1000

    const dots: { x: number; y: number; baseX: number; baseY: number }[] = []

    const initGrid = () => {
      dots.length = 0
      for (let x = 0; x <= width; x += DOT_SPACING) {
        for (let y = 0; y <= height; y += DOT_SPACING) {
          dots.push({ x, y, baseX: x, baseY: y })
        }
      }
    }

    const handleResize = () => {
      if (!container) return
      width = container.clientWidth
      height = container.clientHeight
      canvas.width = width
      canvas.height = height
      initGrid()
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      targetMouseX = e.clientX - rect.left
      targetMouseY = e.clientY - rect.top
    }

    const handleMouseLeave = () => {
      targetMouseX = -1000
      targetMouseY = -1000
    }

    window.addEventListener("resize", handleResize)
    canvas.addEventListener("mousemove", handleMouseMove)
    canvas.addEventListener("mouseleave", handleMouseLeave)

    initGrid()

    let animationFrameId: number

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Lerp mouse position
      mouseX += (targetMouseX - mouseX) * 0.1
      mouseY += (targetMouseY - mouseY) * 0.1

      ctx.fillStyle = "rgba(255, 255, 255, 0.4)"
      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)"

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i]
        const dx = mouseX - dot.baseX
        const dy = mouseY - dot.baseY
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < INFLUENCE_RADIUS) {
          const force = (INFLUENCE_RADIUS - dist) / INFLUENCE_RADIUS
          const angle = Math.atan2(dy, dx)
          const pushX = Math.cos(angle) * force * -40
          const pushY = Math.sin(angle) * force * -40

          dot.x += (dot.baseX + pushX - dot.x) * 0.1
          dot.y += (dot.baseY + pushY - dot.y) * 0.1
        } else {
          dot.x += (dot.baseX - dot.x) * 0.1
          dot.y += (dot.baseY - dot.y) * 0.1
        }

        ctx.beginPath()
        ctx.arc(dot.x, dot.y, 1.5, 0, Math.PI * 2)
        ctx.fill()

        // Connecting lines to right and bottom neighbors
        const rightDot = dots.find((d) => d.baseX === dot.baseX + DOT_SPACING && d.baseY === dot.baseY)
        const bottomDot = dots.find((d) => d.baseX === dot.baseX && d.baseY === dot.baseY + DOT_SPACING)
        
        ctx.lineWidth = 1
        if (rightDot) {
          ctx.beginPath()
          ctx.moveTo(dot.x, dot.y)
          ctx.lineTo(rightDot.x, rightDot.y)
          ctx.stroke()
        }
        if (bottomDot) {
          ctx.beginPath()
          ctx.moveTo(dot.x, dot.y)
          ctx.lineTo(bottomDot.x, bottomDot.y)
          ctx.stroke()
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      window.removeEventListener("resize", handleResize)
      canvas.removeEventListener("mousemove", handleMouseMove)
      canvas.removeEventListener("mouseleave", handleMouseLeave)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div ref={containerRef} className={cn("relative w-full h-full min-h-[400px] overflow-hidden bg-zinc-950", className)}>
      <canvas ref={canvasRef} className="absolute inset-0 block" />
      <div className="relative z-10 w-full h-full pointer-events-none">
        <div className="pointer-events-auto w-full h-full">
          {children}
        </div>
      </div>
    </div>
  )
}
