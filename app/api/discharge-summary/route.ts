import { type NextRequest, NextResponse } from "next/server"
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

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

function createModelFromConfig(config: AiProviderConfig) {
  if (config.provider === "OpenAI") {
    return createOpenAI({ apiKey: config.apiKey })(config.modelId)
  }
  return createGoogleGenerativeAI({ apiKey: config.apiKey })(config.modelId)
}

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(`discharge-summary:${getClientIdentifier(request)}`, {
    limit: 15,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Wait ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    )
  }

  const parsed = await readJsonBodyWithLimit(request, 24 * 1024)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status })
  }
  if (!isPlainObject(parsed.data)) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const action = typeof parsed.data.action === "string" ? parsed.data.action : "generate"
  const language: "en" | "ta" = parsed.data.language === "ta" ? "ta" : "en"

  if (action === "save_draft") {
    const authHeader = request.headers.get("authorization")
    if (!authHeader) {
      return NextResponse.json({ error: "Authentication required to save drafts." }, { status: 401 })
    }
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    try {
      const upstream = await fetch(`${FASTAPI_BASE_URL}/discharge-summaries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          language,
          summary_text: parsed.data.summaryText,
          follow_up_instructions: parsed.data.followUpInstructions ?? null,
        }),
        signal: controller.signal,
        cache: "no-store",
      })
      const payload = await upstream.json().catch(() => null)
      if (!upstream.ok) {
        return NextResponse.json(
          { error: payload?.detail || "Unable to save discharge summary draft." },
          { status: upstream.status },
        )
      }
      return NextResponse.json({ summary: payload }, { status: 201 })
    } catch {
      return NextResponse.json(
        { error: "Discharge summary storage service is unreachable." },
        { status: 503 },
      )
    } finally {
      clearTimeout(timer)
    }
  }

  const dischargeNotes =
    typeof parsed.data.dischargeNotes === "string" ? parsed.data.dischargeNotes.trim() : ""
  const approvedMedications =
    typeof parsed.data.approvedMedications === "string" ? parsed.data.approvedMedications.trim() : ""
  const followUpInstructions =
    typeof parsed.data.followUpInstructions === "string" ? parsed.data.followUpInstructions.trim() : ""

  if (!dischargeNotes) {
    return NextResponse.json({ error: "Please provide authorized discharge notes." }, { status: 400 })
  }

  const providers = resolveAiProviderConfigs()
  if (providers.length === 0) {
    return NextResponse.json(
      { error: "AI summary service is not configured on the server." },
      { status: 503 },
    )
  }

  const system = [
    "You are a hospital Discharge Summary Assistant creating a patient-friendly DRAFT summary.",
    language === "ta"
      ? "Write the plain-language explanation in clear, respectful Tamil (தமிழ்)."
      : "Write the plain-language explanation in clear, accessible English.",
    "STRICT RULES:",
    "1. Clearly mark this output as a DRAFT requiring clinician review and approval.",
    "2. Explain medical terminology simply without inventing diagnoses or lab values not present in the input.",
    "3. Keep ALL doctor-approved medication names, dosages, frequencies, and follow-up dates EXACTLY as provided — NEVER alter or add medicines.",
  ].join("\n")

  const prompt = [
    `Authorized Discharge Notes:\n${dischargeNotes}`,
    approvedMedications ? `Doctor-Approved Medications (preserve verbatim):\n${approvedMedications}` : "",
    followUpInstructions ? `Follow-Up Instructions:\n${followUpInstructions}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")

  const result = await generateWithTimeoutAndFallback({
    providers,
    createModel: createModelFromConfig,
    generateFn: async ({ model, system: sys, prompt: p, abortSignal, maxOutputTokens }) => {
      const response = await generateText({ model, system: sys, prompt: p, abortSignal, maxOutputTokens })
      return { text: response.text }
    },
    system,
    prompt,
    timeoutMs: 15000,
    maxOutputTokens: 800,
  })

  if (!result.text) {
    return NextResponse.json(
      { error: "Unable to generate discharge summary draft right now. Please try again." },
      { status: 503 },
    )
  }

  return NextResponse.json({
    draftSummary: result.text,
    approvedMedicationsVerbatim: approvedMedications,
    followUpInstructions,
    approvalStatus: "draft",
    language,
    provider: result.provider,
  })
}

export async function PATCH(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Clinician authentication required." }, { status: 401 })
  }

  const parsed = await readJsonBodyWithLimit(request, 4 * 1024)
  if (!parsed.ok || !isPlainObject(parsed.data)) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 })
  }

  const summaryId = Number(parsed.data.summaryId)
  if (!Number.isInteger(summaryId) || summaryId <= 0) {
    return NextResponse.json({ error: "Invalid summary ID" }, { status: 422 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/discharge-summaries/${summaryId}/approve`, {
      method: "PATCH",
      headers: { Authorization: authHeader },
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to approve discharge summary." },
        { status: upstream.status },
      )
    }
    return NextResponse.json({ summary: payload }, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Discharge summary service is unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}
