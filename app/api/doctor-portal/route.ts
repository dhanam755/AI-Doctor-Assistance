import { type NextRequest, NextResponse } from "next/server"
import {
  checkRateLimit,
  getClientIdentifier,
  isPlainObject,
  readJsonBodyWithLimit,
} from "@/lib/api-security"

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Doctor authentication required" }, { status: 401 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/doctor/appointments`, {
      headers: { Authorization: authHeader },
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to load doctor appointment queue." },
        { status: upstream.status },
      )
    }
    return NextResponse.json({ appointments: payload }, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Doctor portal service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}

export async function PATCH(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Doctor authentication required" }, { status: 401 })
  }

  const rate = checkRateLimit(`doctor-portal-patch:${getClientIdentifier(request)}`, {
    limit: 30,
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
  if (!isPlainObject(parsed.data)) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const ref = typeof parsed.data.referenceId === "string" ? parsed.data.referenceId.trim().toUpperCase() : ""
  if (!/^APT-\d{8}-[A-F0-9]{6}$/.test(ref)) {
    return NextResponse.json({ error: "Invalid appointment reference ID" }, { status: 422 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(
      `${FASTAPI_BASE_URL}/doctor/appointments/${encodeURIComponent(ref)}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          status: parsed.data.status,
          note: parsed.data.note ?? null,
        }),
        signal: controller.signal,
        cache: "no-store",
      },
    )
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to update appointment status." },
        { status: upstream.status },
      )
    }
    return NextResponse.json({ appointment: payload }, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Doctor portal service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}
