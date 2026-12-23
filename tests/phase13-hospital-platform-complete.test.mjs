import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

function readFile(rel) {
  return fs.readFileSync(path.join(rootDir, rel), "utf8")
}

test("Phase 5 AI Virtual Doctor 3D Three.js avatar, voice route, emergency gate, and consent storage are wired", () => {
  const avatar = readFile("components/virtual-doctor-avatar.tsx")
  assert.match(avatar, /window\.THREE/)
  assert.match(avatar, /WebGLRenderer/)
  assert.match(avatar, /isBlinking/)
  assert.match(avatar, /lipOpen/)
  assert.match(avatar, /renderer\.dispose\(\)/)

  const vdPage = readFile("app/ai-video-consultation/page.tsx")
  assert.match(vdPage, /VirtualDoctorAvatar/)
  assert.match(vdPage, /useLanguage\(/)
  assert.match(vdPage, /detectEmergency/)
  assert.match(vdPage, /speechSynthesis/)
  assert.match(vdPage, /ta-IN/)
  assert.match(vdPage, /en-IN/)
  assert.match(vdPage, /consentChecked/)

  const vdApi = readFile("app/api/virtual-doctor/route.ts")
  const emergIdx = vdApi.indexOf("detectEmergency(rawMessage)")
  const aiIdx = vdApi.lastIndexOf("generateWithTimeoutAndFallback")
  assert.ok(emergIdx > 0 && aiIdx > emergIdx, "Virtual Doctor must run emergency detection before Gemini AI")
  assert.match(vdApi, /consentGranted !== true/)
})

test("Phases 4, 6, 7 pages exist, use bilingual i18n, and maintain safety boundaries", () => {
  const pages = [
    "app/doctor-portal/page.tsx",
    "app/teleconsultation/page.tsx",
    "app/journey/page.tsx",
    "app/discharge-summary/page.tsx",
  ]
  for (const rel of pages) {
    const src = readFile(rel)
    assert.match(src, /useLanguage\(/, `${rel} must be bilingual via useLanguage()`)
  }

  const tele = readFile("app/teleconsultation/page.tsx")
  assert.match(tele, /separationTitle/)
  assert.doesNotMatch(tele, /new RTCPeerConnection|mockCall|fakeVideoStream/i)

  const discharge = readFile("app/discharge-summary/page.tsx")
  assert.match(discharge, /clinician_approved/)
  assert.match(discharge, /draftOnlyWarning/)
})
