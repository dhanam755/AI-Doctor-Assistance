"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Stethoscope, Menu, X } from 'lucide-react'
import { cn } from "@/lib/utils"
import { ImageRevealList } from "@/components/ui/image-reveal-list"

const navItems = [
  { name: "Symptoms", href: "/symptoms" },
  { name: "Medicines", href: "/medicines" },
  { name: "Doctors", href: "/doctors" },
]

export function Navbar() {
  const pathname = usePathname()
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      className="sticky top-0 z-40 bg-white/80 backdrop-blur-sm border-b border-transparent md:border-[#ececec]/50"
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 shrink-0">
            <Stethoscope className="h-6 w-6 md:h-7 md:w-7 text-[#17191c]" />
            <h1 className="text-[17px] md:text-xl font-normal font-serif text-[#17191c] tracking-tight truncate">AI Doctor Assistance</h1>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-2" onMouseLeave={() => setHoveredIndex(null)}>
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
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 -mr-2 text-[#17191c] focus:outline-none"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-[#f2f2f3] border-t border-[#ececec] shadow-lg absolute w-full rounded-b-3xl"
          >
            <div className="px-4 py-8 relative">
              <ImageRevealList 
                items={[
                  {
                    id: "symptoms",
                    title: "Symptoms",
                    number: "01",
                    href: "/symptoms",
                    image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=400&auto=format&fit=crop"
                  },
                  {
                    id: "medicines",
                    title: "Medicines",
                    number: "02",
                    href: "/medicines",
                    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=400&auto=format&fit=crop"
                  },
                  {
                    id: "doctors",
                    title: "Doctors",
                    number: "03",
                    href: "/doctors",
                    image: "https://images.unsplash.com/photo-1638202993928-7267aad84c31?q=80&w=400&auto=format&fit=crop"
                  }
                ]}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
