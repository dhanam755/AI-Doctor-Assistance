import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

test("Phase 3 auth, dashboard, and medical records routes and proxies exist and use bilingual i18n", () => {
  const requiredPages = [
    "app/auth/page.tsx",
    "app/dashboard/page.tsx",
    "app/records/page.tsx",
  ]
  for (const rel of requiredPages) {
    const src = fs.readFileSync(path.join(rootDir, rel), "utf8")
    assert.match(src, /useLanguage\(/, `${rel} must use useLanguage()`)
    assert.match(src, /useAuth\(/, `${rel} must use useAuth()`)
  }

  const authApi = fs.readFileSync(path.join(rootDir, "app/api/auth/route.ts"), "utf8")
  assert.match(authApi, /checkRateLimit/)
  assert.match(authApi, /readJsonBodyWithLimit/)
  assert.match(authApi, /\/auth\/register/)
  assert.match(authApi, /\/auth\/token/)

  const recordsApi = fs.readFileSync(path.join(rootDir, "app/api/records/route.ts"), "utf8")
  assert.match(recordsApi, /checkRateLimit/)
  assert.match(recordsApi, /Authorization/)
  assert.match(recordsApi, /medical-history/)
  assert.match(recordsApi, /health-records/)
  assert.match(recordsApi, /emergency-contacts/)

  const layout = fs.readFileSync(path.join(rootDir, "app/layout.tsx"), "utf8")
  assert.match(layout, /AuthProvider/)

  const navbar = fs.readFileSync(path.join(rootDir, "components/navbar.tsx"), "utf8")
  assert.match(navbar, /href:\s*"\/dashboard"/)
  assert.match(navbar, /href:\s*"\/records"/)
  assert.match(navbar, /href="\/auth"/)
})
