import { type NextRequest, NextResponse } from "next/server"
import { checkRateLimit, getClientIdentifier } from "@/lib/api-security"

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const sp = request.nextUrl.searchParams
  const id = sp.get("id")?.trim()
  const isFile = sp.get("file") === "1"

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12000)

  try {
    if (id && isFile) {
      if (!/^\d+$/.test(id)) {
        return NextResponse.json({ error: "Invalid prescription ID" }, { status: 400 })
      }
      const upstream = await fetch(`${FASTAPI_BASE_URL}/prescriptions/${id}/file`, {
        headers: { Authorization: authHeader },
        signal: controller.signal,
        cache: "no-store",
      })
      if (!upstream.ok) {
        const err = await upstream.json().catch(() => null)
        return NextResponse.json(
          { error: err?.detail || "Unable to retrieve prescription file." },
          { status: upstream.status },
        )
      }
      const buf = await upstream.arrayBuffer()
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": upstream.headers.get("content-type") || "application/octet-stream",
          "Cache-Control": "private, no-store",
          "Content-Disposition": "inline",
        },
      })
    }

    const upstream = await fetch(`${FASTAPI_BASE_URL}/prescriptions`, {
      headers: { Authorization: authHeader },
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to load prescriptions." },
        { status: upstream.status },
      )
    }
    return NextResponse.json(payload, { status: 200 })
  } catch {
    return NextResponse.json(
      { error: "Prescription service is temporarily unreachable." },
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

  const rate = checkRateLimit(`prescriptions-upload:${getClientIdentifier(request)}`, {
    limit: 15,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many prescription uploads. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    )
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)

  try {
    const incomingForm = await request.formData()
    const upstream = await fetch(`${FASTAPI_BASE_URL}/prescriptions/upload`, {
      method: "POST",
      headers: { Authorization: authHeader },
      body: incomingForm,
      signal: controller.signal,
      cache: "no-store",
    })
    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.detail || "Unable to save prescription." },
        { status: upstream.status },
      )
    }
    return NextResponse.json(payload, { status: upstream.status })
  } catch {
    return NextResponse.json(
      { error: "Prescription upload service is temporarily unreachable." },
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

  const rate = checkRateLimit(`prescriptions-delete:${getClientIdentifier(request)}`, {
    limit: 20,
    windowMs: 60_000,
  })
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many delete requests. Please wait ${rate.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    )
  }

  const id = request.nextUrl.searchParams.get("id")?.trim()
  if (!id || !/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Valid numeric prescription ID is required." }, { status: 400 })
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)

  try {
    const upstream = await fetch(`${FASTAPI_BASE_URL}/prescriptions/${id}`, {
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
      { error: payload?.detail || "Unable to delete prescription." },
      { status: upstream.status },
    )
  } catch {
    return NextResponse.json(
      { error: "Prescription service is temporarily unreachable." },
      { status: 503 },
    )
  } finally {
    clearTimeout(timer)
  }
}
