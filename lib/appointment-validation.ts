/**
 * Validation helpers for Doctor Appointment Requests.
 * Never fabricates confirmations or exposes raw contact numbers in public status responses.
 */

export interface AppointmentRequestInput {
  patientName: string
  contactNumber: string
  hospitalName: string
  hospitalCity: string
  doctorName: string
  specialty: string
  preferredDate: string
  preferredTime: string
  reason: string
}

export type AppointmentValidationResult =
  | { ok: true; data: AppointmentRequestInput }
  | { ok: false; error: string }

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return ""
  return raw.replace(/<[^>]*>?/gm, "").replace(/\s+/g, " ").trim().slice(0, maxLen)
}

export function normalizeIndianContactNumber(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, "")
  // Accept 10-digit Indian mobile numbers (optionally prefixed with 91 or 0)
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return digits
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits.slice(2)
  }
  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return digits.slice(1)
  }
  return null
}

export function maskContactNumber(digits: string): string {
  const clean = digits.replace(/[^\d]/g, "")
  if (clean.length < 4) return "****"
  return `${"*".repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`
}

export function validateAppointmentRequest(
  body: unknown,
  todayIsoDate?: string,
): AppointmentValidationResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Invalid appointment request payload" }
  }
  const rec = body as Record<string, unknown>

  const patientName = cleanText(rec.patientName, 100)
  if (patientName.length < 2) {
    return { ok: false, error: "Please enter the patient's full name (at least 2 characters)." }
  }

  const rawContact = typeof rec.contactNumber === "string" ? rec.contactNumber : ""
  const contactNumber = normalizeIndianContactNumber(rawContact)
  if (!contactNumber) {
    return {
      ok: false,
      error: "Please enter a valid 10-digit Indian mobile number (starting with 6–9).",
    }
  }

  const hospitalName = cleanText(rec.hospitalName, 160)
  if (hospitalName.length < 2) {
    return { ok: false, error: "Please select a hospital." }
  }

  const hospitalCity = cleanText(rec.hospitalCity, 80) || "Tamil Nadu"

  const doctorName = cleanText(rec.doctorName, 120) || "Hospital Specialty Desk (Assigned by Hospital)"

  const specialty = cleanText(rec.specialty, 100)
  if (specialty.length < 2) {
    return { ok: false, error: "Please select a medical specialty." }
  }

  const preferredDate = cleanText(rec.preferredDate, 20)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
    return { ok: false, error: "Please select a valid appointment date (YYYY-MM-DD)." }
  }

  const today = todayIsoDate || new Date().toISOString().slice(0, 10)
  if (preferredDate < today) {
    return { ok: false, error: "Preferred appointment date cannot be in the past." }
  }

  const preferredTime = cleanText(rec.preferredTime, 20)
  if (!/^\d{2}:\d{2}(?::\d{2})?$/.test(preferredTime)) {
    return { ok: false, error: "Please select a valid preferred appointment time." }
  }

  const reason = cleanText(rec.reason, 500)
  if (reason.length < 3) {
    return { ok: false, error: "Please provide a brief reason for your visit (at least 3 characters)." }
  }

  return {
    ok: true,
    data: {
      patientName,
      contactNumber,
      hospitalName,
      hospitalCity,
      doctorName,
      specialty,
      preferredDate,
      preferredTime: preferredTime.slice(0, 5),
      reason,
    },
  }
}
