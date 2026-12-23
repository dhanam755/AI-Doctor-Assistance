import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  classifyAiError,
  formatAiFailureStatus,
  generateWithTimeoutAndFallback,
  resolveAiProviderConfigs,
} from "../lib/ai-provider.ts"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

test("resolveAiProviderConfigs prioritizes Gemini by default and handles missing keys", () => {
  // Missing keys scenario
  assert.deepEqual(resolveAiProviderConfigs({}), [])
  assert.deepEqual(
    resolveAiProviderConfigs({
      GOOGLE_GENERATIVE_AI_API_KEY: "your-gemini-key",
      OPENAI_API_KEY: "sk-your-openai-key",
    }),
    [],
  )

  // Both configured, no explicit preference -> Gemini prioritized first
  const defaultOrder = resolveAiProviderConfigs({
    GOOGLE_GENERATIVE_AI_API_KEY: "dummy-gemini-key-value",
    OPENAI_API_KEY: "dummy-openai-key-value",
  })
  assert.deepEqual(
    defaultOrder.map((p) => p.provider),
    ["Google", "OpenAI"],
  )

  // Explicit OpenAI preference still respected
  const openaiPreferred = resolveAiProviderConfigs({
    GEMINI_API_KEY: "dummy-gemini-key-value",
    OPENAI_API_KEY: "dummy-openai-key-value",
    AI_PROVIDER_PREFERENCE: "openai",
  })
  assert.deepEqual(
    openaiPreferred.map((p) => p.provider),
    ["OpenAI", "Google"],
  )
})

test("classifyAiError classifies all 7 required error categories accurately", () => {
  // 1. RATE_LIMIT (429)
  const err429 = Object.assign(new Error("Quota exceeded: RESOURCE_EXHAUSTED"), { statusCode: 429 })
  const c429 = classifyAiError(err429)
  assert.equal(c429.code, "RATE_LIMIT")
  assert.equal(c429.httpStatus, 429)
  assert.equal(c429.retryable, true)

  // 2. SERVICE_UNAVAILABLE (503)
  const err503 = Object.assign(new Error("The model is overloaded. Please try again later."), { statusCode: 503 })
  const c503 = classifyAiError(err503)
  assert.equal(c503.code, "SERVICE_UNAVAILABLE")
  assert.equal(c503.httpStatus, 503)
  assert.equal(c503.retryable, true)

  // 3. NETWORK_ERROR
  const netErr = Object.assign(new Error("fetch failed"), { cause: { code: "ENOTFOUND" } })
  const cNet = classifyAiError(netErr)
  assert.equal(cNet.code, "NETWORK_ERROR")
  assert.equal(cNet.retryable, true)

  // 4. TIMEOUT
  const abortErr = new Error("The operation was aborted due to timeout")
  abortErr.name = "AbortError"
  const cTimeout = classifyAiError(abortErr)
  assert.equal(cTimeout.code, "TIMEOUT")
  assert.equal(cTimeout.timedOut, true)
  assert.equal(cTimeout.retryable, true)

  // 5. INVALID_RESPONSE
  const invalidErr = new SyntaxError("Unexpected token < in JSON at position 0")
  const cInvalid = classifyAiError(invalidErr)
  assert.equal(cInvalid.code, "INVALID_RESPONSE")
  assert.equal(cInvalid.retryable, false)

  // 6. AUTHENTICATION_ERROR
  const authErr = Object.assign(new Error("API_KEY_INVALID for key AIzaSyB123456789012345678901234"), {
    statusCode: 401,
  })
  const cAuth = classifyAiError(authErr)
  assert.equal(cAuth.code, "AUTHENTICATION_ERROR")
  assert.equal(cAuth.httpStatus, 401)
  assert.equal(cAuth.retryable, false)
  assert.doesNotMatch(cAuth.message, /AIzaSyB1234567890/)
  assert.match(cAuth.message, /\[REDACTED_KEY\]/)

  // 7. UNKNOWN_ERROR
  const unknownErr = new Error("Something completely unexpected occurred")
  const cUnknown = classifyAiError(unknownErr)
  assert.equal(cUnknown.code, "UNKNOWN_ERROR")
  assert.equal(cUnknown.retryable, false)
})

test("generateWithTimeoutAndFallback returns structured errorCode and never fabricates text on failure", async () => {
  const geminiOnly = [{ provider: "Google", apiKey: "dummy-key", modelId: "gemini-2.0-flash" }]

  // 429 quota error
  const rateLimited = await generateWithTimeoutAndFallback({
    providers: geminiOnly,
    createModel: (c) => ({ id: c.modelId }),
    generateFn: async () => {
      throw Object.assign(new Error("429 Too Many Requests"), { statusCode: 429 })
    },
    system: "sys",
    prompt: "hello",
  })
  assert.equal(rateLimited.text, null)
  assert.equal(rateLimited.errorCode, "RATE_LIMIT")
  assert.equal(rateLimited.attempts.length, 1)
  assert.equal(rateLimited.attempts[0].errorCode, "RATE_LIMIT")

  // 503 service unavailable
  const unavailable = await generateWithTimeoutAndFallback({
    providers: geminiOnly,
    createModel: (c) => ({ id: c.modelId }),
    generateFn: async () => {
      throw Object.assign(new Error("503 Service Unavailable"), { statusCode: 503 })
    },
    system: "sys",
    prompt: "hello",
  })
  assert.equal(unavailable.text, null)
  assert.equal(unavailable.errorCode, "SERVICE_UNAVAILABLE")

  // Empty / invalid response
  const emptyResp = await generateWithTimeoutAndFallback({
    providers: geminiOnly,
    createModel: (c) => ({ id: c.modelId }),
    generateFn: async () => ({ text: "" }),
    system: "sys",
    prompt: "hello",
  })
  assert.equal(emptyResp.text, null)
  assert.equal(emptyResp.errorCode, "INVALID_RESPONSE")

  // Missing-key / zero-provider scenario
  const noProviders = await generateWithTimeoutAndFallback({
    providers: [],
    createModel: (c) => ({ id: c.modelId }),
    generateFn: async () => ({ text: "should not be called" }),
    system: "sys",
    prompt: "hello",
  })
  assert.equal(noProviders.text, null)
  assert.equal(noProviders.errorCode, null)
  assert.equal(noProviders.attempts.length, 0)
})

test("formatAiFailureStatus maps each error category to clear non-fabricated fallback messages", () => {
  assert.match(formatAiFailureStatus("RATE_LIMIT", "local-analysis"), /429|quota/i)
  assert.match(formatAiFailureStatus("SERVICE_UNAVAILABLE", "local-analysis"), /503|unavailable/i)
  assert.match(formatAiFailureStatus("NETWORK_ERROR", "local-analysis"), /network/i)
  assert.match(formatAiFailureStatus("TIMEOUT", "local-analysis"), /timed out/i)
  assert.match(formatAiFailureStatus("INVALID_RESPONSE", "local-analysis"), /invalid response/i)
  assert.match(formatAiFailureStatus("AUTHENTICATION_ERROR", "local-analysis"), /authentication/i)

  assert.match(formatAiFailureStatus("RATE_LIMIT", "offline-chat"), /Rate Limited/i)
  assert.match(formatAiFailureStatus("SERVICE_UNAVAILABLE", "offline-chat"), /Service Unavailable/i)
  assert.match(formatAiFailureStatus("NETWORK_ERROR", "offline-chat"), /Network Error/i)
  assert.match(formatAiFailureStatus("TIMEOUT", "offline-chat"), /Timeout/i)
  assert.match(formatAiFailureStatus("INVALID_RESPONSE", "offline-chat"), /Invalid AI Response/i)
  assert.match(formatAiFailureStatus("AUTHENTICATION_ERROR", "offline-chat"), /Authentication Error/i)
})

test("API routes preserve emergency detection before AI calls and expose structured aiErrorCode", () => {
  for (const relPath of ["app/api/analyze-symptoms/route.ts", "app/api/chat-doctor/route.ts"]) {
    const content = fs.readFileSync(path.join(rootDir, relPath), "utf8")
    const emergencyIdx = content.indexOf("detectEmergency(")
    const providerIdx = content.indexOf("resolveAiProviderConfigs(")
    assert.ok(emergencyIdx > -1 && providerIdx > -1, `Expected emergency & provider calls in ${relPath}`)
    assert.ok(emergencyIdx < providerIdx, `detectEmergency must run before AI provider resolution in ${relPath}`)
    assert.match(content, /aiErrorCode/)
    assert.match(content, /formatAiFailureStatus/)
  }
})
