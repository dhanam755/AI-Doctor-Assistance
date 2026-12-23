"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Mic, MicOff, Trash2, AlertTriangle, Check } from "lucide-react"
import {
  formatVoiceErrorMessage,
  mergeTranscriptChunk,
  SUPPORTED_VOICE_LANGUAGES,
  type SupportedVoiceLanguage,
} from "@/lib/voice-transcript"
import { useLanguage } from "@/components/language-provider"

interface VoiceInputProps {
  onTranscript: (text: string) => void
  isRecording: boolean
  onRecordingChange: (recording: boolean) => void
  initialText?: string
  onApplyAndClose?: (text: string) => void
}

interface SpeechRecognitionEventLike {
  resultIndex: number
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEventLike {
  error: string
}

interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  maxAlternatives?: number
  onstart: (() => void) | null
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

interface SpeechRecognitionWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike
  webkitSpeechRecognition?: new () => SpeechRecognitionLike
}

const MAX_CONTINUOUS_SESSION_MS = 5 * 60 * 1000 // 5 minutes safety limit
const RESTART_DELAY_MS = 250

export function VoiceInput({
  onTranscript,
  isRecording,
  onRecordingChange,
  initialText = "",
  onApplyAndClose,
}: VoiceInputProps) {
  const { t } = useLanguage()
  const [isSupported, setIsSupported] = useState(true)
  const [lang, setLang] = useState<SupportedVoiceLanguage>("ta-IN")
  const [capturedText, setCapturedText] = useState(initialText)
  const [interimText, setInterimText] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string>("")

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const keepListeningRef = useRef(false)
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const sessionStartRef = useRef<number>(0)
  const capturedRef = useRef<string>(initialText)
  capturedRef.current = capturedText

  const clearRestartTimer = () => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current)
      restartTimerRef.current = null
    }
  }

  const stopSession = useCallback(() => {
    keepListeningRef.current = false
    clearRestartTimer()
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // ignore if already stopped
      }
      recognitionRef.current = null
    }
    setInterimText("")
    setStatusMessage("")
    onRecordingChange(false)
  }, [onRecordingChange])

  useEffect(() => {
    if (typeof window === "undefined") return
    const speechWindow = window as SpeechRecognitionWindow
    const supported = Boolean(speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition)
    setIsSupported(supported)

    return () => {
      keepListeningRef.current = false
      clearRestartTimer()
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch {
          // ignore on unmount
        }
        recognitionRef.current = null
      }
    }
  }, [])

  const startRecognitionInstance = useCallback(
    (activeLang: SupportedVoiceLanguage) => {
      const speechWindow = window as SpeechRecognitionWindow
      const SpeechRecognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition
      if (!SpeechRecognition) {
        setIsSupported(false)
        keepListeningRef.current = false
        onRecordingChange(false)
        return
      }

      try {
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = activeLang
        recognition.maxAlternatives = 1

        recognition.onstart = () => {
          onRecordingChange(true)
          setStatusMessage(
            activeLang === "ta-IN"
              ? "Listening in Tamil (தமிழ்)... Speak continuously and click Stop when done."
              : "Listening in English (India)... Speak continuously and click Stop when done.",
          )
        }

        recognition.onresult = (event: SpeechRecognitionEventLike) => {
          let finalChunk = ""
          let interimChunk = ""

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i]
            const text = result?.[0]?.transcript || ""
            if (result?.isFinal) {
              finalChunk = mergeTranscriptChunk(finalChunk, text)
            } else {
              interimChunk += `${text} `
            }
          }

          setInterimText(interimChunk.trim())

          if (finalChunk.trim()) {
            const merged = mergeTranscriptChunk(capturedRef.current, finalChunk)
            capturedRef.current = merged
            setCapturedText(merged)
            setInterimText("")
            setErrorMessage(null)
            onTranscript(merged)
          }
        }

        recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
          const code = event.error || "unknown"
          if (code === "no-speech" && keepListeningRef.current) {
            // Brief silence should not kill the continuous session or lose text
            setStatusMessage("Silence detected — still listening. Speak or click Stop.")
            return
          }

          setErrorMessage(formatVoiceErrorMessage(code, activeLang))
          setInterimText("")

          // Fatal permission/hardware/unsupported-language errors stop auto-restart
          if (
            code === "not-allowed" ||
            code === "service-not-allowed" ||
            code === "audio-capture" ||
            code === "language-not-supported" ||
            code === "aborted"
          ) {
            keepListeningRef.current = false
            clearRestartTimer()
            onRecordingChange(false)
          }
        }

        recognition.onend = () => {
          recognitionRef.current = null
          setInterimText("")

          const elapsed = Date.now() - sessionStartRef.current
          if (keepListeningRef.current && elapsed < MAX_CONTINUOUS_SESSION_MS) {
            // Browser speech engines frequently end after short pauses; auto-resume smoothly
            clearRestartTimer()
            restartTimerRef.current = setTimeout(() => {
              if (keepListeningRef.current) {
                startRecognitionInstance(activeLang)
              }
            }, RESTART_DELAY_MS)
          } else {
            keepListeningRef.current = false
            setStatusMessage("")
            onRecordingChange(false)
          }
        }

        recognitionRef.current = recognition
        recognition.start()
      } catch (err) {
        console.error("Failed to start speech recognition:", err)
        keepListeningRef.current = false
        setErrorMessage(
          "Unable to start speech recognition on this device. Your text is preserved; please type manually.",
        )
        onRecordingChange(false)
      }
    },
    [onRecordingChange, onTranscript],
  )

  const handleStart = () => {
    setErrorMessage(null)
    keepListeningRef.current = true
    sessionStartRef.current = Date.now()
    startRecognitionInstance(lang)
  }

  const handleClear = () => {
    capturedRef.current = ""
    setCapturedText("")
    setInterimText("")
    setErrorMessage(null)
    onTranscript("")
  }

  if (!isSupported) {
    return (
      <div className="text-center py-6 px-4 space-y-2">
        <AlertTriangle className="h-6 w-6 text-amber-600 mx-auto" />
        <p className="text-sm font-medium text-[#17191c]">{t.components.voiceInput.unsupportedTitle}</p>
        <p className="text-xs text-[#777b86]">
          Please type your symptoms directly in Tamil or English in the text box. Web Speech API is supported in Chrome
          and Edge.
        </p>
      </div>
    )
  }

  return (
    <div className="py-4 flex flex-col items-center space-y-4">
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2">
        <label htmlFor="voice-language-select" className="text-xs font-medium text-[#17191c]">
          {t.components.voiceInput.languageLabel}
        </label>
        <select
          id="voice-language-select"
          value={lang}
          onChange={(e) => setLang(e.target.value as SupportedVoiceLanguage)}
          disabled={isRecording}
          className="px-3 py-2 bg-[#fafafb] border border-[#ececec] rounded-lg text-sm font-medium text-[#17191c] outline-none focus:ring-2 focus:ring-[#17191c]/20 disabled:opacity-50"
        >
          {SUPPORTED_VOICE_LANGUAGES.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.nativeLabel}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Button
          type="button"
          onClick={handleStart}
          disabled={isRecording}
          aria-label="Start voice recording"
          className="bg-[#17191c] text-white hover:bg-[#17191c]/90"
        >
          <Mic className="h-4 w-4 mr-2" />
          {t.components.voiceInput.startListening}
        </Button>
        <Button
          type="button"
          onClick={stopSession}
          disabled={!isRecording}
          variant="destructive"
          aria-label="Stop voice recording"
        >
          <MicOff className="h-4 w-4 mr-2" />
          {t.components.voiceInput.stopListening}
        </Button>
        <Button
          type="button"
          onClick={handleClear}
          variant="outline"
          disabled={!capturedText && !interimText}
          aria-label="Clear voice transcript"
          className="bg-transparent"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          {t.components.voiceInput.clearTranscript}
        </Button>
      </div>

      {statusMessage && (
        <p className="text-xs text-[#17191c] font-medium text-center">{statusMessage}</p>
      )}

      <div className="w-full rounded-xl border border-[#ececec] bg-[#fafafb] p-3 text-left min-h-[84px] space-y-1.5">
        <p className="text-[11px] uppercase tracking-wider text-[#777b86]">
          Recognized Text ({lang === "ta-IN" ? "தமிழ்" : "English"})
        </p>
        {capturedText ? (
          <p className="text-sm text-[#17191c] whitespace-pre-wrap">{capturedText}</p>
        ) : (
          <p className="text-xs text-[#777b86]">
            {lang === "ta-IN"
              ? "உங்கள் அறிகுறிகளை தமிழில் பேசுங்கள் — உரை இங்கே தோன்றும்."
              : "Tap Start and describe your symptoms — captured text appears here."}
          </p>
        )}
        {interimText && (
          <p className="text-xs text-[#777b86] italic border-t border-[#ececec] pt-1">
            Hearing: &ldquo;{interimText}&rdquo;
          </p>
        )}
      </div>

      {errorMessage && (
        <div className="w-full bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-3 text-xs text-left">
          {errorMessage}
        </div>
      )}

      {onApplyAndClose && (
        <Button
          type="button"
          onClick={() => {
            stopSession()
            onApplyAndClose(capturedRef.current)
          }}
          disabled={!capturedText.trim()}
          className="w-full bg-[#17191c] text-white hover:bg-[#17191c]/90"
        >
          <Check className="h-4 w-4 mr-2" />
          {t.components.voiceInput.useTranscript}
        </Button>
      )}
    </div>
  )
}
