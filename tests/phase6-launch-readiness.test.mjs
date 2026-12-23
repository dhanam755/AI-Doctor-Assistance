import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

import { UI_TRANSLATIONS } from "../lib/i18n.ts"

test("medical-disclaimer includes medical, emergency (112), AI, and clinical safety disclaimers", () => {
  const disclaimerSrc = fs.readFileSync(path.join(rootDir, "components/medical-disclaimer.tsx"), "utf8")
  assert.match(disclaimerSrc, /useLanguage/)
  assert.match(disclaimerSrc, /d\.medicalTitle/)
  assert.match(disclaimerSrc, /d\.emergencyTitle/)
  assert.match(disclaimerSrc, /d\.aiTitle/)
  assert.match(disclaimerSrc, /d\.medicineSafetyTitle/)
  assert.doesNotMatch(disclaimerSrc, /href="\/privacy"/)

  for (const lang of ["en", "ta"]) {
    const d = UI_TRANSLATIONS[lang].components.medicalDisclaimer
    assert.ok(d.medicalTitle && d.medicalBody)
    assert.match(d.emergencyBody, /\b112\b/)
    assert.ok(d.aiTitle && d.aiBody)
    assert.ok(d.medicineSafetyTitle && d.medicineSafetyBody)
  }
})

test("README and all required documentation and presentation files exist", () => {
  const requiredDocs = [
    "README.md",
    "docs/PROJECT_ARCHITECTURE.md",
    "docs/API_DOCUMENTATION.md",
    "docs/DATABASE_DOCUMENTATION.md",
    "docs/TESTING_REPORT.md",
    "docs/DEPLOYMENT_GUIDE.md",
    "docs/USER_GUIDE.md",
    "docs/FINAL_PRESENTATION_OUTLINE.md",
  ]
  for (const rel of requiredDocs) {
    const fullPath = path.join(rootDir, rel)
    assert.equal(fs.existsSync(fullPath), true, `Missing required documentation file: ${rel}`)
    const content = fs.readFileSync(fullPath, "utf8")
    assert.ok(content.trim().length > 200, `Documentation file appears incomplete: ${rel}`)
  }
})
