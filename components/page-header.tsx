"use client"

import type React from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { PageBackButton } from "@/components/page-back-button"
import { useLanguage } from "@/components/language-provider"

interface PageHeaderProps {
  title: string
  subtitle: string
  badge?: string
  badgeIcon?: React.ReactNode
  fallbackHref?: string
  breadcrumbLabel?: string
  actions?: React.ReactNode
}

export function PageHeader({
  title,
  subtitle,
  badge,
  badgeIcon,
  fallbackHref,
  breadcrumbLabel,
  actions,
}: PageHeaderProps) {
  const { language } = useLanguage()

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <PageBackButton fallbackHref={fallbackHref} />
          {breadcrumbLabel && (
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-[#64748b]">
              <Link href="/" className="hover:text-[#0369a1] transition-colors">
                {language === "ta" ? "முகப்பு" : "Home"}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#94a3b8]" aria-hidden="true" />
              <span className="font-medium text-[#0f172a]">{breadcrumbLabel}</span>
            </nav>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>

      <header className="space-y-2 border-b border-[#e2e8f0] pb-6">
        {badge && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0fdfa] border border-[#ccfbf1] text-xs font-medium text-[#0f766e]">
            {badgeIcon}
            <span>{badge}</span>
          </div>
        )}
        <h1 className="text-2xl sm:text-3xl font-serif font-normal text-[#0f172a] tracking-tight leading-tight">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-[#475569] max-w-3xl leading-relaxed">{subtitle}</p>
      </header>
    </div>
  )
}
