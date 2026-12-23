import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");

function readRel(rel) {
  return fs.readFileSync(path.join(rootDir, rel), "utf8");
}

test("Virtual Doctor API route enforces auth, explicit consent, text validation, and rejects audio storage", () => {
  const route = readRel("app/api/virtual-doctor/route.ts");

  assert.match(route, /if \(action === "save_summary"\)/);
  assert.match(route, /Audio recordings are never accepted or stored/);
  assert.match(route, /Please sign in to save your consultation summary/);
  assert.match(route, /if \(parsed\.data\.consentGranted !== true\)/);
  assert.match(route, /rawSummaryText\.length < 10 \|\| rawSummaryText\.length > 8000/);
  assert.match(route, /session_token:\s*rawSessionToken/);
  assert.match(route, /Array\.isArray\(rawDetail\)/);
});

test("AI Virtual Consultation page requires consent, prevents duplicate clicks, preserves draft on error, and handles missing Migration 003", () => {
  const page = readRel("app/ai-video-consultation/page.tsx");

  // Consent and session tracking
  assert.match(page, /createConsultationSessionToken/);
  assert.match(page, /savingSummaryRef\.current \|\| savedSummaryId !== null/);
  assert.match(page, /consentChecked/);
  assert.match(page, /draftNotSavedBadge/);
  assert.match(page, /savedBadge/);

  // Explicit migration-required message & retry preservation
  assert.match(page, /003_hospital_platform_extensions\.sql/);
  assert.match(page, /migrationRequiredTitle/);
  assert.match(page, /summaryPreservedHint/);
  assert.match(page, /retrySaveButton/);
  assert.match(page, /persistedId === null/);
  assert.doesNotMatch(page, /MediaRecorder/);
});

test("Bilingual dictionary defines complete EN and TA virtualDoctor summary & error keys", () => {
  const i18n = readRel("lib/i18n.ts");

  const requiredKeys = [
    "draftNotSavedBadge",
    "savedBadge",
    "summaryReviewHint",
    "consentCheckboxLabel",
    "saveSummaryButton",
    "retrySaveButton",
    "summarySavedSuccess",
    "summaryAlreadySaved",
    "migrationRequiredTitle",
    "migrationRequiredBody",
    "summaryPreservedHint",
    "summaryGenerateError",
    "consentRequiredError",
    "signInExpiredError",
    "summaryTooShortError",
  ];

  for (const key of requiredKeys) {
    const matches = i18n.match(new RegExp(`\\b${key}:`, "g")) || [];
    assert.ok(
      matches.length >= 3,
      `Expected '${key}' in Translation type, English dictionary, and Tamil dictionary (found ${matches.length})`,
    );
  }
});
