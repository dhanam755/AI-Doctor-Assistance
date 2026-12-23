"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Stethoscope,
  Menu,
  X,
  Pill,
  Building2,
  Activity,
  Languages,
  ClipboardCheck,
  LayoutDashboard,
  FileHeart,
  LogIn,
  LogOut,
  Video,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/components/language-provider"
import { useAuth } from "@/components/auth-provider"

export function Navbar() {
  const pathname = usePathname()
  const { language, setLanguage, t } = useLanguage()
  const { user, logout } = useAuth()
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)

  const navItems = React.useMemo(
    () => [
      { key: "symptoms", name: t.nav.symptoms, href: "/symptoms", icon: Activity, description: t.nav.symptomsDesc },
      { key: "virtualDoctor", name: t.nav.virtualDoctor, href: "/ai-video-consultation", icon: Video, description: t.nav.virtualDoctorDesc },
      { key: "medicines", name: t.nav.medicines, href: "/medicines", icon: Pill, description: t.nav.medicinesDesc },
      { key: "doctors", name: t.nav.doctors, href: "/doctors", icon: Building2, description: t.nav.doctorsDesc },
      { key: "appointments", name: t.nav.appointments, href: "/appointments", icon: ClipboardCheck, description: t.nav.appointmentsDesc },
      { key: "dashboard", name: t.nav.dashboard, href: "/dashboard", icon: LayoutDashboard, description: t.nav.dashboardDesc },
      { key: "records", name: t.nav.records, href: "/records", icon: FileHeart, description: t.nav.recordsDesc },
    ],
    [t],
  )

  React.useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-[#e2e8f0]">
      <div className="max-w-[1380px] mx-auto px-3 lg:px-5 h-16 flex items-center justify-between gap-2 xl:gap-3">
        {/* Brand Logo — strictly single line */}
        <Link href="/" className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#f0f9ff] border border-[#bae6fd] text-[#0369a1] shrink-0">
            <Stethoscope className="h-4 w-4 lg:h-4.5 lg:w-4.5 shrink-0" />
          </span>
          <span className="text-[16px] lg:text-[18px] font-normal font-serif text-[#0f172a] tracking-tight whitespace-nowrap">
            {t.nav.brand}
          </span>
        </Link>

        {/* Desktop Nav + Language Selector + Auth (xl+ to prevent wrapping or crowding) */}
        <div className="hidden xl:flex items-center gap-2 2xl:gap-3 min-w-0">
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-0.5 2xl:gap-1"
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {navItems.map((item, index) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              const isHovered = hoveredIndex === index

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onMouseEnter={() => setHoveredIndex(index)}
                  className={cn(
                    "relative inline-flex items-center justify-center px-2 2xl:px-3 py-1.5 text-[12.5px] 2xl:text-[14px] font-medium leading-none whitespace-nowrap shrink-0 transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369a1]",
                    isHovered || (hoveredIndex === null && isActive) ? "text-white" : "text-[#334155]",
                  )}
                >
                  {(isHovered || (hoveredIndex === null && isActive)) && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-[#0369a1] rounded-full z-[-1]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  {item.name}
                </Link>
              )
            })}
          </nav>

          <div className="h-5 w-[1px] bg-[#ececec] shrink-0" aria-hidden="true" />

          {/* Persistent Tamil / English Selector */}
          <div
            role="group"
            aria-label={t.nav.languageLabel}
            className="inline-flex items-center rounded-full border border-[#e2e8f0] bg-[#f8fafc] p-0.5 shrink-0"
          >
            <Languages className="hidden 2xl:inline-block h-3.5 w-3.5 text-[#64748b] ml-2 mr-1 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage("en")}
              aria-pressed={language === "en"}
              className={cn(
                "px-2 py-1 text-[11px] 2xl:text-xs font-medium leading-none whitespace-nowrap rounded-full transition-colors",
                language === "en" ? "bg-[#0369a1] text-white" : "text-[#475569] hover:text-[#0f172a]",
              )}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("ta")}
              aria-pressed={language === "ta"}
              className={cn(
                "px-2 py-1 text-[11px] 2xl:text-xs font-medium leading-none whitespace-nowrap rounded-full transition-colors",
                language === "ta" ? "bg-[#0369a1] text-white" : "text-[#475569] hover:text-[#0f172a]",
              )}
            >
              தமிழ்
            </button>
          </div>

          {user ? (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 px-2.5 2xl:px-3 py-1.5 rounded-full border border-[#cbd5e1] bg-white text-[11.5px] 2xl:text-xs font-medium leading-none whitespace-nowrap shrink-0 text-[#0f172a] hover:bg-[#f1f5f9] transition-colors"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              {t.nav.signOut}
            </button>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-1 px-2.5 2xl:px-3.5 py-1.5 rounded-full bg-[#0369a1] text-white text-[11.5px] 2xl:text-xs font-medium leading-none whitespace-nowrap shrink-0 hover:bg-[#0284c7] transition-colors"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              {t.nav.signIn}
            </Link>
          )}
        </div>

        {/* Tablet & Mobile Controls (< xl): Compact Language Toggle + Menu Toggle */}
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.nav.languageLabel}
            className="inline-flex items-center rounded-full border border-[#e2e8f0] bg-[#f8fafc] p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLanguage("en")}
              aria-pressed={language === "en"}
              className={cn(
                "px-2 py-1 text-[11px] font-medium leading-none whitespace-nowrap rounded-full transition-colors",
                language === "en" ? "bg-[#0369a1] text-white" : "text-[#475569]",
              )}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("ta")}
              aria-pressed={language === "ta"}
              className={cn(
                "px-2 py-1 text-[11px] font-medium leading-none whitespace-nowrap rounded-full transition-colors",
                language === "ta" ? "bg-[#0369a1] text-white" : "text-[#475569]",
              )}
            >
              தமிழ்
            </button>
          </div>

          <button
            type="button"
            aria-label={isMobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={isMobileMenuOpen}
            className="p-2 -mr-1 text-[#0f172a] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369a1]"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Nav Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="xl:hidden overflow-hidden bg-[#f8fafc] border-t border-[#e2e8f0] shadow-lg absolute left-0 right-0 w-full rounded-b-2xl"
          >
            <div className="max-w-[1320px] mx-auto px-4 py-4 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-2xl border transition-colors",
                        isActive
                          ? "bg-[#0369a1] text-white border-[#0369a1]"
                          : "bg-white text-[#0f172a] border-[#e2e8f0] hover:bg-[#f1f5f9]",
                      )}
                    >
                      <div
                        className={cn(
                          "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                          isActive ? "bg-white/15 text-white" : "bg-[#f0f9ff] text-[#0369a1]",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-snug">{item.name}</p>
                        <p className={cn("text-xs leading-snug", isActive ? "text-white/80" : "text-[#64748b]")}>
                          {item.description}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>

              <div className="pt-2 border-t border-[#e2e8f0] flex justify-end">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout()
                      setIsMobileMenuOpen(false)
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#cbd5e1] bg-white text-xs font-medium text-[#0f172a]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {t.nav.signOut}
                  </button>
                ) : (
                  <Link
                    href="/auth"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0369a1] text-white text-xs font-medium"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    {t.nav.signIn}
                  </Link>
                )}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
