"use client"

import type React from "react"
import { useState } from "react"
import { AlertTriangle, CheckCircle, FileText, Loader2, Save, ShieldCheck } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { MedicalDisclaimer } from "@/components/medical-disclaimer"
import { useAuth } from "@/components/auth-provider"
import { useLanguage } from "@/components/language-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

export default function DischargeSummaryPage() {
  const { user, token } = useAuth()
  const { language, t } = useLanguage()

  const [targetLang, setTargetLang] = useState<"en" | "ta">(language)
  const [dischargeNotes, setDischargeNotes] = useState("")
  const [approvedMedications, setApprovedMedications] = useState("")
  const [followUpInstructions, setFollowUpInstructions] = useState("")
  const [draftResult, setDraftResult] = useState<string | null>(null)
  const [savedSummaryId, setSavedSummaryId] = useState<number | null>(null)
  const [approvalStatus, setApprovalStatus] = useState<"draft" | "clinician_approved">("draft")
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerateDraft = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!dischargeNotes.trim()) return
    setLoading(true)
    setError(null)
    setDraftResult(null)
    setSavedSummaryId(null)
    setApprovalStatus("draft")

    try {
      const res = await fetch("/api/discharge-summary/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          language: targetLang,
          dischargeNotes,
          approvedMedications,
          followUpInstructions,
        }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.draftSummary) {
        setError(data?.error || "Unable to generate discharge draft right now.")
        return
      }
      setDraftResult(String(data.draftSummary))
    } catch {
      setError("Network error while generating discharge draft.")
    } finally {
      setLoading(false)
    }
  }

  const handleSaveDraft = async () => {
    if (!draftResult || !token) return
    setSaving(true)
    setError(null)
    try {
      const res = await fetch("/api/discharge-summary/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "save_draft",
          language: targetLang,
          summaryText: draftResult,
          followUpInstructions,
        }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.summary?.id) {
        setError(data?.error || "Unable to save discharge draft.")
        return
      }
      setSavedSummaryId(Number(data.summary.id))
      setApprovalStatus("draft")
    } catch {
      setError("Network error while saving draft.")
    } finally {
      setSaving(false)
    }
  }

  const handleClinicianApprove = async () => {
    if (!savedSummaryId || !token) return
    setSaving(true)
    setError(null)
    try {
      const res = await fetch("/api/discharge-summary/", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ summaryId: savedSummaryId }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setError(data?.error || "Only authorized clinicians can approve discharge summaries.")
        return
      }
      setApprovalStatus("clinician_approved")
    } catch {
      setError("Network error while approving discharge summary.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/dashboard"
          breadcrumbLabel={t.dischargeSummary.pageTitle}
          badge={t.dischargeSummary.draftBadge}
          badgeIcon={<FileText className="h-3.5 w-3.5" />}
          title={t.dischargeSummary.pageTitle}
          subtitle={t.dischargeSummary.pageSubtitle}
        />

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
          <span>{t.dischargeSummary.draftOnlyWarning}</span>
        </div>

        <Card className="border border-[#e2e8f0] bg-white rounded-2xl shadow-2xs">
          <CardHeader>
            <CardTitle className="font-serif font-normal text-xl text-[#17191c] flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {t.dischargeSummary.inputCardTitle}
            </CardTitle>
            <CardDescription>{t.dischargeSummary.inputCardDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerateDraft} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="ds-lang" className="text-xs font-medium text-[#17191c]">
                  {t.dischargeSummary.outputLangLabel}
                </label>
                <select
                  id="ds-lang"
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value as "en" | "ta")}
                  className="h-9 rounded-full border border-[#ececec] bg-[#fafafb] px-3 text-xs font-medium"
                >
                  <option value="en">English</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="ds-notes" className="text-xs font-medium text-[#17191c] block">
                  {t.dischargeSummary.notesLabel} *
                </label>
                <Textarea
                  id="ds-notes"
                  required
                  rows={4}
                  value={dischargeNotes}
                  onChange={(e) => setDischargeNotes(e.target.value)}
                  placeholder={t.dischargeSummary.notesPlaceholder}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="ds-meds" className="text-xs font-medium text-[#17191c] block">
                  {t.dischargeSummary.medsLabel}
                </label>
                <Textarea
                  id="ds-meds"
                  rows={3}
                  value={approvedMedications}
                  onChange={(e) => setApprovedMedications(e.target.value)}
                  placeholder={t.dischargeSummary.medsPlaceholder}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="ds-followup" className="text-xs font-medium text-[#17191c] block">
                  {t.dischargeSummary.followUpLabel}
                </label>
                <Textarea
                  id="ds-followup"
                  rows={2}
                  value={followUpInstructions}
                  onChange={(e) => setFollowUpInstructions(e.target.value)}
                  placeholder={t.dischargeSummary.followUpPlaceholder}
                />
              </div>

              <Button type="submit" disabled={loading} className="bg-[#17191c] text-white rounded-full px-6">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {t.dischargeSummary.generatingButton}
                  </>
                ) : (
                  t.dischargeSummary.generateButton
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {draftResult && (
          <Card className="border border-[#ececec] bg-white rounded-3xl shadow-none">
            <CardHeader className="border-b border-[#ececec] flex flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle className="font-serif font-normal text-xl text-[#17191c]">
                {t.dischargeSummary.outputTitle}
              </CardTitle>
              <Badge
                variant="outline"
                className={
                  approvalStatus === "clinician_approved"
                    ? "bg-green-50 text-green-800 border-green-200"
                    : "bg-amber-50 text-amber-900 border-amber-200"
                }
              >
                {approvalStatus === "clinician_approved"
                  ? t.dischargeSummary.approvedBadge
                  : t.dischargeSummary.draftBadge}
              </Badge>
            </CardHeader>
            <CardContent className="p-6 space-y-4 text-sm">
              <div className="whitespace-pre-wrap text-[#17191c] leading-relaxed bg-[#fafafb] rounded-2xl border border-[#ececec] p-4">
                {draftResult}
              </div>

              {approvedMedications && (
                <div className="rounded-2xl border border-[#ececec] bg-white p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#17191c]">
                    {t.dischargeSummary.verbatimMedsTitle}
                  </p>
                  <p className="text-xs font-mono whitespace-pre-wrap text-[#777b86]">{approvedMedications}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {user && !savedSummaryId && (
                  <Button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveDraft}
                    className="bg-[#17191c] text-white rounded-full"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {t.dischargeSummary.saveDraftButton}
                  </Button>
                )}
                {user &&
                  savedSummaryId &&
                  approvalStatus !== "clinician_approved" &&
                  (user.role === "doctor" || user.role === "admin") && (
                    <Button
                      type="button"
                      disabled={saving}
                      onClick={handleClinicianApprove}
                      className="bg-green-700 hover:bg-green-800 text-white rounded-full"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {t.dischargeSummary.approveButton}
                    </Button>
                  )}
              </div>
            </CardContent>
          </Card>
        )}

        <MedicalDisclaimer />
      </main>
    </div>
  )
}
