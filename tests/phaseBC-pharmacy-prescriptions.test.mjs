import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

function readFile(rel) {
  return fs.readFileSync(path.join(rootDir, rel), "utf8")
}

test("Phase B: Nearby Pharmacies & Medicine Availability panel shares location, enforces no-fake-stock, and shows ODbL attribution", () => {
  const panel = readFile("components/pharmacy-availability-panel.tsx")
  const locProvider = readFile("components/location-provider.tsx")
  assert.match(locProvider, /TAMIL_NADU_DISTRICTS/)
  assert.match(locProvider, /navigator\.geolocation\.getCurrentPosition/)
  assert.match(panel, /useSharedLocation/)
  assert.match(panel, /LocationSearchBar/)
  assert.match(panel, /Availability not verified – Contact pharmacy/)
  assert.match(panel, /OpenStreetMap contributors \(ODbL\)/)
  assert.match(panel, /\/api\/pharmacies\//)

  const medicinesPage = readFile("app/medicines/page.tsx")
  assert.match(medicinesPage, /PharmacyAvailabilityPanel/)
  assert.match(medicinesPage, /value="pharmacies"/)

  const proxy = readFile("app/api/pharmacies/route.ts")
  assert.match(proxy, /checkRateLimit/)
  assert.match(proxy, /\/pharmacies\/\$\{mode\}/)
})

test("Phase C: My Prescriptions document upload, view, and confirmed safe delete remain wired without OCR scanner", () => {
  const panel = readFile("components/my-prescriptions-panel.tsx")
  assert.match(panel, /application\/pdf/)
  assert.doesNotMatch(panel, /tesseract\.js/)
  assert.doesNotMatch(panel, /prescription-ocr/)
  assert.match(panel, /consent_granted/)
  assert.match(panel, /Confirm Delete/)
  assert.match(panel, /Retention protected \(doctor verified\)/)
  assert.match(panel, /\/api\/prescriptions\//)

  const recordsPage = readFile("app/records/page.tsx")
  assert.match(recordsPage, /MyPrescriptionsPanel/)

  const proxy = readFile("app/api/prescriptions/route.ts")
  assert.match(proxy, /Authentication required/)
  assert.match(proxy, /checkRateLimit/)
  assert.match(proxy, /method: "DELETE"/)
})
