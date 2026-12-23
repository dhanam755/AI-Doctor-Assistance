"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, Calendar, CheckCircle, Circle, Loader2, Lock, Plus } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { MedicalDisclaimer } from "@/components/medical-disclaimer"
import { useAuth } from "@/components/auth-provider"
import { useLanguage } from "@/components/language-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

interface JourneyStage {
  key: string
  completed: boolean
  count: number
}

interface FollowUpItem {
  id: number
  follow_up_date: string
  reason: string
  notes: string | null
  status: string
}

interface SummaryItem {
  id: number
  summary_type: string
  language: string
  summary_text: string
  approval_status: string
  created_at: string
}

interface JourneyPayload {
  current_stage: string
  stages: JourneyStage[]
  follow_ups: FollowUpItem[]
  consultation_summaries: SummaryItem[]
}

export default function PatientJourneyPage() {
  const { user, token, isLoading: authLoading } = useAuth()
  const { t } = useLanguage()

  const [journey, setJourney] = useState<JourneyPayload | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [followUpDate, setFollowUpDate] = useState("")
  const [followUpReason, setFollowUpReason] = useState("")
  const [saving, setSaving] = useState(false)

  const loadJourney = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/journey/", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.stages) {
        setError(data?.error || "Unable to load patient journey.")
        return
      }
      setJourney(data as JourneyPayload)
    } catch {
      setError("Unable to reach Patient Journey service.")
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (token) {
      void loadJourney()
    }
  }, [token, loadJourney])

  const handleAddFollowUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !followUpDate || !followUpReason.trim()) return
    setSaving(true)
    setError(null)
    try {
      const res = await fetch("/api/journey/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          follow_up_date: followUpDate,
          reason: followUpReason.trim(),
        }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setError(data?.error || "Unable to save follow-up reminder.")
        return
      }
      setFollowUpDate("")
      setFollowUpReason("")
      await loadJourney()
    } catch {
      setError("Network error while saving follow-up reminder.")
    } finally {
      setSaving(false)
    }
  }

  const stageLabels: Record<string, string> = {
    profile: t.journey.stageProfile,
    medical_records: t.journey.stageRecords,
    ai_virtual_summary: t.journey.stageVirtualSummary,
    consultations: t.journey.stageConsultations,
    prescriptions: t.journey.stagePrescriptions,
    follow_ups: t.journey.stageFollowUps,
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/dashboard"
          breadcrumbLabel={t.journey.pageTitle}
          badge={t.journey.timelineTitle}
          badgeIcon={<Calendar className="h-3.5 w-3.5" />}
          title={t.journey.pageTitle}
          subtitle={t.journey.pageSubtitle}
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
              <CardTitle className="text-xl font-serif font-normal text-[#0f172a]">{t.dashboard.signInRequiredTitle}</CardTitle>
              <CardDescription>{t.journey.realRecordsOnlyNote}</CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-8">
              <Link href="/auth?next=/journey">
                <Button className="bg-[#0369a1] text-white rounded-full px-8 hover:bg-[#0284c7]">{t.dashboard.goToSignIn}</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {error && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Recorded Journey Stages (Zero Fabricated Progress) */}
            <Card className="border border-[#ececec] bg-white rounded-3xl shadow-none">
              <CardHeader>
                <CardTitle className="font-serif font-normal text-lg text-[#17191c]">
                  {t.journey.timelineTitle}
                </CardTitle>
                <CardDescription>{t.journey.realRecordsOnlyNote}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {loading ? (
                  <p className="text-sm text-[#777b86]">{t.common.loading}</p>
                ) : (
                  (journey?.stages || []).map((stage) => (
                    <div
                      key={stage.key}
                      className="flex items-center justify-between p-3.5 rounded-2xl border border-[#ececec] bg-[#fafafb]"
                    >
                      <div className="flex items-center gap-3">
                        {stage.completed ? (
                          <CheckCircle className="h-5 w-5 text-green-700 shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-[#a3a6af] shrink-0" />
                        )}
                        <span className="text-sm font-medium text-[#17191c]">
                          {stageLabels[stage.key] || stage.key}
                        </span>
                      </div>
                      <Badge variant="outline" className="bg-white text-xs">
                        {stage.count}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Follow-up Reminders */}
            <Card className="border border-[#ececec] bg-white rounded-3xl shadow-none">
              <CardHeader>
                <CardTitle className="font-serif font-normal text-lg text-[#17191c] flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {t.journey.followUpsTitle}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleAddFollowUp} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    type="date"
                    required
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                  />
                  <Input
                    required
                    placeholder={t.journey.followUpReasonPlaceholder}
                    value={followUpReason}
                    onChange={(e) => setFollowUpReason(e.target.value)}
                  />
                  <Button type="submit" disabled={saving} className="bg-[#17191c] text-white rounded-full">
                    <Plus className="h-4 w-4 mr-1.5" />
                    {saving ? t.records.savingButton : t.journey.addFollowUpButton}
                  </Button>
                </form>

                {(journey?.follow_ups?.length ?? 0) === 0 ? (
                  <p className="text-xs text-[#777b86]">{t.records.emptySection}</p>
                ) : (
                  <div className="space-y-2">
                    {journey!.follow_ups.map((f) => (
                      <div
                        key={f.id}
                        className="flex items-center justify-between rounded-xl border border-[#ececec] bg-[#fafafb] p-3 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#17191c]">{f.reason}</p>
                          <p className="text-[#777b86]">{f.follow_up_date}</p>
                        </div>
                        <Badge variant="outline" className="bg-white">
                          {f.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        <MedicalDisclaimer />
      </main>
    </div>
  )
}
