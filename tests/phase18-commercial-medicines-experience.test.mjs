import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");

function readRel(rel) {
  return fs.readFileSync(path.join(rootDir, rel), "utf8");
}

test("Medicines page replaces developer/API jargon with patient-friendly commercial copy", () => {
  const medicinesPage = readRel("app/medicines/page.tsx");
  const pharmacyPanel = readRel("components/pharmacy-availability-panel.tsx");
  const i18n = readRel("lib/i18n.ts");

  // Patient-friendly headings and search placeholders
  assert.match(i18n, /pageTitle:\s*"Medicines"/);
  assert.match(i18n, /Find clear, reliable information about medicines, their uses, precautions, and available forms\./);
  assert.match(i18n, /searchTitle:\s*"Find Medicine Information"/);
  assert.match(i18n, /searchSubtitle:\s*"Search by medicine name, brand, or active ingredient\."/);
  assert.match(i18n, /searchPlaceholder:\s*"Enter a medicine name"/);

  // Popular chips preserved cleanly
  for (const med of [
    "Paracetamol",
    "Crocin",
    "Dolo 650",
    "Ibuprofen",
    "Azithromycin",
    "Omeprazole",
    "Cetirizine",
    "Metformin",
    "Amlodipine",
    "Amoxicillin",
    "Pantoprazole",
    "Vitamin D3",
  ]) {
    assert.ok(medicinesPage.includes(`"${med}"`), `Expected popular chip: ${med}`);
  }

  // No developer database/API names exposed in rendered UI strings
  assert.doesNotMatch(
    i18n,
    /MySQL, RxNorm, OpenFDA, and DailyMed|Check OpenFDA Label|Checking OpenFDA/,
  );
  assert.doesNotMatch(
    medicinesPage,
    /sourceDiagnostics|RxNorm RxCUI|local records, RxNorm|Live drug label services|PharmacyLinks|Swiggy Instamart|Blinkit|Zepto/,
  );

  // Separate professional Nearby Pharmacies heading and honest stock wording
  assert.match(pharmacyPanel, /Find Pharmacies Near You/);
  assert.match(
    pharmacyPanel,
    /Discover pharmacies in your area and contact them to check medicine availability\./,
  );
  assert.match(pharmacyPanel, /Availability not verified – Contact pharmacy/);
  assert.doesNotMatch(pharmacyPanel, /availabilityData\.openfda_notice|Unified Pharmacies Near/);
});

test("Medicines page keeps working filters, allergy/interaction sections, and subtle safety notice", () => {
  const medicinesPage = readRel("app/medicines/page.tsx");

  assert.match(medicinesPage, /handleCategoryChange/);
  assert.match(medicinesPage, /handleFormChange/);
  assert.match(medicinesPage, /allergyWarnings/);
  assert.match(medicinesPage, /drugInteractions/);
  assert.match(medicinesPage, /Allergy & Interaction Warnings/);
  assert.match(medicinesPage, /t\.medicines\.safetyTitle/);
});
