"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Activity,
  Building2,
  ClipboardCheck,
  FileHeart,
  FileText,
  Loader2,
  Lock,
  Phone,
  Pill,
  Route,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { MedicalDisclaimer } from "@/components/medical-disclaimer"
import { useAuth } from "@/components/auth-provider"
import { useLanguage } from "@/components/language-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface DashboardSummary {
  counts: {
    medical_history: number
    health_records: number
    emergency_contacts: number
    prescriptions: number
    consultations: number
  }
}

export default function PatientDashboardPage() {
  const { user, token, isLoading: authLoading } = useAuth()
  const { t } = useLanguage()
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loadingSummary, setLoadingSummary] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setSummary(null)
      return
    }
    let active = true
    const load = async () => {
      setLoadingSummary(true)
      setError(null)
      try {
        const res = await fetch("/api/records/?resource=summary", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        })
        const data = await res.json().catch(() => null)
        if (!active) return
        if (!res.ok || !data?.counts) {
          setError(data?.error || "Unable to load dashboard summary.")
          return
        }
        setSummary(data as DashboardSummary)
      } catch {
        if (active) setError("Unable to reach medical records service.")
      } finally {
        if (active) setLoadingSummary(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [token])

  const quickServices = [
    { href: "/symptoms", title: t.nav.symptoms, desc: t.nav.symptomsDesc, icon: Activity },
    { href: "/ai-video-consultation", title: t.virtualDoctor.pageTitle, desc: t.nav.virtualDoctorDesc, icon: Sparkles },
    { href: "/medicines", title: t.nav.medicines, desc: t.nav.medicinesDesc, icon: Pill },
    { href: "/doctors", title: t.nav.doctors, desc: t.nav.doctorsDesc, icon: Building2 },
    { href: "/appointments", title: t.nav.appointments, desc: t.nav.appointmentsDesc, icon: ClipboardCheck },
    { href: "/records", title: t.nav.records, desc: t.nav.recordsDesc, icon: FileHeart },
    { href: "/teleconsultation", title: t.teleconsultation.pageTitle, desc: t.teleconsultation.badge, icon: Video },
    { href: "/journey", title: t.journey.pageTitle, desc: t.journey.timelineTitle, icon: Route },
    { href: "/discharge-summary", title: t.dischargeSummary.pageTitle, desc: t.dischargeSummary.draftBadge, icon: FileText },
    { href: "/doctor-portal", title: t.doctorPortal.pageTitle, desc: t.doctorPortal.rbacNotice, icon: Stethoscope },
  ]

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/"
          breadcrumbLabel={t.nav.dashboard}
          badge={user ? user.role.toUpperCase() : t.nav.dashboard}
          badgeIcon={<Stethoscope className="h-3.5 w-3.5" />}
          title={user ? `${t.dashboard.welcomePrefix} ${user.first_name} ${user.last_name}` : t.nav.dashboard}
          subtitle={t.dashboard.subtitle}
          actions={
            <a href="tel:112" className="shrink-0">
              <Button variant="outline" size="sm" className="rounded-full border-red-200 bg-red-50 text-red-800 hover:bg-red-100">
                <Phone className="h-3.5 w-3.5 mr-1.5" />
                112
              </Button>
            </a>
          }
        />

        {authLoading ? (
          <div className="py-20 text-center text-sm text-[#475569] flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-[#0369a1]" />
            {t.common.loading}
          </div>
        ) : !user ? (
          <Card className="max-w-xl mx-auto border border-[#e2e8f0] bg-white rounded-2xl shadow-2xs">
            <CardHeader className="text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#f0f9ff] border border-[#bae6fd] flex items-center justify-center mx-auto">
                <Lock className="h-5 w-5 text-[#0369a1]" />
              </div>
              <CardTitle className="text-2xl font-serif font-normal text-[#0f172a]">
                {t.dashboard.signInRequiredTitle}
              </CardTitle>
              <CardDescription className="text-[#475569]">{t.dashboard.signInRequiredDesc}</CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-8">
              <Link href="/auth?next=/dashboard">
                <Button className="bg-[#0369a1] text-white rounded-full px-8 h-11 hover:bg-[#0284c7]">
                  {t.dashboard.goToSignIn}
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Real Database Record Metrics */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#0f172a]">{t.dashboard.recordsOverviewTitle}</h2>
                <Link href="/records">
                  <Button variant="outline" size="sm" className="rounded-full">
                    {t.dashboard.manageRecordsCta}
                  </Button>
                </Link>
              </div>

              {error && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { label: t.dashboard.metricHistory, value: summary?.counts.medical_history ?? 0 },
                  { label: t.dashboard.metricRecords, value: summary?.counts.health_records ?? 0 },
                  { label: t.dashboard.metricContacts, value: summary?.counts.emergency_contacts ?? 0 },
                  { label: t.dashboard.metricPrescriptions, value: summary?.counts.prescriptions ?? 0 },
                  { label: t.dashboard.metricConsultations, value: summary?.counts.consultations ?? 0 },
                ].map((item) => (
                  <Card key={item.label} className="border border-[#e2e8f0] bg-white rounded-2xl shadow-2xs">
                    <CardContent className="p-4 text-center space-y-1">
                      <p className="text-2xl font-serif text-[#0f172a]">
                        {loadingSummary ? "…" : item.value}
                      </p>
                      <p className="text-xs text-[#64748b]">{item.label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* Quick Healthcare Services */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-[#0f172a]">{t.dashboard.quickServicesTitle}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {quickServices.map((svc) => {
                  const Icon = svc.icon
                  return (
                    <Link key={svc.href} href={svc.href} className="group">
                      <Card className="h-full border border-[#e2e8f0] bg-white rounded-2xl shadow-2xs group-hover:border-[#0369a1]/50 transition-colors">
                        <CardContent className="p-5 flex items-start gap-4">
                          <div className="w-10 h-10 rounded-xl bg-[#f0f9ff] border border-[#bae6fd] flex items-center justify-center shrink-0">
                            <Icon className="h-5 w-5 text-[#0369a1]" />
                          </div>
                          <div className="space-y-1">
                            <p className="font-semibold text-sm text-[#0f172a] group-hover:text-[#0369a1] transition-colors">{svc.title}</p>
                            <p className="text-xs text-[#475569]">{svc.desc}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  )
                })}
              </div>
            </section>
          </>
        )}

        <MedicalDisclaimer />
      </main>
    </div>
  )
}
