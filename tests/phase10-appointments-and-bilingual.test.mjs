import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  containsTamilScript,
  formatAppointmentStatusLabel,
  getDictionary,
  LANGUAGE_STORAGE_KEY,
  UI_TRANSLATIONS,
} from "../lib/i18n.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

function flattenKeys(obj, prefix = "") {
  const out = {}
  for (const [k, v] of Object.entries(obj)) {
    const keyPath = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.assign(out, flattenKeys(v, keyPath))
    } else {
      out[keyPath] = v
    }
  }
  return out
}

test("translation dictionary completeness: en and ta have 100% identical keys and zero empty strings", () => {
  const enFlat = flattenKeys(UI_TRANSLATIONS.en)
  const taFlat = flattenKeys(UI_TRANSLATIONS.ta)

  const enKeys = Object.keys(enFlat).sort()
  const taKeys = Object.keys(taFlat).sort()
  assert.deepEqual(enKeys, taKeys, "English and Tamil dictionaries must have identical key structures")
  assert.ok(enKeys.length >= 120, `Expected comprehensive dictionary (>=120 keys), got ${enKeys.length}`)

  for (const key of enKeys) {
    assert.equal(typeof enFlat[key], "string", `en.${key} must be a string`)
    assert.ok(enFlat[key].trim().length > 0, `en.${key} must not be empty`)
    assert.equal(typeof taFlat[key], "string", `ta.${key} must be a string`)
    assert.ok(taFlat[key].trim().length > 0, `ta.${key} must not be empty`)
    assert.equal(
      containsTamilScript(taFlat[key]),
      true,
      `ta.${key} ("${taFlat[key]}") should contain Tamil script`,
    )
  }
})

test("English -> Tamil -> English switching preserves dictionary integrity and appointment status labels", () => {
  assert.equal(LANGUAGE_STORAGE_KEY, "ai-doctor-lang")

  const enDict = getDictionary("en")
  const taDict = getDictionary("ta")
  const backToEn = getDictionary("en")
  assert.equal(enDict.nav.appointments, "Appointments")
  assert.equal(taDict.nav.appointments, "முன்பதிவுகள்")
  assert.equal(backToEn.nav.appointments, "Appointments")

  const statuses = ["Pending Confirmation", "Confirmed", "Rejected", "Cancelled", "Completed"]
  for (const status of statuses) {
    const enLabel = formatAppointmentStatusLabel(status, "en")
    const taLabel = formatAppointmentStatusLabel(status, "ta")
    assert.ok(enLabel.length > 0)
    assert.equal(containsTamilScript(taLabel), true, `Tamil status label for "${status}" must include Tamil`)
  }

  // Unknown database status is preserved verbatim without invention
  assert.equal(formatAppointmentStatusLabel("Custom DB Status", "ta"), "Custom DB Status")
})

test("all active pages and core components wire useLanguage() for bilingual rendering", () => {
  const filesRequiringI18n = [
    "app/page.tsx",
    "app/symptoms/page.tsx",
    "app/medicines/page.tsx",
    "app/doctors/page.tsx",
    "app/appointments/page.tsx",
    "components/navbar.tsx",
    "components/pharmacy-links.tsx",
    "components/medical-disclaimer.tsx",
    "components/emergency-alert.tsx",
    "components/voice-input.tsx",
    "components/ai-doc-chat.tsx",
    "components/health-risk-calculator.tsx",
  ]

  for (const rel of filesRequiringI18n) {
    const src = fs.readFileSync(path.join(rootDir, rel), "utf8")
    assert.match(src, /useLanguage\(/, `${rel} must use useLanguage() from LanguageProvider`)
  }
})

test("dedicated /appointments page, navigation links, and HTTP 404/422/503 error handling are wired", () => {
  const aptPage = fs.readFileSync(path.join(rootDir, "app/appointments/page.tsx"), "utf8")
  assert.match(aptPage, /Suspense/)
  assert.match(aptPage, /useSearchParams/)
  assert.match(aptPage, /response\.status === 404/)
  assert.match(aptPage, /response\.status === 422/)
  assert.match(aptPage, /response\.status === 503/)
  assert.match(aptPage, /retryButton/)
  assert.match(aptPage, /patient_initials/)
  assert.match(aptPage, /masked_contact/)
  assert.match(aptPage, /formatAppointmentStatusLabel/)

  const navbar = fs.readFileSync(path.join(rootDir, "components/navbar.tsx"), "utf8")
  assert.match(navbar, /href:\s*"\/appointments"/)

  const doctors = fs.readFileSync(path.join(rootDir, "app/doctors/page.tsx"), "utf8")
  assert.match(doctors, /href="\/appointments"/)
  assert.match(doctors, /\/appointments\?ref=/)

  const apiRoute = fs.readFileSync(path.join(rootDir, "app/api/appointments/route.ts"), "utf8")
  assert.match(apiRoute, /status:\s*422/)
  assert.match(apiRoute, /cache:\s*"no-store"/)
})
