import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

function readFile(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), "utf8")
}

test("camera and prescription OCR scanner UI are completely removed from medicines page and codebase", () => {
  assert.equal(fs.existsSync(path.join(rootDir, "components/camera-scanner.tsx")), false)
  assert.equal(fs.existsSync(path.join(rootDir, "components/live-camera-scanner.tsx")), false)
  assert.equal(fs.existsSync(path.join(rootDir, "components/static-image-scanner.tsx")), false)
  assert.equal(fs.existsSync(path.join(rootDir, "lib/prescription-ocr.ts")), false)

  const medicines = readFile("app/medicines/page.tsx")
  assert.doesNotMatch(medicines, /LiveCameraScanner/)
  assert.doesNotMatch(medicines, /<TabsTrigger value="camera"/)
  assert.doesNotMatch(medicines, /<TabsTrigger value="upload"/)
  assert.doesNotMatch(medicines, /<TabsContent value="camera"/)
  assert.doesNotMatch(medicines, /<TabsContent value="upload"/)
  assert.doesNotMatch(medicines, /ocr-language-select/)
  assert.doesNotMatch(medicines, /tesseract\.js/)
})

test("bilingual i18n dictionary and persistent language switcher are wired across layout and navbar", () => {
  const i18n = readFile("lib/i18n.ts")
  assert.match(i18n, /LANGUAGE_STORAGE_KEY\s*=\s*"ai-doctor-lang"/)
  assert.match(i18n, /containsTamilScript/)
  assert.match(i18n, /அறிகுறிகள்/)
  assert.match(i18n, /மருந்துகள்/)
  assert.match(i18n, /மருத்துவர்கள்/)

  const layout = readFile("app/layout.tsx")
  assert.match(layout, /LanguageProvider/)

  const navbar = readFile("components/navbar.tsx")
  assert.match(navbar, /useLanguage/)
  assert.match(navbar, /தமிழ்/)
  assert.match(navbar, /English/)
})

test("translation API and symptoms review flow run emergency detection BEFORE translation and preserve original text", () => {
  const translateRoute = readFile("app/api/translate/route.ts")
  assert.match(translateRoute, /detectEmergency/)
  assert.match(translateRoute, /ta-to-en/)
  assert.match(translateRoute, /en-to-ta/)
  assert.match(translateRoute, /Preserve ALL numbers/i)

  const emergencyIdx = translateRoute.indexOf("detectEmergency(text)")
  const aiIdx = translateRoute.lastIndexOf("generateWithTimeoutAndFallback")
  assert.ok(emergencyIdx > 0 && aiIdx > emergencyIdx, "Emergency detection must run before AI translation")

  const symptomsPage = readFile("app/symptoms/page.tsx")
  assert.match(symptomsPage, /handleTranslateSymptoms/)
  assert.match(symptomsPage, /preTranslateEmergency = detectEmergency\(original\)/)
  assert.match(symptomsPage, /translated-symptoms-review/)
  assert.match(symptomsPage, /translationConfirmed/)
})

test("appointment migration SQL targets ai_doctor_db explicitly", () => {
  const sql = readFile("database/migrations/002_appointment_requests.sql")
  assert.match(sql, /USE\s+ai_doctor_db;/i)
  assert.match(sql, /CREATE TABLE IF NOT EXISTS appointment_requests/i)
})
