/**
 * Shared input validation and log redaction helpers for Next.js API routes.
 */

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string }

const MAX_SYMPTOM_TEXT_LENGTH = 2000
const MAX_SYMPTOM_ITEMS = 50
const MAX_SYMPTOM_ITEM_LENGTH = 200
const MAX_CHAT_MESSAGE_LENGTH = 2000
const MAX_CHAT_HISTORY_ITEMS = 20
const MAX_CHAT_HISTORY_ENTRY_LENGTH = 1500
const MAX_JSON_PAYLOAD_BYTES = 16 * 1024
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"])

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function hasForbiddenKeys(value: unknown, depth = 0): boolean {
  if (depth > 5 || typeof value !== "object" || value === null) return false
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenKeys(item, depth + 1))
  }
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) return true
    if (hasForbiddenKeys((value as Record<string, unknown>)[key], depth + 1)) return true
  }
  return false
}

/**
 * Redact secrets, credentials, connection strings, and basic PII before writing to logs,
 * and strip control characters to prevent log injection.
 */
export function redactSensitiveText(input: unknown, maxLength = 500): string {
  if (typeof input !== "string") return ""
  return input
    // API keys & bearer tokens
    .replace(/sk-[a-zA-Z0-9_-]{10,}/g, "[REDACTED_KEY]")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_KEY]")
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]{8,}/gi, "Bearer [REDACTED_TOKEN]")
    // Database connection URLs containing credentials
    .replace(/(mysql(?:\+pymysql)?|postgres(?:ql)?|mongodb(?:\+srv)?):\/\/[^\s"'`]+/gi, "$1://[REDACTED_CREDENTIALS]")
    // Email addresses
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]")
    // Long digit sequences (phone numbers / IDs)
    .replace(/\b(?:\+?\d[\d\s-]{8,14}\d)\b/g, "[REDACTED_NUMBER]")
    // Strip ASCII control characters & collapse newlines to prevent log forging
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\x00-\x1F\x7F]/g, "")
    .trim()
    .slice(0, maxLength)
}

export function validateSymptomsPayload(
  body: unknown,
): ValidationResult<{ input: string | string[]; joined: string }> {
  if (!isPlainObject(body)) {
    return { ok: false, error: "Invalid JSON payload" }
  }

  const raw = body.symptoms
  if (typeof raw === "string") {
    const trimmed = raw.trim()
    if (!trimmed) {
      return { ok: false, error: "Symptoms are required" }
    }
    if (trimmed.length > MAX_SYMPTOM_TEXT_LENGTH) {
      return { ok: false, error: `Symptoms text must be ${MAX_SYMPTOM_TEXT_LENGTH} characters or fewer` }
    }
    return { ok: true, data: { input: trimmed, joined: trimmed } }
  }

  if (Array.isArray(raw)) {
    if (raw.length === 0) {
      return { ok: false, error: "Symptoms are required" }
    }
    if (raw.length > MAX_SYMPTOM_ITEMS) {
      return { ok: false, error: `At most ${MAX_SYMPTOM_ITEMS} symptom items are allowed` }
    }
    const cleaned: string[] = []
    for (const item of raw) {
      if (typeof item !== "string") {
        return { ok: false, error: "Each symptom must be a text string" }
      }
      const trimmed = item.trim()
      if (!trimmed) continue
      if (trimmed.length > MAX_SYMPTOM_ITEM_LENGTH) {
        return { ok: false, error: `Each symptom must be ${MAX_SYMPTOM_ITEM_LENGTH} characters or fewer` }
      }
      cleaned.push(trimmed)
    }
    if (cleaned.length === 0) {
      return { ok: false, error: "Symptoms are required" }
    }
    const joined = cleaned.join(", ")
    if (joined.length > MAX_SYMPTOM_TEXT_LENGTH) {
      return { ok: false, error: `Combined symptoms must be ${MAX_SYMPTOM_TEXT_LENGTH} characters or fewer` }
    }
    return { ok: true, data: { input: cleaned, joined } }
  }

  return { ok: false, error: "Symptoms are required" }
}

export interface ValidatedChatHistoryItem {
  role: "user" | "assistant"
  content: string
}

export function validateChatPayload(
  body: unknown,
): ValidationResult<{ message: string; history: ValidatedChatHistoryItem[] }> {
  if (!isPlainObject(body)) {
    return { ok: false, error: "Invalid JSON payload" }
  }

  const rawMessage = body.message
  if (typeof rawMessage !== "string" || rawMessage.trim().length === 0) {
    return { ok: false, error: "Message is required" }
  }

  const trimmed = rawMessage.trim()
  if (trimmed.length > MAX_CHAT_MESSAGE_LENGTH) {
    return { ok: false, error: "Message too long" }
  }

  const sanitizedMessage = trimmed.replace(/<[^>]*>?/gm, "").trim()
  if (!sanitizedMessage) {
    return { ok: false, error: "Message is required" }
  }

  const rawHistory = body.history ?? body.chatHistory
  if (rawHistory !== undefined && !Array.isArray(rawHistory)) {
    return { ok: false, error: "Chat history must be an array" }
  }

  const history: ValidatedChatHistoryItem[] = []
  if (Array.isArray(rawHistory)) {
    for (const entry of rawHistory.slice(-MAX_CHAT_HISTORY_ITEMS)) {
      if (!isPlainObject(entry)) continue
      const roleVal = entry.type ?? entry.role
      const contentVal = typeof entry.content === "string" ? entry.content.trim() : ""
      if (!contentVal) continue
      history.push({
        role: roleVal === "user" ? "user" : "assistant",
        content: contentVal.replace(/<[^>]*>?/gm, "").slice(0, MAX_CHAT_HISTORY_ENTRY_LENGTH),
      })
    }
  }

  return { ok: true, data: { message: sanitizedMessage, history } }
}

const HEALTH_NUMERIC_BOUNDS: Record<string, [number, number]> = {
  age: [0, 130],
  bmi: [5, 100],
  systolic_bp: [40, 300],
  diastolic_bp: [20, 200],
  cholesterol: [50, 1000],
}

export function validateHealthRiskPayload(
  body: unknown,
): ValidationResult<Record<string, unknown>> {
  if (!isPlainObject(body)) {
    return { ok: false, error: "Patient data object is required" }
  }
  if (hasForbiddenKeys(body)) {
    return { ok: false, error: "Invalid keys in patient data" }
  }
  if (JSON.stringify(body).length > MAX_JSON_PAYLOAD_BYTES) {
    return { ok: false, error: "Patient data payload is too large" }
  }

  for (const [field, [min, max]] of Object.entries(HEALTH_NUMERIC_BOUNDS)) {
    const val = body[field]
    if (val === undefined || val === null || val === "") continue
    const num = typeof val === "number" ? val : Number(val)
    if (!Number.isFinite(num) || num < min || num > max) {
      return { ok: false, error: `Invalid value for ${field}: expected between ${min} and ${max}` }
    }
  }

  return { ok: true, data: body }
}

export function validatePythonMedicalPayload(
  body: unknown,
): ValidationResult<{ symptoms: string | string[]; patientContext?: Record<string, unknown> }> {
  const symptomsResult = validateSymptomsPayload(body)
  if (!symptomsResult.ok) {
    return symptomsResult
  }

  const record = body as Record<string, unknown>
  if (hasForbiddenKeys(record)) {
    return { ok: false, error: "Invalid keys in request payload" }
  }
  if (JSON.stringify(record).length > MAX_JSON_PAYLOAD_BYTES) {
    return { ok: false, error: "Request payload is too large" }
  }

  const rawContext = record.patientContext
  if (rawContext !== undefined && !isPlainObject(rawContext)) {
    return { ok: false, error: "patientContext must be a JSON object" }
  }

  return {
    ok: true,
    data: {
      symptoms: symptomsResult.data.input,
      ...(rawContext ? { patientContext: rawContext } : {}),
    },
  }
}

export interface SanitizedClientErrorLog {
  message: string
  stack?: string
  source?: string
}

export function validateClientErrorLog(
  body: unknown,
): ValidationResult<SanitizedClientErrorLog> {
  if (!isPlainObject(body)) {
    return { ok: false, error: "Invalid error report payload" }
  }

  const rawMessage = body.message
  if (typeof rawMessage !== "string" || rawMessage.trim().length === 0) {
    return { ok: false, error: "Error message is required" }
  }

  const message = redactSensitiveText(rawMessage, 500)
  if (!message) {
    return { ok: false, error: "Error message is required" }
  }

  const stack =
    typeof body.stack === "string" && body.stack.trim().length > 0
      ? redactSensitiveText(body.stack, 1500)
      : undefined

  const rawSource = body.source ?? body.pathname
  const source =
    typeof rawSource === "string" && rawSource.trim().length > 0
      ? redactSensitiveText(rawSource, 200)
      : undefined

  return {
    ok: true,
    data: { message, ...(stack ? { stack } : {}), ...(source ? { source } : {}) },
  }
}

export interface RateLimitOptions {
  limit: number
  windowMs: number
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

const RATE_LIMIT_STORE = new Map<string, number[]>()
const MAX_RATE_LIMIT_KEYS = 2000

/**
 * Lightweight in-memory sliding-window rate limiter (zero external dependencies).
 * Suitable for per-instance abuse protection on Node.js / serverless runtimes.
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions,
  nowMs = Date.now(),
): RateLimitResult {
  const windowStart = nowMs - options.windowMs
  const existing = RATE_LIMIT_STORE.get(key) ?? []
  const recent = existing.filter((ts) => ts > windowStart)

  if (recent.length >= options.limit) {
    RATE_LIMIT_STORE.set(key, recent)
    const oldestInWindow = recent[0] ?? nowMs
    const retryAfterMs = Math.max(1000, oldestInWindow + options.windowMs - nowMs)
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    }
  }

  recent.push(nowMs)
  RATE_LIMIT_STORE.set(key, recent)

  // Bound memory growth under high-cardinality keys
  if (RATE_LIMIT_STORE.size > MAX_RATE_LIMIT_KEYS) {
    for (const [k, timestamps] of RATE_LIMIT_STORE) {
      if (timestamps.every((ts) => ts <= windowStart)) {
        RATE_LIMIT_STORE.delete(k)
      }
      if (RATE_LIMIT_STORE.size <= MAX_RATE_LIMIT_KEYS) break
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, options.limit - recent.length),
    retryAfterSeconds: 0,
  }
}

export function resetRateLimitStore(): void {
  RATE_LIMIT_STORE.clear()
}

export function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim()
    if (first) return first.slice(0, 64)
  }
  const realIp = request.headers.get("x-real-ip")?.trim()
  if (realIp) return realIp.slice(0, 64)
  return "local"
}

export type JsonBodyResult =
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413; error: string }

/**
 * Read and parse a JSON request body while enforcing a strict maximum byte size
 * before JSON.parse runs (returns 413 on oversized bodies, 400 on malformed JSON).
 */
export async function readJsonBodyWithLimit(
  request: Request,
  maxBytes = MAX_JSON_PAYLOAD_BYTES,
): Promise<JsonBodyResult> {
  const contentLengthHeader = request.headers.get("content-length")
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader)
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      return { ok: false, status: 413, error: "Request payload too large" }
    }
  }

  let rawText: string
  try {
    rawText = await request.text()
  } catch {
    return { ok: false, status: 400, error: "Invalid request body" }
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return { ok: false, status: 413, error: "Request payload too large" }
  }

  if (!rawText.trim()) {
    return { ok: false, status: 400, error: "Invalid JSON payload" }
  }

  try {
    return { ok: true, data: JSON.parse(rawText) }
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON payload" }
  }
}
