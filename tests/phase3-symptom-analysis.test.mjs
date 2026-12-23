import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  buildStructuredSymptomAssessment,
  formatDurationLabel,
  validateStructuredSymptomPayload,
} from "../lib/symptom-analysis.ts"
import { detectEmergency } from "../lib/emergency-detector.ts"
import { formatAiFailureStatus, generateWithTimeoutAndFallback } from "../lib/ai-provider.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

test("duration input supports hours, days, weeks and escalates prolonged symptoms", () => {
  const res = validateStructuredSymptomPayload({
    symptoms: "persistent cough",
    duration: { value: 2, unit: "weeks" },
  })
  assert.equal(res.ok, true)
  if (!res.ok) return

  assert.equal(formatDurationLabel(res.data.duration), "2 weeks")
  const emergency = detectEmergency(res.data.combinedEmergencyText)
  const assessment = buildStructuredSymptomAssessment(res.data, emergency)

  assert.equal(assessment.reportedFacts.duration, "2 weeks")
  assert.equal(assessment.suggestedUrgency, "moderate")
  assert.ok(assessment.careGuidance.some((g) => /2 weeks/i.test(g)))

  // Flat duration fields also supported
  const flatRes = validateStructuredSymptomPayload({
    symptoms: "sore throat",
    durationValue: 12,
    durationUnit: "hours",
  })
  assert.equal(flatRes.ok, true)
  if (flatRes.ok) {
    assert.equal(formatDurationLabel(flatRes.data.duration), "12 hours")
  }
})

test("severity input captures mild, moderate, and severe and escalates severe", () => {
  const res = validateStructuredSymptomPayload({
    symptoms: "headache",
    severity: "severe",
  })
  assert.equal(res.ok, true)
  if (!res.ok) return

  const emergency = detectEmergency(res.data.combinedEmergencyText)
  const assessment = buildStructuredSymptomAssessment(res.data, emergency)
  assert.equal(assessment.reportedFacts.severity, "severe")
  assert.equal(assessment.suggestedUrgency, "severe")
  assert.ok(assessment.careGuidance.some((g) => /severe symptom intensity/i.test(g)))
})

test("associated symptoms are normalized, deduplicated, and combined for analysis", () => {
  const res = validateStructuredSymptomPayload({
    symptoms: ["fever"],
    associatedSymptoms: ["chills", "body aches", "Chills"],
    context: "started after travel",
  })
  assert.equal(res.ok, true)
  if (!res.ok) return

  assert.deepEqual(res.data.associatedSymptoms, ["chills", "body aches"])
  assert.match(res.data.allSymptomsText, /fever.*chills.*body aches/i)
  assert.equal(res.data.context, "started after travel")

  const emergency = detectEmergency(res.data.combinedEmergencyText)
  const assessment = buildStructuredSymptomAssessment(res.data, emergency)
  assert.deepEqual(assessment.reportedFacts.associatedSymptoms, ["chills", "body aches"])
  assert.ok(assessment.careGuidance.some((g) => /multiple associated symptoms/i.test(g)))
})

test("missing optional fields are allowed and produce missingInformation and follow-up questions", () => {
  const res = validateStructuredSymptomPayload({
    symptoms: "mild runny nose",
  })
  assert.equal(res.ok, true)
  if (!res.ok) return

  const emergency = detectEmergency(res.data.combinedEmergencyText)
  const assessment = buildStructuredSymptomAssessment(res.data, emergency)

  assert.equal(assessment.reportedFacts.duration, null)
  assert.equal(assessment.reportedFacts.severity, null)
  assert.equal(assessment.reportedFacts.trend, null)
  assert.ok(assessment.missingInformation.length >= 3)
  assert.ok(assessment.followUpQuestions.length >= 2)
})

test("worsening symptom trend escalates urgency and advises prompt consultation", () => {
  const res = validateStructuredSymptomPayload({
    symptoms: "cough",
    severity: "moderate",
    trend: "worsening",
  })
  assert.equal(res.ok, true)
  if (!res.ok) return

  const emergency = detectEmergency(res.data.combinedEmergencyText)
  const assessment = buildStructuredSymptomAssessment(res.data, emergency)

  assert.equal(assessment.reportedFacts.trend, "worsening")
  assert.equal(assessment.suggestedUrgency, "severe")
  assert.ok(assessment.careGuidance.some((g) => /worsening/i.test(g)))
})

test("emergency symptoms with mild severity or short duration are never suppressed", () => {
  // Critical symptom in main symptoms even when user selects mild & 1 hour
  const mainEmergency = validateStructuredSymptomPayload({
    symptoms: "crushing chest pain and shortness of breath",
    duration: { value: 1, unit: "hours" },
    severity: "mild",
    trend: "improving",
  })
  assert.equal(mainEmergency.ok, true)
  if (!mainEmergency.ok) return

  const emergency1 = detectEmergency(mainEmergency.data.combinedEmergencyText)
  assert.equal(emergency1.level, "critical")
  const assessment1 = buildStructuredSymptomAssessment(mainEmergency.data, emergency1)
  assert.equal(assessment1.suggestedUrgency, "critical")
  assert.ok(assessment1.careGuidance.some((g) => /\b112\b/.test(g)))

  // Critical symptom placed in associatedSymptoms is also caught
  const assocEmergency = validateStructuredSymptomPayload({
    symptoms: "dizziness",
    associatedSymptoms: ["severe chest pain", "difficulty breathing"],
    severity: "mild",
  })
  assert.equal(assocEmergency.ok, true)
  if (!assocEmergency.ok) return

  const emergency2 = detectEmergency(assocEmergency.data.combinedEmergencyText)
  assert.equal(emergency2.level, "critical")
})

test("negated emergency symptoms with structured fields do not trigger false critical alert", () => {
  const res = validateStructuredSymptomPayload({
    symptoms: "mild headache, no chest pain and no shortness of breath",
    duration: { value: 2, unit: "days" },
    severity: "mild",
    trend: "unchanged",
  })
  assert.equal(res.ok, true)
  if (!res.ok) return

  const emergency = detectEmergency(res.data.combinedEmergencyText)
  assert.equal(emergency.level, "none")
  const assessment = buildStructuredSymptomAssessment(res.data, emergency)
  assert.equal(assessment.suggestedUrgency, "mild")
})

test("AI provider failure falls back cleanly without fabricating AI output", async () => {
  const providers = [{ provider: "Google", apiKey: "dummy-key", modelId: "gemini-2.0-flash" }]
  const failed = await generateWithTimeoutAndFallback({
    providers,
    createModel: (c) => ({ id: c.modelId }),
    generateFn: async () => {
      throw Object.assign(new Error("503 Service Unavailable"), { statusCode: 503 })
    },
    system: "system",
    prompt: "prompt",
  })

  assert.equal(failed.text, null)
  assert.equal(failed.errorCode, "SERVICE_UNAVAILABLE")
  assert.match(formatAiFailureStatus(failed.errorCode, "local-analysis"), /503|unavailable/i)
})

test("invalid structured inputs are rejected cleanly", () => {
  assert.equal(
    validateStructuredSymptomPayload({ symptoms: "cough", duration: { value: -2, unit: "days" } }).ok,
    false,
  )
  assert.equal(
    validateStructuredSymptomPayload({ symptoms: "cough", duration: { value: 3, unit: "years" } }).ok,
    false,
  )
  assert.equal(
    validateStructuredSymptomPayload({ symptoms: "cough", severity: "extreme" }).ok,
    false,
  )
  assert.equal(
    validateStructuredSymptomPayload({ symptoms: "cough", trend: "fluctuating" }).ok,
    false,
  )
  assert.equal(
    validateStructuredSymptomPayload({ symptoms: "cough", associatedSymptoms: [42] }).ok,
    false,
  )
  assert.equal(
    validateStructuredSymptomPayload({ symptoms: "cough", context: "x".repeat(501) }).ok,
    false,
  )
})

test("analyze-symptoms route and UI separate reported facts from interpretation and omit medicine recommendations", () => {
  const routeSrc = fs.readFileSync(path.join(rootDir, "app/api/analyze-symptoms/route.ts"), "utf8")
  assert.match(routeSrc, /validateStructuredSymptomPayload/)
  assert.match(routeSrc, /buildStructuredSymptomAssessment/)
  assert.match(routeSrc, /reportedFacts/)
  assert.match(routeSrc, /interpretationSource/)
  assert.match(routeSrc, /medicines:\s*\[\]/)

  const pageSrc = fs.readFileSync(path.join(rootDir, "app/symptoms/page.tsx"), "utf8")
  assert.match(pageSrc, /symptom-duration-value/)
  assert.match(pageSrc, /symptom-severity-select/)
  assert.match(pageSrc, /symptom-trend-select/)
  assert.match(pageSrc, /associated-symptoms-input/)
  assert.match(pageSrc, /Reported Facts/)
  assert.doesNotMatch(pageSrc, /Suggested Medicines:/)
})
