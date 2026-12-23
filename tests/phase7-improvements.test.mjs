import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  formatVoiceErrorMessage,
  mergeTranscriptChunk,
  SUPPORTED_VOICE_LANGUAGES,
} from "../lib/voice-transcript.ts"
import { detectEmergency } from "../lib/emergency-detector.ts"
import {
  filterTamilNaduHospitals,
  TAMIL_NADU_HOSPITALS,
} from "../lib/tamil-nadu-hospitals.ts"
import {
  maskContactNumber,
  normalizeIndianContactNumber,
  validateAppointmentRequest,
} from "../lib/appointment-validation.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

test("Tamil (ta-IN) and English (en-IN) voice helpers preserve text and prevent duplicates", () => {
  assert.deepEqual(
    SUPPORTED_VOICE_LANGUAGES.map((l) => l.code),
    ["ta-IN", "en-IN"],
  )

  // Tamil transcript preservation & deduplication
  assert.equal(mergeTranscriptChunk("", "எனக்கு காய்ச்சல் உள்ளது"), "எனக்கு காய்ச்சல் உள்ளது")
  assert.equal(
    mergeTranscriptChunk("எனக்கு காய்ச்சல் உள்ளது", "எனக்கு காய்ச்சல் உள்ளது"),
    "எனக்கு காய்ச்சல் உள்ளது",
  )
  assert.equal(
    mergeTranscriptChunk("எனக்கு காய்ச்சல்", "காய்ச்சல் மற்றும் தலைவலி"),
    "எனக்கு காய்ச்சல் மற்றும் தலைவலி",
  )

  // English deduplication
  assert.equal(
    mergeTranscriptChunk("I have mild fever", "mild fever and sore throat"),
    "I have mild fever and sore throat",
  )

  // Unsupported Tamil error guidance
  assert.match(formatVoiceErrorMessage("language-not-supported", "ta-IN"), /Tamil \(ta-IN\)/i)
})

test("Tamil emergency symptoms trigger deterministic critical alert before AI", () => {
  const res = detectEmergency("எனக்கு நெஞ்சு வலி மற்றும் மூச்சுத் திணறல் உள்ளது")
  assert.equal(res.level, "critical")
  assert.match(res.message, /\b112\b/)
})

test("Tamil Nadu hospital directory filters by city and specialty with zero Kolkata listings", () => {
  assert.ok(TAMIL_NADU_HOSPITALS.length >= 12)
  for (const h of TAMIL_NADU_HOSPITALS) {
    assert.equal(h.state, "Tamil Nadu")
    assert.doesNotMatch(h.city, /Kolkata/i)
    assert.match(h.officialWebsite, /^https:\/\//)
  }

  const chennai = filterTamilNaduHospitals({ city: "Chennai" })
  assert.ok(chennai.length >= 4)
  assert.ok(chennai.every((h) => h.city === "Chennai"))

  const maduraiEye = filterTamilNaduHospitals({ city: "Madurai", specialty: "Ophthalmology" })
  assert.ok(maduraiEye.some((h) => /Aravind Eye/i.test(h.name)))

  const coimbatore = filterTamilNaduHospitals({ city: "Coimbatore" })
  assert.ok(coimbatore.length >= 2)
})

test("appointment validation enforces phone, future date, required fields, and masks PII", () => {
  assert.equal(normalizeIndianContactNumber("+91 98765-43210"), "9876543210")
  assert.equal(normalizeIndianContactNumber("12345"), null)
  assert.equal(maskContactNumber("9876543210"), "******3210")

  const ok = validateAppointmentRequest(
    {
      patientName: "Karthik Subramanian",
      contactNumber: "9876543210",
      hospitalName: "Apollo Hospitals, Greams Road",
      hospitalCity: "Chennai",
      doctorName: "Hospital Specialty Desk (Assigned by Hospital)",
      specialty: "Cardiology",
      preferredDate: "2026-12-20",
      preferredTime: "10:30",
      reason: "Routine blood pressure follow-up",
    },
    "2026-12-06",
  )
  assert.equal(ok.ok, true)

  const pastDate = validateAppointmentRequest(
    {
      patientName: "Karthik",
      contactNumber: "9876543210",
      hospitalName: "PSG Hospitals",
      hospitalCity: "Coimbatore",
      doctorName: "Specialty Desk",
      specialty: "General Medicine",
      preferredDate: "2025-01-01",
      preferredTime: "10:00",
      reason: "Checkup",
    },
    "2026-12-06",
  )
  assert.equal(pastDate.ok, false)

  const badPhone = validateAppointmentRequest(
    {
      patientName: "Karthik",
      contactNumber: "1111111111",
      hospitalName: "PSG Hospitals",
      hospitalCity: "Coimbatore",
      doctorName: "Specialty Desk",
      specialty: "General Medicine",
      preferredDate: "2026-12-20",
      preferredTime: "10:00",
      reason: "Checkup",
    },
    "2026-12-06",
  )
  assert.equal(badPhone.ok, false)
})

test("homepage and navbar remove greeting preloader, personal branding, external Unsplash photos, and /privacy", () => {
  const home = fs.readFileSync(path.join(rootDir, "app/page.tsx"), "utf8")
  assert.doesNotMatch(home, /WordsPreloader/)
  assert.doesNotMatch(home, /StaggeredGrid/)
  assert.doesNotMatch(home, /Vanakkam|வணக்கம்/i)
  assert.doesNotMatch(home, /github\.com|linkedin\.com/i)
  assert.doesNotMatch(home, /Ashish/i)

  const navbar = fs.readFileSync(path.join(rootDir, "components/navbar.tsx"), "utf8")
  assert.doesNotMatch(navbar, /unsplash\.com/)
  assert.doesNotMatch(navbar, /ImageRevealList/)
  assert.doesNotMatch(navbar, /\/privacy/)

  assert.equal(fs.existsSync(path.join(rootDir, "app/privacy")), false)

  const medicines = fs.readFileSync(path.join(rootDir, "app/medicines/page.tsx"), "utf8")
  assert.doesNotMatch(medicines, /Rotate 90°/)
  assert.doesNotMatch(medicines, /Retry OCR/)
  assert.doesNotMatch(medicines, /tesseract\.js/)
  assert.match(medicines, /PharmacyAvailabilityPanel/)
})
