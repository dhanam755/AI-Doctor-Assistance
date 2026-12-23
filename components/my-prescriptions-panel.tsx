"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import {
  AlertTriangle,
  CheckCircle,
  Eye,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"

export interface SavedPrescriptionRecord {
  id: number
  prescription_date: string
  medicines: string
  dosage_instructions: string | null
  doctor_name_extracted: string | null
  ocr_text: string | null
  ocr_status: string
  source_mime_type: string | null
  source_file_size_bytes: number | null
  has_file: boolean
  status: string
  user_verification_status: string
  doctor_verification_status: string
  can_delete: boolean
  created_at: string | null
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"])
const MAX_BYTES = 10 * 1024 * 1024

export function MyPrescriptionsPanel({
  token,
  onChanged,
}: {
  token: string
  onChanged?: () => void
}) {
  const { language } = useLanguage()

  const [items, setItems] = useState<SavedPrescriptionRecord[]>([])
  const [loadingList, setLoadingList] = useState(false)
  const [listError, setListError] = useState<string | null>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [medicinesText, setMedicinesText] = useState("")
  const [doctorName, setDoctorName] = useState("")
  const [dosageNotes, setDosageNotes] = useState("")
  const [consentChecked, setConsentChecked] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadMsg, setUploadMsg] = useState<string | null>(null)
  const [uploadErr, setUploadErr] = useState<string | null>(null)

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [viewingId, setViewingId] = useState<number | null>(null)

  const loadPrescriptions = useCallback(async () => {
    setLoadingList(true)
    setListError(null)
    try {
      const res = await fetch("/api/prescriptions/", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !Array.isArray(data)) {
        setListError(
          data?.error ||
            (language === "ta"
              ? "சேமிக்கப்பட்ட மருந்துச்சீட்டுகளைப் பெற முடியவில்லை."
              : "Unable to load your saved prescriptions."),
        )
        return
      }
      setItems(data as SavedPrescriptionRecord[])
    } catch {
      setListError(
        language === "ta"
          ? "மருந்துச்சீட்டு சேமிப்பு சேவையை அணுக முடியவில்லை."
          : "Unable to reach prescription storage service.",
      )
    } finally {
      setLoadingList(false)
    }
  }, [language, token])

  useEffect(() => {
    void loadPrescriptions()
  }, [loadPrescriptions])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    setUploadErr(null)
    setUploadMsg(null)

    if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
      setUploadErr(
        language === "ta"
          ? "JPG, PNG, WebP படங்கள் அல்லது PDF கோப்புகள் மட்டுமே அனுமதிக்கப்படுகின்றன."
          : "Only JPG, PNG, WebP images and PDF files are supported.",
      )
      return
    }
    if (file.size > MAX_BYTES) {
      setUploadErr(
        language === "ta"
          ? "கோப்பு அளவு 10 MB-க்கு குறைவாக இருக்க வேண்டும்."
          : "File size must be 10 MB or smaller.",
      )
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setConsentChecked(false)
  }

  const handleSavePrescription = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile) return
    if (!consentChecked) {
      setUploadErr(
        language === "ta"
          ? "மருந்துச்சீட்டைச் சேமிப்பதற்கு முன் உங்கள் ஒப்புதலைத் தேர்ந்தெடுக்கவும்."
          : "Please confirm and grant consent before saving.",
      )
      return
    }
    if (!medicinesText.trim()) {
      setUploadErr(
        language === "ta"
          ? "சேமிப்பதற்கு முன் குறைந்தது ஒரு மருந்து பெயரை உள்ளிடவும்."
          : "Please enter at least one medicine name before saving.",
      )
      return
    }

    setUploading(true)
    setUploadErr(null)
    setUploadMsg(null)
    try {
      const fd = new FormData()
      fd.append("file", selectedFile)
      fd.append("medicines", medicinesText.trim())
      fd.append("ocr_text", "")
      fd.append("doctor_name_extracted", doctorName.trim())
      fd.append("dosage_instructions", dosageNotes.trim())
      fd.append("ocr_status", "manual_entry")
      fd.append("consent_granted", "true")

      const res = await fetch("/api/prescriptions/", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setUploadErr(
          data?.error ||
            (language === "ta"
              ? "மருந்துச்சீட்டை இப்போது சேமிக்க முடியவில்லை."
              : "Unable to save prescription right now."),
        )
        return
      }

      setUploadMsg(
        language === "ta"
          ? "மருந்துச்சீட்டு ஆவணம் பாதுகாப்பாகச் சேமிக்கப்பட்டது (மருத்துவர் சரிபார்ப்புக்குக் காத்திருக்கிறது)."
          : "Prescription document uploaded and saved securely (pending clinician review).",
      )
      setSelectedFile(null)
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
      setMedicinesText("")
      setDoctorName("")
      setDosageNotes("")
      setConsentChecked(false)
      await loadPrescriptions()
      onChanged?.()
    } catch {
      setUploadErr(
        language === "ta"
          ? "மருந்துச்சீட்டு பதிவேற்றத்தின்போது இணையப் பிழை ஏற்பட்டது."
          : "Network error while uploading prescription.",
      )
    } finally {
      setUploading(false)
    }
  }

  const handleViewFile = async (id: number) => {
    setViewingId(id)
    setListError(null)
    try {
      const res = await fetch(`/api/prescriptions/?id=${id}&file=1`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        setListError(err?.error || "Unable to open prescription file.")
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      window.open(url, "_blank", "noopener,noreferrer")
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch {
      setListError("Unable to retrieve prescription file right now.")
    } finally {
      setViewingId(null)
    }
  }

  const handleDelete = async (id: number) => {
    setDeletingId(id)
    setListError(null)
    try {
      const res = await fetch(`/api/prescriptions/?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok && res.status !== 204) {
        const err = await res.json().catch(() => null)
        setListError(err?.error || "Unable to delete this prescription.")
        return
      }
      setConfirmDeleteId(null)
      await loadPrescriptions()
      onChanged?.()
    } catch {
      setListError("Network error while deleting prescription.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border border-[#ececec] bg-white rounded-2xl">
        <CardHeader>
          <CardTitle className="font-serif text-lg flex items-center gap-2">
            <Upload className="h-4 w-4" />
            {language === "ta" ? "மருந்துச்சீட்டு ஆவணம் பதிவேற்றம் (படம் அல்லது PDF)" : "Upload Prescription Document (Image or PDF)"}
          </CardTitle>
          <CardDescription className="text-xs">
            {language === "ta"
              ? "JPG, PNG, WebP அல்லது PDF (அதிகபட்சம் 10 MB). உங்கள் தனிப்பட்ட மருத்துவப் பதிவில் மருந்துச்சீட்டைப் பாதுகாப்பாகச் சேமிக்கவும்."
              : "Supports JPG, PNG, WebP, or PDF (max 10 MB). Store your prescription document with verified details in your private medical records."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#17191c] text-white text-sm cursor-pointer hover:bg-[#17191c]/90">
              <Upload className="h-4 w-4" />
              <span>{language === "ta" ? "கோப்பைத் தேர்ந்தெடு" : "Choose Image or PDF"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={handleSelectFile}
                className="hidden"
              />
            </label>
            {selectedFile && (
              <span className="text-xs text-[#777b86]">
                {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
              </span>
            )}
          </div>

          {uploadErr && (
            <Alert className="border-red-200 bg-red-50 rounded-xl">
              <AlertTriangle className="h-4 w-4 text-red-700" />
              <AlertDescription className="text-xs text-red-800">{uploadErr}</AlertDescription>
            </Alert>
          )}
          {uploadMsg && (
            <Alert className="border-emerald-200 bg-emerald-50 rounded-xl">
              <CheckCircle className="h-4 w-4 text-emerald-700" />
              <AlertDescription className="text-xs text-emerald-800">{uploadMsg}</AlertDescription>
            </Alert>
          )}

          {selectedFile && (
            <form onSubmit={handleSavePrescription} className="space-y-3 border-t border-[#ececec] pt-4">
              {previewUrl && selectedFile.type.startsWith("image/") && (
                <div className="rounded-xl border border-[#ececec] bg-[#fafafb] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Selected prescription document preview"
                    className="max-h-48 mx-auto rounded-lg object-contain"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#777b86] block mb-1">
                    {language === "ta" ? "மருந்துப் பெயர்கள் *" : "Medicine Names *"}
                  </label>
                  <Input
                    value={medicinesText}
                    onChange={(e) => setMedicinesText(e.target.value)}
                    placeholder="e.g., Paracetamol 500mg, Cetirizine 10mg"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-[#777b86] block mb-1">
                    {language === "ta" ? "மருத்துவர் பெயர் (இருந்தால்)" : "Doctor Name (If Present)"}
                  </label>
                  <Input
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder={language === "ta" ? "மருத்துவர் பெயர் (விருப்பம்)" : "Optional doctor name from prescription"}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#777b86] block mb-1">
                  {language === "ta" ? "அளவு / குறிப்புகள்" : "Dosage Instructions / Notes"}
                </label>
                <Input
                  value={dosageNotes}
                  onChange={(e) => setDosageNotes(e.target.value)}
                  placeholder={language === "ta" ? "மருத்துவர் குறிப்பிட்ட அளவு (விருப்பம்)" : "Optional dosage instructions as written by your doctor"}
                />
              </div>

              <label className="flex items-start gap-2 text-xs text-[#17191c] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  {language === "ta"
                    ? "இந்த மருந்துச்சீட்டு ஆவணத்தை எனது தனிப்பட்ட மருத்துவப் பதிவில் பாதுகாப்பாகச் சேமிக்க ஒப்புதல் அளிக்கிறேன்."
                    : "I consent to securely storing this prescription document in my private medical records."}
                </span>
              </label>

              <Button
                type="submit"
                disabled={uploading || !consentChecked}
                className="rounded-full bg-[#17191c] text-white hover:bg-[#17191c]/90"
              >
                {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                {language === "ta" ? "மருந்துச்சீட்டைச் சேமி" : "Confirm & Save Prescription"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <Card className="border border-[#ececec] bg-white rounded-2xl">
        <CardHeader>
          <CardTitle className="font-serif text-lg flex items-center gap-2">
            <FileText className="h-4 w-4" />
            {language === "ta" ? "எனது மருந்துச்சீட்டுகள்" : "My Saved Prescriptions"}
          </CardTitle>
          <CardDescription className="text-xs">
            {language === "ta"
              ? "உங்கள் கணக்கிற்கு மட்டுமே அணுகல் உண்டு. மருத்துவர் சரிபார்த்த பதிவுகள் மருத்துவப் பாதுகாப்பு விதிகளால் பாதுகாக்கப்படுகின்றன."
              : "Accessible only to your authenticated patient account. Doctor-verified records are retention-protected."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {listError && (
            <Alert className="border-red-200 bg-red-50 rounded-xl">
              <AlertTriangle className="h-4 w-4 text-red-700" />
              <AlertDescription className="text-xs text-red-800">{listError}</AlertDescription>
            </Alert>
          )}

          {loadingList ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 rounded-xl bg-[#fafafb] border border-[#ececec] animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="text-sm text-[#777b86]">
              {language === "ta" ? "சேமிக்கப்பட்ட மருந்துச்சீட்டுகள் எதுவும் இல்லை." : "No prescriptions uploaded yet."}
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="border border-[#ececec] rounded-xl p-4 bg-[#fafafb] space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="font-medium text-sm text-[#17191c]">{item.medicines}</p>
                    <p className="text-xs text-[#777b86]">
                      {language === "ta" ? "தேதி:" : "Uploaded:"} {item.prescription_date}
                      {item.doctor_name_extracted ? ` · Dr. ${item.doctor_name_extracted}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.doctor_verification_status === "verified" ? (
                      <Badge className="text-[10px] bg-emerald-100 text-emerald-900 border-none">
                        <ShieldCheck className="h-3 w-3 mr-1" /> Doctor Verified
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-900 border-amber-200">
                        {language === "ta" ? "மருத்துவர் சரிபார்க்கவில்லை" : "Not Clinically Verified"}
                      </Badge>
                    )}
                  </div>
                </div>

                {item.dosage_instructions && (
                  <p className="text-xs text-[#777b86]">{item.dosage_instructions}</p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {item.has_file && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={viewingId === item.id}
                      onClick={() => void handleViewFile(item.id)}
                      className="rounded-full h-8 text-xs bg-white border-[#ececec]"
                    >
                      {viewingId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                      ) : (
                        <Eye className="h-3.5 w-3.5 mr-1" />
                      )}
                      {language === "ta" ? "கோப்பைப் பார்" : "View File"}
                    </Button>
                  )}

                  {item.can_delete ? (
                    confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={deletingId === item.id}
                          onClick={() => void handleDelete(item.id)}
                          className="rounded-full h-8 text-xs"
                        >
                          {deletingId === item.id ? (
                            <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                          )}
                          {language === "ta" ? "உறுதியாக நீக்கு" : "Confirm Delete"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full h-8 text-xs"
                        >
                          {language === "ta" ? "ரத்து" : "Cancel"}
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="rounded-full h-8 text-xs border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" />
                        {language === "ta" ? "நீக்கு" : "Delete"}
                      </Button>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#777b86]">
                      <Lock className="h-3 w-3" />
                      {language === "ta"
                        ? "மருத்துவர் சரிபார்த்த பதிவு — நீக்க முடியாது"
                        : "Retention protected (doctor verified)"}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
