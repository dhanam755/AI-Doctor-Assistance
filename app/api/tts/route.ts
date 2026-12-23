import { type NextRequest, NextResponse } from "next/server"
import { checkRateLimit, getClientIdentifier, readJsonBodyWithLimit } from "@/lib/api-security"

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

interface TTSRequestBody {
  text?: string
  language?: "ta" | "en"
}

function cleanTtsText(raw: string): string {
  return raw
    .replace(/[*_`#~>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1200)
}

async function fallbackTranslateTts(text: string, language: "ta" | "en"): Promise<ArrayBuffer | null> {
  const tl = language === "ta" ? "ta" : "en"
  const shortText = text.slice(0, 180)
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(shortText)}`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
      signal: controller.signal,
    })
    const ctype = (res.headers.get("content-type") || "").toLowerCase()
    if (!res.ok || !ctype.includes("audio")) return null
    const buf = await res.arrayBuffer()
    return buf.byteLength > 0 ? buf : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit(`tts-speak:${getClientIdentifier(request)}`, {
      limit: 40,
      windowMs: 60_000,
    })
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many speech requests. Please wait ${rate.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      )
    }

    const parsedBody = await readJsonBodyWithLimit(request, 16 * 1024)
    if (!parsedBody.ok) {
      return NextResponse.json({ error: parsedBody.error }, { status: parsedBody.status })
    }

    const payload = (parsedBody.data ?? {}) as TTSRequestBody
    const text = cleanTtsText(String(payload.text || ""))
    if (!text) {
      return NextResponse.json({ error: "Text is required for speech synthesis." }, { status: 400 })
    }

    const language: "ta" | "en" = payload.language === "ta" ? "ta" : "en"

    // Primary: FastAPI server-side TTS (Google Cloud TTS if key configured -> Edge Neural ta-IN-PallaviNeural -> Translate TTS)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 18000)
    try {
      const upstream = await fetch(`${FASTAPI_BASE_URL}/tts/speak`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
        signal: controller.signal,
      })

      if (upstream.ok) {
        const audioBuffer = await upstream.arrayBuffer()
        if (audioBuffer.byteLength > 0) {
          return new NextResponse(audioBuffer, {
            status: 200,
            headers: {
              "Content-Type": upstream.headers.get("content-type") || "audio/mpeg",
              "Cache-Control": "no-store",
              "X-TTS-Provider": upstream.headers.get("x-tts-provider") || "backend-tts",
              "X-TTS-Voice": upstream.headers.get("x-tts-voice") || (language === "ta" ? "ta-IN" : "en-IN"),
              "X-TTS-Language": language,
            },
          })
        }
      }
    } catch {
      // Fall through to resilient Next.js server-side fallback if FastAPI is restarting
    } finally {
      clearTimeout(timer)
    }

    // Secondary resilient server-side fallback
    const fallbackAudio = await fallbackTranslateTts(text, language)
    if (fallbackAudio) {
      return new NextResponse(fallbackAudio, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "no-store",
          "X-TTS-Provider": "google-translate-tts",
          "X-TTS-Voice": language === "ta" ? "ta-standard" : "en-standard",
          "X-TTS-Language": language,
        },
      })
    }

    return NextResponse.json(
      { error: "All server-side text-to-speech providers failed." },
      { status: 503 },
    )
  } catch {
    return NextResponse.json({ error: "Unable to synthesize speech right now." }, { status: 500 })
  }
}
