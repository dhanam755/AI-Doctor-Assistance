/**
 * Pure helpers for Tamil (ta-IN) and English (en-IN) continuous voice transcription.
 * Prevents duplicate transcript chunks and preserves the user's original language text
 * without silently translating or altering reported symptoms.
 */

export type SupportedVoiceLanguage = "ta-IN" | "en-IN"

export interface VoiceLanguageOption {
  code: SupportedVoiceLanguage
  label: string
  nativeLabel: string
}

export const SUPPORTED_VOICE_LANGUAGES: VoiceLanguageOption[] = [
  { code: "ta-IN", label: "Tamil (India)", nativeLabel: "தமிழ் (Tamil)" },
  { code: "en-IN", label: "English (India)", nativeLabel: "English (India)" },
]

/**
 * Append a newly finalized speech segment onto existing accumulated text
 * while preventing duplicate consecutive phrases or overlapping tail repeats
 * (common when Web Speech API restarts after a brief pause on mobile/desktop).
 */
export function mergeTranscriptChunk(existing: string, incoming: string): string {
  const cleanExisting = existing.replace(/\s+/g, " ").trim()
  const cleanIncoming = incoming.replace(/\s+/g, " ").trim()

  if (!cleanIncoming) return cleanExisting
  if (!cleanExisting) return cleanIncoming

  // Exact duplicate of the full text or trailing segment
  if (
    cleanExisting === cleanIncoming ||
    cleanExisting.endsWith(cleanIncoming)
  ) {
    return cleanExisting
  }

  // If the incoming chunk already starts with the entire existing buffer, prefer the fuller chunk
  if (cleanIncoming.startsWith(cleanExisting)) {
    return cleanIncoming
  }

  // Word-level overlap check (up to 6 trailing words)
  const existingWords = cleanExisting.split(" ")
  const incomingWords = cleanIncoming.split(" ")
  const maxOverlap = Math.min(6, existingWords.length, incomingWords.length)

  for (let overlap = maxOverlap; overlap >= 1; overlap--) {
    const tail = existingWords.slice(-overlap).join(" ").toLowerCase()
    const head = incomingWords.slice(0, overlap).join(" ").toLowerCase()
    if (tail === head) {
      const remainder = incomingWords.slice(overlap).join(" ")
      return remainder ? `${cleanExisting} ${remainder}` : cleanExisting
    }
  }

  return `${cleanExisting} ${cleanIncoming}`
}

export function formatVoiceErrorMessage(errorCode: string, lang: SupportedVoiceLanguage): string {
  switch (errorCode) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was denied. Allow microphone access in browser settings or type your symptoms manually below."
    case "audio-capture":
      return "No microphone was detected on this device. Please type your symptoms manually."
    case "language-not-supported":
      return lang === "ta-IN"
        ? "Your browser does not support Tamil (ta-IN) speech recognition. Please type your Tamil symptoms manually in the text box."
        : "Selected speech recognition language is not supported in this browser. Please type your symptoms manually."
    case "no-speech":
      return "No speech detected yet — still listening. Speak clearly or click Stop when finished."
    case "network":
      return "Speech recognition network error. Your already-captured text has been preserved; you can retry or type manually."
    case "aborted":
      return "Voice session stopped."
    default:
      return "Speech recognition paused due to a browser error. Your captured text has been preserved."
  }
}
