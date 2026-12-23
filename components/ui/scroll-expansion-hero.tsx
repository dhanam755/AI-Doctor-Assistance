"use client"
import React, { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { motion, useScroll, useTransform } from "framer-motion"
import { cn } from "@/lib/utils"

interface ScrollExpandMediaProps {
  src: string
  alt: string
  className?: string
}

export default function ScrollExpandMedia({ src, alt, className }: ScrollExpandMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  const scale = useTransform(scrollYProgress, [0, 0.5], [0.8, 1])
  const borderRadius = useTransform(scrollYProgress, [0, 0.5], ["24px", "0px"])
  
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div ref={containerRef} className={cn("relative w-full h-[60vh] flex items-center justify-center overflow-hidden", className)}>
        <div className="w-[80%] h-full rounded-3xl overflow-hidden relative">
          <Image src={src} alt={alt} fill unoptimized className="object-cover" />
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className={cn("relative w-full h-[60vh] lg:h-[80vh] flex items-center justify-center overflow-hidden", className)}>
      <motion.div
        style={{
          scale,
          borderRadius,
        }}
        className="w-full h-full relative overflow-hidden origin-center shadow-2xl"
      >
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          className="object-cover"
        />
      </motion.div>
    </div>
  )
}
