"use client"

import type React from "react"
import { Suspense, useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle,
  ClipboardCheck,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  Stethoscope,
  User,
  XCircle,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { MedicalDisclaimer } from "@/components/medical-disclaimer"
import { useLanguage } from "@/components/language-provider"
import { formatAppointmentStatusLabel } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface PublicAppointmentRecord {
  reference_id: string
  patient_initials: string
  masked_contact: string
  hospital_name: string
  hospital_city: string
  doctor_name: string
  specialty: string
  preferred_date: string
  preferred_time: string
  status: string
  created_at: string
  updated_at?: string | null
}

const REFERENCE_ID_PATTERN = /^APT-\d{8}-[A-F0-9]{6}$/

function getStatusBadgeClass(status: string): string {
  const s = status.trim().toLowerCase()
  if (s === "confirmed") return "bg-green-50 text-green-800 border-green-200"
  if (s === "completed") return "bg-emerald-50 text-emerald-800 border-emerald-200"
  if (s === "rejected" || s === "cancelled" || s === "canceled") {
    return "bg-red-50 text-red-800 border-red-200"
  }
  return "bg-amber-50 text-amber-900 border-amber-200"
}

function StatusIcon({ status }: { status: string }) {
  const s = status.trim().toLowerCase()
  if (s === "confirmed" || s === "completed") {
    return <CheckCircle className="h-4 w-4 text-green-700" />
  }
  if (s === "rejected" || s === "cancelled" || s === "canceled") {
    return <XCircle className="h-4 w-4 text-red-700" />
  }
  return <Clock className="h-4 w-4 text-amber-700" />
}

function formatDateTime(iso: string | null | undefined, lang: "en" | "ta"): string {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString(lang === "ta" ? "ta-IN" : "en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

export default function AppointmentsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-transparent">
          <Navbar />
          <div className="max-w-[900px] mx-auto px-4 py-16 text-center text-sm text-[#777b86]">
            Loading...
          </div>
        </div>
      }
    >
      <AppointmentsPageContent />
    </Suspense>
  )
}

function AppointmentsPageContent() {
  const { language, t } = useLanguage()
  const searchParams = useSearchParams()

  const [referenceInput, setReferenceInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<number | "network" | null>(null)
  const [record, setRecord] = useState<PublicAppointmentRecord | null>(null)
  const [lastSearchedRef, setLastSearchedRef] = useState<string>("")

  const performLookup = useCallback(
    async (rawRef: string) => {
      const cleaned = rawRef.trim().toUpperCase()
      setErrorMsg(null)
      setErrorStatus(null)
      setRecord(null)

      if (!cleaned) {
        setErrorMsg(t.appointments.errors.emptyRef)
        setErrorStatus(422)
        return
      }

      if (!REFERENCE_ID_PATTERN.test(cleaned)) {
        setErrorMsg(t.appointments.errors.invalidRef422)
        setErrorStatus(422)
        return
      }

      setIsLoading(true)
      setLastSearchedRef(cleaned)
      try {
        const response = await fetch(`/api/appointments/?ref=${encodeURIComponent(cleaned)}`, {
          cache: "no-store",
        })
        const data = await response.json().catch(() => null)

        if (!response.ok || !data?.appointment) {
          if (response.status === 404) {
            setErrorMsg(t.appointments.errors.notFound404)
            setErrorStatus(404)
          } else if (response.status === 422 || response.status === 400) {
            setErrorMsg(t.appointments.errors.invalidRef422)
            setErrorStatus(422)
          } else if (response.status === 503) {
            setErrorMsg(
              (typeof data?.error === "string" && data.error) || t.appointments.errors.unavailable503,
            )
            setErrorStatus(503)
          } else {
            setErrorMsg(
              (typeof data?.error === "string" && data.error) || t.appointments.errors.unavailable503,
            )
            setErrorStatus(response.status)
          }
          return
        }

        setRecord(data.appointment as PublicAppointmentRecord)
      } catch {
        setErrorMsg(t.appointments.errors.networkError)
        setErrorStatus("network")
      } finally {
        setIsLoading(false)
      }
    },
    [t],
  )

  useEffect(() => {
    const refParam = searchParams.get("ref")
    if (refParam && refParam.trim()) {
      const cleaned = refParam.trim().toUpperCase()
      setReferenceInput(cleaned)
      void performLookup(cleaned)
    }
  }, [searchParams, performLookup])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void performLookup(referenceInput)
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/doctors"
          breadcrumbLabel={t.nav.appointments}
          badge={language === "ta" ? "முன்பதிவு கண்காணிப்பு" : "Appointment Tracking"}
          badgeIcon={<ClipboardCheck className="h-3.5 w-3.5" />}
          title={t.appointments.pageTitle}
          subtitle={t.appointments.pageSubtitle}
          actions={
            <Link href="/doctors">
              <Button type="button" variant="outline" size="sm" className="rounded-full">
                <Building2 className="h-3.5 w-3.5 mr-1.5" />
                {t.appointments.bookNewLink}
              </Button>
            </Link>
          }
        />

        {/* Booking Transparency Notice */}
        <Alert className="border border-[#fde68a] bg-[#fffbeb] rounded-2xl">
          <AlertTriangle className="h-4 w-4 text-[#92400e]" />
          <AlertDescription className="text-sm text-[#92400e]">
            <strong className="text-[#78350f]">{t.appointments.transparencyTitle}:</strong>{" "}
            {t.appointments.transparencyBody}
          </AlertDescription>
        </Alert>

        {/* Status Search Card */}
        <Card className="border border-[#e2e8f0] bg-white rounded-2xl shadow-2xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-serif font-normal text-xl text-[#17191c]">
              <ClipboardCheck className="h-5 w-5" />
              {t.appointments.searchTitle}
            </CardTitle>
            <CardDescription>{t.appointments.searchDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              <label htmlFor="appointment-ref-input" className="text-sm font-medium text-[#17191c] block">
                {t.appointments.refInputLabel}
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  id="appointment-ref-input"
                  value={referenceInput}
                  onChange={(e) => {
                    setReferenceInput(e.target.value.toUpperCase())
                    if (errorMsg) setErrorMsg(null)
                  }}
                  placeholder={t.appointments.refPlaceholder}
                  autoComplete="off"
                  className="flex-1 font-mono text-sm h-11 rounded-xl border-[#ececec]"
                />
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#17191c] text-white rounded-full px-6 h-11 hover:bg-[#17191c]/90"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t.appointments.searchingButton}
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      {t.appointments.searchButton}
                    </>
                  )}
                </Button>
              </div>
            </form>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">{errorMsg}</p>
                    {errorStatus && (
                      <p className="text-xs text-red-700/80 mt-0.5">
                        {errorStatus === "network" ? "Network error" : `HTTP ${errorStatus}`}
                      </p>
                    )}
                  </div>
                </div>
                {(errorStatus === 503 || errorStatus === "network") && lastSearchedRef && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void performLookup(lastSearchedRef)}
                    disabled={isLoading}
                    className="bg-white border-red-200 text-red-900 hover:bg-red-100 rounded-full shrink-0"
                  >
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                    {t.appointments.retryButton}
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Appointment Record Details (Real DB Data Only) */}
        {record ? (
          <Card className="border border-[#ececec] bg-white rounded-3xl shadow-none">
            <CardHeader className="border-b border-[#ececec] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="font-serif font-normal text-xl text-[#17191c]">
                    {t.appointments.detailsTitle}
                  </CardTitle>
                  <CardDescription className="font-mono text-xs mt-1">
                    {t.appointments.refIdLabel}: {record.reference_id}
                  </CardDescription>
                </div>
                <Badge
                  variant="outline"
                  className={`px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 ${getStatusBadgeClass(record.status)}`}
                >
                  <StatusIcon status={record.status} />
                  {formatAppointmentStatusLabel(record.status, language)}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-2xl bg-[#fafafb] border border-[#ececec] p-4 space-y-1">
                  <span className="text-xs text-[#777b86] flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    {t.appointments.patientLabel}
                  </span>
                  <p className="font-medium text-[#17191c]">{record.patient_initials}</p>
                  <p className="text-xs text-[#777b86]">
                    {t.appointments.contactLabel}: <span className="font-mono">{record.masked_contact}</span>
                  </p>
                </div>

                <div className="rounded-2xl bg-[#fafafb] border border-[#ececec] p-4 space-y-1">
                  <span className="text-xs text-[#777b86] flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" />
                    {t.appointments.hospitalLabel}
                  </span>
                  <p className="font-medium text-[#17191c]">{record.hospital_name}</p>
                  <p className="text-xs text-[#777b86]">{record.hospital_city}</p>
                </div>

                <div className="rounded-2xl bg-[#fafafb] border border-[#ececec] p-4 space-y-1">
                  <span className="text-xs text-[#777b86] flex items-center gap-1.5">
                    <Stethoscope className="h-3.5 w-3.5" />
                    {t.appointments.doctorLabel}
                  </span>
                  <p className="font-medium text-[#17191c]">{record.doctor_name}</p>
                  <p className="text-xs text-[#777b86]">
                    {t.appointments.typeLabel}: {record.specialty}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#fafafb] border border-[#ececec] p-4 space-y-1">
                  <span className="text-xs text-[#777b86] flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {t.appointments.dateLabel} &amp; {t.appointments.timeLabel}
                  </span>
                  <p className="font-medium text-[#17191c]">
                    {record.preferred_date} • {record.preferred_time}
                  </p>
                  <p className="text-xs text-[#777b86]">
                    {t.appointments.statusLabel}: {formatAppointmentStatusLabel(record.status, language)}
                  </p>
                </div>
              </div>

              {/* Status History (Actual DB Timestamps Only — Never Invented) */}
              <div className="rounded-2xl border border-[#ececec] bg-[#fafafb] p-4 space-y-2">
                <h3 className="text-sm font-medium text-[#17191c] flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {t.appointments.historyTitle}
                </h3>
                <p className="text-xs text-[#777b86]">{t.appointments.historyRecordedNote}</p>
                <ul className="text-xs text-[#17191c] space-y-1.5 pt-1">
                  <li>
                    <span className="text-[#777b86]">{t.appointments.createdLabel}:</span>{" "}
                    <span className="font-medium">{formatDateTime(record.created_at, language)}</span>
                  </li>
                  {record.updated_at && (
                    <li>
                      <span className="text-[#777b86]">{t.appointments.updatedLabel}:</span>{" "}
                      <span className="font-medium">{formatDateTime(record.updated_at, language)}</span>
                    </li>
                  )}
                </ul>
                <p className="text-[11px] text-[#777b86] pt-1">{t.appointments.historyNotTrackedNote}</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          !errorMsg &&
          !isLoading && (
            <Card className="border border-dashed border-[#ececec] bg-[#fafafb] rounded-3xl shadow-none">
              <CardContent className="p-8 text-center space-y-3">
                <ClipboardCheck className="h-10 w-10 text-[#a3a6af] mx-auto" />
                <h3 className="text-base font-medium text-[#17191c]">{t.appointments.emptyTitle}</h3>
                <p className="text-sm text-[#777b86] max-w-md mx-auto">{t.appointments.emptyDesc}</p>
                <div className="pt-2">
                  <Link href="/doctors">
                    <Button variant="outline" className="rounded-full border-[#17191c] text-[#17191c]">
                      {t.appointments.bookNewLink}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )
        )}

        <MedicalDisclaimer />
      </main>
    </div>
  )
}
