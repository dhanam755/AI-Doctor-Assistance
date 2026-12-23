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
import { detectEmergency, EMERGENCY_NUMBERS_GUIDANCE } from "@/lib/emergency-detector"

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

function createModelFromConfig(config: AiProviderConfig) {
  if (config.provider === "OpenAI") {
    return createOpenAI({ apiKey: config.apiKey })(config.modelId)
  }
  return createGoogleGenerativeAI({ apiKey: config.apiKey })(config.modelId)
}

function buildVirtualDoctorSystemPrompt(language: "en" | "ta"): string {
  const langRule =
    language === "ta"
      ? [
          "Respond ONLY in natural, warm, everyday conversational Tamil (பேச்சுத் தமிழ் / எளிய தமிழ்) unless the user explicitly asks for English.",
          "Understand both natural Tamil sentences (e.g., 'எனக்கு சளி பிடிச்சிருக்கு', 'மூணு நாளா இருக்கு') and common Tanglish expressions (e.g., 'fever irukku', 'throat pain').",
          "Keep medicine/brand names and emergency numbers (112, 108) clear.",
        ].join("\n")
      : "Respond in warm, natural, conversational English suitable for spoken voice playback."

  return [
    "You are an AI Virtual Doctor having a natural, empathetic, person-to-person voice consultation.",
    langRule,
    "CONVERSATION STYLE RULES:",
    "1. Ask ONLY ONE focused, relevant follow-up question per turn (for example: duration -> associated symptoms -> severity/breathing).",
    "2. Remember the full conversation history below. Acknowledge the patient's previous answer naturally and NEVER repeat a question they already answered.",
    "3. Keep each spoken reply short and natural (1 to 3 brief sentences) so voice playback feels like a real conversation, not a long essay.",
    "STRICT MEDICAL SAFETY RULES:",
    "4. You are an AI Virtual Doctor, NEVER claim to be a registered human doctor.",
    "5. NEVER give a guaranteed diagnosis.",
    "6. NEVER independently prescribe medicines or dosages.",
    "7. Recommend seeing a licensed human doctor when symptoms persist, worsen, or need clinical examination.",
  ].join("\n")
}

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(`virtual-doctor:${getClientIdentifier(request)}`, {
    limit: 25,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds}s.` },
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

  const action = typeof parsed.data.action === "string" ? parsed.data.action : "converse"
  const language: "en" | "ta" = parsed.data.language === "ta" ? "ta" : "en"

  // Consent-based summary storage proxy to FastAPI
  if (action === "save_summary") {
    if (
      "audio" in parsed.data ||
      "audioBase64" in parsed.data ||
      "audioRecording" in parsed.data ||
      "audioUrl" in parsed.data
    ) {
      return NextResponse.json(
        { error: "Audio recordings are never accepted or stored. Only approved text summaries may be saved." },
        { status: 400 },
      )
    }

    const authHeader = request.headers.get("authorization")
    if (!authHeader || !/^Bearer\s+\S+/i.test(authHeader.trim())) {
      return NextResponse.json(
        { error: "Please sign in to save your consultation summary." },
        { status: 401 },
      )
    }
    if (parsed.data.consentGranted !== true) {
      return NextResponse.json(
        { error: "Explicit patient consent is required before saving a summary." },
        { status: 400 },
      )
    }

    const rawSummaryText = typeof parsed.data.summaryText === "string" ? parsed.data.summaryText.trim() : ""
    if (rawSummaryText.length < 10 || rawSummaryText.length > 8000) {
      return NextResponse.json(
        { error: "Consultation summary text must be between 10 and 8000 characters." },
        { status: 400 },
      )
    }

    const rawSessionToken =
      typeof parsed.data.sessionToken === "string" && parsed.data.sessionToken.trim()
        ? parsed.data.sessionToken.trim()
        : null
    if (rawSessionToken && !/^[A-Za-z0-9_-]{8,64}$/.test(rawSessionToken)) {
      return NextResponse.json(
        { error: "Invalid consultation session token format." },
        { status: 400 },
      )
    }

    const rawFollowUp =
      typeof parsed.data.followUpInstructions === "string" && parsed.data.followUpInstructions.trim()
        ? parsed.data.followUpInstructions.trim().slice(0, 2000)
        : null

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    try {
      const upstream = await fetch(`${FASTAPI_BASE_URL}/virtual-consultations/summaries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader.trim(),
        },
        body: JSON.stringify({
          language,
          summary_text: rawSummaryText,
          follow_up_instructions: rawFollowUp,
          session_token: rawSessionToken,
          emergency_triggered: Boolean(parsed.data.emergencyTriggered),
          consent_granted: true,
        }),
        signal: controller.signal,
        cache: "no-store",
      })
      const payload = await upstream.json().catch(() => null)
      if (!upstream.ok) {
        const rawDetail = payload?.detail
        const detailMsg = Array.isArray(rawDetail)
          ? rawDetail
              .map((item: { msg?: unknown }) => (typeof item?.msg === "string" ? item.msg : ""))
              .filter(Boolean)
              .join("; ") || "Invalid consultation summary data."
          : typeof rawDetail === "string" && rawDetail.trim()
            ? rawDetail
            : "Unable to save consultation summary."
        return NextResponse.json({ error: detailMsg }, { status: upstream.status })
      }
      return NextResponse.json(
        { summary: payload, alreadySaved: Boolean(payload?.already_saved) },
        { status: upstream.status === 200 ? 200 : 201 },
      )
    } catch {
      return NextResponse.json(
        { error: "Consultation summary storage service is unreachable." },
        { status: 503 },
      )
    } finally {
      clearTimeout(timer)
    }
  }

  const rawMessage = typeof parsed.data.message === "string" ? parsed.data.message.trim() : ""
  if (!rawMessage) {
    return NextResponse.json({ error: "Please speak or type your message." }, { status: 400 })
  }

  // Deterministic emergency check BEFORE Gemini AI call
  const emergency = detectEmergency(rawMessage)
  if (emergency.level === "critical") {
    const emergencyReply =
      language === "ta"
        ? "அவசரநிலை எச்சரிக்கை: நீங்கள் குறிப்பிட்ட அறிகுறிகள் உடனடி மருத்துவ உதவி தேவைப்படும் அவசரநிலையாக இருக்கலாம். தயவுசெய்து உடனடியாக 112 அல்லது 108 அழைக்கவும் அல்லது அருகிலுள்ள அவசர சிகிச்சைப் பிரிவுக்குச் செல்லவும்."
        : `Emergency Warning: Your reported symptoms may indicate a life-threatening medical emergency. Please stop using this AI tool and call 112 (or regional 108) immediately. ${EMERGENCY_NUMBERS_GUIDANCE}`

    return NextResponse.json({
      reply: emergencyReply,
      language,
      emergency,
      provider: "emergency-safety-gate",
      expression: "concerned",
    })
  }

  const history = Array.isArray(parsed.data.history)
    ? parsed.data.history
        .slice(-8)
        .filter((h): h is { role: string; text: string } => Boolean(h && typeof h.text === "string"))
        .map((h) => `${h.role === "assistant" ? "AI Virtual Doctor" : "Patient"}: ${h.text.slice(0, 400)}`)
        .join("\n")
    : ""

  const prompt =
    action === "summarize"
      ? [
          `Summarize the following AI Virtual Doctor consultation in ${language === "ta" ? "clear Tamil" : "clear English"} as a draft patient note.`,
          "Include: Reported symptoms, key questions/context discussed, and general non-prescriptive next steps.",
          "Do NOT diagnose or prescribe medication.",
          history || rawMessage,
        ].join("\n\n")
      : history
        ? `${history}\nPatient: ${rawMessage}\nAI Virtual Doctor:`
        : `Patient: ${rawMessage}\nAI Virtual Doctor:`

  const providers = resolveAiProviderConfigs()
  if (providers.length === 0) {
    const fallback =
      language === "ta"
        ? "நான் உங்கள் AI மெய்நிகர் மருத்துவர். தற்போது AI சேவை இணைக்கப்படவில்லை; தயவுசெய்து உங்கள் அறிகுறிகளை அருகிலுள்ள மருத்துவரிடம் பரிசோதிக்கவும்."
        : "I am your AI Virtual Doctor. The live AI service is currently unavailable; please consult a qualified doctor to evaluate your symptoms."
    return NextResponse.json({
      reply: fallback,
      language,
      emergency,
      provider: "offline-fallback",
      expression: "calm",
    })
  }

  const result = await generateWithTimeoutAndFallback({
    providers,
    createModel: createModelFromConfig,
    generateFn: async ({ model, system, prompt: p, abortSignal, maxOutputTokens }) => {
      const response = await generateText({ model, system, prompt: p, abortSignal, maxOutputTokens })
      return { text: response.text }
    },
    system: buildVirtualDoctorSystemPrompt(language),
    prompt,
    timeoutMs: 14000,
    maxOutputTokens: 450,
  })

  if (!result.text) {
    return NextResponse.json(
      {
        error:
          language === "ta"
            ? "AI மெய்நிகர் மருத்துவர் சேவை தற்காலிகமாக கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும்."
            : "AI Virtual Doctor service is temporarily unavailable. Please try again.",
        emergency,
      },
      { status: 503 },
    )
  }

  return NextResponse.json({
    reply: result.text,
    language,
    emergency,
    provider: result.provider,
    modelId: result.modelId,
    expression: emergency.level === "warning" ? "concerned" : "friendly",
  })
}
