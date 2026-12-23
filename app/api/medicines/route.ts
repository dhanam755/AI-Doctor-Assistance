import { type NextRequest, NextResponse } from "next/server"
import { checkRateLimit, getClientIdentifier } from "@/lib/api-security"

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

export async function GET(request: NextRequest) {
  const rate = checkRateLimit(`medicines-get:${getClientIdentifier(request)}`, {
    limit: 40,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many medicine search requests. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    )
  }

  const sp = request.nextUrl.searchParams
  const action = (sp.get("action") || "search").trim().toLowerCase()
  if (action !== "search" && action !== "suggestions") {
    return NextResponse.json({ error: "Invalid medicine lookup action." }, { status: 400 })
  }

  const q = (sp.get("q") || "").trim()
  if (q.length < 2) {
    return NextResponse.json({ error: "Query must be at least 2 characters." }, { status: 400 })
  }

  const forward = new URLSearchParams({ q })
  if (action === "search") {
    for (const k of ["category", "form", "page", "page_size"]) {
      const val = sp.get(k)
      if (val && val.trim()) forward.set(k, val.trim())
    }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 14000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/medicines/${action}?${forward.toString()}`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok || !payload) {
      return NextResponse.json(
        { error: payload?.detail || "Medicine reference service unavailable." },
        { status: upstream.status || 502 },
      )
    }
    return NextResponse.json(payload, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "External medicine reference service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}
