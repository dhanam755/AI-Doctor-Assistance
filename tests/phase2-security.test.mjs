import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

import {
  redactSensitiveText,
  validateChatPayload,
  validateClientErrorLog,
  validateHealthRiskPayload,
  validatePythonMedicalPayload,
  validateSymptomsPayload,
} from "../lib/api-security.ts"
import { sanitizeAiError } from "../lib/ai-provider.ts"

const ROOT = path.resolve(import.meta.dirname, "..")

test("validateSymptomsPayload validates strings, arrays, and bounds", () => {
  const validStr = validateSymptomsPayload({ symptoms: "mild fever and cough" })
  assert.equal(validStr.ok, true)

  const validArr = validateSymptomsPayload({ symptoms: ["fever", "cough"] })
  assert.equal(validArr.ok, true)

  assert.equal(validateSymptomsPayload(null).ok, false)
  assert.equal(validateSymptomsPayload([]).ok, false)
  assert.equal(validateSymptomsPayload({ symptoms: "   " }).ok, false)
  assert.equal(validateSymptomsPayload({ symptoms: "a".repeat(2001) }).ok, false)
  assert.equal(validateSymptomsPayload({ symptoms: [123] }).ok, false)
  assert.equal(
    validateSymptomsPayload({ symptoms: Array.from({ length: 51 }, (_, i) => `s${i}`) }).ok,
    false,
  )
})

test("validateChatPayload validates message, strips HTML, and checks history", () => {
  const valid = validateChatPayload({
    message: "<b>Hello</b> doctor",
    history: [{ role: "user", content: "Previous message" }],
  })
  assert.equal(valid.ok, true)
  if (valid.ok) {
    assert.equal(valid.data.message, "Hello doctor")
    assert.equal(valid.data.history.length, 1)
  }

  assert.equal(validateChatPayload({ message: "" }).ok, false)
  assert.equal(validateChatPayload({ message: "x".repeat(2001) }).ok, false)
  assert.equal(validateChatPayload({ message: "hi", history: "not-an-array" }).ok, false)
  assert.equal(validateChatPayload(["not-an-object"]).ok, false)
})

test("validateHealthRiskPayload enforces numeric bounds and blocks forbidden keys", () => {
  assert.equal(validateHealthRiskPayload({ age: 35, bmi: 23.5, systolic_bp: 120 }).ok, true)
  assert.equal(validateHealthRiskPayload(null).ok, false)
  assert.equal(validateHealthRiskPayload([]).ok, false)
  assert.equal(validateHealthRiskPayload({ age: -5 }).ok, false)
  assert.equal(validateHealthRiskPayload({ age: 250 }).ok, false)
  assert.equal(validateHealthRiskPayload({ bmi: 500 }).ok, false)
  assert.equal(validateHealthRiskPayload({ constructor: { prototype: {} } }).ok, false)
})

test("validatePythonMedicalPayload validates symptoms and optional patientContext", () => {
  assert.equal(
    validatePythonMedicalPayload({ symptoms: ["fever"], patientContext: { age: 30 } }).ok,
    true,
  )
  assert.equal(
    validatePythonMedicalPayload({ symptoms: ["fever"], patientContext: "bad" }).ok,
    false,
  )
  assert.equal(validatePythonMedicalPayload({ symptoms: "" }).ok, false)
})

test("redactSensitiveText and validateClientErrorLog redact secrets, PII, and log injection", () => {
  const raw =
    "Failed with sk-1234567890abcdef and AIzaSyD1234567890123456789012345\nBearer abcdef123456\r\nmysql+pymysql://root:secretpass@127.0.0.1:3306/db user@example.com +91 9876543210"
  const redacted = redactSensitiveText(raw, 500)

  assert.doesNotMatch(redacted, /sk-1234567890abcdef/)
  assert.doesNotMatch(redacted, /AIzaSyD1234567890/)
  assert.doesNotMatch(redacted, /abcdef123456/)
  assert.doesNotMatch(redacted, /secretpass/)
  assert.doesNotMatch(redacted, /user@example\.com/)
  assert.doesNotMatch(redacted, /9876543210/)
  assert.doesNotMatch(redacted, /[\r\n]/)

  const invalidLog = validateClientErrorLog({ stack: "no message" })
  assert.equal(invalidLog.ok, false)

  const validLog = validateClientErrorLog({
    message: "Client error with Bearer supersecrettoken123\nInjected line",
    stack: "Error at mysql://root:pass@localhost/db",
    source: "/symptoms",
  })
  assert.equal(validLog.ok, true)
  if (validLog.ok) {
    assert.doesNotMatch(validLog.data.message, /supersecrettoken123/)
    assert.doesNotMatch(validLog.data.message, /\n/)
    assert.doesNotMatch(validLog.data.stack ?? "", /pass@localhost/)
  }
})

test("sanitizeAiError redacts API keys, bearer tokens, and database URLs", () => {
  const result = sanitizeAiError(
    new Error("Auth failed for Bearer tok_secret_98765 and mysql+pymysql://root:pw@localhost/db"),
  )
  assert.doesNotMatch(result.message, /tok_secret_98765/)
  assert.doesNotMatch(result.message, /root:pw/)
})

test("no hardcoded secrets remain in app.py or active backend/API files and .env is gitignored", () => {
  const gitignore = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8")
  assert.match(gitignore, /^\.env\*/m)

  const filesToInspect = [
    "app.py",
    "app/api/log-error/route.ts",
    "app/api/analyze-symptoms/route.ts",
    "app/api/chat-doctor/route.ts",
    "app/api/health-risk-assessment/route.ts",
    "app/api/python-medical-analysis/route.ts",
    "backend/config.py",
    "backend/main.py",
  ]

  for (const rel of filesToInspect) {
    const content = fs.readFileSync(path.join(ROOT, rel), "utf8")
    assert.doesNotMatch(content, /mysql\+pymysql:\/\/root:[^@\s]+@/, `Hardcoded DB credential in ${rel}`)
    assert.doesNotMatch(content, /['"]your-openai-api-key['"]/, `Hardcoded OpenAI placeholder in ${rel}`)
    assert.doesNotMatch(content, /AIza[0-9A-Za-z_-]{20,}/, `Hardcoded Google API key in ${rel}`)
    assert.doesNotMatch(content, /sk-[a-zA-Z0-9_-]{20,}/, `Hardcoded OpenAI key in ${rel}`)
  }

  const appPy = fs.readFileSync(path.join(ROOT, "app.py"), "utf8")
  assert.doesNotMatch(appPy, /SECRET_KEY']\s*=\s*'your-secret-key-here'/)
  assert.doesNotMatch(appPy, /app\.run\(debug=True/)
})
