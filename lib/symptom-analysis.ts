import type { ValidationResult } from "./api-security"
import type { EmergencyResult } from "./emergency-detector"

const EMERGENCY_GUIDANCE_TEXT =
  "For medical emergencies in India, call 112 (unified national emergency helpline). Regional numbers 108 (emergency ambulance) and 102 (ambulance/maternal services) may also operate depending on your state or district — dial 112 if unavailable."

const MAX_SYMPTOM_TEXT_LENGTH = 2000
const MAX_SYMPTOM_ITEMS = 50
const MAX_SYMPTOM_ITEM_LENGTH = 200

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false
  }
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function validateBaseSymptoms(
  body: unknown,
): ValidationResult<{ input: string | string[]; joined: string }> {
  if (!isPlainObject(body)) {
    return { ok: false, error: "Invalid JSON payload" }
  }

  const raw = body.symptoms
  if (typeof raw === "string") {
    const trimmed = raw.trim()
    if (!trimmed) return { ok: false, error: "Symptoms are required" }
    if (trimmed.length > MAX_SYMPTOM_TEXT_LENGTH) {
      return { ok: false, error: `Symptoms text must be ${MAX_SYMPTOM_TEXT_LENGTH} characters or fewer` }
    }
    return { ok: true, data: { input: trimmed, joined: trimmed } }
  }

  if (Array.isArray(raw)) {
    if (raw.length === 0) return { ok: false, error: "Symptoms are required" }
    if (raw.length > MAX_SYMPTOM_ITEMS) {
      return { ok: false, error: `At most ${MAX_SYMPTOM_ITEMS} symptom items are allowed` }
    }
    const cleaned: string[] = []
    for (const item of raw) {
      if (typeof item !== "string") {
        return { ok: false, error: "Each symptom must be a text string" }
      }
      const trimmed = item.trim()
      if (!trimmed) continue
      if (trimmed.length > MAX_SYMPTOM_ITEM_LENGTH) {
        return { ok: false, error: `Each symptom must be ${MAX_SYMPTOM_ITEM_LENGTH} characters or fewer` }
      }
      cleaned.push(trimmed)
    }
    if (cleaned.length === 0) return { ok: false, error: "Symptoms are required" }
    const joined = cleaned.join(", ")
    if (joined.length > MAX_SYMPTOM_TEXT_LENGTH) {
      return { ok: false, error: `Combined symptoms must be ${MAX_SYMPTOM_TEXT_LENGTH} characters or fewer` }
    }
    return { ok: true, data: { input: cleaned, joined } }
  }

  return { ok: false, error: "Symptoms are required" }
}

export type SymptomDurationUnit = "hours" | "days" | "weeks"
export type SelfReportedSeverity = "mild" | "moderate" | "severe"
export type SymptomTrend = "improving" | "worsening" | "unchanged"

export interface SymptomDuration {
  value: number
  unit: SymptomDurationUnit
}

export interface NormalizedStructuredSymptoms {
  /** Main symptom input preserved for local matcher (string or string[]) */
  input: string | string[]
  /** Main symptoms normalized into a clean list */
  mainSymptoms: string[]
  /** Optional associated symptoms */
  associatedSymptoms: string[]
  /** Optional duration */
  duration: SymptomDuration | null
  /** Optional self-reported severity */
  severity: SelfReportedSeverity | null
  /** Optional progression trend */
  trend: SymptomTrend | null
  /** Optional additional user-provided context */
  context: string | null
  /** All symptom text combined (main + associated) for matching */
  allSymptomsText: string
  /** Combined text including context for emergency screening (never suppresses emergencies) */
  combinedEmergencyText: string
}

export interface ReportedSymptomFacts {
  mainSymptoms: string[]
  associatedSymptoms: string[]
  duration: string | null
  severity: SelfReportedSeverity | null
  trend: SymptomTrend | null
  context: string | null
}

export interface StructuredSymptomAssessment {
  reportedFacts: ReportedSymptomFacts
  missingInformation: string[]
  followUpQuestions: string[]
  careGuidance: string[]
  suggestedUrgency: "mild" | "moderate" | "severe" | "critical"
}

const VALID_DURATION_UNITS = new Set<SymptomDurationUnit>(["hours", "days", "weeks"])
const VALID_SEVERITIES = new Set<SelfReportedSeverity>(["mild", "moderate", "severe"])
const VALID_TRENDS = new Set<SymptomTrend>(["improving", "worsening", "unchanged"])

const MAX_DURATION_VALUE: Record<SymptomDurationUnit, number> = {
  hours: 168,
  days: 365,
  weeks: 104,
}

const MAX_ASSOCIATED_ITEMS = 25
const MAX_ASSOCIATED_ITEM_LENGTH = 120
const MAX_CONTEXT_LENGTH = 500

function stripHtml(text: string): string {
  return text.replace(/<[^>]*>?/gm, "").trim()
}

function splitSymptomList(input: string | string[]): string[] {
  const rawList = Array.isArray(input) ? input : input.split(/[,;\n]+/)
  const seen = new Set<string>()
  const result: string[] = []
  for (const entry of rawList) {
    const cleaned = stripHtml(entry)
    if (!cleaned) continue
    const key = cleaned.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      result.push(cleaned)
    }
  }
  return result
}

export function formatDurationLabel(duration: SymptomDuration | null): string | null {
  if (!duration) return null
  const singular =
    duration.unit === "hours" ? "hour" : duration.unit === "days" ? "day" : "week"
  return `${duration.value} ${duration.value === 1 ? singular : duration.unit}`
}

function durationInHours(duration: SymptomDuration | null): number | null {
  if (!duration) return null
  if (duration.unit === "hours") return duration.value
  if (duration.unit === "days") return duration.value * 24
  return duration.value * 24 * 7
}

/**
 * Validate main symptoms plus optional structured fields (duration, severity,
 * associatedSymptoms, trend, context). Never forces optional fields.
 */
export function validateStructuredSymptomPayload(
  body: unknown,
): ValidationResult<NormalizedStructuredSymptoms> {
  const baseResult = validateBaseSymptoms(body)
  if (!baseResult.ok) {
    return baseResult
  }

  const record = body as Record<string, unknown>

  // 1. Optional duration (supports nested { duration: { value, unit } } or flat durationValue/durationUnit)
  let duration: SymptomDuration | null = null
  const rawDurationObj = record.duration
  const hasFlatDuration =
    (record.durationValue !== undefined && record.durationValue !== null && record.durationValue !== "") ||
    (record.durationUnit !== undefined && record.durationUnit !== null && record.durationUnit !== "")

  if (rawDurationObj !== undefined && rawDurationObj !== null) {
    if (!isPlainObject(rawDurationObj)) {
      return { ok: false, error: "Duration must be an object with value and unit" }
    }
    const rawVal = rawDurationObj.value
    const rawUnit = rawDurationObj.unit
    const numVal = typeof rawVal === "number" ? rawVal : Number(rawVal)
    const unitStr = typeof rawUnit === "string" ? rawUnit.trim().toLowerCase() : ""

    if (!VALID_DURATION_UNITS.has(unitStr as SymptomDurationUnit)) {
      return { ok: false, error: "Duration unit must be hours, days, or weeks" }
    }
    const unit = unitStr as SymptomDurationUnit
    if (!Number.isFinite(numVal) || numVal <= 0 || numVal > MAX_DURATION_VALUE[unit]) {
      return {
        ok: false,
        error: `Duration value must be between 1 and ${MAX_DURATION_VALUE[unit]} ${unit}`,
      }
    }
    duration = { value: Math.round(numVal * 10) / 10, unit }
  } else if (hasFlatDuration) {
    const rawVal = record.durationValue
    const rawUnit = record.durationUnit
    const numVal = typeof rawVal === "number" ? rawVal : Number(rawVal)
    const unitStr = typeof rawUnit === "string" ? rawUnit.trim().toLowerCase() : ""

    if (!VALID_DURATION_UNITS.has(unitStr as SymptomDurationUnit)) {
      return { ok: false, error: "Duration unit must be hours, days, or weeks" }
    }
    const unit = unitStr as SymptomDurationUnit
    if (!Number.isFinite(numVal) || numVal <= 0 || numVal > MAX_DURATION_VALUE[unit]) {
      return {
        ok: false,
        error: `Duration value must be between 1 and ${MAX_DURATION_VALUE[unit]} ${unit}`,
      }
    }
    duration = { value: Math.round(numVal * 10) / 10, unit }
  }

  // 2. Optional self-reported severity
  let severity: SelfReportedSeverity | null = null
  if (record.severity !== undefined && record.severity !== null && record.severity !== "") {
    if (typeof record.severity !== "string") {
      return { ok: false, error: "Severity must be mild, moderate, or severe" }
    }
    const normalized = record.severity.trim().toLowerCase()
    if (!VALID_SEVERITIES.has(normalized as SelfReportedSeverity)) {
      return { ok: false, error: "Severity must be mild, moderate, or severe" }
    }
    severity = normalized as SelfReportedSeverity
  }

  // 3. Optional trend (improving / worsening / unchanged)
  let trend: SymptomTrend | null = null
  if (record.trend !== undefined && record.trend !== null && record.trend !== "") {
    if (typeof record.trend !== "string") {
      return { ok: false, error: "Symptom trend must be improving, worsening, or unchanged" }
    }
    const normalized = record.trend.trim().toLowerCase()
    if (!VALID_TRENDS.has(normalized as SymptomTrend)) {
      return { ok: false, error: "Symptom trend must be improving, worsening, or unchanged" }
    }
    trend = normalized as SymptomTrend
  }

  // 4. Optional associated symptoms (string or string[])
  const associatedSymptoms: string[] = []
  if (record.associatedSymptoms !== undefined && record.associatedSymptoms !== null) {
    const rawAssoc = record.associatedSymptoms
    let rawItems: string[] = []
    if (typeof rawAssoc === "string") {
      rawItems = rawAssoc.split(/[,;\n]+/)
    } else if (Array.isArray(rawAssoc)) {
      if (rawAssoc.length > MAX_ASSOCIATED_ITEMS) {
        return { ok: false, error: `At most ${MAX_ASSOCIATED_ITEMS} associated symptoms are allowed` }
      }
      for (const item of rawAssoc) {
        if (typeof item !== "string") {
          return { ok: false, error: "Each associated symptom must be a text string" }
        }
        rawItems.push(item)
      }
    } else {
      return { ok: false, error: "Associated symptoms must be a string or an array of strings" }
    }

    const seen = new Set<string>()
    for (const item of rawItems) {
      const cleaned = stripHtml(item)
      if (!cleaned) continue
      if (cleaned.length > MAX_ASSOCIATED_ITEM_LENGTH) {
        return {
          ok: false,
          error: `Each associated symptom must be ${MAX_ASSOCIATED_ITEM_LENGTH} characters or fewer`,
        }
      }
      const key = cleaned.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        associatedSymptoms.push(cleaned)
      }
    }
    if (associatedSymptoms.length > MAX_ASSOCIATED_ITEMS) {
      return { ok: false, error: `At most ${MAX_ASSOCIATED_ITEMS} associated symptoms are allowed` }
    }
  }

  // 5. Optional user-provided context
  let context: string | null = null
  if (record.context !== undefined && record.context !== null && record.context !== "") {
    if (typeof record.context !== "string") {
      return { ok: false, error: "Context must be a text string" }
    }
    const cleaned = stripHtml(record.context)
    if (cleaned.length > MAX_CONTEXT_LENGTH) {
      return { ok: false, error: `Context must be ${MAX_CONTEXT_LENGTH} characters or fewer` }
    }
    context = cleaned || null
  }

  const mainSymptoms = splitSymptomList(baseResult.data.input)
  const combinedList = [...mainSymptoms]
  const existingKeys = new Set(mainSymptoms.map((s) => s.toLowerCase()))
  for (const assoc of associatedSymptoms) {
    if (!existingKeys.has(assoc.toLowerCase())) {
      combinedList.push(assoc)
      existingKeys.add(assoc.toLowerCase())
    }
  }

  const allSymptomsText = combinedList.join(", ")
  const combinedEmergencyText = [baseResult.data.joined, ...associatedSymptoms, context ?? ""]
    .filter((part) => part.trim().length > 0)
    .join(". ")

  return {
    ok: true,
    data: {
      input: Array.isArray(baseResult.data.input) ? combinedList : allSymptomsText,
      mainSymptoms,
      associatedSymptoms,
      duration,
      severity,
      trend,
      context,
      allSymptomsText,
      combinedEmergencyText,
    },
  }
}

/**
 * Build cautious, deterministic structured symptom guidance, separating reported facts
 * from interpretation, identifying missing information, and suggesting follow-up questions.
 * Never recommends medicines or dosages and never suppresses emergency severity.
 */
export function buildStructuredSymptomAssessment(
  normalized: NormalizedStructuredSymptoms,
  emergency: EmergencyResult,
): StructuredSymptomAssessment {
  const durationLabel = formatDurationLabel(normalized.duration)
  const hours = durationInHours(normalized.duration)

  const reportedFacts: ReportedSymptomFacts = {
    mainSymptoms: normalized.mainSymptoms,
    associatedSymptoms: normalized.associatedSymptoms,
    duration: durationLabel,
    severity: normalized.severity,
    trend: normalized.trend,
    context: normalized.context,
  }

  const missingInformation: string[] = []
  const followUpQuestions: string[] = []

  if (!normalized.duration) {
    missingInformation.push("Symptom duration (how long symptoms have been present)")
    followUpQuestions.push("When did your main symptoms start, and have they been constant or intermittent?")
  }

  if (!normalized.severity) {
    missingInformation.push("Self-reported symptom severity (mild, moderate, or severe)")
    followUpQuestions.push("How much are these symptoms interfering with your daily activities, sleep, or hydration?")
  }

  if (!normalized.trend) {
    missingInformation.push("Symptom progression (improving, worsening, or unchanged)")
    followUpQuestions.push("Over the past hours or days, have your symptoms been getting better, worse, or staying the same?")
  }

  if (normalized.associatedSymptoms.length === 0) {
    missingInformation.push("Associated symptoms (such as fever, rash, nausea, or breathing changes)")
    followUpQuestions.push("Are you noticing any other symptoms alongside this, such as fever, chills, dizziness, or breathing discomfort?")
  }

  if (!normalized.context) {
    missingInformation.push("Relevant personal context (age group, existing medical conditions, recent exposures, or current treatments)")
  }

  if (followUpQuestions.length < 2 && emergency.level !== "critical") {
    followUpQuestions.push("Do you have any existing health conditions, allergies, or recent exposures that a clinician should know about?")
  }

  const careGuidance: string[] = []
  let suggestedUrgency: StructuredSymptomAssessment["suggestedUrgency"] = "mild"

  if (emergency.level === "critical") {
    suggestedUrgency = "critical"
    careGuidance.push(
      "Critical emergency warning signs were detected in your reported symptoms. Seek immediate emergency care and call 112 right now.",
    )
    careGuidance.push(EMERGENCY_GUIDANCE_TEXT)
    return {
      reportedFacts,
      missingInformation,
      followUpQuestions: [],
      careGuidance,
      suggestedUrgency,
    }
  }

  if (emergency.level === "warning") {
    suggestedUrgency = "moderate"
    careGuidance.push(
      "Potential warning signs were detected. Arrange prompt evaluation with a qualified doctor or urgent care clinic, and call 112 immediately if symptoms suddenly worsen.",
    )
  }

  if (normalized.severity === "severe") {
    suggestedUrgency = "severe"
    careGuidance.push(
      "You reported severe symptom intensity. Prompt in-person medical evaluation is recommended rather than waiting to see if symptoms resolve.",
    )
  } else if (normalized.severity === "moderate" && suggestedUrgency === "mild") {
    suggestedUrgency = "moderate"
  }

  if (normalized.trend === "worsening") {
    if (suggestedUrgency === "mild") suggestedUrgency = "moderate"
    else if (suggestedUrgency === "moderate" && normalized.severity === "moderate") suggestedUrgency = "severe"
    careGuidance.push(
      "Because your symptoms are reported as worsening, consult a qualified healthcare professional promptly to evaluate the cause.",
    )
  } else if (normalized.trend === "improving") {
    careGuidance.push(
      "Although symptoms are reported as improving, continue monitoring and consult a clinician if they return or fail to fully resolve.",
    )
  }

  if (hours !== null && hours >= 24 * 7) {
    if (suggestedUrgency === "mild") suggestedUrgency = "moderate"
    careGuidance.push(
      `Symptoms persisting for ${durationLabel} warrant an appointment with a qualified healthcare professional for proper evaluation.`,
    )
  } else if (hours !== null && hours >= 24 * 3) {
    careGuidance.push(
      `Because symptoms have lasted ${durationLabel}, consider scheduling a medical consultation if they are not steadily improving.`,
    )
  }

  if (normalized.associatedSymptoms.length >= 2) {
    careGuidance.push(
      "Multiple associated symptoms are present. Sharing the full timeline and symptom combination with a doctor can help narrow down the cause safely.",
    )
  }

  if (careGuidance.length === 0) {
    careGuidance.push(
      "Monitor how your symptoms evolve over the next 24–48 hours, stay hydrated, and consult a qualified doctor if symptoms persist, worsen, or feel concerning.",
    )
  }

  careGuidance.push(
    "This summary is educational only and cannot diagnose or rule out a medical condition. Avoid self-medicating without guidance from a licensed clinician or pharmacist.",
  )

  return {
    reportedFacts,
    missingInformation,
    followUpQuestions: followUpQuestions.slice(0, 4),
    careGuidance,
    suggestedUrgency,
  }
}
