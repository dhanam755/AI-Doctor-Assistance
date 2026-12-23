import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  getMedicineVerificationInfo,
  lookupOpenFdaMedicine,
  mapFdaDrugLabelToMedicine,
  medicineDatabase,
} from "../lib/medicine-database.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

test("getMedicineVerificationInfo clearly distinguishes verified OpenFDA vs unverified local entries", () => {
  const localMed = medicineDatabase[0]
  const localInfo = getMedicineVerificationInfo(localMed)
  assert.equal(localInfo.isVerified, false)
  assert.equal(localInfo.status, "unverified_local")
  assert.match(localInfo.badgeLabel, /Unverified Local Reference/i)
  assert.match(localInfo.dosageNote, /not clinically verified/i)

  const verifiedMed = mapFdaDrugLabelToMedicine(
    {
      openfda: {
        brand_name: ["TYLENOL"],
        generic_name: ["ACETAMINOPHEN"],
        route: ["ORAL"],
        manufacturer_name: ["Kenvue"],
        pharm_class_epc: ["Analgesic"],
      },
      active_ingredient: ["Acetaminophen 500 mg"],
      indications_and_usage: ["Temporarily relieves minor aches and pains."],
      dosage_and_administration: ["Adults: take 2 caplets every 6 hours."],
      adverse_reactions: ["Liver warning if maximum daily dose is exceeded."],
      warnings: ["Do not use with other drugs containing acetaminophen."],
    },
    "tylenol",
    0,
  )
  const verifiedInfo = getMedicineVerificationInfo(verifiedMed)
  assert.equal(verifiedInfo.isVerified, true)
  assert.equal(verifiedInfo.status, "verified_openfda")
  assert.match(verifiedInfo.badgeLabel, /Verified Source: OpenFDA/i)
})

test("mapFdaDrugLabelToMedicine never invents missing dosage, strength, form, price, stock, or Rx status", () => {
  const sparse = mapFdaDrugLabelToMedicine({}, "UnknownDrug", 0)
  assert.equal(sparse.verificationStatus, "verified_openfda")
  assert.equal(sparse.prescriptionStatus, "Not verified")
  assert.equal(sparse.availability, "Not verified")
  assert.equal(sparse.barcode, "")
  assert.equal("price" in sparse, false)
  assert.match(sparse.strength, /Not listed in OpenFDA label/i)
  assert.match(sparse.form, /Not listed in OpenFDA label/i)
  assert.match(sparse.dosage, /Not listed in OpenFDA label/i)
  assert.doesNotMatch(sparse.form, /Tablet\/Capsule/i)
  assert.doesNotMatch(sparse.strength, /^Various$/i)
})

test("lookupOpenFdaMedicine handles success, HTTP errors, network failures, and timeouts without fabricating data", async () => {
  // Successful OpenFDA response
  const okResults = await lookupOpenFdaMedicine("acetaminophen", {
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          results: [
            {
              openfda: {
                brand_name: ["Tylenol"],
                generic_name: ["Acetaminophen"],
                route: ["ORAL"],
              },
              indications_and_usage: ["Fever reducer and pain reliever."],
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
  })
  assert.equal(okResults.length, 1)
  assert.equal(okResults[0].verificationStatus, "verified_openfda")
  assert.equal(okResults[0].name, "Tylenol")

  // HTTP 404 / 500 -> returns empty array, never fabricates
  const notFound = await lookupOpenFdaMedicine("nonexistent-med", {
    fetchImpl: async () => new Response("Not Found", { status: 404 }),
  })
  assert.deepEqual(notFound, [])

  // Network error -> returns empty array
  const netFailed = await lookupOpenFdaMedicine("acetaminophen", {
    fetchImpl: async () => {
      throw new Error("fetch failed")
    },
  })
  assert.deepEqual(netFailed, [])

  // Timeout -> aborts cleanly and returns empty array
  const timedOut = await lookupOpenFdaMedicine("acetaminophen", {
    timeoutMs: 30,
    fetchImpl: async (_url, init) =>
      await new Promise((_, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new Error("Aborted")))
      }),
  })
  assert.deepEqual(timedOut, [])
})

test("medicines page displays verification status and never treats unverified local dosage as verified", () => {
  const pageSrc = fs.readFileSync(path.join(rootDir, "app/medicines/page.tsx"), "utf8")
  assert.match(pageSrc, /getMedicineVerificationInfo/)
  assert.match(pageSrc, /lookupOpenFdaMedicine/)
  assert.match(pageSrc, /t\.medicines\.checkOpenFda/)
  assert.match(pageSrc, /t\.medicines\.priceStockUnverified/)
  assert.match(pageSrc, /Always follow the dosage prescribed by your doctor or pharmacist/)
})
