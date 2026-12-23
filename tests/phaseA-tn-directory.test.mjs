import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  buildDirectionsUrl,
  findDistrictByName,
  findNearestTamilNaduDistrict,
  haversineDistanceKm,
  TAMIL_NADU_DISTRICT_NAMES,
  TAMIL_NADU_DISTRICTS,
} from "../lib/tamil-nadu-districts.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

function readFile(rel) {
  return fs.readFileSync(path.join(rootDir, rel), "utf8")
}

const EXPECTED_38_DISTRICTS = [
  "Ariyalur",
  "Chengalpattu",
  "Chennai",
  "Coimbatore",
  "Cuddalore",
  "Dharmapuri",
  "Dindigul",
  "Erode",
  "Kallakurichi",
  "Kancheepuram",
  "Kanniyakumari",
  "Karur",
  "Krishnagiri",
  "Madurai",
  "Mayiladuthurai",
  "Nagapattinam",
  "Namakkal",
  "Nilgiris",
  "Perambalur",
  "Pudukkottai",
  "Ramanathapuram",
  "Ranipet",
  "Salem",
  "Sivaganga",
  "Tenkasi",
  "Thanjavur",
  "Theni",
  "Thoothukudi",
  "Tiruchirappalli",
  "Tirunelveli",
  "Tirupathur",
  "Tiruppur",
  "Tiruvallur",
  "Tiruvannamalai",
  "Tiruvarur",
  "Vellore",
  "Viluppuram",
  "Virudhunagar",
]

test("all 38 Tamil Nadu districts are present with Tamil names and valid coordinates", () => {
  assert.equal(TAMIL_NADU_DISTRICTS.length, 38)
  assert.deepEqual([...TAMIL_NADU_DISTRICT_NAMES], EXPECTED_38_DISTRICTS)

  for (const d of TAMIL_NADU_DISTRICTS) {
    assert.ok(d.nameTa.length > 0, `Missing Tamil name for ${d.name}`)
    assert.ok(d.lat >= 7.5 && d.lat <= 14.0, `Invalid lat for ${d.name}`)
    assert.ok(d.lng >= 76.0 && d.lng <= 81.0, `Invalid lng for ${d.name}`)
  }

  assert.equal(findDistrictByName("Trichy")?.name, "Tiruchirappalli")
  assert.equal(findDistrictByName("மதுரை")?.name, "Madurai")
})

test("geolocation distance helper detects nearest Tamil Nadu district accurately", () => {
  const nearMadurai = findNearestTamilNaduDistrict(9.93, 78.12)
  assert.equal(nearMadurai.district.name, "Madurai")
  assert.ok(nearMadurai.distanceKm < 5)

  const nearCoimbatore = findNearestTamilNaduDistrict(11.02, 76.96)
  assert.equal(nearCoimbatore.district.name, "Coimbatore")

  const chennaiToMadurai = haversineDistanceKm(13.0827, 80.2707, 9.9252, 78.1198)
  assert.ok(chennaiToMadurai > 400 && chennaiToMadurai < 460)

  const dirUrl = buildDirectionsUrl({ lat: 9.9252, lng: 78.1198, name: "Madurai Hospital" })
  assert.match(dirUrl, /openstreetmap\.org\/directions/)
})

test("Migration 004 and rollback are strictly additive, target ai_doctor_db, and keep ai_doctor_app DML-only", () => {
  const mig = readFile("database/migrations/004_tn_directory_pharmacy_prescriptions.sql")
  assert.match(mig, /USE ai_doctor_db;/)
  assert.match(mig, /ALTER TABLE doctors/)
  assert.match(mig, /ALTER TABLE pharmacies/)
  assert.match(mig, /CREATE TABLE IF NOT EXISTS pharmacy_inventory/)
  assert.match(mig, /ALTER TABLE prescriptions/)
  assert.match(mig, /GRANT SELECT, INSERT, UPDATE, DELETE ON ai_doctor_db\.pharmacy_inventory TO 'ai_doctor_app'/)
  assert.doesNotMatch(mig, /DROP TABLE/i)
  assert.doesNotMatch(mig, /TRUNCATE TABLE/i)

  const rollback = readFile("database/migrations/004_tn_directory_pharmacy_prescriptions_rollback.sql")
  assert.match(rollback, /DROP TABLE IF EXISTS pharmacy_inventory/)
  assert.doesNotMatch(rollback, /DROP TABLE.*doctors/i)
  assert.doesNotMatch(rollback, /DROP TABLE.*pharmacies/i)
  assert.doesNotMatch(rollback, /DROP TABLE.*prescriptions/i)
})

test("Doctors page wires 38 districts, shared GPS, unified hospitals, Find Doctors/Hospitals tabs, Retry, diagnostics, and OSM ODbL attribution", () => {
  const page = readFile("app/doctors/page.tsx")
  const locProvider = readFile("components/location-provider.tsx")
  assert.match(page, /useSharedLocation/)
  assert.match(page, /LocationSearchBar/)
  assert.match(page, /mergeAndSortUnifiedHospitals/)
  assert.match(locProvider, /TAMIL_NADU_DISTRICTS/)
  assert.match(locProvider, /navigator\.geolocation\.getCurrentPosition/)
  assert.match(page, /\/api\/directory\//)
  assert.match(page, /OpenStreetMap contributors \(ODbL\)/)
  assert.match(page, /Nearby Location Result/)
  assert.match(page, /Verified Registered Doctors/)
  assert.match(page, /Provider Diagnostics/)
  assert.match(page, /handleRetryDirectory/)
})
