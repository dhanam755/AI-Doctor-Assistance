import type { LanguageModel } from "ai"

export type AiProviderName = "OpenAI" | "Google"

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"

export type AiErrorCode =
  | "BAD_REQUEST"
  | "RATE_LIMIT"
  | "SERVER_ERROR"
  | "SERVICE_UNAVAILABLE"
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "INVALID_RESPONSE"
  | "AUTHENTICATION_ERROR"
  | "UNKNOWN_ERROR"

export interface AiProviderConfig {
  provider: AiProviderName
  apiKey: string
  modelId: string
}

export interface GenerateTextParams {
  model: LanguageModel
  system: string
  prompt: string
  abortSignal?: AbortSignal
  maxOutputTokens?: number
}

export type GenerateTextFn = (params: GenerateTextParams) => Promise<{ text: string }>

export interface ClassifiedAiError {
  code: AiErrorCode
  message: string
  httpStatus: number | null
  timedOut: boolean
  retryable: boolean
}

export interface AiProviderAttemptError {
  provider: AiProviderName
  modelId: string
  errorCode: AiErrorCode
  httpStatus: number | null
  message: string
}

export interface AiGenerationResult {
  text: string | null
  provider: AiProviderName | null
  modelId: string | null
  timedOut: boolean
  errorCode: AiErrorCode | null
  errorReason: string | null
  attempts: AiProviderAttemptError[]
}

const PLACEHOLDER_KEY_PATTERNS = [
  /^your[-_]/i,
  /^replace[-_]/i,
  /^sk-your/i,
  /^test[-_]placeholder/i,
]

const NETWORK_ERROR_CODES = new Set([
  "ENOTFOUND",
  "ECONNREFUSED",
  "ECONNRESET",
  "EAI_AGAIN",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EPIPE",
  "UND_ERR_SOCKET",
])

function cleanApiKey(raw: string | undefined): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (PLACEHOLDER_KEY_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return null
  }
  return trimmed
}

function redactErrorMessage(raw: string): string {
  return raw
    .replace(/sk-[a-zA-Z0-9_-]{10,}/g, "[REDACTED_KEY]")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_KEY]")
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]{8,}/gi, "Bearer [REDACTED_TOKEN]")
    .replace(
      /(mysql(?:\+pymysql)?|postgres(?:ql)?|mongodb(?:\+srv)?):\/\/[^\s"'`]+/gi,
      "$1://[REDACTED_CREDENTIALS]",
    )
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, 240)
}

function extractHttpStatus(err: unknown): number | null {
  if (!err || typeof err !== "object") return null
  const rec = err as Record<string, unknown>
  const direct = rec.statusCode ?? rec.status
  if (typeof direct === "number" && Number.isInteger(direct)) return direct
  const response = rec.response
  if (response && typeof response === "object") {
    const respStatus = (response as Record<string, unknown>).status
    if (typeof respStatus === "number" && Number.isInteger(respStatus)) return respStatus
  }
  const cause = rec.cause
  if (cause && typeof cause === "object") {
    return extractHttpStatus(cause)
  }
  return null
}

function extractSystemErrorCode(err: unknown): string | null {
  if (!err || typeof err !== "object") return null
  const rec = err as Record<string, unknown>
  if (typeof rec.code === "string" && rec.code.trim()) {
    return rec.code.trim().toUpperCase()
  }
  if (rec.cause && typeof rec.cause === "object") {
    return extractSystemErrorCode(rec.cause)
  }
  return null
}

/**
 * Resolve configured AI providers from environment variables without exposing secrets.
 * Supports GOOGLE_GENERATIVE_AI_API_KEY (or GEMINI_API_KEY alias) and OPENAI_API_KEY.
 * Prioritizes Gemini (Google) whenever a valid Gemini key is configured, unless
 * AI_PROVIDER_PREFERENCE is explicitly set to "openai".
 */
export function resolveAiProviderConfigs(
  env: Record<string, string | undefined> = process.env,
  options?: {
    openaiModel?: string
    googleModel?: string
  },
): AiProviderConfig[] {
  const googleKey = cleanApiKey(env.GOOGLE_GENERATIVE_AI_API_KEY) ?? cleanApiKey(env.GEMINI_API_KEY)
  const openaiKey = cleanApiKey(env.OPENAI_API_KEY)

  const googleConfig: AiProviderConfig | null = googleKey
    ? {
        provider: "Google",
        apiKey: googleKey,
        modelId: options?.googleModel || env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
      }
    : null

  const openaiConfig: AiProviderConfig | null = openaiKey
    ? {
        provider: "OpenAI",
        apiKey: openaiKey,
        modelId: options?.openaiModel || env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      }
    : null

  const preferOpenAi = env.AI_PROVIDER_PREFERENCE?.trim().toLowerCase() === "openai"
  const ordered = preferOpenAi ? [openaiConfig, googleConfig] : [googleConfig, openaiConfig]

  return ordered.filter((c): c is AiProviderConfig => c !== null)
}

/**
 * Classify an AI provider error into a safe, structured error category without leaking secrets.
 */
export function classifyAiError(err: unknown): ClassifiedAiError {
  const httpStatus = extractHttpStatus(err)
  const sysCode = extractSystemErrorCode(err)
  const errName = err instanceof Error ? err.name : ""
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === "string"
        ? err
        : err && typeof err === "object" && typeof (err as Record<string, unknown>).message === "string"
          ? String((err as Record<string, unknown>).message)
          : ""
  const safeMessage = redactErrorMessage(rawMessage) || errName || "Unknown AI error"

  // 1. Timeout / Abort
  if (
    errName === "TimeoutError" ||
    errName === "AbortError" ||
    sysCode === "ETIMEDOUT" ||
    sysCode === "UND_ERR_CONNECT_TIMEOUT" ||
    /timed?\s*out|aborted|deadline exceeded/i.test(rawMessage)
  ) {
    return {
      code: "TIMEOUT",
      message: safeMessage,
      httpStatus,
      timedOut: true,
      retryable: true,
    }
  }

  // 2. Rate limit / Quota (HTTP 429)
  if (
    httpStatus === 429 ||
    /\b429\b|rate[\s_-]*limit|quota|too many requests|resource_exhausted/i.test(rawMessage)
  ) {
    return {
      code: "RATE_LIMIT",
      message: safeMessage,
      httpStatus: httpStatus ?? 429,
      timedOut: false,
      retryable: true,
    }
  }

  // 3. Capacity / Service Unavailable (HTTP 503 / 502 / 504)
  if (
    httpStatus === 503 ||
    httpStatus === 502 ||
    httpStatus === 504 ||
    /\b503\b|service unavailable|overloaded|capacity|temporarily unavailable/i.test(rawMessage)
  ) {
    return {
      code: "SERVICE_UNAVAILABLE",
      message: safeMessage,
      httpStatus: httpStatus ?? 503,
      timedOut: false,
      retryable: true,
    }
  }

  // 3b. Internal Server Error (HTTP 500)
  if (httpStatus === 500 || /\b500\b|internal server error/i.test(rawMessage)) {
    return {
      code: "SERVER_ERROR",
      message: safeMessage,
      httpStatus: httpStatus ?? 500,
      timedOut: false,
      retryable: true,
    }
  }

  // 4. Authentication / Permission (HTTP 401 / 403)
  if (
    httpStatus === 401 ||
    httpStatus === 403 ||
    /\b40[13]\b|invalid api key|api[_\s-]*key.*invalid|api_key_invalid|unauthorized|permission[_\s-]*denied|authentication failed/i.test(
      rawMessage,
    )
  ) {
    return {
      code: "AUTHENTICATION_ERROR",
      message: safeMessage,
      httpStatus: httpStatus ?? 401,
      timedOut: false,
      retryable: false,
    }
  }

  // 4b. Bad Request (HTTP 400)
  if (httpStatus === 400 || /\b400\b|bad request|invalid argument/i.test(rawMessage)) {
    return {
      code: "BAD_REQUEST",
      message: safeMessage,
      httpStatus: httpStatus ?? 400,
      timedOut: false,
      retryable: false,
    }
  }

  // 5. Network failure
  if (
    (sysCode && NETWORK_ERROR_CODES.has(sysCode)) ||
    /fetch failed|network error|failed to fetch|socket hang up|econnrefused|econnreset|enotfound|getaddrinfo/i.test(
      rawMessage,
    )
  ) {
    return {
      code: "NETWORK_ERROR",
      message: safeMessage,
      httpStatus: null,
      timedOut: false,
      retryable: true,
    }
  }

  // 6. Invalid / malformed response
  if (
    err instanceof SyntaxError ||
    /invalid[\s_-]*(?:json|response)|unexpected token|empty response|malformed response/i.test(rawMessage)
  ) {
    return {
      code: "INVALID_RESPONSE",
      message: safeMessage,
      httpStatus,
      timedOut: false,
      retryable: false,
    }
  }

  return {
    code: "UNKNOWN_ERROR",
    message: safeMessage,
    httpStatus,
    timedOut: false,
    retryable: false,
  }
}

export function sanitizeAiError(err: unknown): ClassifiedAiError {
  return classifyAiError(err)
}

export function formatAiFailureStatus(
  errorCode: AiErrorCode | null,
  mode: "local-analysis" | "offline-chat",
): string {
  if (mode === "local-analysis") {
    switch (errorCode) {
      case "BAD_REQUEST":
        return "AI request rejected (400) - using local analysis"
      case "RATE_LIMIT":
        return "AI quota limit reached (429) - using local analysis"
      case "SERVER_ERROR":
        return "AI provider server error (500) - using local analysis"
      case "SERVICE_UNAVAILABLE":
        return "AI service temporarily unavailable (503) - using local analysis"
      case "NETWORK_ERROR":
        return "AI network connection failed - using local analysis"
      case "TIMEOUT":
        return "AI request timed out - using local analysis"
      case "INVALID_RESPONSE":
        return "AI returned an invalid response - using local analysis"
      case "AUTHENTICATION_ERROR":
        return "AI authentication failed - using local analysis"
      default:
        return "AI service unavailable - using local analysis"
    }
  }

  switch (errorCode) {
    case "BAD_REQUEST":
      return "Offline Fallback Mode (Bad Request)"
    case "RATE_LIMIT":
      return "Offline Fallback Mode (Rate Limited)"
    case "SERVER_ERROR":
      return "Offline Fallback Mode (Provider Error)"
    case "SERVICE_UNAVAILABLE":
      return "Offline Fallback Mode (Service Unavailable)"
    case "NETWORK_ERROR":
      return "Offline Fallback Mode (Network Error)"
    case "TIMEOUT":
      return "Offline Fallback Mode (Timeout)"
    case "INVALID_RESPONSE":
      return "Offline Fallback Mode (Invalid AI Response)"
    case "AUTHENTICATION_ERROR":
      return "Offline Fallback Mode (Authentication Error)"
    default:
      return "Offline Fallback Mode"
  }
}

/**
 * Strip optional markdown code fences before parsing structured JSON from an LLM.
 */
export function parseAiJsonResponse<T>(rawText: string): T | null {
  if (!rawText || typeof rawText !== "string") return null
  let cleaned = rawText.trim()
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim()
  }
  try {
    return JSON.parse(cleaned) as T
  } catch {
    return null
  }
}

/**
 * Execute text generation across configured providers with a strict per-provider timeout,
 * structured error classification, and graceful fallback if a provider errors, times out,
 * or returns empty/invalid text.
 */
export async function generateWithTimeoutAndFallback(options: {
  providers: AiProviderConfig[]
  createModel: (config: AiProviderConfig) => LanguageModel
  generateFn: GenerateTextFn
  system: string
  prompt: string
  timeoutMs?: number
  maxOutputTokens?: number
}): Promise<AiGenerationResult> {
  const timeoutMs = options.timeoutMs ?? 15000
  let anyTimedOut = false
  let lastErrorCode: AiErrorCode | null = null
  let lastErrorReason: string | null = null
  const attempts: AiProviderAttemptError[] = []

  for (const config of options.providers) {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      controller.abort(new Error(`AI provider ${config.provider} timed out after ${timeoutMs}ms`))
    }, timeoutMs)

    try {
      const model = options.createModel(config)
      const result = await options.generateFn({
        model,
        system: options.system,
        prompt: options.prompt,
        abortSignal: controller.signal,
        maxOutputTokens: options.maxOutputTokens ?? 900,
      })

      const trimmed = typeof result?.text === "string" ? result.text.trim() : ""
      if (trimmed.length > 0) {
        return {
          text: trimmed,
          provider: config.provider,
          modelId: config.modelId,
          timedOut: false,
          errorCode: null,
          errorReason: null,
          attempts,
        }
      }

      lastErrorCode = "INVALID_RESPONSE"
      lastErrorReason = `${config.provider} returned an empty or invalid response`
      attempts.push({
        provider: config.provider,
        modelId: config.modelId,
        errorCode: "INVALID_RESPONSE",
        httpStatus: null,
        message: "Empty or invalid AI response",
      })
    } catch (err) {
      const classified = classifyAiError(err)
      if (classified.timedOut) {
        anyTimedOut = true
      }
      lastErrorCode = classified.code
      lastErrorReason = `${config.provider} (${classified.code}): ${classified.message}`
      attempts.push({
        provider: config.provider,
        modelId: config.modelId,
        errorCode: classified.code,
        httpStatus: classified.httpStatus,
        message: classified.message,
      })
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    text: null,
    provider: null,
    modelId: null,
    timedOut: anyTimedOut,
    errorCode: lastErrorCode,
    errorReason: lastErrorReason,
    attempts,
  }
}
