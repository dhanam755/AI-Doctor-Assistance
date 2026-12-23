"use client"

import type React from "react"

import { useCallback, useEffect, useRef, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Info,
  Loader2,
  Pill,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react"
import { PharmacyAvailabilityPanel } from "@/components/pharmacy-availability-panel"
import {
  type Medicine,
  getMedicineSuggestions,
  getMedicineVerificationInfo,
  lookupOpenFdaMedicine,
  searchMedicinesAsync,
} from "@/lib/medicine-database"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { useLanguage } from "@/components/language-provider"

const POPULAR_MEDICINES = [
  "Paracetamol",
  "Crocin",
  "Dolo 650",
  "Ibuprofen",
  "Azithromycin",
  "Omeprazole",
  "Cetirizine",
  "Metformin",
  "Amlodipine",
  "Amoxicillin",
  "Pantoprazole",
  "Vitamin D3",
]

function isAvailableValue(value?: string | null): value is string {
  if (!value) return false
  const normalized = value.trim().toLowerCase()
  return (
    normalized.length > 0 &&
    !normalized.includes("not listed") &&
    normalized !== "not verified" &&
    normalized !== "n/a"
  )
}

function formatFreshnessDate(raw?: string): string | null {
  if (!raw) return null
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return raw
  return parsed.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })
}

function sanitizePublicText(raw?: string | null): string {
  if (!raw) return ""
  return raw
    .replace(/Not listed in OpenFDA label\s*[—-]?\s*/gi, "")
    .replace(/No indication summary listed in OpenFDA drug label\.?/gi, "")
    .replace(/US FDA OTC\s*\(Confirm Indian Rx\/Schedule H rules\)/gi, "Over-the-Counter (Confirm local rules)")
    .replace(
      /US FDA Prescription Only\s*\(Confirm Indian Schedule H\/H1 rules\)/gi,
      "Prescription Medication (Confirm with pharmacist)",
    )
    .replace(/Not verified in India/gi, "Confirm with pharmacist")
    .replace(/\bOpenFDA\b/gi, "clinical reference")
    .trim()
}

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  analgesic: ["analgesic", "pain", "fever", "nsaid", "anti-inflammatory", "acetaminophen", "paracetamol", "ibuprofen"],
  antibiotic: ["antibiotic", "antibacterial", "bacterial", "penicillin", "macrolide", "amoxicillin", "azithromycin"],
  antacid: ["antacid", "proton pump", "ppi", "acid", "reflux", "gerd", "ulcer", "pantoprazole", "omeprazole"],
  antihistamine: ["antihistamine", "allergy", "histamine", "cetirizine", "rhinitis"],
  antidiabetic: ["antidiabetic", "diabetes", "diabetic", "blood sugar", "glucose", "metformin", "sulfonylurea", "dipeptidyl"],
  cardiovascular: ["cardiovascular", "blood pressure", "hypertension", "calcium channel", "statin", "amlodipine", "heart"],
}

function matchesCategoryFilter(item: Medicine, selectedCategory: string): boolean {
  if (selectedCategory === "All") return true
  const key = selectedCategory.toLowerCase()
  const keywords = CATEGORY_KEYWORDS[key] || [key]
  const haystack = [
    item.category,
    item.name,
    item.genericName,
    item.description,
    ...item.uses,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
  return keywords.some((kw) => haystack.includes(kw))
}

function matchesFormFilter(item: Medicine, selectedForm: string): boolean {
  if (selectedForm === "All") return true
  const target = selectedForm.toLowerCase()
  const itemForm = `${item.form || ""} ${item.name || ""}`.toLowerCase()
  if (target === "tablet") return itemForm.includes("tablet") || itemForm.includes("oral") || itemForm.includes("caplet")
  if (target === "capsule") return itemForm.includes("capsule") || itemForm.includes("oral")
  if (target === "oral") return itemForm.includes("oral") || itemForm.includes("tablet") || itemForm.includes("capsule") || itemForm.includes("syrup")
  return itemForm.includes(target)
}

export default function MedicinesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fafafb]">
          <div className="container mx-auto px-4 py-12 max-w-6xl space-y-4">
            <div className="h-8 w-44 rounded-lg bg-slate-200 animate-pulse" />
            <div className="h-36 rounded-2xl bg-white border border-[#e2e8f0] animate-pulse" />
          </div>
        </div>
      }
    >
      <MedicinesPageContent />
    </Suspense>
  )
}

function MedicinesPageContent() {
  const { language, t } = useLanguage()
  const searchParams = useSearchParams()
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Medicine[]>([])
  const [activeTab, setActiveTab] = useState("search")
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [isVerifyingLabel, setIsVerifyingLabel] = useState(false)
  const [labelVerifyMessage, setLabelVerifyMessage] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedForm, setSelectedForm] = useState("All")
  const [resolvedSaltNote, setResolvedSaltNote] = useState<string | null>(null)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [searchPage, setSearchPage] = useState(1)
  const [hasMoreResults, setHasMoreResults] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const suggestionsRef = useRef<HTMLDivElement>(null)
  const searchQueryRef = useRef("")
  searchQueryRef.current = searchQuery

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const saved = JSON.parse(localStorage.getItem("ai-doctor-med-history") || "[]")
      if (Array.isArray(saved)) {
        setRecentSearches(saved.filter((x): x is string => typeof x === "string").slice(0, 6))
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const recordSearchHistory = useCallback((term: string) => {
    const cleaned = term.trim()
    if (!cleaned || typeof window === "undefined") return
    setRecentSearches((prev) => {
      const next = [cleaned, ...prev.filter((x) => x.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6)
      try {
        localStorage.setItem("ai-doctor-med-history", JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }, [])

  const handleSearch = useCallback(
    async (
      query?: string,
      page = 1,
      categoryOverride?: string,
      formOverride?: string,
    ) => {
      const q = (typeof query === "string" ? query : searchQueryRef.current).trim()
      if (!q) return

      const activeCategory = categoryOverride ?? selectedCategory
      const activeForm = formOverride ?? selectedForm

      setIsSearching(true)
      setHasSearched(true)
      setSearchError(null)
      setLabelVerifyMessage(null)
      if (page === 1) {
        recordSearchHistory(q)
      }

      try {
        const params = new URLSearchParams({
          action: "search",
          q,
          page: String(page),
          page_size: "12",
        })

        const apiRes = await fetch(`/api/medicines/?${params.toString()}`, { cache: "no-store" })
        const apiData = apiRes.ok ? await apiRes.json().catch(() => null) : null

        const mappedRemote: Medicine[] = Array.isArray(apiData?.items)
          ? apiData.items.map((item: Record<string, unknown>) => ({
              id: String(item.id || `med-${Date.now()}`),
              name: String(item.name || q),
              genericName: sanitizePublicText(item.generic_name ? String(item.generic_name) : ""),
              activeIngredients: item.active_ingredients
                ? sanitizePublicText(String(item.active_ingredients))
                : undefined,
              saltComposition: item.salt_composition
                ? sanitizePublicText(String(item.salt_composition))
                : undefined,
              brand: sanitizePublicText(item.brand ? String(item.brand) : ""),
              strength: sanitizePublicText(item.strength ? String(item.strength) : ""),
              form: sanitizePublicText(item.form ? String(item.form) : ""),
              manufacturer: sanitizePublicText(item.manufacturer ? String(item.manufacturer) : ""),
              description: sanitizePublicText(item.description ? String(item.description) : ""),
              uses: Array.isArray(item.uses) ? item.uses.map((u) => sanitizePublicText(String(u))).filter(Boolean) : [],
              sideEffects: Array.isArray(item.side_effects)
                ? item.side_effects.map((s) => sanitizePublicText(String(s))).filter(Boolean)
                : [],
              warnings: Array.isArray(item.warnings)
                ? item.warnings.map((w) => sanitizePublicText(String(w))).filter(Boolean)
                : undefined,
              boxedWarning: item.boxed_warning ? sanitizePublicText(String(item.boxed_warning)) : undefined,
              contraindications: Array.isArray(item.contraindications)
                ? item.contraindications.map((c) => sanitizePublicText(String(c))).filter(Boolean)
                : undefined,
              drugInteractions: Array.isArray(item.drug_interactions)
                ? item.drug_interactions.map((d) => sanitizePublicText(String(d))).filter(Boolean)
                : undefined,
              allergyWarnings: Array.isArray(item.allergy_warnings)
                ? item.allergy_warnings.map((a) => sanitizePublicText(String(a))).filter(Boolean)
                : undefined,
              pregnancyCaution: item.pregnancy_caution
                ? sanitizePublicText(String(item.pregnancy_caution))
                : undefined,
              storageInstructions: item.storage_instructions
                ? sanitizePublicText(String(item.storage_instructions))
                : undefined,
              dosage: sanitizePublicText(item.dosage_info ? String(item.dosage_info) : ""),
              precautions:
                Array.isArray(item.warnings) && item.warnings.length > 0
                  ? item.warnings.map((w) => sanitizePublicText(String(w))).filter(Boolean)
                  : ["Confirm appropriate usage and precautions with a licensed doctor or pharmacist."],
              category: sanitizePublicText(item.category ? String(item.category) : "") || "General",
              prescriptionStatus:
                sanitizePublicText(item.prescription_status ? String(item.prescription_status) : "") ||
                "Confirm with pharmacist",
              availability: "Availability not verified – Contact pharmacy",
              conditions: [],
              barcode: "",
              lastUpdatedAt: item.last_updated_at ? String(item.last_updated_at) : undefined,
              verificationStatus:
                item.verification_status === "verified_openfda" || item.verification_status === "verified_mysql"
                  ? "verified_openfda"
                  : "unverified_local",
              sourceUrl: item.source_url ? String(item.source_url) : undefined,
            }))
          : []

        if (apiData?.resolved_salt_note) {
          setResolvedSaltNote(sanitizePublicText(String(apiData.resolved_salt_note)))
        } else {
          setResolvedSaltNote(null)
        }

        const localFallback = page === 1 ? await searchMedicinesAsync(q) : []

        const seen = new Set<string>()
        const merged: Medicine[] = []
        for (const item of [...mappedRemote, ...localFallback]) {
          if (!matchesCategoryFilter(item, activeCategory) || !matchesFormFilter(item, activeForm)) {
            continue
          }
          const k = `${item.name.toLowerCase()}|${item.form.toLowerCase()}`
          if (!seen.has(k)) {
            seen.add(k)
            merged.push(item)
          }
        }

        if (!apiRes.ok && merged.length === 0) {
          setSearchError(
            language === "ta"
              ? "மருந்து தகவல் சேவை தற்போது தாமதமாக உள்ளது. சிறிது நேரத்தில் மீண்டும் முயற்சிக்கவும்."
              : "Medicine information service is temporarily unavailable. Please try again shortly.",
          )
        }

        setSearchPage(page)
        setHasMoreResults(Boolean(apiData?.pagination?.has_more))
        setSearchResults((prev) => (page > 1 ? [...prev, ...merged] : merged))
        if (page === 1) {
          setSelectedMedicine(merged[0] || null)
        }
      } catch {
        setSearchError(
          language === "ta"
            ? "மருந்து தேடலை இப்போது முடிக்க முடியவில்லை. இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்."
            : "Unable to complete your medicine search right now. Please check your connection and retry.",
        )
        if (page === 1) {
          setSearchResults([])
          setSelectedMedicine(null)
        }
      } finally {
        setIsSearching(false)
      }
    },
    [selectedCategory, selectedForm, recordSearchHistory, language],
  )

  const handleVerifyClinicalReference = async () => {
    if (!selectedMedicine || isVerifyingLabel) return
    setIsVerifyingLabel(true)
    setLabelVerifyMessage(null)
    try {
      const lookupTerm = isAvailableValue(selectedMedicine.genericName)
        ? selectedMedicine.genericName.split(/\s+and\s+/i)[0].trim()
        : selectedMedicine.name
      const matches = await lookupOpenFdaMedicine(lookupTerm)
      if (matches.length > 0) {
        const verified = matches[0]
        setSelectedMedicine(verified)
        setSearchResults((prev) => [verified, ...prev.filter((m) => m.id !== verified.id)])
        setLabelVerifyMessage(
          language === "ta"
            ? "அதிகாரப்பூர்வ மருத்துவக் குறிப்பு தகவல்கள் புதுப்பிக்கப்பட்டன."
            : "Updated with official regulatory medicine reference details.",
        )
      } else {
        setLabelVerifyMessage(
          language === "ta"
            ? "இந்த மருந்திற்கு கூடுதல் அதிகாரப்பூர்வ குறிப்பு கிடைக்கவில்லை. மருந்தாளரிடம் சரிபார்க்கவும்."
            : "No additional regulatory reference matched this brand entry. Please confirm details with a licensed pharmacist.",
        )
      }
    } catch {
      setLabelVerifyMessage(
        language === "ta"
          ? "கூடுதல் குறிப்பை இப்போது சரிபார்க்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்."
          : "Unable to check additional clinical reference right now. Please try again later.",
      )
    } finally {
      setIsVerifyingLabel(false)
    }
  }

  useEffect(() => {
    const tab = searchParams.get("tab")
    const q = searchParams.get("q")

    if (tab === "search" || tab === "pharmacies") {
      setActiveTab(tab)
    }

    if (q && q.trim()) {
      const trimmed = q.trim()
      setSearchQuery(trimmed)
      if (!tab) {
        setActiveTab("search")
      }
      const timer = setTimeout(() => {
        void handleSearch(trimmed, 1)
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [searchParams, handleSearch])

  const onChangeQuery = (val: string) => {
    setSearchQuery(val)
    if (val.trim()) {
      const localNext = getMedicineSuggestions(val)
      setSuggestions(localNext)
      if (val.trim().length >= 2) {
        fetch(`/api/medicines/?action=suggestions&q=${encodeURIComponent(val.trim())}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (Array.isArray(data?.suggestions) && data.suggestions.length > 0) {
              const combined = Array.from(new Set([...localNext, ...data.suggestions])).slice(0, 8)
              setSuggestions(combined)
            }
          })
          .catch(() => {})
      }
    } else {
      setSuggestions([])
    }
  }

  const pickSuggestion = (term: string) => {
    setSearchQuery(term)
    setSuggestions([])
    setTimeout(() => void handleSearch(term, 1), 30)
  }

  const handleCategoryChange = (nextCategory: string) => {
    setSelectedCategory(nextCategory)
    if (hasSearched && searchQuery.trim().length >= 2) {
      void handleSearch(searchQuery, 1, nextCategory, selectedForm)
    }
  }

  const handleFormChange = (nextForm: string) => {
    setSelectedForm(nextForm)
    if (hasSearched && searchQuery.trim().length >= 2) {
      void handleSearch(searchQuery, 1, selectedCategory, nextForm)
    }
  }

  const handleResetFilters = () => {
    setSelectedCategory("All")
    setSelectedForm("All")
    if (hasSearched && searchQuery.trim().length >= 2) {
      void handleSearch(searchQuery, 1, "All", "All")
    }
  }

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setSuggestions([])
      }
    }
    document.addEventListener("click", onDocClick)
    return () => document.removeEventListener("click", onDocClick)
  }, [])

  const verificationInfo = selectedMedicine ? getMedicineVerificationInfo(selectedMedicine) : null

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] overflow-x-clip">
      <Navbar />

      <main className="container mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/"
          breadcrumbLabel={t.medicines.pageTitle}
          badge={language === "ta" ? "மருந்து வழிகாட்டி & மருந்தகங்கள்" : "Clinical Medicine Reference"}
          badgeIcon={<Pill className="h-3.5 w-3.5" />}
          title={t.medicines.pageTitle}
          subtitle={t.medicines.pageSubtitle}
        />

        {/* Primary Section Switcher */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-6">
          <TabsList className="grid w-full sm:w-auto sm:inline-grid grid-cols-1 sm:grid-cols-2 h-auto rounded-2xl sm:rounded-full bg-white border border-[#e2e8f0] p-1 gap-1">
            <TabsTrigger
              value="search"
              className="rounded-xl sm:rounded-full px-5 py-2 text-xs sm:text-sm font-medium data-[state=active]:bg-[#0369a1] data-[state=active]:text-white"
            >
              <Search className="h-3.5 w-3.5 mr-1.5" />
              {t.medicines.tabSearch}
            </TabsTrigger>
            <TabsTrigger
              value="pharmacies"
              className="rounded-xl sm:rounded-full px-5 py-2 text-xs sm:text-sm font-medium data-[state=active]:bg-[#0369a1] data-[state=active]:text-white"
            >
              <Building2 className="h-3.5 w-3.5 mr-1.5" />
              {t.medicines.tabPharmacies}
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Find Medicine Information */}
          <TabsContent value="search" className="space-y-6 mt-0">
            <Card className="border border-[#e2e8f0] bg-white rounded-2xl shadow-xs">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg sm:text-xl font-semibold text-[#17191c] flex items-center gap-2">
                  <Search className="h-5 w-5 text-[#0f766e]" />
                  {t.medicines.searchTitle}
                </CardTitle>
                <CardDescription className="text-sm text-[#4b5563]">
                  {t.medicines.searchSubtitle}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="relative" ref={suggestionsRef}>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Input
                        placeholder={t.medicines.searchPlaceholder}
                        value={searchQuery}
                        onChange={(e) => onChangeQuery(e.target.value)}
                        aria-label={t.medicines.searchTitle}
                        className="h-11 pr-9 rounded-xl border-[#cbd5e1] bg-white text-sm focus-visible:ring-[#0f766e]"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            void handleSearch(searchQuery, 1)
                            setSuggestions([])
                          }
                        }}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("")
                            setSuggestions([])
                          }}
                          aria-label={t.medicines.clear}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-[#17191c]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <Button
                      type="button"
                      onClick={() => {
                        setSuggestions([])
                        void handleSearch(searchQuery, 1)
                      }}
                      disabled={isSearching || !searchQuery.trim()}
                      className="h-11 px-6 rounded-xl bg-[#0369a1] hover:bg-[#0284c7] text-white font-medium shrink-0"
                    >
                      {isSearching ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {t.medicines.searchingButton}
                        </>
                      ) : (
                        <>
                          <Search className="h-4 w-4 mr-2" />
                          {t.medicines.searchButton}
                        </>
                      )}
                    </Button>
                  </div>

                  {suggestions.length > 0 && (
                    <div
                      role="listbox"
                      aria-label="Medicine suggestions"
                      className="absolute z-20 mt-1.5 w-full rounded-xl border border-[#e2e8f0] bg-white shadow-lg overflow-hidden"
                    >
                      {suggestions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          role="option"
                          aria-selected={false}
                          className="w-full text-left px-4 py-2.5 hover:bg-[#f0fdfa] text-sm text-[#17191c] transition-colors border-b border-[#f1f5f9] last:border-b-0"
                          onClick={() => pickSuggestion(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Popular Searches */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#4b5563]">{t.medicines.popularSearches}</p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_MEDICINES.map((medicine) => {
                      const isActiveChip = searchQuery.trim().toLowerCase() === medicine.toLowerCase()
                      return (
                        <button
                          key={medicine}
                          type="button"
                          onClick={() => pickSuggestion(medicine)}
                          className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                            isActiveChip
                              ? "bg-[#0f766e] text-white border-[#0f766e]"
                              : "bg-[#f8fafc] text-[#334155] border-[#e2e8f0] hover:border-[#0f766e] hover:text-[#0f766e] hover:bg-[#f0fdfa]"
                          }`}
                        >
                          {medicine}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[#f1f5f9]">
                  <div>
                    <label htmlFor="med-category-filter" className="text-xs font-medium text-[#4b5563] block mb-1.5">
                      {language === "ta" ? "மருந்து வகை" : "Category"}
                    </label>
                    <select
                      id="med-category-filter"
                      value={selectedCategory}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#e2e8f0] bg-white px-3 text-xs sm:text-sm text-[#17191c] focus:outline-none focus:ring-2 focus:ring-[#0f766e]/30"
                    >
                      <option value="All">{language === "ta" ? "அனைத்து வகைகளும்" : "All Categories"}</option>
                      <option value="Analgesic">Analgesic / Pain &amp; Fever</option>
                      <option value="Antibiotic">Antibiotic</option>
                      <option value="Antacid">Antacid / Acid Reflux</option>
                      <option value="Antihistamine">Antihistamine / Allergy</option>
                      <option value="Antidiabetic">Diabetes Care</option>
                      <option value="Cardiovascular">Cardiovascular / Blood Pressure</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="med-form-filter" className="text-xs font-medium text-[#4b5563] block mb-1.5">
                      {language === "ta" ? "மருந்து வடிவம்" : "Dosage Form"}
                    </label>
                    <select
                      id="med-form-filter"
                      value={selectedForm}
                      onChange={(e) => handleFormChange(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#e2e8f0] bg-white px-3 text-xs sm:text-sm text-[#17191c] focus:outline-none focus:ring-2 focus:ring-[#0f766e]/30"
                    >
                      <option value="All">{language === "ta" ? "அனைத்து வடிவங்களும்" : "All Dosage Forms"}</option>
                      <option value="Tablet">Tablet</option>
                      <option value="Capsule">Capsule</option>
                      <option value="Oral">Oral / Solution</option>
                      <option value="Syrup">Syrup</option>
                      <option value="Injection">Injection</option>
                    </select>
                  </div>
                </div>

                {(selectedCategory !== "All" || selectedForm !== "All" || recentSearches.length > 0) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748b]">
                    {recentSearches.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span>{language === "ta" ? "சமீபத்தில் தேடியவை:" : "Recent searches:"}</span>
                        {recentSearches.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => pickSuggestion(term)}
                            className="px-2.5 py-0.5 rounded-full bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#17191c] transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span />
                    )}

                    {(selectedCategory !== "All" || selectedForm !== "All") && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="text-[#0f766e] hover:underline font-medium"
                      >
                        {language === "ta" ? "வடிகட்டிகளை மீட்டமை" : "Reset filters"}
                      </button>
                    )}
                  </div>
                )}

                {resolvedSaltNote && (
                  <div className="flex items-start gap-2 text-xs bg-[#f0f9ff] border border-[#bae6fd] rounded-xl px-3.5 py-2.5 text-[#0c4a6e]">
                    <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#0284c7]" />
                    <span>
                      <strong>{language === "ta" ? "மூலப்பொருள் தகவல்:" : "Active Ingredient Match:"}</strong>{" "}
                      {resolvedSaltNote}
                    </span>
                  </div>
                )}

                {searchError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>{searchError}</span>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void handleSearch(searchQuery, 1)}
                      className="rounded-full h-8 text-xs bg-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5 mr-1" />
                      {language === "ta" ? "மீண்டும் முயற்சி" : "Retry"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Initial Loading Skeleton */}
            {isSearching && searchPage === 1 && (
              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-6 space-y-4">
                <div className="h-6 w-56 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 w-80 bg-slate-100 rounded animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="h-36 rounded-xl bg-slate-100 animate-pulse" />
                  <div className="h-36 rounded-xl bg-slate-100 animate-pulse" />
                </div>
              </div>
            )}

            {/* Matching Results Strip + Primary Medicine Card */}
            {searchResults.length > 0 && selectedMedicine && verificationInfo && (
              <div className="space-y-5">
                {searchResults.length > 1 && (
                  <div className="space-y-2.5">
                    <p className="text-xs font-medium text-[#4b5563]">
                      {t.medicines.otherResultsLabel} ({searchResults.length})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {searchResults.map((med) => {
                        const isSelected = med.id === selectedMedicine.id
                        return (
                          <button
                            key={med.id}
                            type="button"
                            onClick={() => {
                              setSelectedMedicine(med)
                              setLabelVerifyMessage(null)
                            }}
                            className={`text-left rounded-xl border p-3.5 transition-all ${
                              isSelected
                                ? "bg-[#f0fdfa] border-[#0f766e] shadow-2xs"
                                : "bg-white border-[#e2e8f0] hover:border-[#cbd5e1]"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-sm text-[#17191c] line-clamp-1">
                                {med.name}
                              </span>
                              {isAvailableValue(med.form) && (
                                <Badge variant="outline" className="text-[10px] shrink-0 bg-white border-[#e2e8f0]">
                                  {med.form}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-[#4b5563] mt-1 line-clamp-1">
                              {isAvailableValue(med.brand) ? `${med.brand} · ` : ""}
                              {isAvailableValue(med.saltComposition || med.activeIngredients || med.genericName)
                                ? med.saltComposition || med.activeIngredients || med.genericName
                                : med.category}
                            </p>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Detailed Medicine Information Card */}
                <Card className="border border-[#e2e8f0] rounded-2xl shadow-xs bg-white overflow-hidden">
                  <CardHeader className="border-b border-[#f1f5f9] bg-white space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <CardTitle className="font-serif text-2xl font-normal text-[#17191c]">
                            {selectedMedicine.name}
                          </CardTitle>
                          {isAvailableValue(selectedMedicine.category) && (
                            <Badge variant="outline" className="bg-[#f8fafc] text-[#334155] border-[#e2e8f0] text-xs">
                              {selectedMedicine.category}
                            </Badge>
                          )}
                        </div>
                        {isAvailableValue(selectedMedicine.saltComposition || selectedMedicine.activeIngredients || selectedMedicine.genericName) && (
                          <CardDescription className="text-sm text-[#4b5563]">
                            {language === "ta" ? "செயல்திறன் மூலப்பொருள்:" : "Active Ingredient:"}{" "}
                            <span className="font-medium text-[#17191c]">
                              {selectedMedicine.saltComposition ||
                                selectedMedicine.activeIngredients ||
                                selectedMedicine.genericName}
                            </span>
                          </CardDescription>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={
                            verificationInfo.isVerified
                              ? "bg-[#f0fdfa] text-[#0f766e] border-[#99f6e4] text-xs gap-1"
                              : "bg-[#f8fafc] text-[#475569] border-[#e2e8f0] text-xs"
                          }
                        >
                          {verificationInfo.isVerified && <CheckCircle2 className="h-3.5 w-3.5" />}
                          {verificationInfo.isVerified
                            ? language === "ta"
                              ? "மருத்துவக் குறிப்பு சரிபார்க்கப்பட்டது"
                              : "Verified Clinical Reference"
                            : language === "ta"
                              ? "பொது தகவல் குறிப்பு"
                              : "General Reference"}
                        </Badge>
                        {formatFreshnessDate(selectedMedicine.lastUpdatedAt) && (
                          <Badge variant="outline" className="bg-white text-[#64748b] border-[#e2e8f0] text-xs">
                            {language === "ta" ? "புதுப்பிப்பு:" : "Updated:"}{" "}
                            {formatFreshnessDate(selectedMedicine.lastUpdatedAt)}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {!verificationInfo.isVerified && (
                      <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3 text-xs text-[#475569] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <p>
                          {language === "ta"
                            ? "இது பொதுவான மருந்து தகவல். முழு விவரங்களுக்கு மருந்தாளரிடம் உறுதிப்படுத்தவும்."
                            : "General educational entry. Confirm specific indications and dispensing rules with a licensed pharmacist."}
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleVerifyClinicalReference}
                          disabled={isVerifyingLabel}
                          className="rounded-full bg-white text-[#17191c] border-[#cbd5e1] hover:bg-[#f1f5f9] shrink-0"
                        >
                          {isVerifyingLabel ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                              {t.medicines.checkingOpenFda}
                            </>
                          ) : (
                            t.medicines.checkOpenFda
                          )}
                        </Button>
                      </div>
                    )}

                    {labelVerifyMessage && (
                      <p className="text-xs text-[#0c4a6e] bg-[#f0f9ff] border border-[#bae6fd] rounded-xl px-3.5 py-2">
                        {labelVerifyMessage}
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="p-6 space-y-6">
                    {selectedMedicine.boxedWarning && (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900 space-y-1">
                        <p className="font-semibold flex items-center gap-1.5">
                          <ShieldAlert className="h-4 w-4 shrink-0" />
                          {language === "ta" ? "முக்கிய மருத்துவ எச்சரிக்கை:" : "Important Clinical Boxed Warning:"}
                        </p>
                        <p className="leading-relaxed">{selectedMedicine.boxedWarning}</p>
                      </div>
                    )}

                    {/* Quick Facts Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {isAvailableValue(selectedMedicine.brand) && (
                        <div className="rounded-xl border border-[#f1f5f9] bg-[#f8fafc] p-3">
                          <p className="text-[11px] text-[#64748b] uppercase tracking-wider">
                            {t.medicines.brandLabel.replace(":", "")}
                          </p>
                          <p className="text-sm font-medium text-[#17191c] mt-0.5">{selectedMedicine.brand}</p>
                        </div>
                      )}
                      {isAvailableValue(selectedMedicine.form) && (
                        <div className="rounded-xl border border-[#f1f5f9] bg-[#f8fafc] p-3">
                          <p className="text-[11px] text-[#64748b] uppercase tracking-wider">
                            {t.medicines.formLabel.replace(":", "")}
                          </p>
                          <p className="text-sm font-medium text-[#17191c] mt-0.5">{selectedMedicine.form}</p>
                        </div>
                      )}
                      {isAvailableValue(selectedMedicine.strength) && (
                        <div className="rounded-xl border border-[#f1f5f9] bg-[#f8fafc] p-3">
                          <p className="text-[11px] text-[#64748b] uppercase tracking-wider">
                            {t.medicines.strengthLabel.replace(":", "")}
                          </p>
                          <p className="text-sm font-medium text-[#17191c] mt-0.5">{selectedMedicine.strength}</p>
                        </div>
                      )}
                      {isAvailableValue(selectedMedicine.manufacturer) && (
                        <div className="rounded-xl border border-[#f1f5f9] bg-[#f8fafc] p-3">
                          <p className="text-[11px] text-[#64748b] uppercase tracking-wider">
                            {t.medicines.manufacturerLabel.replace(":", "")}
                          </p>
                          <p className="text-sm font-medium text-[#17191c] mt-0.5">{selectedMedicine.manufacturer}</p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left Column: Uses & Dispensing Guidance */}
                      <div className="space-y-5">
                        {(selectedMedicine.description || selectedMedicine.uses.length > 0) && (
                          <section className="space-y-2">
                            <h3 className="text-sm font-semibold text-[#17191c]">{t.medicines.usesLabel}</h3>
                            {selectedMedicine.description && (
                              <p className="text-sm text-[#4b5563] leading-relaxed">{selectedMedicine.description}</p>
                            )}
                            {selectedMedicine.uses.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {selectedMedicine.uses.map((use, index) => (
                                  <Badge
                                    key={index}
                                    variant="outline"
                                    className="bg-[#f0f9ff] text-[#0369a1] border-[#bae6fd] text-xs font-normal"
                                  >
                                    {use}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </section>
                        )}

                        <section className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 space-y-2">
                          <h3 className="text-sm font-semibold text-[#17191c]">{t.medicines.dosageLabel}</h3>
                          {verificationInfo.isVerified && isAvailableValue(selectedMedicine.dosage) ? (
                            <p className="text-xs sm:text-sm text-[#4b5563] leading-relaxed">
                              {selectedMedicine.dosage}
                            </p>
                          ) : null}
                          <p className="text-xs text-[#4b5563]">
                            {language === "ta"
                              ? "உங்கள் மருத்துவர் அல்லது உரிமம் பெற்ற மருந்தாளர் பரிந்துரைத்த அளவை மட்டுமே பின்பற்றவும். சுயமாக அளவைத் தொடங்கவோ மாற்றவோ வேண்டாம்."
                              : "Always follow the dosage prescribed by your doctor or pharmacist. Do not start, stop, or adjust medication without professional advice."}
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <Badge variant="outline" className="bg-white text-[#334155] border-[#e2e8f0] text-[11px]">
                              {t.medicines.rxOtcStatus}{" "}
                              {selectedMedicine.prescriptionStatus || "Confirm with pharmacist"}
                            </Badge>
                            <Badge variant="outline" className="bg-[#fffbeb] text-[#92400e] border-[#fde68a] text-[11px]">
                              {t.medicines.priceStockUnverified}
                            </Badge>
                          </div>
                        </section>

                        {(selectedMedicine.pregnancyCaution || selectedMedicine.storageInstructions) && (
                          <section className="space-y-2 text-xs text-[#4b5563]">
                            {selectedMedicine.pregnancyCaution && (
                              <p>
                                <strong className="text-[#17191c]">
                                  {language === "ta" ? "கர்ப்பம் & தாய்ப்பால்:" : "Pregnancy & Breastfeeding:"}
                                </strong>{" "}
                                {selectedMedicine.pregnancyCaution}
                              </p>
                            )}
                            {selectedMedicine.storageInstructions && (
                              <p>
                                <strong className="text-[#17191c]">
                                  {language === "ta" ? "சேமிப்பு முறை:" : "Storage:"}
                                </strong>{" "}
                                {selectedMedicine.storageInstructions}
                              </p>
                            )}
                          </section>
                        )}
                      </div>

                      {/* Right Column: Precautions, Side Effects, Allergies & Interactions */}
                      <div className="space-y-5">
                        {selectedMedicine.sideEffects.length > 0 && (
                          <section className="space-y-1.5">
                            <h3 className="text-sm font-semibold text-[#17191c]">{t.medicines.sideEffectsLabel}</h3>
                            <ul className="text-sm text-[#4b5563] space-y-1 list-disc pl-4">
                              {selectedMedicine.sideEffects.map((effect, index) => (
                                <li key={index}>{effect}</li>
                              ))}
                            </ul>
                          </section>
                        )}

                        <section className="space-y-1.5">
                          <h3 className="text-sm font-semibold text-[#17191c]">{t.medicines.precautionsLabel}</h3>
                          <ul className="text-sm text-[#4b5563] space-y-1 list-disc pl-4">
                            {(selectedMedicine.warnings && selectedMedicine.warnings.length > 0
                              ? selectedMedicine.warnings
                              : selectedMedicine.precautions
                            ).map((precaution, index) => (
                              <li key={index}>{precaution}</li>
                            ))}
                          </ul>
                        </section>

                        {((selectedMedicine.allergyWarnings && selectedMedicine.allergyWarnings.length > 0) ||
                          (selectedMedicine.contraindications && selectedMedicine.contraindications.length > 0) ||
                          (selectedMedicine.drugInteractions && selectedMedicine.drugInteractions.length > 0)) && (
                          <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
                            <h3 className="text-sm font-semibold text-[#92400e] flex items-center gap-1.5">
                              <AlertTriangle className="h-4 w-4 shrink-0" />
                              {language === "ta"
                                ? "ஒவ்வாமை & மருந்து தொடர்பு எச்சரிக்கைகள்"
                                : "Allergy & Interaction Warnings"}
                            </h3>

                            {selectedMedicine.allergyWarnings && selectedMedicine.allergyWarnings.length > 0 && (
                              <div className="text-xs text-[#4b5563] space-y-1">
                                <p className="font-medium text-[#17191c]">
                                  {language === "ta" ? "ஒவ்வாமை எச்சரிக்கைகள்:" : "Allergy Precautions:"}
                                </p>
                                <ul className="list-disc pl-4 space-y-0.5">
                                  {selectedMedicine.allergyWarnings.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {selectedMedicine.contraindications && selectedMedicine.contraindications.length > 0 && (
                              <div className="text-xs text-[#4b5563] space-y-1">
                                <p className="font-medium text-[#17191c]">
                                  {language === "ta" ? "தவிர்க்க வேண்டிய நிலைகள்:" : "When to Avoid:"}
                                </p>
                                <ul className="list-disc pl-4 space-y-0.5">
                                  {selectedMedicine.contraindications.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {selectedMedicine.drugInteractions && selectedMedicine.drugInteractions.length > 0 && (
                              <div className="text-xs text-[#4b5563] space-y-1">
                                <p className="font-medium text-[#17191c]">
                                  {language === "ta" ? "பிற மருந்துகளுடன் தொடர்பு:" : "Medicine Interactions:"}
                                </p>
                                <ul className="list-disc pl-4 space-y-0.5">
                                  {selectedMedicine.drugInteractions.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </section>
                        )}
                      </div>
                    </div>

                    {/* Clean Pharmacy Discovery Callout */}
                    <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium text-[#17191c]">
                          {language === "ta"
                            ? "அருகிலுள்ள மருந்தகங்களில் இருப்பைச் சரிபார்க்க"
                            : "Need to find a nearby pharmacy?"}
                        </p>
                        <p className="text-xs text-[#4b5563]">
                          {language === "ta"
                            ? "அருகிலுள்ள மருந்தகங்களைக் கண்டறிந்து, இருப்பையும் விலையையும் நேரடியாகக் கேளுங்கள்."
                            : "Discover pharmacies in your area and contact them directly to check stock and pricing."}
                        </p>
                      </div>
                      <Button
                        type="button"
                        onClick={() => setActiveTab("pharmacies")}
                        variant="outline"
                        className="rounded-full bg-white border-[#0f766e] text-[#0f766e] hover:bg-[#f0fdfa] shrink-0"
                      >
                        <Building2 className="h-4 w-4 mr-1.5" />
                        {t.medicines.tabPharmacies}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {hasMoreResults && (
                  <div className="flex justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isSearching}
                      onClick={() => void handleSearch(searchQuery, searchPage + 1)}
                      className="rounded-full border-[#cbd5e1] bg-white hover:bg-[#f8fafc]"
                    >
                      {isSearching ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                      Load More Results
                    </Button>
                  </div>
                )}
              </div>
            )}

            {hasSearched && searchQuery && searchResults.length === 0 && !isSearching && (
              <Card className="border border-[#e2e8f0] bg-white rounded-2xl">
                <CardContent className="p-8 text-center space-y-3">
                  <Pill className="h-12 w-12 text-[#94a3b8] mx-auto" />
                  <h3 className="text-lg font-semibold text-[#17191c]">{t.medicines.noResultsTitle}</h3>
                  <p className="text-[#4b5563] text-sm max-w-md mx-auto">
                    {language === "ta"
                      ? `"${searchQuery}" என்ற மருந்திற்கான தகவல்கள் கிடைக்கவில்லை. எழுத்துப்பிழையைச் சரிபார்க்கவும் அல்லது மூலப்பொருள் பெயரைத் தேடவும்.`
                      : `We couldn't find information for "${searchQuery}". Check the spelling or try searching by its active ingredient.`}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* TAB 2: Find Pharmacies Near You */}
          <TabsContent value="pharmacies" className="space-y-6 mt-0">
            <PharmacyAvailabilityPanel initialMedicine={searchQuery} />
          </TabsContent>
        </Tabs>

        {/* Subtle, Legally Appropriate Medicine Safety Notice */}
        <footer className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-xs text-[#475569] flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-[#0f766e] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[#17191c]">{t.medicines.safetyTitle}:</strong> {t.medicines.safetyBody}
          </p>
        </footer>
      </main>
    </div>
  )
}
