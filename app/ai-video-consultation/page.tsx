"use client"

import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  CheckCircle,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Save,
  Send,
  ShieldCheck,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { EmergencyAlert } from "@/components/emergency-alert"
import { MedicalDisclaimer } from "@/components/medical-disclaimer"
import { VirtualDoctorAvatar, type AvatarExpression } from "@/components/virtual-doctor-avatar"
import { useLanguage } from "@/components/language-provider"
import { useAuth } from "@/components/auth-provider"
import { detectEmergency, type EmergencyResult } from "@/lib/emergency-detector"
import {
  selectBestSpeechVoice,
  shouldAutoRestartRecognition,
  waitForSpeechVoices,
  type VoiceConversationState,
} from "@/lib/voice-conversation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

interface TranscriptTurn {
  id: string
  role: "user" | "assistant"
  text: string
}

interface SpeechRecEventLike {
  resultIndex: number
  results: SpeechRecognitionResultList
}

interface SpeechRecLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onstart: (() => void) | null
  onresult: ((e: SpeechRecEventLike) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

const SILENCE_SUBMIT_MS = 1250
const RESTART_BACKOFF_MS = 350

function createConsultationSessionToken(): string {
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase()
  return `VCS-${Date.now().toString(36).toUpperCase()}-${rand}`
}

export default function AiVideoConsultationPage() {
  const { language, t } = useLanguage()
  const { user, token } = useAuth()

  const [voiceLang, setVoiceLang] = useState<"en" | "ta">(language)
  const [sessionActive, setSessionActive] = useState(false)
  const [voiceState, setVoiceState] = useState<VoiceConversationState>("IDLE")
  const [isMuted, setIsMuted] = useState(false)
  const [expression, setExpression] = useState<AvatarExpression>("friendly")
  const [captionText, setCaptionText] = useState("")
  const [interimTranscript, setInterimTranscript] = useState("")
  const [textInput, setTextInput] = useState("")
  const [micError, setMicError] = useState<string | null>(null)
  const [ttsNotice, setTtsNotice] = useState<string | null>(null)
  const [emergency, setEmergency] = useState<EmergencyResult | null>(null)
  const [turns, setTurns] = useState<TranscriptTurn[]>([])
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([])

  // Consent-based summary storage
  const [summaryDraft, setSummaryDraft] = useState<string | null>(null)
  const [consentChecked, setConsentChecked] = useState(false)
  const [savingSummary, setSavingSummary] = useState(false)
  const [savedSummaryId, setSavedSummaryId] = useState<number | null>(null)
  const [summarySavedMsg, setSummarySavedMsg] = useState<string | null>(null)
  const [summarySaveError, setSummarySaveError] = useState<{
    message: string
    isMigrationMissing?: boolean
  } | null>(null)

  // Refs to keep audio lifecycle immune to React re-renders and stale closures
  const consultationSessionTokenRef = useRef<string>(createConsultationSessionToken())
  const savingSummaryRef = useRef(false)
  const recognitionRef = useRef<SpeechRecLike | null>(null)
  const sessionActiveRef = useRef(false)
  const voiceStateRef = useRef<VoiceConversationState>("IDLE")
  const voiceLangRef = useRef<"en" | "ta">(voiceLang)
  const isMutedRef = useRef(isMuted)
  const turnsRef = useRef<TranscriptTurn[]>([])
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])
  const permissionDeniedRef = useRef(false)
  const manualStopRef = useRef(false)
  const pendingUtteranceRef = useRef("")
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const ttsWatchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inFlightTurnRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioUrlRef = useRef<string | null>(null)
  const ttsAbortRef = useRef<AbortController | null>(null)
  const speechRunIdRef = useRef(0)

  voiceLangRef.current = voiceLang
  isMutedRef.current = isMuted
  turnsRef.current = turns
  voicesRef.current = availableVoices

  const setLifecycleState = useCallback((next: VoiceConversationState) => {
    voiceStateRef.current = next
    setVoiceState(next)
  }, [])

  // Load browser SpeechSynthesis voices (including async voiceschanged on Chrome/Edge)
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices()
      if (list && list.length > 0) {
        setAvailableVoices(list)
      }
    }
    loadVoices()
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices)
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices)
    }
  }, [])

  useEffect(() => {
    setVoiceLang(language)
  }, [language])

  const clearTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current)
      restartTimerRef.current = null
    }
    if (ttsWatchdogRef.current) {
      clearTimeout(ttsWatchdogRef.current)
      ttsWatchdogRef.current = null
    }
  }, [])

  const stopRecognitionInstance = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current)
      restartTimerRef.current = null
    }
    if (recognitionRef.current) {
      const inst = recognitionRef.current
      recognitionRef.current = null
      inst.onresult = null
      inst.onerror = null
      inst.onend = null
      inst.onstart = null
      try {
        inst.stop()
      } catch {
        // ignore if already stopped
      }
    }
    setInterimTranscript("")
  }, [])

  const stopSpeech = useCallback(() => {
    speechRunIdRef.current += 1
    if (ttsWatchdogRef.current) {
      clearTimeout(ttsWatchdogRef.current)
      ttsWatchdogRef.current = null
    }
    if (ttsAbortRef.current) {
      try {
        ttsAbortRef.current.abort()
      } catch {
        // ignore
      }
      ttsAbortRef.current = null
    }
    if (audioRef.current) {
      const activeAudio = audioRef.current
      audioRef.current = null
      activeAudio.onended = null
      activeAudio.onerror = null
      try {
        activeAudio.pause()
        activeAudio.src = ""
      } catch {
        // ignore
      }
    }
    if (audioUrlRef.current) {
      try {
        URL.revokeObjectURL(audioUrlRef.current)
      } catch {
        // ignore
      }
      audioUrlRef.current = null
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel()
    }
  }, [])

  // Forward ref so speak -> auto-resume listening has no circular hook dependency
  const startListeningLoopRef = useRef<() => void>(() => {})

  const resumeListeningIfActive = useCallback(() => {
    if (!sessionActiveRef.current || manualStopRef.current || permissionDeniedRef.current) {
      setLifecycleState("IDLE")
      return
    }
    setLifecycleState("LISTENING")
    restartTimerRef.current = setTimeout(() => {
      if (sessionActiveRef.current && voiceStateRef.current === "LISTENING") {
        startListeningLoopRef.current()
      }
    }, 220)
  }, [setLifecycleState])

  const speakResponse = useCallback(
    async (text: string, lang: "en" | "ta") => {
      // Ensure microphone is strictly closed before speaking so AI never hears itself
      stopRecognitionInstance()
      stopSpeech()
      const runId = ++speechRunIdRef.current
      setCaptionText(text)
      setTtsNotice(null)
      setLifecycleState("SPEAKING")

      const finishSpeaking = () => {
        if (runId !== speechRunIdRef.current) return
        if (ttsWatchdogRef.current) {
          clearTimeout(ttsWatchdogRef.current)
          ttsWatchdogRef.current = null
        }
        if (audioRef.current) {
          audioRef.current.onended = null
          audioRef.current.onerror = null
          audioRef.current = null
        }
        if (audioUrlRef.current) {
          try {
            URL.revokeObjectURL(audioUrlRef.current)
          } catch {
            // ignore
          }
          audioUrlRef.current = null
        }
        if (voiceStateRef.current === "SPEAKING") {
          resumeListeningIfActive()
        }
      }

      const showAllProvidersFailedNotice = () => {
        if (runId !== speechRunIdRef.current) return
        setTtsNotice(
          lang === "ta"
            ? "தமிழ் குரல் ஒலி தற்போது கிடைக்கவில்லை (உலாவி மற்றும் சர்வர் TTS இரண்டும் தோல்வியடைந்தன). தமிழ் உரை கீழே காட்டப்படுகிறது; மைக்ரோஃபோன் தொடர்ந்து கேட்கும்."
            : "Voice audio is temporarily unavailable from both browser and server TTS providers. Captions remain active and the microphone will continue listening.",
        )
        const readPauseMs = Math.min(4500, Math.max(1800, text.length * 35))
        ttsWatchdogRef.current = setTimeout(finishSpeaking, readPauseMs)
      }

      const playBackendTts = async (): Promise<boolean> => {
        if (runId !== speechRunIdRef.current) return true
        const controller = new AbortController()
        ttsAbortRef.current = controller
        try {
          const res = await fetch("/api/tts/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, language: lang }),
            signal: controller.signal,
          })
          if (runId !== speechRunIdRef.current) return true
          if (!res.ok) return false

          const contentType = (res.headers.get("content-type") || "").toLowerCase()
          if (!contentType.includes("audio")) return false

          const blob = await res.blob()
          if (runId !== speechRunIdRef.current) return true
          if (!blob || blob.size === 0) return false

          const objectUrl = URL.createObjectURL(blob)
          audioUrlRef.current = objectUrl
          const audio = new Audio(objectUrl)
          audioRef.current = audio

          const maxDurationMs = Math.min(45000, Math.max(10000, text.length * 180))
          ttsWatchdogRef.current = setTimeout(finishSpeaking, maxDurationMs)

          await new Promise<void>((resolve, reject) => {
            audio.onended = () => {
              finishSpeaking()
              resolve()
            }
            audio.onerror = () => {
              reject(new Error("Audio element playback failed"))
            }
            const playPromise = audio.play()
            if (playPromise) {
              playPromise.catch(reject)
            }
          })
          return true
        } catch {
          return false
        } finally {
          if (ttsAbortRef.current === controller) {
            ttsAbortRef.current = null
          }
        }
      }

      if (isMutedRef.current || typeof window === "undefined") {
        // Muted: display caption briefly then resume listening automatically
        ttsWatchdogRef.current = setTimeout(finishSpeaking, 1600)
        return
      }

      // 1. Dynamically check native browser SpeechSynthesis voices (waiting for voiceschanged if needed)
      let selection: ReturnType<typeof selectBestSpeechVoice<SpeechSynthesisVoice>> = {
        voice: null,
        hasNativeVoice: false,
        fallbackNotice: null,
      }

      if ("speechSynthesis" in window) {
        const voices =
          voicesRef.current.length > 0
            ? voicesRef.current
            : await waitForSpeechVoices(window.speechSynthesis, 1200)
        if (runId !== speechRunIdRef.current) return
        if (voices.length > 0 && voicesRef.current.length === 0) {
          voicesRef.current = voices
          setAvailableVoices(voices)
        }
        selection = selectBestSpeechVoice(voices, lang)
      }

      // 2. If a verified native voice exists for the requested language, speak natively
      if (selection.hasNativeVoice && selection.voice && "speechSynthesis" in window) {
        try {
          const nativeSucceeded = await new Promise<boolean>((resolve) => {
            const utterance = new SpeechSynthesisUtterance(text)
            utterance.voice = selection.voice
            utterance.lang = selection.voice?.lang || (lang === "ta" ? "ta-IN" : "en-IN")
            utterance.rate = 0.96
            utterance.onend = () => {
              finishSpeaking()
              resolve(true)
            }
            utterance.onerror = () => {
              if (ttsWatchdogRef.current) {
                clearTimeout(ttsWatchdogRef.current)
                ttsWatchdogRef.current = null
              }
              resolve(false)
            }

            const maxDurationMs = Math.min(30000, Math.max(8000, text.length * 140))
            ttsWatchdogRef.current = setTimeout(() => {
              finishSpeaking()
              resolve(true)
            }, maxDurationMs)
            window.speechSynthesis.speak(utterance)
          })
          if (nativeSucceeded || runId !== speechRunIdRef.current) return
        } catch {
          // Fall through to backend TTS
        }
      }

      // 3. Automatic Backend Neural TTS fallback (never uses English voice for Tamil text)
      const backendPlayed = await playBackendTts()
      if (!backendPlayed && runId === speechRunIdRef.current) {
        showAllProvidersFailedNotice()
      }
    },
    [stopRecognitionInstance, stopSpeech, setLifecycleState, resumeListeningIfActive],
  )

  const sendMessageToVirtualDoctor = useCallback(
    async (rawText: string) => {
      const cleaned = rawText.trim()
      if (!cleaned || inFlightTurnRef.current) return

      inFlightTurnRef.current = true
      stopRecognitionInstance()
      stopSpeech()
      setLifecycleState("PROCESSING")
      setMicError(null)

      const userTurn: TranscriptTurn = { id: `u-${Date.now()}`, role: "user", text: cleaned }
      const updatedHistory = [...turnsRef.current, userTurn]
      turnsRef.current = updatedHistory
      setTurns(updatedHistory)

      // Deterministic emergency detection BEFORE any Gemini call
      const localEmergency = detectEmergency(cleaned)
      if (localEmergency.level !== "none") {
        setEmergency(localEmergency)
        setExpression("concerned")
      }

      const activeLang = voiceLangRef.current
      try {
        const res = await fetch("/api/virtual-doctor/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "converse",
            language: activeLang,
            message: cleaned,
            history: updatedHistory.slice(-10),
          }),
        })
        const data = await res.json().catch(() => null)
        if (!res.ok || !data?.reply) {
          setMicError(data?.error || "Unable to reach AI Virtual Doctor right now.")
          inFlightTurnRef.current = false
          resumeListeningIfActive()
          return
        }
        if (data.emergency && data.emergency.level !== "none") {
          setEmergency(data.emergency as EmergencyResult)
        }
        if (data.expression === "concerned" || data.expression === "calm" || data.expression === "friendly") {
          setExpression(data.expression)
        }
        const replyText = String(data.reply)
        const assistantTurn: TranscriptTurn = { id: `a-${Date.now()}`, role: "assistant", text: replyText }
        const nextTurns = [...turnsRef.current, assistantTurn]
        turnsRef.current = nextTurns
        setTurns(nextTurns)

        inFlightTurnRef.current = false
        speakResponse(replyText, activeLang)
      } catch {
        setMicError(
          activeLang === "ta"
            ? "இணைய இணைப்புப் பிழை. மீண்டும் பேசவும் அல்லது தட்டச்சு செய்யவும்."
            : "Network interruption. Please continue speaking or typing.",
        )
        inFlightTurnRef.current = false
        resumeListeningIfActive()
      }
    },
    [stopRecognitionInstance, stopSpeech, setLifecycleState, speakResponse, resumeListeningIfActive],
  )

  const startListeningLoop = useCallback(() => {
    if (!sessionActiveRef.current || manualStopRef.current || permissionDeniedRef.current) return
    if (recognitionRef.current || inFlightTurnRef.current) return
    if (typeof window === "undefined") return

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike
      webkitSpeechRecognition?: new () => SpeechRecLike
    }
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!Ctor) {
      setMicError(
        voiceLangRef.current === "ta"
          ? "இந்த உலாவியில் குரல் அங்கீகாரம் கிடைக்கவில்லை. கீழே உள்ள பெட்டியில் தட்டச்சு செய்யவும்."
          : "Browser speech recognition is unavailable here. Please type your message below.",
      )
      setLifecycleState("IDLE")
      return
    }

    pendingUtteranceRef.current = ""
    setInterimTranscript("")
    setLifecycleState("LISTENING")

    try {
      const rec = new Ctor()
      rec.continuous = true
      rec.interimResults = true
      rec.lang = voiceLangRef.current === "ta" ? "ta-IN" : "en-IN"

      rec.onresult = (event) => {
        if (voiceStateRef.current !== "LISTENING" || inFlightTurnRef.current) return

        let finalChunk = ""
        let interimChunk = ""
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i]
          const txt = res[0]?.transcript?.trim() || ""
          if (!txt) continue
          if (res.isFinal) {
            finalChunk += (finalChunk ? " " : "") + txt
          } else {
            interimChunk += (interimChunk ? " " : "") + txt
          }
        }

        if (finalChunk) {
          pendingUtteranceRef.current = pendingUtteranceRef.current
            ? `${pendingUtteranceRef.current} ${finalChunk}`
            : finalChunk
        }

        const displayCombined = [pendingUtteranceRef.current, interimChunk].filter(Boolean).join(" ").trim()
        setInterimTranscript(displayCombined)

        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current)
        }
        if (displayCombined) {
          silenceTimerRef.current = setTimeout(() => {
            const toSend = (pendingUtteranceRef.current || displayCombined).trim()
            pendingUtteranceRef.current = ""
            setInterimTranscript("")
            if (toSend && sessionActiveRef.current && voiceStateRef.current === "LISTENING") {
              void sendMessageToVirtualDoctor(toSend)
            }
          }, SILENCE_SUBMIT_MS)
        }
      }

      rec.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          permissionDeniedRef.current = true
          stopRecognitionInstance()
          setLifecycleState("IDLE")
          setMicError(
            voiceLangRef.current === "ta"
              ? "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதியை இயக்கவும் அல்லது கீழே தட்டச்சு செய்யவும்."
              : "Microphone permission denied. Please enable mic access in your browser or type below.",
          )
          return
        }
        if (event.error === "no-speech" || event.error === "aborted") {
          // Benign silence timeout; onend will safely auto-restart if still LISTENING
          return
        }
        setMicError(`Voice recognition error (${event.error}). Retrying automatically or type below.`)
      }

      rec.onend = () => {
        recognitionRef.current = null
        // Flush any buffered speech if user finished speaking right as recognition ended
        const buffered = pendingUtteranceRef.current.trim()
        if (buffered && sessionActiveRef.current && voiceStateRef.current === "LISTENING" && !inFlightTurnRef.current) {
          pendingUtteranceRef.current = ""
          setInterimTranscript("")
          void sendMessageToVirtualDoctor(buffered)
          return
        }

        if (
          shouldAutoRestartRecognition({
            sessionActive: sessionActiveRef.current,
            voiceState: voiceStateRef.current,
            permissionDenied: permissionDeniedRef.current,
            manualStop: manualStopRef.current,
          })
        ) {
          restartTimerRef.current = setTimeout(() => {
            if (
              shouldAutoRestartRecognition({
                sessionActive: sessionActiveRef.current,
                voiceState: voiceStateRef.current,
                permissionDenied: permissionDeniedRef.current,
                manualStop: manualStopRef.current,
              })
            ) {
              startListeningLoopRef.current()
            }
          }, RESTART_BACKOFF_MS)
        }
      }

      recognitionRef.current = rec
      rec.start()
    } catch {
      recognitionRef.current = null
      setLifecycleState("IDLE")
      setMicError("Unable to start continuous microphone listening.")
    }
  }, [setLifecycleState, stopRecognitionInstance, sendMessageToVirtualDoctor])

  startListeningLoopRef.current = startListeningLoop

  useEffect(() => {
    return () => {
      sessionActiveRef.current = false
      manualStopRef.current = true
      clearTimers()
      stopRecognitionInstance()
      stopSpeech()
    }
  }, [clearTimers, stopRecognitionInstance, stopSpeech])

  const handleStartConsultation = () => {
    consultationSessionTokenRef.current = createConsultationSessionToken()
    savingSummaryRef.current = false
    permissionDeniedRef.current = false
    manualStopRef.current = false
    sessionActiveRef.current = true
    setSessionActive(true)
    setMicError(null)
    setTtsNotice(null)
    setSummaryDraft(null)
    setConsentChecked(false)
    setSavedSummaryId(null)
    setSummarySavedMsg(null)
    setSummarySaveError(null)
    setEmergency(null)
    setExpression("friendly")

    const activeLang = voiceLangRef.current
    const greeting =
      activeLang === "ta"
        ? "வணக்கம்! நான் உங்கள் AI மெய்நிகர் மருத்துவர். இன்று உங்களுக்கு என்ன பிரச்சனை அல்லது அறிகுறி உள்ளது? தாராளமாகப் பேசுங்கள்."
        : "Hello! I am your AI Virtual Doctor. I am an AI health assistant, not a registered human doctor. Please tell me what symptoms you are experiencing today."

    const initialTurns: TranscriptTurn[] = [{ id: "a-greet", role: "assistant", text: greeting }]
    turnsRef.current = initialTurns
    setTurns(initialTurns)
    speakResponse(greeting, activeLang)
  }

  const handleEndConsultation = async () => {
    sessionActiveRef.current = false
    manualStopRef.current = true
    setSessionActive(false)
    clearTimers()
    stopRecognitionInstance()
    stopSpeech()
    setLifecycleState("IDLE")

    if (turnsRef.current.length >= 2) {
      setLifecycleState("PROCESSING")
      setSummarySaveError(null)
      setSummarySavedMsg(null)
      setSavedSummaryId(null)
      setConsentChecked(false)
      try {
        const res = await fetch("/api/virtual-doctor/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "summarize",
            language: voiceLangRef.current,
            message: "Generate consultation summary",
            history: turnsRef.current,
          }),
        })
        const data = await res.json().catch(() => null)
        if (res.ok && data?.reply) {
          setSummaryDraft(String(data.reply))
        } else {
          setMicError(
            typeof data?.error === "string" ? data.error : t.virtualDoctor.summaryGenerateError,
          )
        }
      } catch {
        setMicError(t.virtualDoctor.summaryGenerateError)
      } finally {
        setLifecycleState("IDLE")
      }
    }
  }

  const handleInterruptAndSpeak = () => {
    if (!sessionActiveRef.current) return
    stopSpeech()
    permissionDeniedRef.current = false
    manualStopRef.current = false
    setLifecycleState("LISTENING")
    startListeningLoop()
  }

  const handleLanguageChange = (nextLang: "en" | "ta") => {
    setVoiceLang(nextLang)
    voiceLangRef.current = nextLang
    setTtsNotice(null)
    if (sessionActiveRef.current) {
      if (voiceStateRef.current === "SPEAKING") {
        stopSpeech()
        resumeListeningIfActive()
      } else if (voiceStateRef.current === "LISTENING") {
        stopRecognitionInstance()
        restartTimerRef.current = setTimeout(() => startListeningLoopRef.current(), 200)
      }
    }
  }

  const handleSaveSummary = async () => {
    if (savingSummaryRef.current || savedSummaryId !== null) return
    const cleanedDraft = summaryDraft?.trim() || ""
    if (cleanedDraft.length < 10) {
      setSummarySaveError({ message: t.virtualDoctor.summaryTooShortError })
      return
    }
    if (!consentChecked) {
      setSummarySaveError({ message: t.virtualDoctor.consentRequiredError })
      return
    }
    if (!token) {
      setSummarySaveError({ message: t.virtualDoctor.signInExpiredError })
      return
    }

    savingSummaryRef.current = true
    setSavingSummary(true)
    setSummarySavedMsg(null)
    setSummarySaveError(null)
    try {
      const res = await fetch("/api/virtual-doctor/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "save_summary",
          language: voiceLang,
          sessionToken: consultationSessionTokenRef.current,
          summaryText: cleanedDraft,
          emergencyTriggered: Boolean(emergency && emergency.level !== "none"),
          consentGranted: true,
        }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        if (res.status === 401) {
          setSummarySaveError({ message: t.virtualDoctor.signInExpiredError })
          return
        }
        const errText = typeof data?.error === "string" ? data.error : ""
        const isMigrationMissing =
          res.status === 503 &&
          (errText.includes("003_hospital_platform_extensions.sql") ||
            errText.includes("consultation_summaries"))
        setSummarySaveError({
          message: isMigrationMissing
            ? t.virtualDoctor.migrationRequiredBody
            : errText || "Unable to save consultation summary.",
          isMigrationMissing,
        })
        return
      }

      const persistedId = typeof data?.summary?.id === "number" ? data.summary.id : null
      if (persistedId === null) {
        setSummarySaveError({
          message: "Database save confirmation ID was not returned. Please retry saving.",
        })
        return
      }

      setSavedSummaryId(persistedId)
      const baseMsg = data?.alreadySaved
        ? t.virtualDoctor.summaryAlreadySaved
        : t.virtualDoctor.summarySavedSuccess
      setSummarySavedMsg(`${baseMsg} (#${persistedId})`)
    } catch {
      setSummarySaveError({
        message:
          voiceLang === "ta"
            ? "சுருக்கத்தைச் சேமிக்கும்போது இணையப் பிழை ஏற்பட்டது. உங்கள் உரை பாதுகாப்பாக உள்ளது; மீண்டும் முயற்சிக்கவும்."
            : "Network error while saving summary. Your text has been preserved; please retry.",
      })
    } finally {
      savingSummaryRef.current = false
      setSavingSummary(false)
    }
  }

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!textInput.trim()) return
    const msg = textInput
    setTextInput("")
    if (!sessionActiveRef.current) {
      sessionActiveRef.current = true
      manualStopRef.current = false
      setSessionActive(true)
    }
    void sendMessageToVirtualDoctor(msg)
  }

  const isListening = voiceState === "LISTENING"
  const isSpeaking = voiceState === "SPEAKING"
  const isThinking = voiceState === "PROCESSING"

  const avatarStatusLabel = isSpeaking
    ? voiceLang === "ta"
      ? "AI மருத்துவர் பேசுகிறார்... (பேச முடிந்ததும் மைக் தானாக திறக்கும்)"
      : "Speaking... (mic will resume automatically)"
    : isListening
      ? voiceLang === "ta"
        ? "தொடர்ந்து கேட்கிறது... இயல்பாகப் பேசுங்கள்"
        : "Listening continuously... speak naturally"
      : isThinking
        ? voiceLang === "ta"
          ? "சிந்திக்கிறது..."
          : "Thinking..."
        : voiceLang === "ta"
          ? "தொடங்கத் தயார்"
          : "Ready to start"

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/"
          breadcrumbLabel={t.nav.virtualDoctor}
          badge={t.virtualDoctor.badge}
          badgeIcon={<Video className="h-3.5 w-3.5" />}
          title={t.virtualDoctor.pageTitle}
          subtitle={t.virtualDoctor.pageSubtitle}
        />

        {/* AI Identity & Safety Notice */}
        <div className="rounded-2xl border border-[#bae6fd] bg-[#f0f9ff]/60 p-4 text-xs text-[#0c4a6e] flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-[#0369a1] shrink-0 mt-0.5" />
          <span>{t.virtualDoctor.aiIdentityNotice}</span>
        </div>

        {emergency && emergency.level !== "none" && (
          <EmergencyAlert emergency={emergency} onDismiss={() => setEmergency(null)} />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 3D Avatar + Continuous Voice Controls */}
          <div className="lg:col-span-7 space-y-4">
            <VirtualDoctorAvatar
              isSpeaking={isSpeaking}
              isListening={isListening}
              expression={expression}
              statusLabel={avatarStatusLabel}
            />

            {/* Live State Indicator + Spoken/Interim Captions */}
            {(captionText || interimTranscript) && (
              <div className="rounded-2xl border border-[#ececec] bg-white p-4 text-sm text-[#17191c] leading-relaxed space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] uppercase tracking-wider text-[#777b86]">
                    {t.virtualDoctor.captionsLabel}
                  </p>
                  <Badge variant="outline" className="text-[11px] bg-[#fafafb]">
                    {voiceState}
                  </Badge>
                </div>
                {captionText && <p>{captionText}</p>}
                {interimTranscript && (
                  <p className="text-xs text-[#777b86] italic border-t border-[#ececec] pt-2">
                    {voiceLang === "ta" ? "நீங்கள் பேசுவது: " : "Hearing: "}
                    &ldquo;{interimTranscript}&rdquo;
                  </p>
                )}
              </div>
            )}

            {/* Controls Bar */}
            <Card className="border border-[#ececec] bg-white rounded-3xl shadow-none">
              <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="vd-lang-select" className="text-xs font-medium text-[#17191c]">
                    {t.virtualDoctor.voiceLanguageLabel}
                  </label>
                  <select
                    id="vd-lang-select"
                    value={voiceLang}
                    onChange={(e) => handleLanguageChange(e.target.value as "en" | "ta")}
                    className="h-9 rounded-full border border-[#ececec] bg-[#fafafb] px-3 text-xs font-medium text-[#17191c]"
                  >
                    <option value="en">English (en-IN)</option>
                    <option value="ta">தமிழ் (ta-IN)</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!sessionActive ? (
                    <Button
                      type="button"
                      onClick={handleStartConsultation}
                      className="bg-[#17191c] text-white rounded-full hover:bg-[#17191c]/90"
                    >
                      <Mic className="h-4 w-4 mr-1.5" />
                      {t.virtualDoctor.startConsultation}
                    </Button>
                  ) : (
                    <>
                      {isListening ? (
                        <Button
                          type="button"
                          onClick={() => {
                            manualStopRef.current = true
                            stopRecognitionInstance()
                            setLifecycleState("IDLE")
                          }}
                          className="bg-amber-600 text-white rounded-full hover:bg-amber-700"
                        >
                          <MicOff className="h-4 w-4 mr-1.5" />
                          {t.virtualDoctor.stopMic}
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          onClick={handleInterruptAndSpeak}
                          disabled={isThinking}
                          className="bg-[#17191c] text-white rounded-full hover:bg-[#17191c]/90"
                        >
                          <Mic className="h-4 w-4 mr-1.5" />
                          {t.virtualDoctor.speakNow}
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={isMuted ? "Unmute voice" : "Mute voice"}
                        onClick={() => {
                          if (!isMuted) stopSpeech()
                          setIsMuted((prev) => !prev)
                        }}
                        className="rounded-full border-[#ececec]"
                      >
                        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </Button>

                      <Button
                        type="button"
                        variant="destructive"
                        onClick={handleEndConsultation}
                        className="rounded-full"
                      >
                        <PhoneOff className="h-4 w-4 mr-1.5" />
                        {t.virtualDoctor.endConsultation}
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {ttsNotice && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{ttsNotice}</span>
              </div>
            )}

            {micError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{micError}</span>
              </div>
            )}
          </div>

          {/* Right: Transcript + Text Input + Consent Summary Storage */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="border border-[#e2e8f0] bg-white rounded-2xl shadow-2xs flex flex-col h-[430px]">
              <CardHeader className="pb-3 border-b border-[#e2e8f0]">
                <CardTitle className="text-base font-serif font-normal text-[#0f172a]">
                  {t.virtualDoctor.transcriptTitle}
                </CardTitle>
                <CardDescription className="text-xs">{t.virtualDoctor.noAudioStoredNote}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
                {turns.length === 0 ? (
                  <p className="text-xs text-[#64748b] text-center py-12">{t.virtualDoctor.emptyTranscript}</p>
                ) : (
                  turns.map((turn) => (
                    <div
                      key={turn.id}
                      className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        turn.role === "user"
                          ? "bg-[#0369a1] text-white ml-8"
                          : "bg-[#f8fafc] border border-[#e2e8f0] text-[#0f172a] mr-6"
                      }`}
                    >
                      {turn.text}
                    </div>
                  ))
                )}
                {isThinking && (
                  <div className="flex items-center gap-2 text-xs text-[#64748b]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0369a1]" />
                    {t.common.loading}
                  </div>
                )}
              </CardContent>
              <form onSubmit={handleTextSubmit} className="p-3 border-t border-[#e2e8f0] flex gap-2">
                <Input
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder={t.virtualDoctor.typeFallbackPlaceholder}
                  disabled={isThinking}
                  className="rounded-full text-xs border-[#cbd5e1]"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={isThinking || !textInput.trim()}
                  aria-label="Send message"
                  className="rounded-full bg-[#0369a1] hover:bg-[#0284c7] text-white shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </Card>

            {/* Consent-Based Summary Storage */}
            {summaryDraft !== null && (
              <Card className="border border-[#ececec] bg-[#fafafb] rounded-3xl shadow-none">
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-base font-serif font-normal text-[#17191c]">
                      {t.virtualDoctor.summaryTitle}
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className={
                        savedSummaryId !== null
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800 text-[11px]"
                          : "border-amber-300 bg-amber-50 text-amber-900 text-[11px]"
                      }
                    >
                      {savedSummaryId !== null
                        ? `${t.virtualDoctor.savedBadge} #${savedSummaryId}`
                        : t.virtualDoctor.draftNotSavedBadge}
                    </Badge>
                  </div>
                  {savedSummaryId === null && (
                    <CardDescription className="text-xs">
                      {t.virtualDoctor.summaryReviewHint}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <textarea
                    value={summaryDraft}
                    onChange={(e) => setSummaryDraft(e.target.value)}
                    readOnly={savedSummaryId !== null}
                    rows={5}
                    aria-label={t.virtualDoctor.summaryTitle}
                    className="w-full whitespace-pre-wrap text-[#17191c] bg-white rounded-2xl border border-[#ececec] p-3 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#17191c]/20"
                  />
                  {user ? (
                    <>
                      <label className="flex items-start gap-2 text-[#17191c] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consentChecked}
                          disabled={savedSummaryId !== null || savingSummary}
                          onChange={(e) => {
                            setConsentChecked(e.target.checked)
                            if (summarySaveError && e.target.checked) {
                              setSummarySaveError(null)
                            }
                          }}
                          className="mt-0.5"
                        />
                        <span>{t.virtualDoctor.consentCheckboxLabel}</span>
                      </label>
                      <Button
                        type="button"
                        disabled={
                          !consentChecked ||
                          savingSummary ||
                          savedSummaryId !== null ||
                          summaryDraft.trim().length < 10
                        }
                        onClick={handleSaveSummary}
                        className="w-full bg-[#17191c] text-white rounded-full disabled:opacity-60"
                      >
                        {savingSummary ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        {savingSummary
                          ? t.records.savingButton
                          : savedSummaryId !== null
                            ? `${t.virtualDoctor.savedBadge} (#${savedSummaryId})`
                            : summarySaveError
                              ? t.virtualDoctor.retrySaveButton
                              : t.virtualDoctor.saveSummaryButton}
                      </Button>
                      {summarySaveError && (
                        <div
                          role="alert"
                          className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 space-y-1.5"
                        >
                          {summarySaveError.isMigrationMissing && (
                            <p className="font-semibold flex items-center gap-1.5">
                              <AlertTriangle className="h-4 w-4 shrink-0" />
                              {t.virtualDoctor.migrationRequiredTitle}
                            </p>
                          )}
                          <p className="flex items-start gap-1.5">
                            {!summarySaveError.isMigrationMissing && (
                              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                            )}
                            <span>{summarySaveError.message}</span>
                          </p>
                          <p className="text-[11px] text-red-800/90">
                            {t.virtualDoctor.summaryPreservedHint}
                          </p>
                        </div>
                      )}
                      {summarySavedMsg && savedSummaryId !== null && (
                        <p
                          role="status"
                          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900 flex items-center gap-1.5"
                        >
                          <CheckCircle className="h-4 w-4 shrink-0" />
                          <span>{summarySavedMsg}</span>
                        </p>
                      )}
                    </>
                  ) : (
                    <Link href="/auth?next=/ai-video-consultation">
                      <Button variant="outline" className="w-full rounded-full border-[#17191c] text-[#17191c]">
                        {t.dashboard.goToSignIn}
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <MedicalDisclaimer />
      </main>
    </div>
  )
}
