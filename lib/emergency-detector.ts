/**
 * Emergency symptom detection for medical safety.
 * Detects emergency keywords in user input and returns
 * appropriate urgency level and response.
 */

export type EmergencyLevel = "none" | "warning" | "critical"

export interface EmergencyResult {
  level: EmergencyLevel
  keywords: string[]
  message: string
}

const CRITICAL_KEYWORDS = [
  "chest pain",
  "heart attack",
  "stroke",
  "can't breathe",
  "cannot breathe",
  "difficulty breathing",
  "breathing difficulty",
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
  "paralysis",
  "sudden numbness",
  "sudden weakness",
  "slurred speech",
  "vision loss",
  "sudden blindness",
  "severe burn",
  "severe trauma",
  "gunshot",
  "stabbing",
  "drowning",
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

export function detectEmergency(input: string): EmergencyResult {
  const normalized = input.toLowerCase().trim()
  const foundCritical: string[] = []
  const foundWarning: string[] = []

  for (const keyword of CRITICAL_KEYWORDS) {
    if (normalized.includes(keyword)) {
      foundCritical.push(keyword)
    }
  }

  for (const keyword of WARNING_KEYWORDS) {
    if (normalized.includes(keyword)) {
      foundWarning.push(keyword)
    }
  }

  if (foundCritical.length > 0) {
    return {
      level: "critical",
      keywords: foundCritical,
      message: `🚨 EMERGENCY DETECTED: This sounds like a medical emergency. Please call 102 (Ambulance) or 108 (Emergency Services) IMMEDIATELY. Do not wait for an AI response — seek professional medical help right now.`,
    }
  }

  if (foundWarning.length > 0) {
    return {
      level: "warning",
      keywords: foundWarning,
      message: `⚠️ Your symptoms may require urgent medical attention. Please consult a doctor as soon as possible. If symptoms worsen, call 102 or 108 immediately.`,
    }
  }

  return {
    level: "none",
    keywords: [],
    message: "",
  }
}
