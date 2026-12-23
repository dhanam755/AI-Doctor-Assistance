import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  getEmergencyNumber,
  getMedicalDisclaimer,
  getConditionRelevanceScore,
} from "../lib/utils.ts"
import {
  medicineDatabase,
  searchMedicineByBarcode,
} from "../lib/medicine-database.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

function readAppFile(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), "utf8")
}

test("utils use 112 unified emergency number and deterministic scoring", () => {
  assert.equal(getEmergencyNumber(), "112")
  assert.match(getMedicalDisclaimer(), /\b112\b/)
  assert.match(getMedicalDisclaimer(), /varies by state/i)

  const scoreA = getConditionRelevanceScore(["fever", "cough"], "Common Cold")
  const scoreB = getConditionRelevanceScore(["fever", "cough"], "Common Cold")
  assert.equal(scoreA, scoreB)
})

test("medicine database has no fabricated prices, availability, or unverified Rx/OTC status", () => {
  assert.ok(medicineDatabase.length > 0)
  for (const med of medicineDatabase) {
    assert.equal("price" in med, false, `Unexpected price field on ${med.name}`)
    assert.equal(med.prescriptionStatus, "Not verified", `Unexpected Rx/OTC status on ${med.name}`)
    assert.equal(med.availability, "Not verified", `Unexpected availability on ${med.name}`)
    assert.equal(med.barcode, "", `Unexpected unverified barcode on ${med.name}`)
  }

  assert.equal(searchMedicineByBarcode(""), null)
  assert.equal(searchMedicineByBarcode("   "), null)
})

test("active API routes integrate emergency detection and omit fabricated probabilities", () => {
  const analyzeRoute = readAppFile("app/api/analyze-symptoms/route.ts")
  assert.match(analyzeRoute, /detectEmergency/)
  assert.match(analyzeRoute, /emergency\.level === "critical"/)
  assert.match(analyzeRoute, /\b112\b/)
  assert.doesNotMatch(analyzeRoute, /probability\s*:/)
  assert.doesNotMatch(analyzeRoute, /probability\s*\+=/)

  const chatRoute = readAppFile("app/api/chat-doctor/route.ts")
  assert.match(chatRoute, /detectEmergency/)
  assert.match(chatRoute, /emergency\.level === "critical"/)
  assert.match(chatRoute, /\b112\b/)
  assert.doesNotMatch(chatRoute, /chew one tablet/i)
  assert.doesNotMatch(chatRoute, /Disprin/i)
})

test("active frontend pages integrate EmergencyAlert and remove fake data", () => {
  const symptomsPage = readAppFile("app/symptoms/page.tsx")
  assert.match(symptomsPage, /EmergencyAlert/)
  assert.match(symptomsPage, /detectEmergency/)
  assert.doesNotMatch(symptomsPage, /% match/)
  assert.doesNotMatch(symptomsPage, /probability:\s*\d+/)

  const chatComponent = readAppFile("components/ai-doc-chat.tsx")
  assert.match(chatComponent, /EmergencyAlert/)
  assert.match(chatComponent, /detectEmergency/)

  const riskCalc = readAppFile("components/health-risk-calculator.tsx")
  assert.doesNotMatch(riskCalc, /Math\.random/)
  assert.match(riskCalc, /Educational Wellness Estimate/i)
  assert.match(riskCalc, /not clinically validated/i)

  const medicinesPage = readAppFile("app/medicines/page.tsx")
  assert.doesNotMatch(medicinesPage, /selectedMedicine\.price/)
  assert.doesNotMatch(medicinesPage, />4\.5</)
  assert.doesNotMatch(medicinesPage, /LiveCameraScanner/)
  assert.equal(fs.existsSync(path.join(rootDir, "components/live-camera-scanner.tsx")), false)
  assert.equal(fs.existsSync(path.join(rootDir, "components/camera-scanner.tsx")), false)

  const doctorsPage = readAppFile("app/doctors/page.tsx")
  assert.doesNotMatch(doctorsPage, /generateMockDoctors/)
  assert.doesNotMatch(doctorsPage, /\+91987654/)
  assert.doesNotMatch(doctorsPage, /\+9133/)
  assert.doesNotMatch(doctorsPage, /booking-coming-soon/)
})
