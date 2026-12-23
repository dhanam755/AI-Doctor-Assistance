import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

test("migration 003 is strictly additive, non-destructive, and targets ai_doctor_db", () => {
  const sqlPath = path.join(rootDir, "database/migrations/003_hospital_platform_extensions.sql")
  const rawSql = fs.readFileSync(sqlPath, "utf8")
  const sql = rawSql
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")

  assert.match(sql, /USE\s+ai_doctor_db;/i)

  // Must never contain destructive DDL/DML statements
  assert.doesNotMatch(sql, /\bDROP\s+TABLE\b/i)
  assert.doesNotMatch(sql, /\bTRUNCATE\b/i)
  assert.doesNotMatch(sql, /\bDELETE\s+FROM\b/i)

  // Additive extensions to existing tables
  assert.match(sql, /ALTER\s+TABLE\s+users/i)
  assert.match(sql, /ADD\s+COLUMN\s+role\s+ENUM\('patient',\s*'doctor',\s*'admin'\)/i)
  assert.match(sql, /ALTER\s+TABLE\s+doctors/i)
  assert.match(sql, /verification_status\s+ENUM/i)
  assert.match(sql, /ALTER\s+TABLE\s+appointment_requests/i)

  // 6 additive extension tables (none duplicating existing 16 tables)
  const expectedNewTables = [
    "appointment_status_history",
    "doctor_verifications",
    "patient_consents",
    "virtual_consultation_sessions",
    "consultation_summaries",
    "follow_up_records",
  ]
  for (const tbl of expectedNewTables) {
    assert.match(sql, new RegExp(`CREATE\\s+TABLE\\s+IF\\s+NOT\\s+EXISTS\\s+${tbl}\\b`, "i"))
  }

  // Must not duplicate pre-existing tables
  const existingTables = [
    "users",
    "doctors",
    "appointments",
    "consultations",
    "prescriptions",
    "medical_history",
    "health_records",
    "medicines",
    "pharmacies",
    "system_logs",
  ]
  for (const existing of existingTables) {
    assert.doesNotMatch(sql, new RegExp(`CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?${existing}\\b`, "i"))
  }
})

test("migration 003 rollback script exists and only reverts 003 additions", () => {
  const rollbackPath = path.join(rootDir, "database/migrations/003_hospital_platform_extensions_rollback.sql")
  const sql = fs.readFileSync(rollbackPath, "utf8")
  assert.match(sql, /USE\s+ai_doctor_db;/i)
  assert.match(sql, /DROP\s+TABLE\s+IF\s+EXISTS\s+follow_up_records;/i)
  assert.match(sql, /DROP\s+TABLE\s+IF\s+EXISTS\s+consultation_summaries;/i)
  assert.match(sql, /DROP\s+TABLE\s+IF\s+EXISTS\s+virtual_consultation_sessions;/i)
  assert.match(sql, /DROP\s+TABLE\s+IF\s+EXISTS\s+patient_consents;/i)
  assert.match(sql, /DROP\s+TABLE\s+IF\s+EXISTS\s+doctor_verifications;/i)
  assert.match(sql, /DROP\s+TABLE\s+IF\s+EXISTS\s+appointment_status_history;/i)

  // Must never drop any pre-existing table
  assert.doesNotMatch(sql, /DROP\s+TABLE\s+IF\s+EXISTS\s+(?:users|doctors|appointments|appointment_requests|consultations|prescriptions)\b/i)
})

test("legacy /booking-coming-soon page is stabilized, bilingual, and links to /doctors and /appointments", () => {
  const pageSrc = fs.readFileSync(path.join(rootDir, "app/booking-coming-soon/page.tsx"), "utf8")
  assert.match(pageSrc, /useLanguage/)
  assert.match(pageSrc, /href="\/doctors"/)
  assert.match(pageSrc, /href="\/appointments"/)
  assert.doesNotMatch(pageSrc, /Direct in-app appointment booking is not enabled/i)
})
