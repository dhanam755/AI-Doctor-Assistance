import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  selectBestSpeechVoice,
  shouldAutoRestartRecognition,
  waitForSpeechVoices,
} from "../lib/voice-conversation.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

function readFile(rel) {
  return fs.readFileSync(path.join(rootDir, rel), "utf8")
}

test("navbar enforces single-line alignment and hospital cards prevent button overflow", () => {
  const navbar = readFile("components/navbar.tsx")
  assert.match(navbar, /whitespace-nowrap shrink-0/)
  assert.match(navbar, /hidden xl:flex/)
  assert.doesNotMatch(navbar, /initial=\{\{\s*y:\s*-100/)

  const doctors = readFile("app/doctors/page.tsx")
  assert.match(doctors, /overflow-hidden h-full/)
  assert.match(doctors, /flex flex-col gap-2 pt-2/)
  assert.match(doctors, /w-full min-w-0/)
})

test("full-screen cartoon Capybara loading screens and 800ms route delay are completely removed", () => {
  const template = readFile("app/template.tsx")
  assert.doesNotMatch(template, /capybara/i)
  assert.doesNotMatch(template, /Waddling/i)
  assert.doesNotMatch(template, /setTimeout/)

  const loading = readFile("app/loading.tsx")
  assert.doesNotMatch(loading, /capybara/i)
})

test("voice conversation state machine selects Tamil/English TTS voices honestly and guards auto-restart", () => {
  const withTamil = selectBestSpeechVoice(
    [
      { name: "Microsoft Heera", lang: "en-IN", default: true },
      { name: "Microsoft Valluvar", lang: "ta-IN" },
    ],
    "ta",
  )
  assert.equal(withTamil.hasNativeVoice, true)
  assert.equal(withTamil.voice?.lang, "ta-IN")
  assert.equal(withTamil.fallbackNotice, null)

  const withoutTamil = selectBestSpeechVoice(
    [{ name: "Microsoft Zira", lang: "en-US", default: true }],
    "ta",
  )
  assert.equal(withoutTamil.hasNativeVoice, false)
  assert.equal(withoutTamil.voice, null)
  assert.equal(withoutTamil.fallbackNotice, null)

  // Prefers neural ta-IN over standard ta-IN and supports ta_IN / ta-SG
  const neuralRanked = selectBestSpeechVoice(
    [
      { name: "Tamil Singapore", lang: "ta-SG" },
      { name: "Microsoft Valluvar", lang: "ta_IN" },
      { name: "Microsoft Pallavi Online (Natural) - Tamil (India)", lang: "ta-IN" },
    ],
    "ta",
  )
  assert.equal(neuralRanked.hasNativeVoice, true)
  assert.match(neuralRanked.voice?.name || "", /Pallavi/)

  const englishVoice = selectBestSpeechVoice(
    [
      { name: "Microsoft Zira", lang: "en-US" },
      { name: "Microsoft Heera", lang: "en-IN" },
    ],
    "en",
  )
  assert.equal(englishVoice.hasNativeVoice, true)
  assert.equal(englishVoice.voice?.lang, "en-IN")

  // Auto-restart guards: ONLY during active LISTENING without permission denial or manual stop
  assert.equal(
    shouldAutoRestartRecognition({
      sessionActive: true,
      voiceState: "LISTENING",
      permissionDenied: false,
      manualStop: false,
    }),
    true,
  )
  assert.equal(
    shouldAutoRestartRecognition({
      sessionActive: true,
      voiceState: "SPEAKING",
      permissionDenied: false,
      manualStop: false,
    }),
    false,
  )
  assert.equal(
    shouldAutoRestartRecognition({
      sessionActive: true,
      voiceState: "PROCESSING",
      permissionDenied: false,
      manualStop: false,
    }),
    false,
  )
  assert.equal(
    shouldAutoRestartRecognition({
      sessionActive: false,
      voiceState: "LISTENING",
      permissionDenied: false,
      manualStop: true,
    }),
    false,
  )
  assert.equal(
    shouldAutoRestartRecognition({
      sessionActive: true,
      voiceState: "LISTENING",
      permissionDenied: true,
      manualStop: false,
    }),
    false,
  )
})

test("AI Virtual Doctor page configures continuous listening, interim results, voiceschanged, and backend Tamil TTS fallback", () => {
  const src = readFile("app/ai-video-consultation/page.tsx")
  assert.match(src, /rec\.continuous = true/)
  assert.match(src, /rec\.interimResults = true/)
  assert.match(src, /resumeListeningIfActive/)
  assert.match(src, /selectBestSpeechVoice/)
  assert.match(src, /waitForSpeechVoices/)
  assert.match(src, /shouldAutoRestartRecognition/)
  assert.match(src, /SILENCE_SUBMIT_MS/)
  assert.match(src, /fetch\("\/api\/tts\/"/)
  assert.match(src, /new Audio\(objectUrl\)/)
})

test("waitForSpeechVoices awaits voiceschanged before concluding no voices exist", async () => {
  let listeners = []
  let voices = []
  const fakeSynth = {
    getVoices: () => voices,
    addEventListener: (_type, fn) => listeners.push(fn),
    removeEventListener: (_type, fn) => {
      listeners = listeners.filter((l) => l !== fn)
    },
  }

  const promise = waitForSpeechVoices(fakeSynth, 500)
  setTimeout(() => {
    voices = [{ name: "Microsoft Pallavi", lang: "ta-IN" }]
    listeners.forEach((fn) => fn(new Event("voiceschanged")))
  }, 25)

  const loaded = await promise
  assert.equal(loaded.length, 1)
  assert.equal(loaded[0].lang, "ta-IN")
})
