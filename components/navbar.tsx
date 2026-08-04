"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { Stethoscope } from 'lucide-react'
import { cn } from "@/lib/utils"

const navItems = [
  { name: "Symptoms", href: "/symptoms" },
  { name: "Medicines", href: "/medicines" },
  { name: "Doctors", href: "/doctors" },
]

export function Navbar() {
  const pathname = usePathname()
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null)

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      className="sticky top-0 z-40 bg-white/80 backdrop-blur-sm"
    >
      <div className="max-w-[1200px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Stethoscope className="h-7 w-7 text-[#17191c]" />
            <h1 className="text-xl font-normal font-serif text-[#17191c] tracking-tight">AI Doctor Assistance</h1>
          </Link>
          <nav className="flex items-center space-x-2" onMouseLeave={() => setHoveredIndex(null)}>
            {navItems.map((item, index) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              const isHovered = hoveredIndex === index

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onMouseEnter={() => setHoveredIndex(index)}
                  className={cn(
                    "relative px-4 py-2 text-[15px] transition-colors rounded-full",
                    (isHovered || (!hoveredIndex && isActive)) ? "text-white" : "text-[#17191c]"
                  )}
                >
                  {(isHovered || (!hoveredIndex && isActive)) && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-[#17191c] rounded-full z-[-1]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  {item.name}
                </Link>
              )
            })}
            <div className="pl-4">
              {/* Removed Get Started button as requested */}
            </div>
          </nav>
        </div>
      </div>
    </motion.header>
  )
}
