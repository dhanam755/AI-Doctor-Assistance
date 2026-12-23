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

test("navigation and interactive controls provide accessible labels and focus-visible rings", () => {
  const navbar = readFile("components/navbar.tsx")
  assert.match(navbar, /aria-label="Primary navigation"/)
  assert.match(navbar, /aria-current=\{isActive \? "page" : undefined\}/)
  assert.match(navbar, /aria-expanded=\{isMobileMenuOpen\}/)
  assert.match(navbar, /aria-label=\{isMobileMenuOpen \? t\.nav\.closeMenu : t\.nav\.openMenu\}/)
  assert.match(navbar, /focus-visible:ring-2/)

  const symptomsPage = readFile("app/symptoms/page.tsx")
  assert.match(symptomsPage, /htmlFor="main-symptoms-input"/)
  assert.match(symptomsPage, /htmlFor="symptom-duration-value"/)
  assert.match(symptomsPage, /htmlFor="symptom-severity-select"/)
  assert.match(symptomsPage, /htmlFor="symptom-trend-select"/)
  assert.match(symptomsPage, /htmlFor="associated-symptoms-input"/)
  assert.match(symptomsPage, /htmlFor="symptom-context-input"/)

  const voiceInput = readFile("components/voice-input.tsx")
  assert.match(voiceInput, /htmlFor="voice-language-select"/)
  assert.match(voiceInput, /aria-label="Start voice recording"/)
  assert.match(voiceInput, /aria-label="Stop voice recording"/)
  assert.match(voiceInput, /aria-label="Clear voice transcript"/)
})

test("client API calls include trailing slashes matching next.config.mjs trailingSlash: true", () => {
  const nextConfig = readFile("next.config.mjs")
  assert.match(nextConfig, /trailingSlash:\s*true/)

  const symptomsPage = readFile("app/symptoms/page.tsx")
  assert.match(symptomsPage, /fetch\("\/api\/analyze-symptoms\/"/)
  assert.match(symptomsPage, /fetch\("\/api\/chat-doctor\/"/)

  const aiDocChat = readFile("components/ai-doc-chat.tsx")
  assert.match(aiDocChat, /fetch\("\/api\/chat-doctor\/"/)

  const riskCalc = readFile("components/health-risk-calculator.tsx")
  assert.match(riskCalc, /fetch\("\/api\/health-risk-assessment\/"/)
})

test("active pages maintain responsive grid layouts for mobile, tablet, and desktop", () => {
  for (const relPath of [
    "app/symptoms/page.tsx",
    "app/medicines/page.tsx",
    "app/doctors/page.tsx",
  ]) {
    const content = readFile(relPath)
    assert.match(content, /grid-cols-1/, `Expected mobile-first grid-cols-1 in ${relPath}`)
    assert.match(content, /(sm:|md:|lg:)grid-cols-/, `Expected responsive breakpoint grid in ${relPath}`)
  }
})

test("no login or registration routes were added and all core user journeys remain wired", () => {
  assert.equal(fs.existsSync(path.join(rootDir, "app/login")), false)
  assert.equal(fs.existsSync(path.join(rootDir, "app/register")), false)

  for (const page of [
    "app/page.tsx",
    "app/symptoms/page.tsx",
    "app/medicines/page.tsx",
    "app/doctors/page.tsx",
    "app/booking-coming-soon/page.tsx",
    "app/presentation/page.tsx",
  ]) {
    assert.equal(fs.existsSync(path.join(rootDir, page)), true, `Missing active page ${page}`)
  }

  for (const route of [
    "app/api/analyze-symptoms/route.ts",
    "app/api/chat-doctor/route.ts",
    "app/api/health-risk-assessment/route.ts",
    "app/api/python-medical-analysis/route.ts",
    "app/api/log-error/route.ts",
  ]) {
    assert.equal(fs.existsSync(path.join(rootDir, route)), true, `Missing active API route ${route}`)
  }
})
