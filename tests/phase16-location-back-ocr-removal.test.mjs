import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  resolveBackTarget,
  resolveFallbackRoute,
} from "../lib/back-navigation.ts";
import {
  calculateHaversineKm,
  mergeAndSortUnifiedHospitals,
} from "../lib/location-merge.ts";
import { TAMIL_NADU_HOSPITALS } from "../lib/tamil-nadu-hospitals.ts";
import { findDistrictByName } from "../lib/tamil-nadu-districts.ts";

const rootDir = path.resolve(import.meta.dirname, "..");

function readRel(rel) {
  return fs.readFileSync(path.join(rootDir, rel), "utf8");
}

test("OCR scanner removal: exclusive files, dependencies, and scanner UI are completely absent while records remain intact", () => {
  assert.equal(fs.existsSync(path.join(rootDir, "lib/prescription-ocr.ts")), false);
  assert.equal(fs.existsSync(path.join(rootDir, "components/static-image-scanner.tsx")), false);
  assert.equal(fs.existsSync(path.join(rootDir, "components/camera-scanner.tsx")), false);

  const pkg = JSON.parse(readRel("package.json"));
  assert.equal("tesseract.js" in (pkg.dependencies || {}), false);

  const medicinesPage = readRel("app/medicines/page.tsx");
  assert.doesNotMatch(medicinesPage, /tesseract\.js|prescription-ocr|Rotate 90|Manual Crop|Retry OCR/);

  const panel = readRel("components/my-prescriptions-panel.tsx");
  assert.doesNotMatch(panel, /tesseract\.js|prescription-ocr/);
  assert.match(panel, /Confirm Delete/);
  assert.match(panel, /\/api\/prescriptions\//);
});

test("Back navigation resolves logical parent fallbacks, skips navigation loops, and omits homepage back button", () => {
  assert.equal(resolveFallbackRoute("/records").href, "/dashboard");
  assert.equal(resolveFallbackRoute("/journey").href, "/dashboard");
  assert.equal(resolveFallbackRoute("/discharge-summary").href, "/dashboard");
  assert.equal(resolveFallbackRoute("/appointments").href, "/doctors");
  assert.equal(resolveFallbackRoute("/doctor-portal").href, "/doctors");
  assert.equal(resolveFallbackRoute("/medicines").href, "/");
  assert.equal(resolveFallbackRoute("/doctors").href, "/");

  // Direct entry without history uses logical fallback
  assert.deepEqual(resolveBackTarget([], "/records", "/dashboard"), {
    target: "/dashboard",
    usedHistory: false,
  });

  // In-app history preserves search filters and skips current-route loops
  const stack = ["/doctors?district=Coimbatore&q=Apollo", "/appointments", "/appointments?ref=APT-1"];
  assert.deepEqual(resolveBackTarget(stack, "/appointments", "/doctors"), {
    target: "/doctors?district=Coimbatore&q=Apollo",
    usedHistory: true,
  });

  const homePage = readRel("app/page.tsx");
  assert.doesNotMatch(homePage, /PageBackButton/);

  assert.match(readRel("components/page-header.tsx"), /PageBackButton/);

  for (const pagePath of [
    "app/dashboard/page.tsx",
    "app/symptoms/page.tsx",
    "app/medicines/page.tsx",
    "app/doctors/page.tsx",
    "app/appointments/page.tsx",
    "app/records/page.tsx",
    "app/journey/page.tsx",
    "app/discharge-summary/page.tsx",
    "app/ai-video-consultation/page.tsx",
    "app/auth/page.tsx",
    "app/doctor-portal/page.tsx",
    "app/teleconsultation/page.tsx",
  ]) {
    assert.match(readRel(pagePath), /PageBackButton|PageHeader/, `Missing back navigation in ${pagePath}`);
  }
});

test("Unified hospital merge combines registered, institutional, and nearby results with deduplication and distance sort", () => {
  const chennaiOrigin = { lat: 13.0827, lng: 80.2707 };
  const apollo = TAMIL_NADU_HOSPITALS.find((h) => h.id === "tn-chennai-apollo-greams");
  assert.ok(apollo);

  const externalItems = [
    // Duplicate of Apollo Greams Road from OSM — should deduplicate and keep verified institutional record
    {
      id: "osm-apollo-dup",
      name: "Apollo Hospitals, Greams Road",
      category: "Hospital",
      ownership: "Private",
      district: "Chennai",
      city: "Chennai",
      pincode: "600006",
      address: "Greams Road, Chennai",
      phone: null,
      website: null,
      operating_hours: null,
      specialties: [],
      latitude: 13.063,
      longitude: 80.251,
      distance_km: 2.5,
      directions_url: "https://www.openstreetmap.org/directions?to=13.063,80.251",
      verification_status: "public_map_unverified",
      source_name: "© OpenStreetMap contributors (ODbL)",
      source_url: "https://www.openstreetmap.org/copyright",
      last_verified_at: null,
    },
    // Registered DB hospital very close to origin
    {
      id: "db-hospital-10",
      name: "Platform Registered Heart Center",
      category: "Registered Clinic / Hospital",
      ownership: "Private",
      district: "Chennai",
      city: "Chennai",
      pincode: "600001",
      address: "Park Town, Chennai",
      phone: "044-25305000",
      website: null,
      operating_hours: "24/7",
      specialties: ["Cardiology"],
      latitude: 13.083,
      longitude: 80.275,
      distance_km: 0.45,
      directions_url: "https://www.openstreetmap.org/directions?to=13.083,80.275",
      platform_status: "registered",
      verification_status: "officially_verified",
      source_name: "AI Doctor Provider Registry (ai_doctor_db)",
      source_url: "",
      last_verified_at: null,
    },
    // Distant nearby hospital
    {
      id: "osm-tambaram-99",
      name: "Tambaram Community Hospital",
      category: "Hospital",
      ownership: "Government",
      district: "Chengalpattu",
      city: "Tambaram",
      pincode: "600045",
      address: "Tambaram, Tamil Nadu",
      phone: null,
      website: null,
      operating_hours: null,
      specialties: [],
      latitude: 12.9249,
      longitude: 80.1,
      distance_km: 25.4,
      directions_url: "https://www.openstreetmap.org/directions?to=12.9249,80.1",
      verification_status: "public_map_unverified",
      source_name: "© OpenStreetMap contributors (ODbL)",
      source_url: "https://www.openstreetmap.org/copyright",
      last_verified_at: null,
    },
  ];

  const unified = mergeAndSortUnifiedHospitals({
    institutional: [apollo],
    externalItems,
    origin: chennaiOrigin,
    resolveDistrict: findDistrictByName,
  });

  // Deduplicated count: Apollo (1) + Registered (1) + Tambaram (1) = 3
  assert.equal(unified.length, 3);
  assert.equal(unified[0].name, "Apollo Hospitals, Greams Road");
  assert.equal(unified[0].platformStatus, "verified");
  assert.equal(unified[1].name, "Platform Registered Heart Center");
  assert.equal(unified[1].platformStatus, "registered");
  assert.equal(unified[2].name, "Tambaram Community Hospital");
  assert.equal(unified[2].platformStatus, "nearby");
  assert.ok(unified[2].distanceKm > unified[1].distanceKm);
  assert.ok(calculateHaversineKm(13.0827, 80.2707, 13.0827, 80.2707) === 0);
});

test("Shared LocationProvider persists across Doctors and Pharmacies routes", () => {
  const layout = readRel("app/layout.tsx");
  assert.match(layout, /LocationProvider/);

  const doctors = readRel("app/doctors/page.tsx");
  assert.match(doctors, /useSharedLocation/);
  assert.match(doctors, /LocationSearchBar/);

  const pharmacyPanel = readRel("components/pharmacy-availability-panel.tsx");
  assert.match(pharmacyPanel, /useSharedLocation/);
  assert.match(pharmacyPanel, /LocationSearchBar/);
  assert.match(pharmacyPanel, /Availability not verified – Contact pharmacy/);
});
