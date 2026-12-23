"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, CheckCircle, Loader2, Lock, ShieldCheck, Stethoscope, XCircle } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { MedicalDisclaimer } from "@/components/medical-disclaimer"
import { useAuth } from "@/components/auth-provider"
import { useLanguage } from "@/components/language-provider"
import { formatAppointmentStatusLabel } from "@/lib/i18n"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface DoctorQueueAppointment {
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
}

export default function DoctorPortalPage() {
  const { user, token, isLoading: authLoading } = useAuth()
  const { language, t } = useLanguage()

  const [appointments, setAppointments] = useState<DoctorQueueAppointment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [updatingRef, setUpdatingRef] = useState<string | null>(null)

  const isDoctorOrAdmin = Boolean(user && (user.role === "doctor" || user.role === "admin"))

  const loadQueue = useCallback(async () => {
    if (!token || !isDoctorOrAdmin) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/doctor-portal/", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setError(data?.error || "Unable to load doctor appointment queue.")
        return
      }
      setAppointments((data?.appointments || []) as DoctorQueueAppointment[])
    } catch {
      setError("Unable to reach Doctor Portal service.")
    } finally {
      setLoading(false)
    }
  }, [token, isDoctorOrAdmin])

  useEffect(() => {
    if (isDoctorOrAdmin) {
      void loadQueue()
    }
  }, [isDoctorOrAdmin, loadQueue])

  const handleUpdateStatus = async (
    referenceId: string,
    status: "Confirmed" | "Rejected" | "Completed",
  ) => {
    if (!token) return
    setUpdatingRef(referenceId)
    setError(null)
    try {
      const res = await fetch("/api/doctor-portal/", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ referenceId, status }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setError(data?.error || "Unable to update appointment status.")
        return
      }
      await loadQueue()
    } catch {
      setError("Network error while updating appointment status.")
    } finally {
      setUpdatingRef(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/doctors"
          breadcrumbLabel={t.doctorPortal.pageTitle}
          badge="Clinician Portal"
          badgeIcon={<Stethoscope className="h-3.5 w-3.5" />}
          title={t.doctorPortal.pageTitle}
          subtitle={t.doctorPortal.pageSubtitle}
        />

        {authLoading ? (
          <div className="py-16 text-center text-sm text-[#475569] flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-[#0369a1]" />
            {t.common.loading}
          </div>
        ) : !user ? (
          <Card className="max-w-xl mx-auto border border-[#e2e8f0] bg-white rounded-2xl shadow-2xs">
            <CardHeader className="text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#f0f9ff] border border-[#bae6fd] flex items-center justify-center mx-auto">
                <Lock className="h-5 w-5 text-[#0369a1]" />
              </div>
              <CardTitle className="text-xl font-serif font-normal text-[#0f172a]">{t.doctorPortal.signInRequired}</CardTitle>
              <CardDescription>{t.doctorPortal.rbacNotice}</CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-8">
              <Link href="/auth?next=/doctor-portal">
                <Button className="bg-[#0369a1] text-white rounded-full px-8 hover:bg-[#0284c7]">{t.dashboard.goToSignIn}</Button>
              </Link>
            </CardContent>
          </Card>
        ) : !isDoctorOrAdmin ? (
          <Card className="max-w-xl mx-auto border border-amber-200 bg-amber-50/70 rounded-3xl shadow-none">
            <CardContent className="p-6 text-center space-y-3">
              <ShieldCheck className="h-8 w-8 text-amber-800 mx-auto" />
              <p className="text-base font-medium text-amber-950">{t.doctorPortal.doctorRoleRequiredTitle}</p>
              <p className="text-xs text-amber-900">{t.doctorPortal.rbacNotice}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {loading ? (
              <p className="text-sm text-[#777b86] text-center py-8">{t.common.loading}</p>
            ) : appointments.length === 0 ? (
              <Card className="border border-dashed border-[#ececec] bg-[#fafafb] rounded-3xl shadow-none">
                <CardContent className="p-8 text-center text-sm text-[#777b86]">
                  {t.doctorPortal.emptyQueue}
                </CardContent>
              </Card>
            ) : (
              appointments.map((apt) => (
                <Card key={apt.reference_id} className="border border-[#ececec] bg-white rounded-2xl shadow-none">
                  <CardContent className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-sm text-[#17191c]">{apt.reference_id}</span>
                        <Badge variant="outline" className="bg-[#fafafb] text-[11px]">
                          {formatAppointmentStatusLabel(apt.status, language)}
                        </Badge>
                      </div>
                      <p className="text-[#17191c] font-medium">
                        {apt.patient_initials} ({apt.masked_contact}) • {apt.specialty}
                      </p>
                      <p className="text-[#777b86]">
                        {apt.hospital_name} ({apt.hospital_city}) • {apt.preferred_date} {apt.preferred_time}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={updatingRef === apt.reference_id}
                        onClick={() => void handleUpdateStatus(apt.reference_id, "Confirmed")}
                        className="bg-green-700 hover:bg-green-800 text-white rounded-full text-xs"
                      >
                        <CheckCircle className="h-3.5 w-3.5 mr-1" />
                        {t.doctorPortal.confirmAction}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={updatingRef === apt.reference_id}
                        onClick={() => void handleUpdateStatus(apt.reference_id, "Completed")}
                        className="rounded-full text-xs border-[#ececec]"
                      >
                        <Stethoscope className="h-3.5 w-3.5 mr-1" />
                        {t.doctorPortal.completeAction}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={updatingRef === apt.reference_id}
                        onClick={() => void handleUpdateStatus(apt.reference_id, "Rejected")}
                        className="rounded-full text-xs border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" />
                        {t.doctorPortal.rejectAction}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        <MedicalDisclaimer />
      </main>
    </div>
  )
}
