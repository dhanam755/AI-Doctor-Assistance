"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  FileHeart,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { MedicalDisclaimer } from "@/components/medical-disclaimer"
import { MyPrescriptionsPanel } from "@/components/my-prescriptions-panel"
import { useAuth } from "@/components/auth-provider"
import { useLanguage } from "@/components/language-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface MedicalHistoryItem {
  id: number
  condition_name: string
  current_status: string | null
  severity: string | null
  notes: string | null
}

interface HealthRecordItem {
  id: number
  record_type: string
  title: string
  description: string | null
  is_critical: boolean
}

interface EmergencyContactItem {
  id: number
  name: string
  relationship: string | null
  phone: string
}

interface PrescriptionItem {
  id: number
  prescription_date: string
  medicines: string
  status: string
  user_verification_status: string
}

interface ConsultationItem {
  id: number
  symptoms: string
  diagnosis: string | null
  consultation_type: string | null
  status: string | null
}

interface RecordsSummaryPayload {
  recent_medical_history: MedicalHistoryItem[]
  recent_health_records: HealthRecordItem[]
  emergency_contacts: EmergencyContactItem[]
  recent_prescriptions: PrescriptionItem[]
  recent_consultations: ConsultationItem[]
}

export default function PatientRecordsPage() {
  const { user, token, isLoading: authLoading } = useAuth()
  const { t } = useLanguage()

  const [data, setData] = useState<RecordsSummaryPayload | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Add Medical History form
  const [conditionName, setConditionName] = useState("")
  const [conditionStatus, setConditionStatus] = useState("active")
  const [conditionSeverity, setConditionSeverity] = useState("moderate")
  const [conditionNotes, setConditionNotes] = useState("")

  // Add Health Record form
  const [recordTitle, setRecordTitle] = useState("")
  const [recordType, setRecordType] = useState("allergy")
  const [recordDesc, setRecordDesc] = useState("")

  // Add Emergency Contact form
  const [contactName, setContactName] = useState("")
  const [contactRel, setContactRel] = useState("")
  const [contactPhone, setContactPhone] = useState("")

  const loadRecords = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/records/?resource=summary", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
      const payload = await res.json().catch(() => null)
      if (!res.ok || !payload) {
        setError(payload?.error || "Unable to load medical records.")
        return
      }
      setData(payload as RecordsSummaryPayload)
    } catch {
      setError("Unable to reach medical records service.")
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (token) {
      void loadRecords()
    }
  }, [token, loadRecords])

  const handleCreate = async (
    e: React.FormEvent,
    resource: "medical-history" | "health-records" | "emergency-contacts",
    body: Record<string, unknown>,
    onSuccess: () => void,
  ) => {
    e.preventDefault()
    if (!token) return
    setSaving(true)
    setError(null)
    try {
      const res = await fetch("/api/records/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ resource, ...body }),
      })
      const payload = await res.json().catch(() => null)
      if (!res.ok) {
        setError(payload?.error || "Unable to save record.")
        return
      }
      onSuccess()
      await loadRecords()
    } catch {
      setError("Network error while saving record.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (
    resource: "medical-history" | "health-records" | "emergency-contacts",
    id: number,
  ) => {
    if (!token) return
    setError(null)
    try {
      const res = await fetch(`/api/records/?resource=${resource}&id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok && res.status !== 204) {
        const payload = await res.json().catch(() => null)
        setError(payload?.error || "Unable to delete record.")
        return
      }
      await loadRecords()
    } catch {
      setError("Network error while deleting record.")
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/dashboard"
          breadcrumbLabel={t.nav.records}
          badge={t.nav.records}
          badgeIcon={<FileHeart className="h-3.5 w-3.5" />}
          title={t.records.pageTitle}
          subtitle={t.records.pageSubtitle}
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
              <CardTitle className="text-2xl font-serif font-normal text-[#0f172a]">
                {t.dashboard.signInRequiredTitle}
              </CardTitle>
              <CardDescription>{t.dashboard.signInRequiredDesc}</CardDescription>
            </CardHeader>
            <CardContent className="text-center pb-8">
              <Link href="/auth?next=/records">
                <Button className="bg-[#0369a1] text-white rounded-full px-8 h-11 hover:bg-[#0284c7]">
                  {t.dashboard.goToSignIn}
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="rounded-2xl border border-[#ececec] bg-[#fafafb] p-4 text-xs text-[#777b86] flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#17191c] shrink-0 mt-0.5" />
              <span>{t.records.privacyNotice}</span>
            </div>

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <Tabs defaultValue="history" className="w-full space-y-6">
              <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 h-auto gap-1">
                <TabsTrigger value="history">{t.records.tabHistory}</TabsTrigger>
                <TabsTrigger value="health">{t.records.tabHealth}</TabsTrigger>
                <TabsTrigger value="contacts">{t.records.tabContacts}</TabsTrigger>
                <TabsTrigger value="prescriptions">{t.records.tabPrescriptions}</TabsTrigger>
                <TabsTrigger value="consultations">{t.records.tabConsultations}</TabsTrigger>
              </TabsList>

              {/* Medical History Tab */}
              <TabsContent value="history" className="space-y-4">
                <Card className="border border-[#ececec] bg-white rounded-3xl shadow-none">
                  <CardHeader>
                    <CardTitle className="text-lg font-serif font-normal flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      {t.records.addHistoryTitle}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={(e) =>
                        handleCreate(
                          e,
                          "medical-history",
                          {
                            condition_name: conditionName,
                            current_status: conditionStatus,
                            severity: conditionSeverity,
                            notes: conditionNotes || null,
                          },
                          () => {
                            setConditionName("")
                            setConditionNotes("")
                          },
                        )
                      }
                      className="space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Input
                          required
                          placeholder={t.records.conditionLabel}
                          value={conditionName}
                          onChange={(e) => setConditionName(e.target.value)}
                        />
                        <select
                          aria-label={t.records.statusLabel}
                          value={conditionStatus}
                          onChange={(e) => setConditionStatus(e.target.value)}
                          className="h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm"
                        >
                          <option value="active">Active</option>
                          <option value="chronic">Chronic</option>
                          <option value="resolved">Resolved</option>
                          <option value="in_remission">In Remission</option>
                        </select>
                        <select
                          aria-label={t.records.severityLabel}
                          value={conditionSeverity}
                          onChange={(e) => setConditionSeverity(e.target.value)}
                          className="h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm"
                        >
                          <option value="mild">Mild</option>
                          <option value="moderate">Moderate</option>
                          <option value="severe">Severe</option>
                        </select>
                      </div>
                      <Textarea
                        rows={2}
                        placeholder={t.records.notesLabel}
                        value={conditionNotes}
                        onChange={(e) => setConditionNotes(e.target.value)}
                      />
                      <Button type="submit" disabled={saving} className="bg-[#17191c] text-white rounded-full">
                        {saving ? t.records.savingButton : t.records.saveButton}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <div className="space-y-3">
                  {loading ? (
                    <p className="text-sm text-[#777b86] text-center py-6">{t.common.loading}</p>
                  ) : (data?.recent_medical_history?.length ?? 0) === 0 ? (
                    <p className="text-sm text-[#777b86] text-center py-8">{t.records.emptySection}</p>
                  ) : (
                    data!.recent_medical_history.map((item) => (
                      <Card key={item.id} className="border border-[#ececec] bg-white rounded-2xl shadow-none">
                        <CardContent className="p-4 flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium text-sm text-[#17191c]">{item.condition_name}</p>
                              {item.current_status && (
                                <Badge variant="outline" className="text-[11px] bg-[#fafafb]">
                                  {item.current_status}
                                </Badge>
                              )}
                              {item.severity && (
                                <Badge variant="outline" className="text-[11px] bg-[#f0f9ff] text-[#0369a1] border-[#bae6fd]">
                                  {item.severity}
                                </Badge>
                              )}
                            </div>
                            {item.notes && <p className="text-xs text-[#777b86]">{item.notes}</p>}
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => void handleDelete("medical-history", item.id)}
                            aria-label={t.records.deleteButton}
                          >
                            <Trash2 className="h-4 w-4 text-[#777b86]" />
                          </Button>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* Health Records Tab */}
              <TabsContent value="health" className="space-y-4">
                <Card className="border border-[#ececec] bg-white rounded-3xl shadow-none">
                  <CardHeader>
                    <CardTitle className="text-lg font-serif font-normal flex items-center gap-2">
                      <FileHeart className="h-4 w-4" />
                      {t.records.addRecordTitle}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={(e) =>
                        handleCreate(
                          e,
                          "health-records",
                          {
                            record_type: recordType,
                            title: recordTitle,
                            description: recordDesc || null,
                          },
                          () => {
                            setRecordTitle("")
                            setRecordDesc("")
                          },
                        )
                      }
                      className="space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          required
                          placeholder={t.records.titleLabel}
                          value={recordTitle}
                          onChange={(e) => setRecordTitle(e.target.value)}
                        />
                        <select
                          aria-label={t.records.typeLabel}
                          value={recordType}
                          onChange={(e) => setRecordType(e.target.value)}
                          className="h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm"
                        >
                          <option value="allergy">Allergy</option>
                          <option value="lab_report">Lab Report</option>
                          <option value="imaging">Imaging</option>
                          <option value="vaccination">Vaccination</option>
                          <option value="prescription">Prescription</option>
                          <option value="discharge_summary">Discharge Summary</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <Textarea
                        rows={2}
                        placeholder={t.records.descriptionLabel}
                        value={recordDesc}
                        onChange={(e) => setRecordDesc(e.target.value)}
                      />
                      <Button type="submit" disabled={saving} className="bg-[#17191c] text-white rounded-full">
                        {saving ? t.records.savingButton : t.records.saveButton}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <div className="space-y-3">
                  {loading ? (
                    <p className="text-sm text-[#777b86] text-center py-8">{t.common.loading}</p>
                  ) : (data?.recent_health_records?.length ?? 0) === 0 ? (
                    <p className="text-sm text-[#777b86] text-center py-8">{t.records.emptySection}</p>
                  ) : (
                    data!.recent_health_records.map((item) => (
                      <Card key={item.id} className="border border-[#ececec] bg-white rounded-2xl shadow-none">
                        <CardContent className="p-4 flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-sm text-[#17191c]">{item.title}</p>
                              <Badge variant="outline" className="text-[11px] bg-[#fafafb]">
                                {item.record_type}
                              </Badge>
                            </div>
                            {item.description && <p className="text-xs text-[#777b86]">{item.description}</p>}
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => void handleDelete("health-records", item.id)}
                            aria-label={t.records.deleteButton}
                          >
                            <Trash2 className="h-4 w-4 text-[#777b86]" />
                          </Button>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* Emergency Contacts Tab */}
              <TabsContent value="contacts" className="space-y-4">
                <Card className="border border-[#ececec] bg-white rounded-3xl shadow-none">
                  <CardHeader>
                    <CardTitle className="text-lg font-serif font-normal">{t.records.addContactTitle}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={(e) =>
                        handleCreate(
                          e,
                          "emergency-contacts",
                          {
                            name: contactName,
                            relationship: contactRel || null,
                            phone: contactPhone,
                            is_primary: true,
                          },
                          () => {
                            setContactName("")
                            setContactRel("")
                            setContactPhone("")
                          },
                        )
                      }
                      className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                    >
                      <Input
                        required
                        placeholder={t.records.contactNameLabel}
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                      />
                      <Input
                        placeholder={t.records.relationshipLabel}
                        value={contactRel}
                        onChange={(e) => setContactRel(e.target.value)}
                      />
                      <Input
                        required
                        type="tel"
                        placeholder={t.records.phoneLabel}
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                      />
                      <div className="sm:col-span-3">
                        <Button type="submit" disabled={saving} className="bg-[#17191c] text-white rounded-full">
                          {saving ? t.records.savingButton : t.records.saveButton}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <div className="space-y-3">
                  {loading ? (
                    <p className="text-sm text-[#777b86] text-center py-8">{t.common.loading}</p>
                  ) : (data?.emergency_contacts?.length ?? 0) === 0 ? (
                    <p className="text-sm text-[#777b86] text-center py-8">{t.records.emptySection}</p>
                  ) : (
                    data!.emergency_contacts.map((c) => (
                      <Card key={c.id} className="border border-[#ececec] bg-white rounded-2xl shadow-none">
                        <CardContent className="p-4 flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium text-sm text-[#17191c]">
                              {c.name} {c.relationship ? `(${c.relationship})` : ""}
                            </p>
                            <p className="text-xs font-mono text-[#777b86]">{c.phone}</p>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => void handleDelete("emergency-contacts", c.id)}
                            aria-label={t.records.deleteButton}
                          >
                            <Trash2 className="h-4 w-4 text-[#777b86]" />
                          </Button>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* Prescriptions Tab (Upload Image/PDF, OCR Review, View & Safe Delete) */}
              <TabsContent value="prescriptions" className="space-y-4">
                {token && <MyPrescriptionsPanel token={token} onChanged={() => void loadRecords()} />}
              </TabsContent>

              {/* Consultations Tab */}
              <TabsContent value="consultations" className="space-y-3">
                {loading ? (
                  <p className="text-sm text-[#777b86] text-center py-8">{t.common.loading}</p>
                ) : (data?.recent_consultations?.length ?? 0) === 0 ? (
                  <p className="text-sm text-[#777b86] text-center py-8">{t.records.emptySection}</p>
                ) : (
                  data!.recent_consultations.map((c) => (
                    <Card key={c.id} className="border border-[#ececec] bg-white rounded-2xl shadow-none">
                      <CardContent className="p-4 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm text-[#17191c]">{c.symptoms}</p>
                          {c.consultation_type && (
                            <Badge variant="outline" className="text-[11px]">
                              {c.consultation_type}
                            </Badge>
                          )}
                        </div>
                        {c.diagnosis && <p className="text-xs text-[#777b86]">{c.diagnosis}</p>}
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </>
        )}

        <MedicalDisclaimer />
      </main>
    </div>
  )
}
