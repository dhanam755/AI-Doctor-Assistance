/**
 * Rule-based emergency symptom keyword safety screen.
 *
 * IMPORTANT: This is an automated keyword-matching safety helper — it is NOT
 * a medically validated diagnostic or clinical triage system.
 * It detects critical and urgent warning keywords with clause-level negation
 * and uncertainty handling so genuine emergencies are never suppressed.
 */

export type EmergencyLevel = "none" | "warning" | "critical"

export interface EmergencyResult {
  level: EmergencyLevel
  keywords: string[]
  uncertainKeywords: string[]
  message: string
  disclaimer: string
}

export const EMERGENCY_SAFETY_DISCLAIMER =
  "Automated rule-based safety check only — not a medically validated diagnostic or triage system."

export const EMERGENCY_NUMBERS_GUIDANCE =
  "Call 112 (India's unified emergency helpline). Regional numbers 108 (emergency ambulance) and 102 (ambulance/maternal services) may operate in your state or district, though availability varies by location."

const CRITICAL_KEYWORDS = [
  "chest pain",
  "heart attack",
  "stroke",
  "can't breathe",
  "cannot breathe",
  "difficulty breathing",
  "breathing difficulty",
  "shortness of breath",
  "trouble breathing",
  "struggling to breathe",
  "unable to breathe",
  "not breathing",
  "stopped breathing",
  "seizure",
  "seizures",
  "convulsions",
  "unconscious",
  "loss of consciousness",
  "passed out",
  "unresponsive",
  "severe bleeding",
  "heavy bleeding",
  "blood won't stop",
  "severe allergic reaction",
  "anaphylaxis",
  "throat swelling",
  "face swelling",
  "poisoning",
  "overdose",
  "suicidal",
  "suicide",
  "self harm",
  "self-harm",
  "paralysis",
  "sudden numbness",
  "sudden weakness",
  "slurred speech",
  "vision loss",
  "sudden blindness",
  "severe burn",
  "severe burns",
  "severe trauma",
  "gunshot",
  "stabbing",
  "drowning",
  // Common Tamil critical emergency symptom phrases
  "நெஞ்சு வலி",
  "மார்பு வலி",
  "மாரடைப்பு",
  "மூச்சுத் திணறல்",
  "மூச்சு திணறல்",
  "மூச்சு விட முடியவில்லை",
  "பக்கவாதம்",
  "மயக்கம்",
  "வலிப்பு",
  "அதிக இரத்தப்போக்கு",
  "தற்கொலை",
]

const WARNING_KEYWORDS = [
  "high fever",
  "severe headache",
  "worst headache",
  "severe pain",
  "vomiting blood",
  "coughing blood",
  "blood in stool",
  "fainting",
  "confusion",
  "disoriented",
  "severe abdominal pain",
  "pregnancy bleeding",
  "miscarriage",
  "broken bone",
  "fracture",
  "dehydration",
  "heatstroke",
  "heat stroke",
]

const CONTRAST_SPLIT_REGEX =
  /[.!?;:\n]+|\b(?:but|however|although|though|yet|whereas|except|still)\b/gi

const NEGATION_TRIGGER_REGEX =
  /\b(?:no|not|without|denies|denied|deny|never|neither|nor|negative\s+for|free\s+of|absence\s+of|absent|ruled\s+out|don't\s+have|do\s+not\s+have|doesn't\s+have|does\s+not\s+have|didn't\s+have|did\s+not\s+have|haven't\s+had|have\s+not\s+had|hasn't\s+had|has\s+not\s+had|no\s+sign\s+of|no\s+signs\s+of)\b/i

const POSITIVE_ASSERTION_REGEX =
  /\b(?:i\s+have|experiencing|feeling|having|started|developed|getting|present|now\s+have|worsening)\b/i

const UNCERTAINTY_OR_MILD_REGEX =
  /\b(?:maybe|perhaps|possibly|might\s+be|could\s+(?:it\s+be|this\s+be|be)|not\s+sure(?:\s+if|\s+whether)?|unsure(?:\s+if|\s+whether)?|don't\s+know\s+if|do\s+not\s+know\s+if|wonder(?:ing)?\s+if|uncertain|questionable|sometimes|occasionally|intermittent(?:ly)?|on\s+and\s+off|mild|slight)\b/i

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
}

function findKeywordMatches(text: string, keywords: string[]): string[] {
  const matches: string[] = []
  for (const keyword of keywords) {
    const pattern = new RegExp(`(?<![a-z0-9])${escapeRegex(keyword)}(?![a-z0-9])`, "i")
    if (pattern.test(text)) {
      matches.push(keyword)
    }
  }
  return matches
}

function getKeywordIndex(text: string, keyword: string): number {
  const pattern = new RegExp(`(?<![a-z0-9])${escapeRegex(keyword)}(?![a-z0-9])`, "i")
  const match = pattern.exec(text)
  return match ? match.index : -1
}

type SegmentEvaluation = "positive" | "uncertain" | "negated"

function evaluateKeywordInSubsegment(
  subsegment: string,
  keyword: string,
  clauseStartedWithNegation: boolean,
  previousSubsegmentWasNegated: boolean,
  hasTrailingOrList: boolean,
): SegmentEvaluation {
  const idx = getKeywordIndex(subsegment, keyword)
  if (idx === -1) return "negated"

  const prefix = subsegment.slice(0, idx).trim()

  // Check if uncertainty/hedging or mild modifier appears in this subsegment before/around the keyword
  if (UNCERTAINTY_OR_MILD_REGEX.test(subsegment)) {
    // If it's explicitly negated AND not uncertain (e.g. "no mild chest pain"), keep negated;
    // phrases like "not sure if chest pain" match UNCERTAINTY_OR_MILD_REGEX and must stay uncertain.
    const isExplicitlyNotSure = /\b(?:not\s+sure|unsure|don't\s+know|do\s+not\s+know|maybe|perhaps|possibly|might\s+be|could\s+(?:it\s+be|this\s+be|be)|wonder(?:ing)?\s+if)\b/i.test(
      prefix,
    )
    if (isExplicitlyNotSure || !NEGATION_TRIGGER_REGEX.test(prefix)) {
      return "uncertain"
    }
  }

  // Check negation directly within the same subsegment prefix
  if (NEGATION_TRIGGER_REGEX.test(prefix)) {
    // If a positive assertion appears AFTER the last negation trigger before the keyword, do not suppress
    const negationMatches = [...prefix.matchAll(new RegExp(NEGATION_TRIGGER_REGEX.source, "gi"))]
    const lastNegation = negationMatches[negationMatches.length - 1]
    const afterLastNegation = lastNegation
      ? prefix.slice((lastNegation.index ?? 0) + lastNegation[0].length)
      : prefix

    if (POSITIVE_ASSERTION_REGEX.test(afterLastNegation)) {
      return "positive"
    }

    // If "and" joins another symptom after a negation without repeating a negation word
    // (e.g., "no fever and chest pain"), treat it cautiously as uncertain rather than negated.
    if (/\band\b/i.test(afterLastNegation)) {
      return "uncertain"
    }

    return "negated"
  }

  // Handle comma-separated lists that START with negation (e.g. "no fever, chest pain"):
  // If the clause started with negation and there is an explicit "or/nor" list (e.g. "no A, B, or C"),
  // treat bare list items as negated; otherwise treat bare comma items after an opening negation cautiously
  // as uncertain, while mixed lists (e.g. "mild headache, no chest pain, severe bleeding") remain positive.
  const hasExplicitSevereOrActiveCue = /\b(?:severe|heavy|sudden|cannot|can't|won't|unable|from|right\s+now)\b/i.test(
    subsegment,
  )
  if (previousSubsegmentWasNegated && clauseStartedWithNegation) {
    if (hasTrailingOrList && !POSITIVE_ASSERTION_REGEX.test(subsegment) && !hasExplicitSevereOrActiveCue) {
      return "negated"
    }
    if (!hasExplicitSevereOrActiveCue) {
      return "uncertain"
    }
  }

  return "positive"
}

/**
 * Return non-negated clauses from free text for downstream symptom matching
 * so negated symptoms (e.g., "no chest pain") do not generate false conditions.
 */
export function extractPositiveSymptomText(input: string): string {
  const normalized = normalizeText(input)
  if (!normalized) return ""

  const majorClauses = normalized
    .split(CONTRAST_SPLIT_REGEX)
    .map((c) => c.trim())
    .filter(Boolean)

  const keptSegments: string[] = []

  for (const clause of majorClauses) {
    const subsegments = clause
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    const hasTrailingOrList = /\b(?:or|nor)\b/i.test(clause)

    let prevNegated = false
    for (const sub of subsegments) {
      const hasNegation = NEGATION_TRIGGER_REGEX.test(sub)
      const hasUncertain = /\b(?:not\s+sure|unsure|don't\s+know|do\s+not\s+know|maybe|perhaps|possibly)\b/i.test(
        sub,
      )

      if (hasUncertain) {
        keptSegments.push(sub)
        prevNegated = false
        continue
      }

      if (hasNegation) {
        const matches = [...sub.matchAll(new RegExp(NEGATION_TRIGGER_REGEX.source, "gi"))]
        const last = matches[matches.length - 1]
        const beforeFirstNeg = sub.slice(0, matches[0]?.index ?? 0).trim()
        const afterLastNeg = last ? sub.slice((last.index ?? 0) + last[0].length).trim() : ""

        if (beforeFirstNeg && POSITIVE_ASSERTION_REGEX.test(beforeFirstNeg)) {
          keptSegments.push(beforeFirstNeg)
        }
        if (afterLastNeg && POSITIVE_ASSERTION_REGEX.test(afterLastNeg)) {
          keptSegments.push(afterLastNeg)
          prevNegated = false
        } else {
          prevNegated = true
        }
      } else if (prevNegated && hasTrailingOrList && !POSITIVE_ASSERTION_REGEX.test(sub)) {
        // Part of an explicit "no A, B, or C" list
        prevNegated = true
      } else {
        keptSegments.push(sub)
        prevNegated = false
      }
    }
  }

  return keptSegments.join(", ")
}

export function detectEmergency(input: string): EmergencyResult {
  const normalized = normalizeText(input)
  if (!normalized) {
    return {
      level: "none",
      keywords: [],
      uncertainKeywords: [],
      message: "",
      disclaimer: EMERGENCY_SAFETY_DISCLAIMER,
    }
  }

  const positiveCritical = new Set<string>()
  const positiveWarning = new Set<string>()
  const uncertainSet = new Set<string>()

  const majorClauses = normalized
    .split(CONTRAST_SPLIT_REGEX)
    .map((c) => c.trim())
    .filter(Boolean)

  for (const clause of majorClauses) {
    const subsegments = clause
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    const hasTrailingOrList = /\b(?:or|nor)\b/i.test(clause)
    const clauseStartedWithNegation =
      subsegments.length > 0 &&
      NEGATION_TRIGGER_REGEX.test(subsegments[0]) &&
      !POSITIVE_ASSERTION_REGEX.test(subsegments[0])

    let previousSubsegmentWasNegated = false

    for (const subsegment of subsegments) {
      const subCritical = findKeywordMatches(subsegment, CRITICAL_KEYWORDS)
      const subWarning = findKeywordMatches(subsegment, WARNING_KEYWORDS)

      for (const kw of subCritical) {
        const outcome = evaluateKeywordInSubsegment(
          subsegment,
          kw,
          clauseStartedWithNegation,
          previousSubsegmentWasNegated,
          hasTrailingOrList,
        )
        if (outcome === "positive") positiveCritical.add(kw)
        else if (outcome === "uncertain") uncertainSet.add(kw)
      }

      for (const kw of subWarning) {
        const outcome = evaluateKeywordInSubsegment(
          subsegment,
          kw,
          clauseStartedWithNegation,
          previousSubsegmentWasNegated,
          hasTrailingOrList,
        )
        if (outcome === "positive") positiveWarning.add(kw)
        else if (outcome === "uncertain") uncertainSet.add(kw)
      }

      const subHasNegation = NEGATION_TRIGGER_REGEX.test(subsegment)
      const subHasPositive = POSITIVE_ASSERTION_REGEX.test(subsegment)
      if (subHasNegation && !subHasPositive) {
        previousSubsegmentWasNegated = true
      } else if (previousSubsegmentWasNegated && hasTrailingOrList && !subHasPositive) {
        previousSubsegmentWasNegated = true
      } else {
        previousSubsegmentWasNegated = false
      }
    }
  }

  if (positiveCritical.size > 0) {
    return {
      level: "critical",
      keywords: Array.from(positiveCritical),
      uncertainKeywords: Array.from(uncertainSet),
      message: `🚨 EMERGENCY DETECTED: These symptoms may indicate a life-threatening medical emergency. Call 112 (India's unified emergency helpline) IMMEDIATELY or go to the nearest emergency room. Do not wait for an AI response. (108 emergency ambulance and 102 ambulance availability varies by state/district.)`,
      disclaimer: EMERGENCY_SAFETY_DISCLAIMER,
    }
  }

  if (positiveWarning.size > 0 || uncertainSet.size > 0) {
    const allWarning = Array.from(new Set([...positiveWarning, ...uncertainSet]))
    const isUncertainOnly = positiveWarning.size === 0 && uncertainSet.size > 0
    return {
      level: "warning",
      keywords: allWarning,
      uncertainKeywords: Array.from(uncertainSet),
      message: isUncertainOnly
        ? `⚠️ Urgent Caution: You mentioned symptoms that are uncertain or mild (${allWarning.join(", ")}), which can still sometimes be serious. Please seek prompt evaluation from a qualified doctor. If symptoms are sudden, severe, or worsening, call 112 immediately (108/102 may also operate depending on your state or district).`
        : `⚠️ Urgent Medical Concern: Your symptoms (${allWarning.join(", ")}) may require prompt medical attention. Please consult a doctor as soon as possible. If symptoms worsen or become severe, call 112 immediately (108/102 availability varies by state/district).`,
      disclaimer: EMERGENCY_SAFETY_DISCLAIMER,
    }
  }

  return {
    level: "none",
    keywords: [],
    uncertainKeywords: [],
    message: "",
    disclaimer: EMERGENCY_SAFETY_DISCLAIMER,
  }
}
