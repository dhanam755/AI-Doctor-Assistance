import { NextResponse } from "next/server"
import { generateText } from "ai"
import { createOpenAI } from "@ai-sdk/openai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import {
  generateWithTimeoutAndFallback,
  resolveAiProviderConfigs,
  type AiProviderConfig,
} from "@/lib/ai-provider"
import {
  checkRateLimit,
  getClientIdentifier,
  isPlainObject,
  readJsonBodyWithLimit,
} from "@/lib/api-security"
import { detectEmergency } from "@/lib/emergency-detector"

export type TranslationDirection = "ta-to-en" | "en-to-ta"

const MAX_TRANSLATE_CHARS = 2500

function createModelFromConfig(config: AiProviderConfig) {
  if (config.provider === "OpenAI") {
    return createOpenAI({ apiKey: config.apiKey })(config.modelId)
  }
  return createGoogleGenerativeAI({ apiKey: config.apiKey })(config.modelId)
}

export function buildTranslationSystemPrompt(direction: TranslationDirection): string {
  const pair =
    direction === "ta-to-en"
      ? "Tamil to clear, natural English"
      : "English to clear, natural Tamil"

  return [
    `You are a precise medical-context translator translating patient-entered text from ${pair}.`,
    "Strict rules:",
    "1. Translate ONLY the user's text faithfully. Do NOT add medical advice, diagnoses, prescriptions, or commentary.",
    "2. Preserve ALL numbers, temperatures, blood pressure readings, durations, units (mg, ml, °F, °C, mmHg, days, weeks), and medicine/brand names accurately.",
    "3. Do NOT omit symptoms or soften severity.",
    "4. Return ONLY the translated plain text with no quotes, markdown fences, labels, or explanations.",
  ].join("\n")
}

export async function POST(req: Request) {
  const clientIp = getClientIdentifier(req)
  const limit = checkRateLimit(`translate:${clientIp}`, { limit: 30, windowMs: 60_000 })
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many translation requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    )
  }

  const parsed = await readJsonBodyWithLimit(req, 16_384)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status })
  }
  if (!isPlainObject(parsed.data)) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const rawText = typeof parsed.data.text === "string" ? parsed.data.text : ""
  const text = rawText.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim().slice(0, MAX_TRANSLATE_CHARS)
  const direction = parsed.data.direction as TranslationDirection

  if (!text) {
    return NextResponse.json(
      { error: "Please enter symptom text before translating." },
      { status: 400 },
    )
  }

  if (direction !== "ta-to-en" && direction !== "en-to-ta") {
    return NextResponse.json(
      { error: "Invalid translation direction. Use 'ta-to-en' or 'en-to-ta'." },
      { status: 400 },
    )
  }

  // Always run deterministic emergency detection on original text BEFORE any AI call.
  const emergency = detectEmergency(text)
  if (emergency.level !== "none") {
    return NextResponse.json(
      {
        error: "Potential medical emergency detected in original text. Seek immediate emergency care.",
        emergencyDetected: true,
        emergency,
        originalText: text,
        direction,
      },
      { status: 200 },
    )
  }

  const providers = resolveAiProviderConfigs()
  if (providers.length === 0) {
    return NextResponse.json(
      {
        error: "Translation service is not configured on the server. Your original text is preserved.",
        originalText: text,
        direction,
      },
      { status: 503 },
    )
  }

  const result = await generateWithTimeoutAndFallback({
    providers,
    createModel: createModelFromConfig,
    generateFn: async ({ model, system, prompt, abortSignal, maxOutputTokens }) => {
      const response = await generateText({
        model,
        system,
        prompt,
        abortSignal,
        maxOutputTokens,
      })
      return { text: response.text }
    },
    system: buildTranslationSystemPrompt(direction),
    prompt: text,
    timeoutMs: 12000,
    maxOutputTokens: 700,
  })

  if (!result.text) {
    console.warn("[api/translate] Translation failed:", result.errorCode ?? "UNKNOWN_ERROR")
    return NextResponse.json(
      {
        error:
          result.timedOut
            ? "Translation timed out. Your original text is preserved — please try again."
            : "Translation service is temporarily unavailable. Your original text is preserved.",
        errorCode: result.errorCode,
        originalText: text,
        direction,
      },
      { status: 503 },
    )
  }

  const translatedText = result.text
    .replace(/^["'`]+|["'`]+$/g, "")
    .trim()

  return NextResponse.json({
    translatedText,
    originalText: text,
    direction,
    provider: result.provider,
    modelId: result.modelId,
    emergencyDetected: false,
  })
}
