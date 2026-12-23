import { type NextRequest, NextResponse } from "next/server"
import {
  checkRateLimit,
  getClientIdentifier,
  isPlainObject,
  readJsonBodyWithLimit,
} from "@/lib/api-security"

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

const ALLOWED_RESOURCES = new Set([
  "summary",
  "medical-history",
  "health-records",
  "emergency-contacts",
])

function resolveResource(raw: string | null): string | null {
  if (!raw) return "summary"
  return ALLOWED_RESOURCES.has(raw) ? raw : null
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const resource = resolveResource(request.nextUrl.searchParams.get("resource"))
  if (!resource) {
    return NextResponse.json({ error: "Invalid records resource" }, { status: 400 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/records/${resource}`, {
      headers: { Authorization: authHeader },
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to load medical records." },
        { status: upstream.status },
      )
    }
    return NextResponse.json(payload, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Medical records service is temporarily unreachable." },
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

  const rate = checkRateLimit(`records-post:${getClientIdentifier(request)}`, {
    limit: 30,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    )
  }

  const parsed = await readJsonBodyWithLimit(request, 16 * 1024)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status })
  }
  if (!isPlainObject(parsed.data)) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const resource = resolveResource(
    typeof parsed.data.resource === "string" ? parsed.data.resource : null,
  )
  if (!resource || resource === "summary") {
    return NextResponse.json({ error: "Invalid records resource for creation" }, { status: 400 })
  }

  const { resource: _ignored, ...recordPayload } = parsed.data
  void _ignored

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/records/${resource}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify(recordPayload),
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to save medical record." },
        { status: upstream.status },
      )
    }
    return NextResponse.json(payload, { status: upstream.status })
  } catch {
    return NextResponse.json(
      { error: "Medical records service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}

export async function DELETE(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const resource = resolveResource(request.nextUrl.searchParams.get("resource"))
  const id = request.nextUrl.searchParams.get("id")?.trim() || ""
  if (!resource || resource === "summary" || !/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Invalid record resource or ID" }, { status: 400 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/records/${resource}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Authorization: authHeader },
      signal: controller.signal,
      cache: "no-store",
    })
    if (upstream.status === 204) {
      return new NextResponse(null, { status: 204 })
    }
    const payload = await upstream.json().catch(() => null)
    return NextResponse.json(
      { error: payload?.detail || "Unable to delete record." },
      { status: upstream.status },
    )
  } catch {
    return NextResponse.json(
      { error: "Medical records service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}
