import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { createGoogleGenerativeAI } from "@ai-sdk/google"

import {
  DEFAULT_GEMINI_MODEL,
  resolveAiProviderConfigs,
  generateWithTimeoutAndFallback,
  parseAiJsonResponse,
  sanitizeAiError,
} from "../lib/ai-provider.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

test("resolveAiProviderConfigs supports Gemini env keys and ignores placeholder keys", () => {
  const placeholderOnly = resolveAiProviderConfigs({
    OPENAI_API_KEY: "your-openai-api-key",
    GOOGLE_GENERATIVE_AI_API_KEY: "",
  })
  assert.deepEqual(placeholderOnly, [])

  const geminiViaAlias = resolveAiProviderConfigs({
    GEMINI_API_KEY: "test-gemini-token-value",
  })
  assert.equal(geminiViaAlias.length, 1)
  assert.equal(geminiViaAlias[0].provider, "Google")
  assert.equal(geminiViaAlias[0].modelId, DEFAULT_GEMINI_MODEL)

  const preferGoogle = resolveAiProviderConfigs({
    OPENAI_API_KEY: "test-openai-token-value",
    GOOGLE_GENERATIVE_AI_API_KEY: "test-gemini-token-value",
    AI_PROVIDER_PREFERENCE: "google",
  })
  assert.deepEqual(
    preferGoogle.map((p) => p.provider),
    ["Google", "OpenAI"],
  )
})

test("@ai-sdk/google creates a Gemini model instance cleanly", () => {
  const google = createGoogleGenerativeAI({ apiKey: "dummy-non-secret-key" })
  const model = google("gemini-2.0-flash")
  assert.ok(model)
  assert.equal(model.modelId, "gemini-2.0-flash")
})

test("generateWithTimeoutAndFallback handles timeout and falls back to secondary provider", async () => {
  const providers = [
    { provider: "OpenAI", apiKey: "k1", modelId: "gpt-4o-mini" },
    { provider: "Google", apiKey: "k2", modelId: "gemini-2.0-flash" },
  ]

  const result = await generateWithTimeoutAndFallback({
    providers,
    createModel: (c) => ({ id: c.modelId }),
    timeoutMs: 40,
    generateFn: async ({ model, abortSignal }) => {
      if (model.id === "gpt-4o-mini") {
        // Simulate a hanging primary provider until abort fires
        return await new Promise((resolve, reject) => {
          abortSignal?.addEventListener("abort", () => {
            const err = new Error("Aborted due to timeout")
            err.name = "AbortError"
            reject(err)
          })
        })
      }
      return { text: "Helpful Gemini fallback response." }
    },
    system: "system",
    prompt: "hello",
  })

  assert.equal(result.provider, "Google")
  assert.equal(result.text, "Helpful Gemini fallback response.")
  assert.equal(result.timedOut, false)
})

test("generateWithTimeoutAndFallback returns null with timedOut=true when all providers time out or return empty", async () => {
  const providers = [{ provider: "Google", apiKey: "k2", modelId: "gemini-2.0-flash" }]

  const timeoutResult = await generateWithTimeoutAndFallback({
    providers,
    createModel: (c) => ({ id: c.modelId }),
    timeoutMs: 30,
    generateFn: async ({ abortSignal }) =>
      await new Promise((_, reject) => {
        abortSignal?.addEventListener("abort", () => {
          const err = new Error("Request aborted")
          err.name = "AbortError"
          reject(err)
        })
      }),
    system: "system",
    prompt: "hello",
  })
  assert.equal(timeoutResult.text, null)
  assert.equal(timeoutResult.timedOut, true)

  const emptyResult = await generateWithTimeoutAndFallback({
    providers,
    createModel: (c) => ({ id: c.modelId }),
    timeoutMs: 100,
    generateFn: async () => ({ text: "   " }),
    system: "system",
    prompt: "hello",
  })
  assert.equal(emptyResult.text, null)
  assert.equal(emptyResult.timedOut, false)
})

test("parseAiJsonResponse strips markdown code fences and sanitizeAiError redacts keys", () => {
  const fenced = '```json\n{"disclaimer":"ok","possibleConditions":[]}\n```'
  const parsed = parseAiJsonResponse(fenced)
  assert.deepEqual(parsed, { disclaimer: "ok", possibleConditions: [] })
  assert.equal(parseAiJsonResponse("not json"), null)

  const sanitized = sanitizeAiError(
    new Error("Auth failed with key sk-1234567890abcdef and AIzaSyA12345678901234567890"),
  )
  assert.doesNotMatch(sanitized.message, /sk-1234567890/)
  assert.doesNotMatch(sanitized.message, /AIzaSyA1234567890/)
  assert.match(sanitized.message, /\[REDACTED_KEY\]/)
})

test("frontend chat and symptom flows configure fetch AbortController timeouts", () => {
  const chatUi = fs.readFileSync(path.join(rootDir, "components/ai-doc-chat.tsx"), "utf8")
  assert.match(chatUi, /new AbortController\(\)/)
  assert.match(chatUi, /signal:\s*controller\.signal/)

  const symptomsUi = fs.readFileSync(path.join(rootDir, "app/symptoms/page.tsx"), "utf8")
  assert.match(symptomsUi, /new AbortController\(\)/)
  assert.match(symptomsUi, /signal:\s*controller\.signal/)
})
