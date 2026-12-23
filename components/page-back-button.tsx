"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"
import { resolveBackTarget, resolveFallbackRoute } from "@/lib/back-navigation"

const NAV_HISTORY_KEY = "ai-doctor-nav-history-v1"

function readHistoryStack(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.sessionStorage.getItem(NAV_HISTORY_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string").slice(-20) : []
  } catch {
    return []
  }
}

function writeHistoryStack(stack: string[]): void {
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.setItem(NAV_HISTORY_KEY, JSON.stringify(stack.slice(-20)))
  } catch {
    // ignore storage errors
  }
}

export function PageBackButton({
  fallbackHref,
  fallbackLabel,
  className,
}: {
  fallbackHref?: string
  fallbackLabel?: { en: string; ta: string }
  className?: string
}) {
  const pathname = usePathname() || "/"
  const router = useRouter()
  const { language } = useLanguage()

  const defaults = resolveFallbackRoute(pathname)
  const effectiveFallback = fallbackHref || defaults.href
  const [hasInAppPrevious, setHasInAppPrevious] = React.useState(false)

  React.useEffect(() => {
    if (pathname === "/") return
    const searchStr = typeof window !== "undefined" ? window.location.search : ""
    const currentUrl = searchStr ? `${pathname}${searchStr}` : pathname
    const stack = readHistoryStack()
    const last = stack[stack.length - 1]
    if (last !== currentUrl) {
      stack.push(currentUrl)
      writeHistoryStack(stack)
    }
    const { usedHistory } = resolveBackTarget(stack, pathname, effectiveFallback)
    setHasInAppPrevious(usedHistory)
  }, [effectiveFallback, pathname])

  // Homepage never displays a Back button
  if (pathname === "/") return null

  const labelText = hasInAppPrevious
    ? language === "ta"
      ? "பின்செல்"
      : "Back"
    : language === "ta"
      ? (fallbackLabel?.ta || defaults.label.ta)
      : (fallbackLabel?.en || defaults.label.en)

  const handleBack = () => {
    const stack = readHistoryStack()
    while (stack.length > 0 && stack[stack.length - 1].split("?")[0] === pathname) {
      stack.pop()
    }
    const { target, usedHistory } = resolveBackTarget(stack, pathname, effectiveFallback)
    if (usedHistory) {
      const targetPath = target.split("?")[0]
      while (stack.length > 0 && stack[stack.length - 1].split("?")[0] === targetPath) {
        stack.pop()
      }
      writeHistoryStack(stack)
      router.push(target)
      return
    }
    writeHistoryStack(stack)
    router.push(effectiveFallback)
  }

  return (
    <div className={cn("flex items-center justify-start", className)}>
      <button
        type="button"
        onClick={handleBack}
        aria-label={labelText}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#e2e8f0] bg-white text-xs sm:text-sm font-medium text-[#0f172a] hover:bg-[#f1f5f9] hover:border-[#cbd5e1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369a1]"
      >
        <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{labelText}</span>
      </button>
    </div>
  )
}
