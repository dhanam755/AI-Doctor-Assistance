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
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/auth/me`, {
      headers: { Authorization: authHeader },
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Authentication failed" },
        { status: upstream.status },
      )
    }
    return NextResponse.json({ user: payload }, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Authentication service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(`auth-post:${getClientIdentifier(request)}`, {
    limit: 20,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many authentication attempts. Please wait ${rate.retryAfterSeconds}s.` },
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

  const action = parsed.data.action === "register" ? "register" : "login"
  const endpoint = action === "register" ? "/auth/register" : "/auth/token"

  const body =
    action === "register"
      ? {
          email: parsed.data.email,
          password: parsed.data.password,
          first_name: parsed.data.firstName ?? parsed.data.first_name,
          last_name: parsed.data.lastName ?? parsed.data.last_name,
          phone: parsed.data.phone ?? null,
          city: parsed.data.city ?? null,
          state: parsed.data.state ?? null,
        }
      : {
          email: parsed.data.email,
          password: parsed.data.password,
        }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      const detail =
        typeof payload?.detail === "string"
          ? payload.detail
          : Array.isArray(payload?.detail)
            ? payload.detail.map((d: { msg?: string }) => d.msg).filter(Boolean).join("; ")
            : "Authentication request failed."
      return NextResponse.json(
        { error: detail || "Authentication request failed." },
        { status: upstream.status >= 400 && upstream.status < 600 ? upstream.status : 503 },
      )
    }
    return NextResponse.json(payload, { status: upstream.status })
  } catch {
    return NextResponse.json(
      { error: "Authentication service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}

export async function PUT(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const parsed = await readJsonBodyWithLimit(request, 8 * 1024)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/auth/profile`, {
      method: "PUT",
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
        { error: payload?.detail || "Unable to update profile." },
        { status: upstream.status },
      )
    }
    return NextResponse.json({ user: payload }, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Profile service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}
