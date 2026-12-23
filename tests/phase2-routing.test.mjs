import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

function readAppFile(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), "utf8")
}

function collectFiles(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      collectFiles(full, results)
    } else if (
      (entry.name.endsWith(".tsx") || entry.name.endsWith(".ts")) &&
      !entry.name.includes(" - Copy")
    ) {
      results.push(full)
    }
  }
  return results
}

test("all internal Link href targets resolve to existing App Router pages", () => {
  const sourceFiles = [
    ...collectFiles(path.join(rootDir, "app")),
    ...collectFiles(path.join(rootDir, "components")),
  ]

  const hrefRegex = /href\s*=\s*["'](\/[^"'?#]*)/g
  const discoveredRoutes = new Set()

  for (const file of sourceFiles) {
    const content = fs.readFileSync(file, "utf8")
    let match
    while ((match = hrefRegex.exec(content)) !== null) {
      const route = match[1]
      discoveredRoutes.add(route)
    }
  }

  for (const route of discoveredRoutes) {
    const pageFile =
      route === "/"
        ? path.join(rootDir, "app", "page.tsx")
        : path.join(rootDir, "app", ...route.slice(1).split("/"), "page.tsx")
    assert.ok(fs.existsSync(pageFile), `Missing route page for internal link: ${route} -> ${pageFile}`)
  }
})

test("pages using useSearchParams wrap content in Suspense and handle deep-link params", () => {
  const symptoms = readAppFile("app/symptoms/page.tsx")
  assert.match(symptoms, /<Suspense\b/)
  assert.match(symptoms, /useSearchParams\(\)/)
  assert.match(symptoms, /params\.get\("tab"\)/)
  assert.match(symptoms, /params\.get\("chat"\)/)
  assert.match(symptoms, /params\.get\("q"\)/)

  const medicines = readAppFile("app/medicines/page.tsx")
  assert.match(medicines, /<Suspense\b/)
  assert.match(medicines, /useSearchParams\(\)/)
  assert.match(medicines, /searchParams\.get\("tab"\)/)
  assert.match(medicines, /searchParams\.get\("q"\)/)

  const doctors = readAppFile("app/doctors/page.tsx")
  assert.match(doctors, /<Suspense\b/)
  assert.match(doctors, /useSearchParams\(\)/)
  assert.match(doctors, /searchParams\.get\("specialty"\)/)
  assert.match(doctors, /searchParams\.get\("q"\)/)
})

test("mobile navigation uses Next Link and closes drawer cleanly", () => {
  const revealList = readAppFile("components/ui/image-reveal-list.tsx")
  assert.match(revealList, /from\s+["']next\/link["']/)
  assert.match(revealList, /<Link\b/)

  const navbar = readAppFile("components/navbar.tsx")
  assert.match(navbar, /hoveredIndex === null/)
  assert.match(navbar, /setIsMobileMenuOpen\(false\)/)
})

test("image-loader and basePath do not hardcode GitHub Pages subpath for Vercel root builds", () => {
  const loader = readAppFile("lib/image-loader.js")
  assert.doesNotMatch(loader, /AI-Doctor-Assistance-82/)
  assert.match(loader, /NEXT_PUBLIC_BASE_PATH/)

  const utils = readAppFile("lib/utils.ts")
  assert.doesNotMatch(utils, /AI-Doctor-Assistance-82/)
  assert.match(utils, /NEXT_PUBLIC_BASE_PATH/)
})
