import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  checkRateLimit,
  readJsonBodyWithLimit,
  resetRateLimitStore,
} from "../lib/api-security.ts"
import { classifyAiError, formatAiFailureStatus } from "../lib/ai-provider.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

test("checkRateLimit enforces sliding window limits and resets after window", () => {
  resetRateLimitStore()
  const key = "test-route:127.0.0.1"
  const opts = { limit: 3, windowMs: 10_000 }

  assert.equal(checkRateLimit(key, opts, 1000).allowed, true)
  assert.equal(checkRateLimit(key, opts, 2000).allowed, true)
  assert.equal(checkRateLimit(key, opts, 3000).allowed, true)

  const blocked = checkRateLimit(key, opts, 4000)
  assert.equal(blocked.allowed, false)
  assert.equal(blocked.remaining, 0)
  assert.ok(blocked.retryAfterSeconds >= 1)

  // After window passes, requests are allowed again
  const recovered = checkRateLimit(key, opts, 12_000)
  assert.equal(recovered.allowed, true)
})

test("readJsonBodyWithLimit rejects oversized payloads with 413 and malformed JSON with 400", async () => {
  const okReq = new Request("http://localhost/api/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symptoms: "cough" }),
  })
  const okRes = await readJsonBodyWithLimit(okReq, 1024)
  assert.equal(okRes.ok, true)

  const oversizedReq = new Request("http://localhost/api/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: "x".repeat(500) }),
  })
  const oversizedRes = await readJsonBodyWithLimit(oversizedReq, 100)
  assert.equal(oversizedRes.ok, false)
  if (!oversizedRes.ok) {
    assert.equal(oversizedRes.status, 413)
  }

  const badJsonReq = new Request("http://localhost/api/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not valid json",
  })
  const badJsonRes = await readJsonBodyWithLimit(badJsonReq, 1024)
  assert.equal(badJsonRes.ok, false)
  if (!badJsonRes.ok) {
    assert.equal(badJsonRes.status, 400)
  }
})

test("classifyAiError explicitly handles HTTP 400 and HTTP 500 in addition to 401/403/429/503", () => {
  const c400 = classifyAiError(Object.assign(new Error("Bad request: invalid argument"), { statusCode: 400 }))
  assert.equal(c400.code, "BAD_REQUEST")
  assert.equal(c400.httpStatus, 400)
  assert.match(formatAiFailureStatus("BAD_REQUEST", "local-analysis"), /400|rejected/i)

  const c500 = classifyAiError(Object.assign(new Error("Internal server error"), { statusCode: 500 }))
  assert.equal(c500.code, "SERVER_ERROR")
  assert.equal(c500.httpStatus, 500)
  assert.equal(c500.retryable, true)
  assert.match(formatAiFailureStatus("SERVER_ERROR", "local-analysis"), /500|server error/i)
})

test("all 5 active Next.js API routes enforce rate limiting and payload size limits", () => {
  const routes = [
    "app/api/analyze-symptoms/route.ts",
    "app/api/chat-doctor/route.ts",
    "app/api/log-error/route.ts",
    "app/api/health-risk-assessment/route.ts",
    "app/api/python-medical-analysis/route.ts",
  ]
  for (const rel of routes) {
    const src = fs.readFileSync(path.join(rootDir, rel), "utf8")
    assert.match(src, /checkRateLimit/, `Missing checkRateLimit in ${rel}`)
    assert.match(src, /readJsonBodyWithLimit/, `Missing readJsonBodyWithLimit in ${rel}`)
    assert.match(src, /Retry-After/, `Missing Retry-After header in ${rel}`)
  }
})

test("layout avoids render-blocking CDN scripts, allows mobile zoom, and hardens client error reporting", () => {
  const layout = fs.readFileSync(path.join(rootDir, "app/layout.tsx"), "utf8")
  assert.doesNotMatch(layout, /strategy="beforeInteractive"/)
  assert.doesNotMatch(layout, /userScalable:\s*false/)
  assert.match(layout, /\/api\/log-error\//)
  assert.match(layout, /\.catch\(/)
})

test(".env.example documents required variables without real secrets and .gitignore protects .env", () => {
  const envExample = fs.readFileSync(path.join(rootDir, ".env.example"), "utf8")
  assert.match(envExample, /GOOGLE_GENERATIVE_AI_API_KEY=/)
  assert.match(envExample, /DATABASE_URL=/)
  assert.match(envExample, /AUTH_SECRET=/)
  assert.match(envExample, /FRONTEND_ORIGIN=/)
  assert.doesNotMatch(envExample, /AIza[0-9A-Za-z_-]{20,}/)
  assert.doesNotMatch(envExample, /sk-[a-zA-Z0-9_-]{20,}/)

  const gitignore = fs.readFileSync(path.join(rootDir, ".gitignore"), "utf8")
  assert.match(gitignore, /^\.env\*/m)
  assert.match(gitignore, /^!\.env\.example/m)
})
