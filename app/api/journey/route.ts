import { type NextRequest, NextResponse } from "next/server"
import {
  checkRateLimit,
  getClientIdentifier,
  readJsonBodyWithLimit,
} from "@/lib/api-security"

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/journey`, {
      headers: { Authorization: authHeader },
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to load patient journey." },
        { status: upstream.status },
      )
    }
    return NextResponse.json(payload, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Patient journey service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const rate = checkRateLimit(`journey-followup:${getClientIdentifier(request)}`, {
    limit: 20,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Wait ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    )
  }

  const parsed = await readJsonBodyWithLimit(request, 8 * 1024)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/follow-ups`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify(parsed.data),
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to save follow-up reminder." },
        { status: upstream.status },
      )
    }
    return NextResponse.json(payload, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Follow-up service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}
