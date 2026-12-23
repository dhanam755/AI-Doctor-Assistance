import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");

function readRel(relPath) {
  return fs.readFileSync(path.join(projectRoot, relPath), "utf8");
}

test("Migration 005 SQL and rollback exist and are non-destructive", () => {
  const upSql = readRel("database/migrations/005_medicine_catalog_provenance.sql");
  const downSql = readRel("database/migrations/005_medicine_catalog_provenance_rollback.sql");

  assert.match(upSql, /ALTER TABLE medicines/i);
  assert.match(upSql, /active_ingredients/);
  assert.match(upSql, /salt_composition/);
  assert.match(upSql, /boxed_warning/);
  assert.match(upSql, /drug_interactions/);
  assert.match(upSql, /rxcui/);
  assert.match(upSql, /dailymed_setid/);
  assert.doesNotMatch(upSql, /DROP TABLE/i);
  assert.match(downSql, /DROP COLUMN/i);
});

test("Next.js /api/medicines server proxy enforces query validation and rate limiting", () => {
  const apiRoute = readRel("app/api/medicines/route.ts");
  assert.match(apiRoute, /checkRateLimit/);
  assert.match(apiRoute, /action/);
  assert.match(apiRoute, /action !== "search" && action !== "suggestions"/);
  assert.match(apiRoute, /\/medicines\/\$\{action\}/);
  assert.match(apiRoute, /status:\s*503/);
});

test("Medicines page expands clinical safety monographs and removes the Prescription OCR scanner while keeping search & nearby pharmacies", () => {
  const medicinesPage = readRel("app/medicines/page.tsx");

  // Multi-source search, filters, history, pagination, monograph fields
  assert.match(medicinesPage, /action:\s*"search"/);
  assert.match(medicinesPage, /\/api\/medicines\/\?/);
  assert.match(medicinesPage, /\/api\/medicines\/\?action=suggestions/);
  assert.match(medicinesPage, /ai-doctor-med-history/);
  assert.match(medicinesPage, /selectedCategory/);
  assert.match(medicinesPage, /selectedForm/);
  assert.match(medicinesPage, /boxedWarning/);
  assert.match(medicinesPage, /drugInteractions/);
  assert.match(medicinesPage, /pregnancyCaution/);
  assert.match(medicinesPage, /contraindications/);
  assert.match(medicinesPage, /Load More Results/);
  assert.match(medicinesPage, /PharmacyAvailabilityPanel/);

  // Prescription OCR Scanner completely removed
  assert.doesNotMatch(medicinesPage, /Rotate 90°|Manual Crop Region|Retry OCR|tesseract\.js|prescription-ocr/);

  // Neon wrapper removed
  assert.doesNotMatch(medicinesPage, /BorderGlow/);
});

test("Commercial UI cleanup removes AI-showcase widgets from home and symptoms while preserving emergency and clinical workflows", () => {
  const homePage = readRel("app/page.tsx");
  const symptomsPage = readRel("app/symptoms/page.tsx");

  assert.doesNotMatch(homePage, /VantaCellsBg|BorderGlow|AnimatedGenerateButton/);
  assert.doesNotMatch(homePage, /Ready for a consultation\?|400\+|17\+/);
  assert.match(homePage, /\/symptoms/);
  assert.match(homePage, /\/medicines/);
  assert.match(homePage, /\/doctors/);
  assert.match(homePage, /\/appointments/);
  assert.match(homePage, /\/records/);
  assert.match(homePage, /112/);

  assert.doesNotMatch(symptomsPage, /CircuitBoard|AnimatedGenerateButton/);
  assert.match(symptomsPage, /handleAnalyzeSymptoms/);
  assert.match(symptomsPage, /t\.symptoms\.analyzeButton/);
});

test("Unused duplicate backup components (* - Copy.tsx) have been cleaned up", () => {
  const uiDir = path.join(projectRoot, "components", "ui");
  const files = fs.readdirSync(uiDir);
  const copyFiles = files.filter((f) => f.includes(" - Copy"));
  assert.equal(copyFiles.length, 0);
});
