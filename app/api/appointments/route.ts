import { type NextRequest, NextResponse } from "next/server"
import {
  checkRateLimit,
  getClientIdentifier,
  readJsonBodyWithLimit,
} from "@/lib/api-security"
import { validateAppointmentRequest } from "@/lib/appointment-validation"

const FASTAPI_BASE_URL = (process.env.FASTAPI_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit(`appointments-post:${getClientIdentifier(request)}`, {
      limit: 15,
      windowMs: 60_000,
    })
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many appointment requests. Please wait ${rate.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      )
    }

    const parsedBody = await readJsonBodyWithLimit(request, 12 * 1024)
    if (!parsedBody.ok) {
      return NextResponse.json({ error: parsedBody.error }, { status: parsedBody.status })
    }

    const validated = validateAppointmentRequest(parsedBody.data)
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }

    const d = validated.data
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)

    try {
      const upstream = await fetch(`${FASTAPI_BASE_URL}/appointments/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_name: d.patientName,
          contact_number: d.contactNumber,
          hospital_name: d.hospitalName,
          hospital_city: d.hospitalCity,
          doctor_name: d.doctorName,
          specialty: d.specialty,
          preferred_date: d.preferredDate,
          preferred_time: d.preferredTime,
          reason: d.reason,
        }),
        signal: controller.signal,
      })

      const payload = await upstream.json().catch(() => null)
      if (!upstream.ok) {
        return NextResponse.json(
          { error: payload?.detail || "Unable to submit appointment request right now." },
          { status: upstream.status >= 400 && upstream.status < 600 ? upstream.status : 503 },
        )
      }

      return NextResponse.json({ appointment: payload }, { status: 201 })
    } catch {
      return NextResponse.json(
        {
          error:
            "Appointment database service is currently unreachable. Please contact the hospital directly or try again shortly.",
        },
        { status: 503 },
      )
    } finally {
      clearTimeout(timer)
    }
  } catch {
    return NextResponse.json({ error: "Failed to process appointment request" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const rate = checkRateLimit(`appointments-get:${getClientIdentifier(request)}`, {
      limit: 30,
      windowMs: 60_000,
    })
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many lookup requests. Please wait ${rate.retryAfterSeconds}s.` },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      )
    }

    const ref = request.nextUrl.searchParams.get("ref")?.trim().toUpperCase() || ""
    if (!/^APT-\d{8}-[A-F0-9]{6}$/.test(ref)) {
      return NextResponse.json(
        {
          error: "Please enter a valid appointment reference ID (e.g., APT-20261206-A1B2C3).",
          code: "INVALID_REFERENCE",
        },
        { status: 422 },
      )
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)

    try {
      const upstream = await fetch(
        `${FASTAPI_BASE_URL}/appointments/requests/${encodeURIComponent(ref)}`,
        { signal: controller.signal, cache: "no-store" },
      )
      const payload = await upstream.json().catch(() => null)
      if (!upstream.ok) {
        const status = upstream.status >= 400 && upstream.status < 600 ? upstream.status : 503
        const defaultError =
          status === 404
            ? "Appointment reference not found."
            : status === 422
              ? "Invalid appointment reference ID format."
              : "Appointment database service is currently unavailable."
        return NextResponse.json(
          { error: payload?.detail || defaultError, status },
          { status },
        )
      }
      return NextResponse.json({ appointment: payload }, { status: 200 })
    } catch {
      return NextResponse.json(
        {
          error: "Appointment status service is currently unreachable. Please retry shortly.",
          code: "SERVICE_UNREACHABLE",
        },
        { status: 503 },
      )
    } finally {
      clearTimeout(timer)
    }
  } catch {
    return NextResponse.json({ error: "Failed to check appointment status" }, { status: 500 })
  }
}
