"use client"

import type React from "react"
import { Suspense, useState, useRef, useEffect } from "react"
import { useSearchParams } from 'next/navigation'
import SymptomsLoading from "./loading"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { Stethoscope, Search, Mic, Send, AlertTriangle, CheckCircle, Brain, Heart, Activity, Phone, MessageCircle, User, Loader2, ClipboardList, HelpCircle, Pill, Building2, Languages } from 'lucide-react'
import { VoiceInput } from "@/components/voice-input"
import { useLanguage } from "@/components/language-provider"
import { containsTamilScript } from "@/lib/i18n"
import { EmergencyAlert } from "@/components/emergency-alert"
import {
  detectEmergency,
  EMERGENCY_NUMBERS_GUIDANCE,
  EMERGENCY_SAFETY_DISCLAIMER,
  type EmergencyResult,
} from "@/lib/emergency-detector"
import type {
  ReportedSymptomFacts,
  SelfReportedSeverity,
  SymptomDurationUnit,
  SymptomTrend,
} from "@/lib/symptom-analysis"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"

interface SymptomCategory {
  name: string
  icon: React.ReactNode
  symptoms: string[]
  color: string
}

interface ChatMessage {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
}

interface AnalysisCondition {
  name: string
  relevance?: string
  matchedSymptoms?: string[]
  description: string
  severity: string
  whenToSeekCare?: string
  medicines?: string[]
}

interface AnalysisResult {
  conditions?: AnalysisCondition[]
  recommendations?: string[]
  severity?: string
  emergency?: EmergencyResult
  reportedFacts?: ReportedSymptomFacts
  missingInformation?: string[]
  followUpQuestions?: string[]
  careGuidance?: string[]
  interpretationSource?: "emergency" | "local" | "ai"
  aiStatus?: string
  aiErrorCode?: string
  disclaimer?: string
}

const symptomCategories: SymptomCategory[] = [
  {
    name: "Respiratory",
    icon: <Activity className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Cough", "Sore Throat", "Runny Nose", "Shortness of Breath", "Congestion"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Digestive",
    icon: <Heart className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Nausea", "Vomiting", "Diarrhea", "Stomach Pain", "Loss of Appetite"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Neurological",
    icon: <Brain className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Headache", "Dizziness", "Fatigue", "Difficulty Concentrating", "Memory Issues"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "General",
    icon: <Activity className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Fever", "Chills", "Body Aches", "Weakness", "Sweating"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Skin",
    icon: <Activity className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Rash", "Itching", "Hives", "Redness", "Swelling"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Allergy",
    icon: <Activity className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Sneezing", "Watery Eyes", "Allergic Reaction", "Itchy Eyes", "Skin Irritation"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
]

export default function SymptomsPage() {
  return (
    <Suspense fallback={<SymptomsLoading />}>
      <SymptomsPageContent />
    </Suspense>
  )
}

function SymptomsPageContent() {
  const { t, language } = useLanguage()
  const params = useSearchParams()
  const [activeTab, setActiveTab] = useState<"search" | "browse" | "analysis">("search")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [durationValue, setDurationValue] = useState("")
  const [durationUnit, setDurationUnit] = useState<SymptomDurationUnit>("days")
  const [selfSeverity, setSelfSeverity] = useState<"" | SelfReportedSeverity>("")
  const [symptomTrend, setSymptomTrend] = useState<"" | SymptomTrend>("")
  const [associatedSymptomsInput, setAssociatedSymptomsInput] = useState("")
  const [contextInput, setContextInput] = useState("")
  const [formError, setFormError] = useState<string | null>(null)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showVoiceInput, setShowVoiceInput] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState("")
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [analysisEmergency, setAnalysisEmergency] = useState<EmergencyResult | null>(null)
  const [chatEmergency, setChatEmergency] = useState<EmergencyResult | null>(null)
  const [isTranslating, setIsTranslating] = useState(false)
  const [translatedText, setTranslatedText] = useState("")
  const [translationDirection, setTranslationDirection] = useState<"ta-to-en" | "en-to-ta" | null>(null)
  const [translationConfirmed, setTranslationConfirmed] = useState(false)
  const [translationError, setTranslationError] = useState<string | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const chatSectionRef = useRef<HTMLDivElement>(null)
  const chatInputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tabParam = params.get("tab")
    const chatParam = params.get("chat")
    const qParam = params.get("q") ?? params.get("symptoms")

    if (qParam && qParam.trim()) {
      setSearchQuery(qParam.trim())
    }

    const wantsChat = chatParam === "1" || chatParam === "true"
    if (tabParam === "search" || tabParam === "browse" || tabParam === "analysis") {
      setActiveTab(tabParam)
    } else if (wantsChat) {
      setActiveTab("analysis")
    }

    if (wantsChat) {
      const timer = setTimeout(() => {
        chatSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
        chatInputRef.current?.focus({ preventScroll: true })
      }, 150)
      return () => clearTimeout(timer)
    }
  }, [params])

  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const handleSymptomToggle = (symptom: string) => {
    setSelectedSymptoms((prev) => (prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]))
  }

  const handleTranslateSymptoms = async (direction: "ta-to-en" | "en-to-ta") => {
    const original = searchQuery.trim()
    setTranslationError(null)
    if (!original) {
      setFormError("Please enter your symptoms before translating.")
      return
    }

    // Run deterministic emergency detection on ORIGINAL text BEFORE any translation or AI call.
    const preTranslateEmergency = detectEmergency(original)
    if (preTranslateEmergency.level !== "none") {
      setAnalysisEmergency(preTranslateEmergency)
      setActiveTab("analysis")
      return
    }

    setIsTranslating(true)
    setTranslationConfirmed(false)
    try {
      const response = await fetch("/api/translate/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: original, direction }),
      })
      const data = await response.json().catch(() => null)
      if (data?.emergencyDetected && data?.emergency) {
        setAnalysisEmergency(data.emergency as EmergencyResult)
        setActiveTab("analysis")
        return
      }
      if (!response.ok || !data?.translatedText) {
        setTranslationError(
          (typeof data?.error === "string" && data.error) ||
            "Translation service is temporarily unavailable. Your original symptom text is preserved.",
        )
        return
      }
      setTranslatedText(String(data.translatedText))
      setTranslationDirection(direction)
      setTranslationConfirmed(false)
    } catch {
      setTranslationError(
        "Could not reach the translation service. Your original symptom text is preserved.",
      )
    } finally {
      setIsTranslating(false)
    }
  }

  const handleAnalyzeSymptoms = async () => {
    setFormError(null)
    if (selectedSymptoms.length === 0 && !searchQuery.trim()) {
      setFormError("Please enter or select at least one main symptom before analyzing.")
      return
    }

    let parsedDuration: { value: number; unit: SymptomDurationUnit } | undefined
    if (durationValue.trim() !== "") {
      const numericDuration = Number(durationValue)
      if (!Number.isFinite(numericDuration) || numericDuration <= 0) {
        setFormError("Duration must be a positive number (or leave it blank).")
        return
      }
      parsedDuration = { value: numericDuration, unit: durationUnit }
    }

    const associatedSymptoms = associatedSymptomsInput
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)

    setIsAnalyzing(true)
    setActiveTab("analysis")
    setAnalysisResult(null)
    setAnalysisEmergency(null)

    const baseSymptoms = searchQuery.trim()
      ? searchQuery
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .concat(selectedSymptoms)
      : selectedSymptoms

    const confirmedTranslationParts =
      translationConfirmed && translatedText.trim()
        ? translatedText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : []

    const symptomsToAnalyze = Array.from(new Set([...baseSymptoms, ...confirmedTranslationParts]))

    const combinedForEmergency = [
      searchQuery.trim(),
      ...symptomsToAnalyze,
      ...associatedSymptoms,
      contextInput.trim(),
    ]
      .filter(Boolean)
      .join(". ")

    const clientEmergency = detectEmergency(combinedForEmergency)
    if (clientEmergency.level !== "none") {
      setAnalysisEmergency(clientEmergency)
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 20000)

    try {
      const payload: Record<string, unknown> = {
        symptoms: symptomsToAnalyze,
      }
      if (parsedDuration) payload.duration = parsedDuration
      if (selfSeverity) payload.severity = selfSeverity
      if (symptomTrend) payload.trend = symptomTrend
      if (associatedSymptoms.length > 0) payload.associatedSymptoms = associatedSymptoms
      if (contextInput.trim()) payload.context = contextInput.trim()

      const response = await fetch("/api/analyze-symptoms/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })

      const result = await response.json().catch(() => null)
      if (!response.ok) {
        if (response.status === 400 && result?.error) {
          setFormError(String(result.error))
          setActiveTab("search")
          return
        }
        throw new Error(result?.error || "Analysis failed")
      }

      if (!result || !Array.isArray(result.conditions)) {
        throw new Error("Invalid analysis response")
      }
      setAnalysisResult(result)
      if (result?.emergency && result.emergency.level !== "none") {
        setAnalysisEmergency(result.emergency)
      }
      
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (error) {
      console.error("Analysis error:", error)
      const fallbackAnalysis: AnalysisResult =
        clientEmergency.level === "critical"
          ? {
              conditions: [
                {
                  name: "Potential Medical Emergency",
                  relevance: "Immediate safety alert",
                  description: clientEmergency.message,
                  severity: "critical",
                  whenToSeekCare: "Immediately — call 112 or go to the nearest emergency department.",
                  medicines: [],
                },
              ],
              recommendations: [
                "Call 112 (India's unified emergency helpline) immediately or go to the nearest emergency room",
                "Regional numbers 108/102 may also operate depending on your state/district — dial 112 if unavailable",
                "Do not drive yourself or delay seeking emergency care",
              ],
              severity: "critical",
              emergency: clientEmergency,
              disclaimer: `Informational only — ${EMERGENCY_SAFETY_DISCLAIMER} ${EMERGENCY_NUMBERS_GUIDANCE}`,
            }
          : {
              conditions: [
                {
                  name: "Unable to Complete Automated Analysis",
                  relevance: "Fallback guidance",
                  description:
                    "We could not reach the analysis service right now. Please consult a qualified healthcare professional for symptom evaluation.",
                  severity: clientEmergency.level === "warning" ? "moderate" : "mild",
                  whenToSeekCare: "Consult a healthcare provider if symptoms persist or worsen.",
                  medicines: [],
                },
              ],
              recommendations: [
                "Rest, stay hydrated, and monitor your symptoms",
                "Consult a qualified doctor for proper evaluation and before taking medications",
                EMERGENCY_NUMBERS_GUIDANCE,
              ],
              severity: clientEmergency.level === "warning" ? "moderate" : "mild",
              emergency: clientEmergency,
              disclaimer: `This tool is for informational purposes only and is not a substitute for professional medical advice. ${EMERGENCY_SAFETY_DISCLAIMER}`,
            }
      setAnalysisResult(fallbackAnalysis)
      
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } finally {
      clearTimeout(timeoutId)
      setIsAnalyzing(false)
    }
  }

  const handleVoiceTranscript = (text: string) => {
    setSearchQuery(text)
  }

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || isChatLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: chatInput.trim(),
      timestamp: new Date(),
    }

    const clientEmergency = detectEmergency(userMessage.content)
    if (clientEmergency.level !== "none") {
      setChatEmergency(clientEmergency)
    }

    setChatMessages((prev) => [...prev, userMessage])
    setChatInput("")
    setIsChatLoading(true)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 20000)

    try {
      const response = await fetch("/api/chat-doctor/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.content,
          // Send prior conversation turns without duplicating the current user message
          history: chatMessages.slice(-8).map((m) => ({
            role: m.type,
            content: m.content,
          })),
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        throw new Error("Chat failed")
      }

      const result = await response.json().catch(() => null)
      if (!result || typeof result.response !== "string" || !result.response.trim()) {
        throw new Error("Empty chat response")
      }
      if (result.emergency && result.emergency.level !== "none") {
        setChatEmergency(result.emergency)
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: result.response,
        timestamp: new Date(),
      }

      setChatMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Chat error:", error)
      const isTimeout = error instanceof Error && error.name === "AbortError"
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: `${
          isTimeout
            ? "The AI service took too long to respond and timed out."
            : "I’m having trouble connecting right now."
        } Please try again or consult a healthcare professional. ${EMERGENCY_NUMBERS_GUIDANCE}`,
        timestamp: new Date(),
      }
      setChatMessages((prev) => [...prev, errorMessage])
    } finally {
      clearTimeout(timeoutId)
      setIsChatLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] overflow-x-clip">
      <Navbar />

      <main className="container mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/"
          breadcrumbLabel={t.nav.symptoms}
          badge={t.symptoms.emergencyFirstNotice}
          badgeIcon={<Activity className="h-3.5 w-3.5" />}
          title={t.symptoms.pageTitle}
          subtitle={t.symptoms.pageSubtitle}
        />

        {/* Medical Disclaimer */}
        <Alert className="border border-[#bae6fd] bg-[#f0f9ff]/60 rounded-2xl">
          <AlertTriangle className="h-4 w-4 text-[#0369a1]" />
          <AlertDescription className="text-[#0c4a6e]">
            <strong className="text-[#0f172a]">{t.symptoms.disclaimerStrong}</strong> {t.symptoms.disclaimerBody}
          </AlertDescription>
        </Alert>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="w-full">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto sm:h-10 gap-1 sm:gap-0">
            <TabsTrigger value="search">{t.symptoms.tabSearch}</TabsTrigger>
            <TabsTrigger value="browse">{t.symptoms.tabBrowse}</TabsTrigger>
            <TabsTrigger value="analysis">{t.symptoms.tabAnalysis}</TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            {/* Search and Input Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="h-5 w-5 mr-2" />
                  {t.symptoms.describeTitle}
                </CardTitle>
                <CardDescription>
                  {t.symptoms.describeDesc}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="main-symptoms-input" className="text-sm font-medium text-[#17191c] block">
                      {t.symptoms.inputLabel}{" "}
                      <span className="text-[#777b86] font-normal">(required if none selected below)</span>
                    </label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!searchQuery.trim() || isTranslating}
                      onClick={() =>
                        handleTranslateSymptoms(containsTamilScript(searchQuery) ? "ta-to-en" : "en-to-ta")
                      }
                      className="rounded-full border-[#ececec] bg-[#fafafb] text-[#17191c] hover:bg-[#f2f2f3] text-xs h-8"
                    >
                      {isTranslating ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                          {t.symptoms.translating}
                        </>
                      ) : (
                        <>
                          <Languages className="h-3.5 w-3.5 mr-1.5" />
                          {containsTamilScript(searchQuery)
                            ? t.symptoms.translateToEn
                            : t.symptoms.translateToTa}
                        </>
                      )}
                    </Button>
                  </div>
                  <Textarea
                    id="main-symptoms-input"
                    placeholder={t.symptoms.inputPlaceholder}
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value)
                      if (formError) setFormError(null)
                      if (translationConfirmed) setTranslationConfirmed(false)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        handleAnalyzeSymptoms()
                      }
                    }}
                    className="flex-1 min-h-[100px]"
                  />
                  <p className="text-xs text-[#777b86]">{t.symptoms.emergencyFirstNotice}</p>

                  {translationError && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                      <span>
                        {t.symptoms.translationFailedPrefix} {translationError}
                      </span>
                    </div>
                  )}

                  {translatedText && (
                    <div className="rounded-2xl border border-[#ececec] bg-[#fafafb] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-medium text-[#17191c] flex items-center gap-1.5">
                            <Languages className="h-4 w-4" />
                            {t.symptoms.translationReviewTitle}
                            {translationDirection && (
                              <Badge variant="outline" className="text-[11px] bg-white border-[#ececec]">
                                {translationDirection === "ta-to-en" ? "தமிழ் → English" : "English → தமிழ்"}
                              </Badge>
                            )}
                          </h4>
                          <p className="text-xs text-[#777b86] mt-0.5">{t.symptoms.translationReviewHint}</p>
                        </div>
                        {translationConfirmed && (
                          <Badge className="bg-green-50 text-green-800 border border-green-200 text-xs shadow-none">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            {t.symptoms.translationConfirmedBadge}
                          </Badge>
                        )}
                      </div>

                      <div className="rounded-xl bg-white border border-[#ececec] p-2.5 text-xs">
                        <span className="font-medium text-[#777b86] block mb-0.5">
                          {t.symptoms.originalPreservedLabel}
                        </span>
                        <p className="text-[#17191c] whitespace-pre-wrap">{searchQuery}</p>
                      </div>

                      <div className="space-y-1">
                        <label htmlFor="translated-symptoms-review" className="text-xs font-medium text-[#17191c] block">
                          {t.symptoms.translatedEditableLabel}
                        </label>
                        <Textarea
                          id="translated-symptoms-review"
                          value={translatedText}
                          onChange={(e) => {
                            setTranslatedText(e.target.value)
                            setTranslationConfirmed(false)
                          }}
                          rows={3}
                          className="bg-white text-sm"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setTranslationConfirmed(true)}
                          disabled={!translatedText.trim()}
                          className="bg-[#17191c] text-white rounded-full hover:bg-[#17191c]/90 text-xs"
                        >
                          <CheckCircle className="h-3.5 w-3.5 mr-1.5" />
                          {t.symptoms.confirmTranslation}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setTranslatedText("")
                            setTranslationDirection(null)
                            setTranslationConfirmed(false)
                            setTranslationError(null)
                          }}
                          className="rounded-full border-[#ececec] bg-white text-[#777b86] text-xs"
                        >
                          {t.symptoms.keepOriginal}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Optional Structured Symptom Details */}
                <div className="rounded-2xl border border-[#ececec] bg-[#fafafb] p-4 space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#17191c]">{t.symptoms.optionalDetailsTitle}</h3>
                    <p className="text-xs text-[#777b86]">
                      {t.symptoms.optionalDetailsDesc}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="symptom-duration-value" className="text-xs font-medium text-[#17191c] block">
                        {t.symptoms.durationLabel}
                      </label>
                      <div className="flex gap-2">
                        <Input
                          id="symptom-duration-value"
                          type="number"
                          min={1}
                          max={365}
                          placeholder={t.symptoms.durationPlaceholder}
                          value={durationValue}
                          onChange={(e) => {
                            setDurationValue(e.target.value)
                            if (formError) setFormError(null)
                          }}
                          className="bg-white"
                        />
                        <select
                          aria-label="Duration unit"
                          value={durationUnit}
                          onChange={(e) => setDurationUnit(e.target.value as SymptomDurationUnit)}
                          className="h-10 rounded-md border border-[#ececec] bg-white px-2.5 text-sm text-[#17191c] focus:outline-none focus:ring-2 focus:ring-[#17191c]/20"
                        >
                          <option value="hours">{t.symptoms.durationHours}</option>
                          <option value="days">{t.symptoms.durationDays}</option>
                          <option value="weeks">{t.symptoms.durationWeeks}</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="symptom-severity-select" className="text-xs font-medium text-[#17191c] block">
                        {t.symptoms.severityLabel}
                      </label>
                      <select
                        id="symptom-severity-select"
                        value={selfSeverity}
                        onChange={(e) => setSelfSeverity(e.target.value as "" | SelfReportedSeverity)}
                        className="w-full h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm text-[#17191c] focus:outline-none focus:ring-2 focus:ring-[#17191c]/20"
                      >
                        <option value="">{t.symptoms.severityNotSpecified}</option>
                        <option value="mild">{t.symptoms.severityMild}</option>
                        <option value="moderate">{t.symptoms.severityModerate}</option>
                        <option value="severe">{t.symptoms.severitySevere}</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="symptom-trend-select" className="text-xs font-medium text-[#17191c] block">
                        {t.symptoms.trendLabel}
                      </label>
                      <select
                        id="symptom-trend-select"
                        value={symptomTrend}
                        onChange={(e) => setSymptomTrend(e.target.value as "" | SymptomTrend)}
                        className="w-full h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm text-[#17191c] focus:outline-none focus:ring-2 focus:ring-[#17191c]/20"
                      >
                        <option value="">{t.symptoms.severityNotSpecified}</option>
                        <option value="improving">{t.symptoms.trendImproving}</option>
                        <option value="unchanged">{t.symptoms.trendUnchanged}</option>
                        <option value="worsening">{t.symptoms.trendWorsening}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="associated-symptoms-input" className="text-xs font-medium text-[#17191c] block">
                        {t.symptoms.associatedLabel}
                      </label>
                      <Input
                        id="associated-symptoms-input"
                        placeholder={t.symptoms.associatedPlaceholder}
                        value={associatedSymptomsInput}
                        onChange={(e) => setAssociatedSymptomsInput(e.target.value)}
                        className="bg-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="symptom-context-input" className="text-xs font-medium text-[#17191c] block">
                        {t.symptoms.contextLabel}
                      </label>
                      <Input
                        id="symptom-context-input"
                        placeholder={t.symptoms.contextPlaceholder}
                        value={contextInput}
                        onChange={(e) => setContextInput(e.target.value)}
                        className="bg-white"
                      />
                    </div>
                  </div>
                </div>

                {formError && (
                  <Alert className="border-red-300 bg-red-50 text-red-900">
                    <AlertTriangle className="h-4 w-4 text-red-700" />
                    <AlertDescription>{formError}</AlertDescription>
                  </Alert>
                )}

                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                  <Button 
                    onClick={() => setShowVoiceInput(true)} 
                    variant="outline" 
                    className="bg-white border-[#ececec] hover:bg-[#f2f2f3] transition-colors w-full sm:w-auto"
                  >
                    <Mic className="h-4 w-4 mr-2" />
                    <span>{t.symptoms.voiceButton}</span>
                  </Button>
                  <Button
                    type="button"
                    onClick={handleAnalyzeSymptoms}
                    disabled={isAnalyzing || (!searchQuery.trim() && selectedSymptoms.length === 0)}
                    className="w-full sm:w-auto rounded-full bg-[#17191c] text-white hover:bg-[#17191c]/90 px-6"
                  >
                    {isAnalyzing ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Stethoscope className="h-4 w-4 mr-2" />
                    )}
                    {isAnalyzing ? t.symptoms.analyzingButton : t.symptoms.analyzeButton}
                  </Button>
                </div>

                {/* Selected Symptoms Display */}
                {selectedSymptoms.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Selected symptoms:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedSymptoms.map((symptom) => (
                        <Badge
                          key={symptom}
                          variant="secondary"
                          className="cursor-pointer hover:bg-red-100"
                          onClick={() => handleSymptomToggle(symptom)}
                        >
                          {symptom} ×
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="browse" className="space-y-6">
            {/* Browse Symptoms by Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {symptomCategories.map((category) => (
                <Card key={category.name} className="hover:shadow-none transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      {category.icon}
                      <span className="ml-2 text-[#17191c]">{category.name}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {category.symptoms.map((symptom) => (
                        <div
                          key={symptom}
                          className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                            selectedSymptoms.includes(symptom)
                              ? "bg-[#f0f9ff] border-[#bae6fd]"
                              : "bg-[#f8fafc] border-[#e2e8f0] hover:bg-[#f1f5f9]"
                          }`}
                          onClick={() => handleSymptomToggle(symptom)}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-[#0f172a]">{symptom}</span>
                            {selectedSymptoms.includes(symptom) && <CheckCircle className="h-4 w-4 text-[#0369a1]" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Analysis Button */}
            {selectedSymptoms.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-gray-600 mb-4">
                      You have selected {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? "s" : ""}
                    </p>
                    <div className="flex justify-center mt-4">
                      <Button
                        type="button"
                        onClick={handleAnalyzeSymptoms}
                        disabled={isAnalyzing}
                        className="w-full sm:w-auto rounded-full bg-[#17191c] text-white hover:bg-[#17191c]/90 px-6"
                      >
                        {isAnalyzing ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Stethoscope className="h-4 w-4 mr-2" />
                        )}
                        {isAnalyzing ? t.symptoms.analyzingButton : t.symptoms.analyzeButton}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6" ref={resultsRef}>
            {isAnalyzing && (
              <Card className="border-[#ececec] bg-white">
                <CardContent className="flex flex-col items-center justify-center py-14 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#f4f5f7] border border-[#e5e7eb] flex items-center justify-center">
                    <Loader2 className="h-6 w-6 text-[#059669] animate-spin" />
                  </div>
                  <div className="space-y-1 max-w-md">
                    <p className="text-base font-semibold text-[#17191c]">{t.symptoms.analyzingButton}</p>
                    <p className="text-sm text-[#777b86]">
                      {language === 'ta'
                        ? 'அவசர அறிகுறி எச்சரிக்கைகள் சரிபார்க்கப்பட்டு உங்கள் மருத்துவ விவரங்கள் தொகுக்கப்படுகின்றன.'
                        : 'Running clinical safety screening and organizing structured symptom guidance.'}
                    </p>
                  </div>
                  <div className="w-full max-w-md space-y-2 pt-2">
                    <div className="h-3 bg-[#f2f2f3] rounded-full animate-pulse" />
                    <div className="h-3 bg-[#f2f2f3] rounded-full w-5/6 mx-auto animate-pulse" />
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Analysis Results */}
            {analysisResult && !isAnalyzing ? (
              <div className="space-y-6">
                {analysisEmergency && analysisEmergency.level !== "none" && (
                  <EmergencyAlert emergency={analysisEmergency} onDismiss={() => setAnalysisEmergency(null)} />
                )}

                {/* Severity Alert */}
                <Alert
                  className={`${
                    analysisResult.severity === "critical"
                      ? "border-red-300 bg-red-50 text-red-900"
                      : analysisResult.severity === "severe"
                        ? "border-[#17191c] bg-[#f2f2f3] text-[#17191c]"
                        : analysisResult.severity === "moderate"
                          ? "border-[#ececec] bg-[#fafafb] text-[#17191c]"
                          : "border-[#ececec] bg-[#fafafb] text-[#17191c]"
                  }`}
                >
                  <AlertTriangle className="h-4 w-4 text-[#17191c]" />
                  <AlertDescription>
                    <strong>Urgency / Severity Level: {analysisResult.severity?.toUpperCase()}</strong>
                    {analysisResult.severity === "critical" && (
                      <span className="block mt-1">
                        Seek emergency medical care immediately. Call 112 (India&apos;s unified emergency helpline);
                        regional 108/102 availability varies by state/district.
                      </span>
                    )}
                    {analysisResult.severity === "severe" && (
                      <span className="block mt-1">
                        Seek immediate medical attention. Call 112 if this is an emergency (108/102 availability varies
                        by region).
                      </span>
                    )}
                    {analysisResult.severity === "moderate" && (
                      <span className="block mt-1">
                        Schedule an appointment with a healthcare provider soon.
                      </span>
                    )}
                    {analysisResult.severity === "mild" && (
                      <span className="block mt-1">
                        Monitor symptoms and consider general self-care measures. Consult a doctor if symptoms persist.
                      </span>
                    )}
                  </AlertDescription>
                </Alert>

                {/* Reported Facts vs Interpretation Source */}
                {analysisResult.reportedFacts && (
                  <Card className="border border-[#ececec] bg-[#fafafb]">
                    <CardHeader className="pb-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <CardTitle className="flex items-center text-base text-[#17191c]">
                          <ClipboardList className="h-4 w-4 mr-2" />
                          Reported Facts (Your Input)
                        </CardTitle>
                        {analysisResult.aiStatus && (
                          <Badge variant="outline" className="text-xs bg-white text-[#17191c] border-[#ececec]">
                            {analysisResult.aiStatus}
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="text-[#777b86]">
                        Summary of what you reported — kept separate from automated educational interpretations below.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                        <div className="rounded-xl bg-white border border-[#ececec] p-3">
                          <dt className="text-xs text-[#777b86]">Main Symptoms</dt>
                          <dd className="font-medium text-[#17191c] mt-0.5">
                            {analysisResult.reportedFacts.mainSymptoms.join(", ") || "Not specified"}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-white border border-[#ececec] p-3">
                          <dt className="text-xs text-[#777b86]">Duration</dt>
                          <dd className="font-medium text-[#17191c] mt-0.5">
                            {analysisResult.reportedFacts.duration || "Not provided"}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-white border border-[#ececec] p-3">
                          <dt className="text-xs text-[#777b86]">Self-Reported Severity</dt>
                          <dd className="font-medium text-[#17191c] mt-0.5 capitalize">
                            {analysisResult.reportedFacts.severity || "Not provided"}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-white border border-[#ececec] p-3">
                          <dt className="text-xs text-[#777b86]">Trend</dt>
                          <dd className="font-medium text-[#17191c] mt-0.5 capitalize">
                            {analysisResult.reportedFacts.trend || "Not provided"}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-white border border-[#ececec] p-3">
                          <dt className="text-xs text-[#777b86]">Associated Symptoms</dt>
                          <dd className="font-medium text-[#17191c] mt-0.5">
                            {analysisResult.reportedFacts.associatedSymptoms.length > 0
                              ? analysisResult.reportedFacts.associatedSymptoms.join(", ")
                              : "None reported"}
                          </dd>
                        </div>
                        {analysisResult.reportedFacts.context && (
                          <div className="rounded-xl bg-white border border-[#ececec] p-3">
                            <dt className="text-xs text-[#777b86]">Context</dt>
                            <dd className="font-medium text-[#17191c] mt-0.5">
                              {analysisResult.reportedFacts.context}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </CardContent>
                  </Card>
                )}

                {/* Possible Conditions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-[#17191c]">
                      <Stethoscope className="h-5 w-5 mr-2" />
                      Possible Educational Considerations
                    </CardTitle>
                    <CardDescription className="text-[#777b86]">
                      {analysisResult.interpretationSource === "ai"
                        ? "AI-assisted educational interpretation based on your reported details (not a clinical diagnosis or validated prediction)"
                        : analysisResult.interpretationSource === "emergency"
                          ? "Deterministic emergency safety alert — immediate medical evaluation advised"
                          : "Local educational pattern match based on your reported details (not a clinical diagnosis or validated prediction)"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysisResult.conditions?.map((condition, index) => (
                        <div key={index} className="border border-[#ececec] rounded-lg p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <h4 className="font-semibold text-lg text-[#17191c]">{condition.name}</h4>
                            <Badge
                              variant="secondary"
                              className="bg-[#f2f2f3] text-[#17191c]"
                            >
                              {condition.relevance || "Possible association"}
                            </Badge>
                          </div>
                          <p className="text-[#777b86] text-sm mb-3">{condition.description}</p>
                          {condition.whenToSeekCare && (
                            <p className="text-xs text-[#777b86] mb-3">
                              <strong className="text-[#17191c]">When to seek care:</strong> {condition.whenToSeekCare}
                            </p>
                          )}

                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs capitalize text-[#777b86] border-[#ececec]">
                              {condition.severity} severity
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Missing Information & Follow-Up Questions */}
                {((analysisResult.followUpQuestions && analysisResult.followUpQuestions.length > 0) ||
                  (analysisResult.missingInformation && analysisResult.missingInformation.length > 0)) && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center text-[#17191c]">
                        <HelpCircle className="h-5 w-5 mr-2" />
                        Helpful Follow-Up Details for a Clinician
                      </CardTitle>
                      <CardDescription className="text-[#777b86]">
                        Additional context that can help a qualified doctor evaluate your symptoms safely
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {analysisResult.followUpQuestions && analysisResult.followUpQuestions.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-[#17191c] mb-2">Questions to Consider</h4>
                          <ul className="space-y-2 text-sm text-[#777b86] list-disc pl-5">
                            {analysisResult.followUpQuestions.map((q, idx) => (
                              <li key={idx}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {analysisResult.missingInformation && analysisResult.missingInformation.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-[#17191c] mb-2">Missing Optional Details</h4>
                          <div className="flex flex-wrap gap-2">
                            {analysisResult.missingInformation.map((item, idx) => (
                              <Badge key={idx} variant="secondary" className="bg-[#f2f2f3] text-[#17191c] font-normal">
                                {item}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Recommendations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <CheckCircle className="h-5 w-5 mr-2" />
                      Recommendations
                    </CardTitle>
                    <CardDescription>Suggested next steps based on your symptom analysis</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {analysisResult.recommendations?.map((recommendation: string, index: number) => (
                        <li key={index} className="flex items-start space-x-3">
                          <CheckCircle className="h-5 w-5 text-[#17191c] mt-0.5 flex-shrink-0" />
                          <span className="text-[#777b86]">{recommendation}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                {/* Non-prescriptive Next Care Steps Navigation */}
                {analysisResult.severity !== "critical" && (
                  <Card className="border border-[#ececec] bg-[#fafafb] rounded-2xl">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base text-[#17191c]">Related Care Tools</CardTitle>
                      <CardDescription className="text-[#777b86]">
                        Explore verified Tamil Nadu hospitals or check official medicine labels — never self-medicate without a doctor&apos;s prescription.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col sm:flex-row gap-3">
                      <Link
                        href={`/doctors?reason=${encodeURIComponent(
                          (analysisResult.reportedFacts?.mainSymptoms || []).slice(0, 3).join(", "),
                        )}`}
                        className="flex-1"
                      >
                        <Button className="w-full h-auto py-2.5 px-4 whitespace-normal text-center leading-snug bg-[#17191c] text-white hover:bg-[#17191c]/90">
                          <Building2 className="h-4 w-4 mr-2 shrink-0" />
                          <span>Find Tamil Nadu Hospitals &amp; Request Appointment</span>
                        </Button>
                      </Link>
                      <Link href="/medicines" className="flex-1">
                        <Button variant="outline" className="w-full h-auto py-2.5 px-4 whitespace-normal text-center leading-snug bg-white border-[#ececec] text-[#17191c] hover:bg-[#f2f2f3]">
                          <Pill className="h-4 w-4 mr-2 shrink-0" />
                          <span>Open Medicine Reference &amp; Prescription OCR</span>
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                )}

                {/* Emergency Contacts */}
                <Card className="border border-[#ececec] bg-[#fafafb] rounded-3xl">
                  <CardHeader>
                    <CardTitle className="flex items-center text-[#17191c]">
                      <Phone className="h-5 w-5 mr-2" />
                      Emergency Contacts (India)
                    </CardTitle>
                    <CardDescription className="text-[#777b86]">
                      Use 112 nationwide. 108 and 102 availability varies by state and district.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-3 rounded-2xl bg-white border border-[#ececec]">
                        <p className="font-semibold text-[#17191c]">Unified Emergency</p>
                        <a href="tel:112" className="text-2xl font-[500] text-[#17191c] hover:underline">
                          112
                        </a>
                        <p className="text-xs text-[#777b86] mt-1">National helpline (India)</p>
                      </div>
                      <div className="text-center p-3 rounded-2xl bg-white border border-[#ececec]">
                        <p className="font-semibold text-[#17191c]">Emergency Ambulance</p>
                        <a href="tel:108" className="text-2xl font-[500] text-[#17191c] hover:underline">
                          108
                        </a>
                        <p className="text-xs text-[#777b86] mt-1">Availability varies by state</p>
                      </div>
                      <div className="text-center p-3 rounded-2xl bg-white border border-[#ececec]">
                        <p className="font-semibold text-[#17191c]">Ambulance (Regional)</p>
                        <a href="tel:102" className="text-2xl font-[500] text-[#17191c] hover:underline">
                          102
                        </a>
                        <p className="text-xs text-[#777b86] mt-1">Availability varies by district</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Disclaimer */}
                <Alert className="border-[#ececec] bg-[#fafafb]">
                  <AlertTriangle className="h-4 w-4 text-[#17191c]" />
                  <AlertDescription className="text-[#777b86]">{analysisResult.disclaimer}</AlertDescription>
                </Alert>
              </div>
            ) : !isAnalyzing ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Brain className="h-16 w-16 text-[#a3a6af] mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-[#17191c] mb-2">No Analysis Available</h3>
                  <p className="text-[#777b86] mb-6">
                    Please describe your symptoms or select from the symptom categories to get an AI-powered analysis.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button onClick={() => setActiveTab("search")} className="bg-[#17191c] text-white rounded-full">
                      <Search className="h-4 w-4 mr-2" />
                      Search Symptoms
                    </Button>
                    <Button variant="outline" onClick={() => setActiveTab("browse")} className="rounded-full border-[#17191c] text-[#17191c]">
                      <Activity className="h-4 w-4 mr-2" />
                      Browse Categories
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {/* Chat with AI Doctor moved here */}
            <div id="ai-doctor-chat" ref={chatSectionRef}>
              <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  {t.symptoms.aiDoctorChatTitle}
                </CardTitle>
                <CardDescription>
                  {t.symptoms.aiDoctorChatDesc}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {chatEmergency && chatEmergency.level !== "none" && (
                    <EmergencyAlert emergency={chatEmergency} onDismiss={() => setChatEmergency(null)} />
                  )}
                  {/* Chat Messages */}
                  <div className="h-64 overflow-y-auto border border-[#ececec] rounded-lg p-4 bg-[#fafafb]">
                    {chatMessages.length === 0 ? (
                      <div className="text-center text-[#777b86] mt-8">
                        <Stethoscope className="h-10 w-10 mx-auto mb-3 opacity-60 text-[#17191c]" />
                        <p className="text-[#17191c] font-medium">{t.symptoms.aiDoctorChatTitle}</p>
                        <p className="text-sm text-[#777b86] mt-1">{t.symptoms.aiDoctorChatDesc}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {chatMessages.map((message) => {
                          const role = message.type
                          const content = message.content
                          const timeStr = message.timestamp.toLocaleTimeString()

                          return (
                            <div
                              key={message.id}
                              className={`flex ${role === "user" ? "justify-end" : "justify-start"}`}
                              aria-live={role === "assistant" ? "polite" : undefined}
                            >
                              <div
                                className={`max-w-[80%] rounded-2xl p-3 ${
                                  role === "user" ? "bg-[#17191c] text-white" : "bg-[#f2f2f3] text-[#17191c]"
                                }`}
                              >
                                <div className="flex items-start space-x-2">
                                  {role === "assistant" ? (
                                    <Stethoscope className="h-4 w-4 mt-1 text-[#17191c] flex-shrink-0" />
                                  ) : (
                                    <User className="h-4 w-4 mt-1 text-white flex-shrink-0" />
                                  )}
                                  <div className="flex-1">
                                    <p className="text-sm whitespace-pre-wrap">{content.replace(/\*\*/g, "") || "…"}</p>
                                    <p
                                      className={`text-xs mt-1 ${role === "user" ? "text-white/60" : "text-[#a3a6af]"}`}
                                    >
                                      {timeStr}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}

                        {isChatLoading && (
                          <div className="flex justify-start">
                            <div className="bg-[#f2f2f3] text-[#17191c] rounded-2xl p-3">
                              <div className="flex items-center space-x-2">
                                <Stethoscope className="h-4 w-4 text-[#17191c]" />
                                <Loader2 className="h-4 w-4 animate-spin text-[#17191c]" />
                                <span className="text-sm">{t.symptoms.analyzingButton}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        <div ref={chatEndRef} />
                      </div>
                    )}
                  </div>

                  {/* Chat Input */}
                  <form onSubmit={handleChatSubmit} className="flex space-x-2">
                    <Input
                      ref={chatInputRef}
                      placeholder="Ask the AI Doctor about your symptoms..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-1"
                    />
                    <Button type="submit" disabled={!chatInput.trim() || isChatLoading}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Voice Input Modal */}
      {showVoiceInput && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden p-4">
            <VoiceInput
              onTranscript={handleVoiceTranscript}
              isRecording={isRecording}
              onRecordingChange={setIsRecording}
              initialText={searchQuery}
              onApplyAndClose={(finalText) => {
                setSearchQuery(finalText)
                setShowVoiceInput(false)
              }}
            />
            <div className="pt-3 border-t">
              <Button variant="outline" className="w-full bg-transparent" onClick={() => setShowVoiceInput(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
