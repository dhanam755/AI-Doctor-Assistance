"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Stethoscope, Home, Users, Pill, Phone, Menu, X } from "lucide-react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/symptoms", label: "Symptoms", icon: Stethoscope },
  { href: "/medicines", label: "Medicines", icon: Pill },
  { href: "/doctors", label: "Doctors", icon: Users },
]

export function AppHeader() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  return (
    <>
      {/* Emergency Strip */}
      <div className="bg-gradient-to-r from-rose-600 via-red-600 to-rose-600 text-white text-center py-1.5 px-4 text-[13px] font-medium tracking-wide">
        <Phone className="inline h-3 w-3 mr-1.5 -mt-px" />
        Emergency?{" "}
        <a href="tel:112" className="underline underline-offset-2 font-bold hover:text-rose-200 transition-colors">112</a>
        {" "}(Unified Helpline) ·{" "}
        <a href="tel:108" className="underline underline-offset-2 font-semibold hover:text-rose-200 transition-colors">108</a>
        {" "}/{" "}
        <a href="tel:102" className="underline underline-offset-2 font-semibold hover:text-rose-200 transition-colors">102</a>
        {" "}(Regional availability varies)
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/80 backdrop-blur-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06),0_4px_24px_-4px_rgba(0,0,0,0.04)] border-b border-slate-200/50"
            : "bg-white/60 backdrop-blur-xl border-b border-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="absolute inset-0 bg-indigo-500/20 rounded-[14px] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-500 p-[9px] rounded-[14px] shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow duration-300">
                  <Stethoscope className="h-[18px] w-[18px] text-white" />
                </div>
              </div>
              <span className="text-[17px] font-bold text-slate-800 tracking-tight">
                AI Doctor
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 backdrop-blur-sm p-1 rounded-2xl">
              {navItems.map((item) => {
                const Icon = item.icon
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href === "/symptoms" ? "/symptoms?tab=analysis&chat=1" : item.href}
                  >
                    <button
                      className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                        active
                          ? "text-white"
                          : "text-slate-500 hover:text-slate-800 hover:bg-white/60"
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-500 rounded-xl shadow-lg shadow-indigo-500/25"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        <Icon className="h-[15px] w-[15px]" />
                        {item.label}
                      </span>
                    </button>
                  </Link>
                )
              })}
            </nav>

            {/* Mobile Hamburger */}
            <button
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="md:hidden overflow-hidden border-t border-slate-100 bg-white/95 backdrop-blur-2xl"
            >
              <nav className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href === "/symptoms" ? "/symptoms?tab=analysis&chat=1" : item.href}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <div
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                          active
                            ? "bg-gradient-to-r from-indigo-50 to-blue-50 text-indigo-600"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <Icon className="h-[18px] w-[18px]" />
                        {item.label}
                      </div>
                    </Link>
                  )
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}
