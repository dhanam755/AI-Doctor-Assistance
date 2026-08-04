"use client"
import React, { useEffect, useRef, useState } from "react"
import { gsap } from "gsap"

class Vector2D {
  constructor(public x: number, public y: number) {}
  static random(min: number, max: number): number {
    return min + Math.random() * (max - min)
  }
}

class Vector3D {
  constructor(public x: number, public y: number, public z: number) {}
  static random(min: number, max: number): number {
    return min + Math.random() * (max - min)
  }
}

class Star {
  pos: Vector3D
  vel: Vector3D
  alpha: number
  color: string

  constructor(w: number, h: number) {
    this.pos = new Vector3D(Vector3D.random(-w, w), Vector3D.random(-h, h), Vector3D.random(100, 1000))
    this.vel = new Vector3D(0, 0, -Vector3D.random(2, 5))
    this.alpha = Math.random()
    this.color = `rgba(255, 255, 255, ${this.alpha})`
  }

  update(w: number, h: number) {
    this.pos.z += this.vel.z
    if (this.pos.z <= 0) {
      this.pos.z = 1000
      this.pos.x = Vector3D.random(-w, w)
      this.pos.y = Vector3D.random(-h, h)
    }
  }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const x = (this.pos.x / this.pos.z) * 500 + w / 2
    const y = (this.pos.y / this.pos.z) * 500 + h / 2
    const size = (1 - this.pos.z / 1000) * 3

    ctx.fillStyle = this.color
    ctx.beginPath()
    ctx.arc(x, y, Math.max(0, size), 0, Math.PI * 2)
    ctx.fill()
  }
}

class AnimationController {
  stars: Star[] = []
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  animId: number = 0

  constructor(ctx: CanvasRenderingContext2D, w: number, h: number) {
    this.ctx = ctx
    this.w = w
    this.h = h
    for (let i = 0; i < 400; i++) {
      this.stars.push(new Star(w, h))
    }
  }

  updateSize(w: number, h: number) {
    this.w = w
    this.h = h
  }

  animate = () => {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.2)"
    this.ctx.fillRect(0, 0, this.w, this.h)

    // Apply rotation to make it spiral
    this.ctx.save()
    this.ctx.translate(this.w / 2, this.h / 2)
    const time = Date.now() * 0.0005
    this.ctx.rotate(time)
    this.ctx.translate(-this.w / 2, -this.h / 2)

    this.stars.forEach((star) => {
      star.update(this.w, this.h)
      star.draw(this.ctx, this.w, this.h)
    })
    this.ctx.restore()

    this.animId = requestAnimationFrame(this.animate)
  }

  start() {
    this.animate()
  }

  stop() {
    cancelAnimationFrame(this.animId)
  }
}

export function SpiralAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const handleResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight })
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width === 0) return

    canvas.width = size.width
    canvas.height = size.height
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const controller = new AnimationController(ctx, size.width, size.height)
    controller.start()

    return () => {
      controller.stop()
    }
  }, [size])

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-black -z-10">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  )
}
