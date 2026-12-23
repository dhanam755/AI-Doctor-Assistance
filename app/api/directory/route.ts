import { type NextRequest, NextResponse } from "next/server"
import { checkRateLimit, getClientIdentifier } from "@/lib/api-security"

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

const ALLOWED_TYPES = new Set(["districts", "hospitals", "doctors", "geocode"])

export async function GET(request: NextRequest) {
  const rate = checkRateLimit(`directory-get:${getClientIdentifier(request)}`, {
    limit: 30,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many directory requests. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    )
  }

  const sp = request.nextUrl.searchParams
  const type = (sp.get("type") || "hospitals").trim().toLowerCase()
  if (!ALLOWED_TYPES.has(type)) {
    return NextResponse.json({ error: "Invalid directory type" }, { status: 400 })
  }

  const forward = new URLSearchParams()
  for (const key of [
    "district",
    "city",
    "town",
    "ownership",
    "specialty",
    "q",
    "lat",
    "lng",
    "radius_km",
    "max_distance_km",
    "page",
    "page_size",
    "limit",
    "include_public_clinics",
  ]) {
    const val = sp.get(key)
    if (val !== null && val.trim() !== "") {
      forward.set(key, val.trim())
    }
  }

  const queryString = forward.toString()
  const targetUrl = `${FASTAPI_BASE_URL}/directory/${type}${queryString ? `?${queryString}` : ""}`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  try {
    const upstream = await fetch(targetUrl, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to load healthcare directory right now." },
        { status: upstream.status },
      )
    }
    return NextResponse.json(payload, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Healthcare directory service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}
