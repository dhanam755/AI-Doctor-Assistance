export type VoiceConversationState = "IDLE" | "LISTENING" | "PROCESSING" | "SPEAKING"

export interface SpeechVoiceLike {
  name: string
  lang: string
  default?: boolean
  localService?: boolean
}

export interface VoiceSelectionResult<T extends SpeechVoiceLike = SpeechVoiceLike> {
  voice: T | null
  hasNativeVoice: boolean
  fallbackNotice: string | null
}

const TAMIL_VOICE_NAME_RE = /\btamil\b|தமிழ்|pallavi|valluvar|saranya/i

function normalizeLangTag(lang: string): string {
  return (lang || "").trim().replace(/_/g, "-").toLowerCase()
}

export function isTamilVoice(voice: SpeechVoiceLike): boolean {
  const lang = normalizeLangTag(voice.lang)
  if (lang === "ta" || lang.startsWith("ta-")) {
    return true
  }
  return TAMIL_VOICE_NAME_RE.test(voice.name || "")
}

export function scoreTamilVoice(voice: SpeechVoiceLike): number {
  if (!isTamilVoice(voice)) return 0
  const lang = normalizeLangTag(voice.lang)
  const name = (voice.name || "").toLowerCase()
  const isNeural = /neural|natural|online|wavenet|studio/.test(name)

  if (lang === "ta-in") {
    return isNeural ? 100 : 85
  }
  if (lang === "ta" || lang.startsWith("ta-")) {
    return isNeural ? 75 : 65
  }
  return isNeural ? 55 : 45
}

/**
 * Pick the best available browser SpeechSynthesis voice for Tamil or English.
 * Never selects an English voice to read Tamil text.
 */
export function selectBestSpeechVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  language: "en" | "ta",
): VoiceSelectionResult<T> {
  if (!voices || voices.length === 0) {
    return {
      voice: null,
      hasNativeVoice: false,
      fallbackNotice: null,
    }
  }

  if (language === "ta") {
    let bestVoice: T | null = null
    let bestScore = 0
    for (const candidate of voices) {
      const score = scoreTamilVoice(candidate)
      if (score > bestScore) {
        bestScore = score
        bestVoice = candidate
      }
    }

    if (bestVoice) {
      return { voice: bestVoice, hasNativeVoice: true, fallbackNotice: null }
    }

    // Never fall back to an English voice for Tamil text; caller should invoke backend Tamil TTS.
    return {
      voice: null,
      hasNativeVoice: false,
      fallbackNotice: null,
    }
  }

  const enInNeural = voices.find(
    (v) => normalizeLangTag(v.lang) === "en-in" && /neural|natural|online/i.test(v.name || ""),
  )
  if (enInNeural) return { voice: enInNeural, hasNativeVoice: true, fallbackNotice: null }

  const enIn = voices.find((v) => normalizeLangTag(v.lang) === "en-in")
  if (enIn) return { voice: enIn, hasNativeVoice: true, fallbackNotice: null }

  const enDefault = voices.find((v) => normalizeLangTag(v.lang).startsWith("en") && v.default)
  if (enDefault) return { voice: enDefault, hasNativeVoice: true, fallbackNotice: null }

  const anyEn = voices.find((v) => normalizeLangTag(v.lang).startsWith("en"))
  if (anyEn) return { voice: anyEn, hasNativeVoice: true, fallbackNotice: null }

  return { voice: null, hasNativeVoice: false, fallbackNotice: null }
}

export interface SpeechSynthesisLike {
  getVoices: () => SpeechSynthesisVoice[]
  addEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void
  removeEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void
  onvoiceschanged?: ((this: SpeechSynthesis, ev: Event) => unknown) | null
}

/**
 * Dynamically retrieves browser SpeechSynthesis voices, waiting for `voiceschanged`
 * when the browser populates voices asynchronously before deciding Tamil is unavailable.
 */
export function waitForSpeechVoices(
  synth: SpeechSynthesisLike | null | undefined,
  timeoutMs = 1500,
): Promise<SpeechSynthesisVoice[]> {
  if (!synth || typeof synth.getVoices !== "function") {
    return Promise.resolve([])
  }

  const initial = synth.getVoices() || []
  if (initial.length > 0) {
    return Promise.resolve(initial)
  }

  return new Promise((resolve) => {
    let settled = false
    let timer: ReturnType<typeof setTimeout> | null = null

    const finish = () => {
      if (settled) return
      settled = true
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
      synth.removeEventListener?.("voiceschanged", onVoicesChanged)
      resolve(synth.getVoices() || [])
    }

    const onVoicesChanged = () => {
      const updated = synth.getVoices() || []
      if (updated.length > 0) {
        finish()
      }
    }

    synth.addEventListener?.("voiceschanged", onVoicesChanged)
    timer = setTimeout(finish, timeoutMs)
  })
}

export function shouldAutoRestartRecognition(params: {
  sessionActive: boolean
  voiceState: VoiceConversationState
  permissionDenied: boolean
  manualStop: boolean
}): boolean {
  return (
    params.sessionActive &&
    params.voiceState === "LISTENING" &&
    !params.permissionDenied &&
    !params.manualStop
  )
}
