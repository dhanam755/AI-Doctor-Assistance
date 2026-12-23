import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");

function readRel(rel) {
  return fs.readFileSync(path.join(rootDir, rel), "utf8");
}

test("Unified global healthcare design tokens & shared primitives replace legacy blush peach tokens", () => {
  const globals = readRel("app/globals.css");
  const card = readRel("components/ui/card.tsx");
  const button = readRel("components/ui/button.tsx");
  const tabs = readRel("components/ui/tabs.tsx");
  const navbar = readRel("components/navbar.tsx");
  const footer = readRel("components/footer.tsx");
  const pageHeader = readRel("components/page-header.tsx");

  assert.match(globals, /#0369a1/);
  assert.match(globals, /#0f766e/);
  assert.match(card, /rounded-2xl border border-\[#e2e8f0\] bg-white/);
  assert.match(button, /bg-\[#0369a1\]/);
  assert.match(tabs, /data-\[state=active\]:bg-\[#0369a1\]/);
  assert.match(navbar, /bg-\[#0369a1\]/);
  assert.doesNotMatch(navbar, /#fbe1d1/);
  assert.match(footer, /border-t border-\[#e2e8f0\]/);
  assert.match(pageHeader, /PageBackButton/);
});

test("Every active page route uses the unified healthcare layout without legacy blush peach or cartoon error screens", () => {
  const routes = [
    "app/page.tsx",
    "app/symptoms/page.tsx",
    "app/medicines/page.tsx",
    "app/doctors/page.tsx",
    "app/appointments/page.tsx",
    "app/ai-video-consultation/page.tsx",
    "app/dashboard/page.tsx",
    "app/records/page.tsx",
    "app/journey/page.tsx",
    "app/discharge-summary/page.tsx",
    "app/doctor-portal/page.tsx",
    "app/teleconsultation/page.tsx",
    "app/auth/page.tsx",
    "app/booking-coming-soon/page.tsx",
    "app/presentation/page.tsx",
    "app/error.tsx",
    "app/not-found.tsx",
  ];

  for (const rel of routes) {
    const src = readRel(rel);
    assert.match(src, /Navbar/, `${rel} must include shared Navbar`);
    assert.doesNotMatch(src, /#fbe1d1|#5d2a1a/, `${rel} must not contain legacy blush peach colors`);
    assert.doesNotMatch(src, /AnimatedGenerateButton|error-tv\.css/, `${rel} must not contain cartoon error TV or animated glow buttons`);
  }

  // Homepage removes technical DB/API strings from workflow
  const home = readRel("app/page.tsx");
  assert.doesNotMatch(home, /MySQL, RxNorm, OpenFDA, and DailyMed/);
});
