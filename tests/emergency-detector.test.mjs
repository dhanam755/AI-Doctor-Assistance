import test from "node:test"
import assert from "node:assert/strict"
import {
  detectEmergency,
  extractPositiveSymptomText,
  EMERGENCY_SAFETY_DISCLAIMER,
} from "../lib/emergency-detector.ts"

test("detects clear critical emergency symptoms with 112 guidance", () => {
  const cases = [
    "I have severe chest pain",
    "I cannot breathe properly",
    "Sudden shortness of breath for 10 minutes",
    "He is having a seizure right now",
    "My father passed out and is unresponsive",
    "Sudden numbness on one side and slurred speech",
    "Having suicidal thoughts",
  ]

  for (const input of cases) {
    const res = detectEmergency(input)
    assert.equal(res.level, "critical", `Expected critical for: ${input}`)
    assert.ok(res.keywords.length > 0, `Expected keywords for: ${input}`)
    assert.match(res.message, /\b112\b/)
    assert.match(res.message, /varies by state/i)
    assert.equal(res.disclaimer, EMERGENCY_SAFETY_DISCLAIMER)
    assert.match(res.disclaimer, /not a medically validated/i)
  }
})

test("detects urgent warning symptoms", () => {
  const cases = [
    "I have a high fever since yesterday",
    "I am vomiting blood",
    "Severe abdominal pain since morning",
  ]

  for (const input of cases) {
    const res = detectEmergency(input)
    assert.equal(res.level, "warning", `Expected warning for: ${input}`)
    assert.ok(res.keywords.length > 0)
  }
})

test("does not trigger false emergency on clearly negated symptoms", () => {
  const negatedCases = [
    "I have a mild cough and no chest pain",
    "Denies difficulty breathing or seizure",
    "Without shortness of breath, just mild fatigue",
    "No chest pain, no fever, no severe bleeding",
    "I do not have chest pain or fainting",
    "Never passed out, no heart attack history",
  ]

  for (const input of negatedCases) {
    const res = detectEmergency(input)
    assert.equal(res.level, "none", `Expected none for negated input: ${input}`)
    assert.deepEqual(res.keywords, [])
  }
})

test("never suppresses genuine positive emergency symptoms in mixed multi-clause inputs", () => {
  const mixedCritical = [
    "no chest pain, but I have difficulty breathing",
    "I have chest pain, no fever",
    "no vomiting blood; however I passed out",
    "mild headache, no chest pain, severe bleeding from cut",
    "denies fever although I have shortness of breath",
  ]

  for (const input of mixedCritical) {
    const res = detectEmergency(input)
    assert.equal(res.level, "critical", `Expected critical for mixed input: ${input}`)
    assert.ok(res.keywords.length > 0)
  }

  const mixedWarning = detectEmergency("no chest pain, but I have confusion and high fever")
  assert.equal(mixedWarning.level, "warning")
  assert.ok(mixedWarning.keywords.includes("confusion"))
  assert.ok(mixedWarning.keywords.includes("high fever"))
})

test("uses cautious warning for ambiguous, hedged, or mild emergency mentions", () => {
  const uncertainCases = [
    "not sure if this is chest pain",
    "maybe having a stroke",
    "mild chest pain sometimes",
    "could this be a heart attack",
    "no fever, chest pain",
    "no fever and chest pain",
  ]

  for (const input of uncertainCases) {
    const res = detectEmergency(input)
    assert.equal(res.level, "warning", `Expected cautious warning for: ${input}`)
    assert.match(res.message, /\b112\b/)
  }
})

test("extractPositiveSymptomText filters negated clauses while retaining positive ones", () => {
  const filtered = extractPositiveSymptomText("no chest pain, but mild cough and sore throat")
  assert.ok(!filtered.includes("chest pain"))
  assert.ok(filtered.includes("mild cough"))
  assert.ok(filtered.includes("sore throat"))
})
