import { generateText, type LanguageModel } from "ai"
import { createOpenAI } from "@ai-sdk/openai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { type NextRequest, NextResponse } from "next/server"
import {
  detectEmergency,
  extractPositiveSymptomText,
  EMERGENCY_NUMBERS_GUIDANCE,
  EMERGENCY_SAFETY_DISCLAIMER,
  type EmergencyResult,
} from "@/lib/emergency-detector"
import {
  DEFAULT_GEMINI_MODEL,
  formatAiFailureStatus,
  generateWithTimeoutAndFallback,
  parseAiJsonResponse,
  resolveAiProviderConfigs,
  sanitizeAiError,
  type AiProviderConfig,
} from "@/lib/ai-provider"
import {
  buildStructuredSymptomAssessment,
  validateStructuredSymptomPayload,
  type StructuredSymptomAssessment,
} from "@/lib/symptom-analysis"
import {
  checkRateLimit,
  getClientIdentifier,
  readJsonBodyWithLimit,
} from "@/lib/api-security"

// Enhanced symptom-to-condition mapping
const symptomDatabase = {
  // Respiratory conditions
  cough: {
    conditions: ["Common Cold", "Bronchitis", "Pneumonia", "Asthma", "Allergy"],
    severity: ["Mild", "Moderate", "Severe", "Moderate", "Mild"],
  },
  "runny nose": {
    conditions: ["Common Cold", "Allergic Rhinitis", "Sinusitis"],
    severity: ["Mild", "Mild", "Moderate"],
  },
  "sore throat": {
    conditions: ["Viral Pharyngitis", "Strep Throat", "Tonsillitis"],
    severity: ["Mild", "Moderate", "Moderate"],
  },
  "shortness of breath": {
    conditions: ["Asthma", "Pneumonia", "Heart Disease", "Anxiety", "COPD"],
    severity: ["Moderate", "Severe", "Severe", "Mild", "Severe"],
  },
  sneezing: {
    conditions: ["Allergic Rhinitis", "Common Cold"],
    severity: ["Mild", "Mild"],
  },
  wheezing: {
    conditions: ["Asthma", "Bronchitis", "COPD"],
    severity: ["Moderate", "Moderate", "Severe"],
  },

  // Gastrointestinal conditions
  "stomach pain": {
    conditions: ["Gastritis", "Food Poisoning", "Appendicitis", "IBS", "Ulcer"],
    severity: ["Moderate", "Moderate", "Severe", "Mild", "Moderate"],
  },
  nausea: {
    conditions: ["Food Poisoning", "Gastroenteritis", "Pregnancy", "Migraine", "Acid Reflux"],
    severity: ["Moderate", "Moderate", "Mild", "Moderate", "Mild"],
  },
  diarrhea: {
    conditions: ["Gastroenteritis", "Food Poisoning", "IBS", "Infection"],
    severity: ["Moderate", "Moderate", "Mild", "Moderate"],
  },
  vomiting: {
    conditions: ["Food Poisoning", "Gastroenteritis", "Migraine", "Appendicitis"],
    severity: ["Moderate", "Moderate", "Moderate", "Severe"],
  },
  heartburn: {
    conditions: ["Acid Reflux", "GERD", "Gastritis"],
    severity: ["Mild", "Moderate", "Moderate"],
  },
  bloating: {
    conditions: ["IBS", "Gastritis", "Food Intolerance"],
    severity: ["Mild", "Mild", "Mild"],
  },
  constipation: {
    conditions: ["IBS", "Dehydration", "Dietary Issue"],
    severity: ["Mild", "Mild", "Mild"],
  },

  // Neurological conditions
  headache: {
    conditions: ["Tension Headache", "Migraine", "Sinusitis", "Hypertension", "Dehydration"],
    severity: ["Mild", "Moderate", "Moderate", "Moderate", "Mild"],
  },
  dizziness: {
    conditions: ["Vertigo", "Low Blood Pressure", "Dehydration", "Inner Ear Infection", "Anemia"],
    severity: ["Moderate", "Mild", "Mild", "Moderate", "Mild"],
  },
  fatigue: {
    conditions: ["Anemia", "Thyroid Disorder", "Depression", "Sleep Disorder", "Viral Infection"],
    severity: ["Moderate", "Moderate", "Mild", "Mild", "Mild"],
  },
  insomnia: {
    conditions: ["Anxiety", "Sleep Disorder", "Depression", "Hyperthyroidism"],
    severity: ["Moderate", "Moderate", "Mild", "Moderate"],
  },
  anxiety: {
    conditions: ["Anxiety Disorder", "Panic Attack", "Hyperthyroidism"],
    severity: ["Moderate", "Severe", "Moderate"],
  },

  // Musculoskeletal conditions
  "joint pain": {
    conditions: ["Arthritis", "Rheumatoid Arthritis", "Gout", "Injury"],
    severity: ["Moderate", "Severe", "Severe", "Moderate"],
  },
  "back pain": {
    conditions: ["Muscle Strain", "Herniated Disc", "Sciatica", "Arthritis", "Kidney Stones"],
    severity: ["Mild", "Severe", "Moderate", "Moderate", "Severe"],
  },
  "muscle pain": {
    conditions: ["Muscle Strain", "Fibromyalgia", "Viral Infection", "Overuse", "Vitamin D Deficiency"],
    severity: ["Mild", "Moderate", "Mild", "Mild", "Mild"],
  },
  swelling: {
    conditions: ["Injury", "Arthritis", "Fluid Retention", "Heart Failure"],
    severity: ["Mild", "Moderate", "Mild", "Severe"],
  },

  // Skin conditions
  rash: {
    conditions: ["Allergic Reaction", "Eczema", "Contact Dermatitis", "Viral Rash", "Fungal Infection"],
    severity: ["Moderate", "Mild", "Mild", "Mild", "Mild"],
  },
  itching: {
    conditions: ["Allergic Reaction", "Dry Skin", "Eczema", "Insect Bite", "Fungal Infection"],
    severity: ["Moderate", "Mild", "Mild", "Mild", "Mild"],
  },
  acne: {
    conditions: ["Hormonal Imbalance", "Bacterial Infection"],
    severity: ["Mild", "Mild"],
  },
  dandruff: {
    conditions: ["Seborrheic Dermatitis", "Dry Scalp", "Fungal Infection"],
    severity: ["Mild", "Mild", "Mild"],
  },

  // Cardiovascular conditions
  "chest pain": {
    conditions: ["Heart Attack", "Angina", "Acid Reflux", "Muscle Strain", "Panic Attack"],
    severity: ["Severe", "Severe", "Mild", "Mild", "Moderate"],
  },
  palpitations: {
    conditions: ["Anxiety", "Arrhythmia", "Hyperthyroidism", "Caffeine Excess", "Anemia"],
    severity: ["Mild", "Moderate", "Moderate", "Mild", "Moderate"],
  },

  // Ear, Nose, Throat & Eyes
  "ear pain": {
    conditions: ["Ear Infection", "Swimmer's Ear", "Wax Buildup", "TMJ"],
    severity: ["Moderate", "Moderate", "Mild", "Mild"],
  },
  "eye redness": {
    conditions: ["Conjunctivitis", "Allergy", "Dry Eye", "Corneal Abrasion"],
    severity: ["Moderate", "Mild", "Mild", "Severe"],
  },
  toothache: {
    conditions: ["Dental Cavity", "Gum Infection", "Tooth Abscess", "Sinusitis"],
    severity: ["Moderate", "Mild", "Severe", "Mild"],
  },

  // General & Systemic
  fever: {
    conditions: ["Viral Infection", "Bacterial Infection", "Flu", "COVID-19", "UTI"],
    severity: ["Moderate", "Moderate", "Moderate", "Moderate", "Moderate"],
  },
  chills: {
    conditions: ["Flu", "Bacterial Infection", "Malaria", "Sepsis"],
    severity: ["Moderate", "Moderate", "Severe", "Severe"],
  },
  "weight loss": {
    conditions: ["Hyperthyroidism", "Diabetes", "Depression", "Cancer", "GI Disorder"],
    severity: ["Moderate", "Moderate", "Moderate", "Severe", "Moderate"],
  },
  "painful urination": {
    conditions: ["UTI", "Kidney Stones", "STI"],
    severity: ["Moderate", "Severe", "Moderate"],
  },

  // Newly Added Symptoms
  "loss of smell": {
    conditions: ["COVID-19", "Sinusitis", "Common Cold"],
    severity: ["Moderate", "Mild", "Mild"],
  },
  "loss of taste": {
    conditions: ["COVID-19", "Sinusitis", "Common Cold"],
    severity: ["Moderate", "Mild", "Mild"],
  },
  "night sweats": {
    conditions: ["Tuberculosis", "Menopause", "Hyperthyroidism", "Anxiety"],
    severity: ["Severe", "Moderate", "Moderate", "Mild"],
  },
  "hair loss": {
    conditions: ["Thyroid Disorder", "Nutritional Deficiency", "Stress"],
    severity: ["Moderate", "Mild", "Mild"],
  },
  "excessive thirst": {
    conditions: ["Diabetes", "Dehydration"],
    severity: ["Moderate", "Moderate"],
  },
  "frequent urination": {
    conditions: ["UTI", "Diabetes", "Prostate Enlargement"],
    severity: ["Moderate", "Moderate", "Moderate"],
  },
  "blurred vision": {
    conditions: ["Diabetes", "Hypertension", "Migraine", "Eye Infection"],
    severity: ["Severe", "Moderate", "Moderate", "Moderate"],
  },
  numbness: {
    conditions: ["Nerve Damage", "Vitamin B12 Deficiency", "Diabetes", "Stroke"],
    severity: ["Moderate", "Moderate", "Moderate", "Severe"],
  },
  tingling: {
    conditions: ["Nerve Damage", "Vitamin B12 Deficiency", "Anxiety"],
    severity: ["Moderate", "Moderate", "Mild"],
  },
  "muscle weakness": {
    conditions: ["Vitamin D Deficiency", "Anemia", "Hypothyroidism", "Stroke"],
    severity: ["Mild", "Moderate", "Moderate", "Severe"],
  },
  "stiff neck": {
    conditions: ["Muscle Strain", "Meningitis", "Tension Headache"],
    severity: ["Mild", "Severe", "Moderate"],
  },
  confusion: {
    conditions: ["Dehydration", "Stroke", "Severe Infection", "Hypoglycemia"],
    severity: ["Moderate", "Severe", "Severe", "Severe"],
  },
  "memory loss": {
    conditions: ["Dementia", "Vitamin B12 Deficiency", "Stress", "Depression"],
    severity: ["Severe", "Moderate", "Mild", "Moderate"],
  },
  "difficulty swallowing": {
    conditions: ["Viral Pharyngitis", "Strep Throat", "GERD", "Tonsillitis"],
    severity: ["Moderate", "Moderate", "Mild", "Moderate"],
  },
  hoarseness: {
    conditions: ["Laryngitis", "GERD", "Common Cold"],
    severity: ["Mild", "Mild", "Mild"],
  },
  "bloody stool": {
    conditions: ["Hemorrhoids", "IBS", "Gastric Ulcer"],
    severity: ["Moderate", "Mild", "Severe"],
  },
  "dark urine": {
    conditions: ["Dehydration", "Liver Disease", "Hepatitis"],
    severity: ["Moderate", "Severe", "Severe"],
  },
  "yellow skin": {
    conditions: ["Jaundice", "Liver Disease", "Hepatitis"],
    severity: ["Severe", "Severe", "Severe"],
  },
  "bruising easily": {
    conditions: ["Anemia", "Vitamin C Deficiency", "Leukemia"],
    severity: ["Moderate", "Mild", "Severe"],
  },
  nosebleeds: {
    conditions: ["Dry Air", "Hypertension", "Allergies"],
    severity: ["Mild", "Moderate", "Mild"],
  },
  "dry mouth": {
    conditions: ["Dehydration", "Anxiety", "Diabetes"],
    severity: ["Mild", "Mild", "Moderate"],
  },
  "pelvic pain": {
    conditions: ["UTI", "Menstrual Cramps", "Ovarian Cyst"],
    severity: ["Moderate", "Moderate", "Severe"],
  },
  "cold hands": {
    conditions: ["Anemia", "Poor Circulation", "Hypothyroidism"],
    severity: ["Mild", "Moderate", "Moderate"],
  },
} as const

type LocalCondition = {
  name: string
  relevance: string
  matchedSymptoms?: string[]
  description: string
  symptoms: string[]
  severity: "Mild" | "Moderate" | "Severe"
  recommendations: string[]
  whenToSeekCare: string
  medicines: string[]
}

type MatchedCondition = {
  name: string
  matchScore: number
  symptoms: string[]
  severity: string
  matchedSymptoms: string[]
}

function relevanceFromScore(score: number): string {
  if (score >= 2) return "Strong symptom overlap"
  if (score === 1) return "Possible association"
  return "General consideration"
}

function analyzeSymptoms(symptomsInput: string | string[]) {
  const rawText = Array.isArray(symptomsInput)
    ? symptomsInput.join(", ")
    : typeof symptomsInput === "string"
      ? symptomsInput
      : ""
  const text = extractPositiveSymptomText(rawText)
  const symptoms = text
    .toLowerCase()
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)

  const foundConditions = new Map<string, MatchedCondition>()

  // Match keywords against positive symptom text
  const matchSymptom = (symptomText: string, keyword: string) => {
    const t = symptomText.toLowerCase().trim()
    const k = keyword.toLowerCase().trim()
    if (t === k) return true
    if (t.includes(k)) return true
    return false
  }

  // Analyze each non-negated symptom
  symptoms.forEach((symptom) => {
    Object.keys(symptomDatabase).forEach((key) => {
      if (matchSymptom(symptom, key)) {
        const data = symptomDatabase[key as keyof typeof symptomDatabase]
        data.conditions.forEach((condition, index) => {
          if (!foundConditions.has(condition)) {
            foundConditions.set(condition, {
              name: condition,
              matchScore: 0,
              symptoms: [],
              severity: data.severity[index],
              matchedSymptoms: [],
            })
          }

          const existing = foundConditions.get(condition)
          if (!existing) return
          existing.matchScore += 1
          if (!existing.matchedSymptoms.includes(symptom)) {
            existing.matchedSymptoms.push(symptom)
          }
        })
      }
    })
  })

  // Convert to array and sort by number of matched symptoms
  const conditions = Array.from(foundConditions.values())
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3)
    .map((condition) => ({
      name: condition.name,
      relevance: relevanceFromScore(condition.matchScore),
      matchedSymptoms: condition.matchedSymptoms,
      description: getConditionDescription(condition.name),
      symptoms: getConditionSymptoms(condition.name),
      severity: condition.severity as LocalCondition["severity"],
      recommendations: getConditionRecommendations(condition.name, condition.severity),
      whenToSeekCare: getWhenToSeekCare(condition.severity),
      medicines: getConditionMedicines(condition.name),
    }))

  return conditions.length > 0 ? (conditions as LocalCondition[]) : getDefaultCondition(symptoms)
}

function getConditionMedicines(condition: string): string[] {
  const medicineMap: { [key: string]: string[] } = {
    "Common Cold": ["Paracetamol", "Cetirizine", "Loratadine", "Grilinctus"],
    "Bronchitis": ["Azithromycin", "Asthalin", "Paracetamol"],
    "Pneumonia": ["Amoxicillin + Clavulanate", "Paracetamol"],
    "Asthma": ["Asthalin", "Montelukast", "Asmanex"],
    "Allergic Rhinitis": ["Cetirizine", "Levocetirizine", "Loratadine"],
    "Sinusitis": ["Amoxicillin", "Paracetamol", "Cetirizine"],
    "Viral Pharyngitis": ["Paracetamol", "Aspirin", "Salt Water Gargle"],
    "Strep Throat": ["Amoxicillin", "Azithromycin", "Paracetamol"],
    "Tonsillitis": ["Amoxicillin + Clavulanate", "Paracetamol"],
    "Gastritis": ["Pantoprazole", "Omeprazole", "Sucralfate", "Gelusil"],
    "Food Poisoning": ["Electral ORS", "Loperamide", "Domperidone", "Metronidazole"],
    "IBS": ["Loperamide", "Domperidone"],
    "Gastroenteritis": ["Electral ORS", "Metronidazole", "Paracetamol"],
    "Acid Reflux": ["Pantoprazole", "Omeprazole", "Ranitidine", "Digene"],
    "GERD": ["Pantoprazole", "Omeprazole", "Sucralfate"],
    "Ulcer": ["Omeprazole", "Sucralfate", "Pantoprazole"],
    "Tension Headache": ["Paracetamol", "Aspirin", "Ibuprofen"],
    "Migraine": ["Paracetamol", "Ibuprofen", "Naproxen"],
    "Hypertension": ["Amlodipine", "Enalapril", "Losartan", "Atenolol"],
    "Anemia": ["Iron Supplements", "Vitamin B Complex", "Folic Acid"],
    "Arthritis": ["Ibuprofen", "Diclofenac", "Paracetamol"],
    "Heart Attack": [],
    "Viral Infection": ["Paracetamol", "Vitamin C", "Zinc"],
    "Flu": ["Paracetamol", "Vitamin C", "Rest"],
    "Allergic Reaction": ["Cetirizine", "Loratadine", "Levocetirizine", "Betamethasone"],
    "Eczema": ["Betamethasone", "Moisturizer", "Cetirizine"],
    "Fungal Infection": ["Clotrimazole", "Ketoconazole", "Fluconazole", "Terbinafine"],
    "Ear Infection": ["Amoxicillin", "Paracetamol", "Otrivin", "Clotrimazole Ear Drops"],
    "Conjunctivitis": ["Moxifloxacin Eye Drops", "Refresh Tears"],
    "Dental Cavity": ["Ibuprofen", "Paracetamol", "Clove Oil"],
    "UTI": ["Ciprofloxacin", "Cefixime", "Nitrofurantoin"],
    "Anxiety": ["Alprazolam", "Counseling"],
    "Diabetes": ["Metformin", "Glimepiride", "Insulin Glargine"],
    "Thyroid Disorder": ["Levothyroxine"],
    "Vitamin D Deficiency": ["Vitamin D3 (Cholecalciferol)", "Calcium+D3"],
    "COVID-19": ["Paracetamol", "Vitamin C", "Zinc", "Limcee"],
    "Tuberculosis": ["Consult Doctor for Antibiotics"],
    "Dehydration": ["Electral ORS"],
    "Vitamin B12 Deficiency": ["Neurobion Forte"],
    "Nerve Damage": ["Neurobion Forte"],
    "Stroke": [],
    "Meningitis": ["Consult Doctor for Antibiotics"],
    "Hypothyroidism": ["Thyrox 50", "Thyronorm 50"],
    "Hyperthyroidism": ["Consult Doctor"],
    "Laryngitis": ["Paracetamol", "Salt Water Gargle"],
    "Hemorrhoids": ["Consult Doctor"],
    "Liver Disease": ["Consult Doctor"],
    "Hepatitis": ["Consult Doctor"],
    "Jaundice": ["Consult Doctor"],
    "Vitamin C Deficiency": ["Limcee", "Zincovit"],
    "Leukemia": ["Consult Specialist"],
    "Prostate Enlargement": ["Consult Doctor"],
    "Eye Infection": ["Moxifloxacin Eye Drops", "Refresh Tears"],
    "Menstrual Cramps": ["Meftal-Spas", "Cyclopam"],
    "Ovarian Cyst": ["Consult Gynecologist"],
    "Nutritional Deficiency": ["Zincovit", "Dexorange"],
    "Stress": ["Counseling", "Meditation"],
    "Hypoglycemia": ["Glucose powder", "Sugar"],
    "Dementia": ["Consult Neurologist"],
  }

  return medicineMap[condition] || []
}

function getConditionDescription(condition: string): string {
  const descriptions: { [key: string]: string } = {
    "Common Cold": "A viral infection of the upper respiratory tract, typically mild and self-limiting.",
    Bronchitis: "Inflammation of the bronchial tubes, often following a cold or respiratory infection.",
    Pneumonia: "Infection that inflames air sacs in one or both lungs, which may fill with fluid.",
    Asthma: "A respiratory condition where airways narrow and swell, producing extra mucus.",
    "Allergic Rhinitis": "An allergic response causing runny nose, sneezing, and congestion.",
    Sinusitis: "Inflammation or swelling of the tissue lining the sinuses.",
    "Viral Pharyngitis": "Inflammation of the throat caused by viral infection.",
    "Strep Throat": "Bacterial infection causing severe throat pain and inflammation.",
    Tonsillitis: "Inflammation of the tonsils, usually due to viral or bacterial infection.",
    Gastritis: "Inflammation of the stomach lining, often causing pain and nausea.",
    "Food Poisoning": "Illness caused by consuming contaminated food or beverages.",
    Appendicitis: "Inflammation of the appendix, requiring immediate medical attention.",
    IBS: "Irritable Bowel Syndrome - a common disorder affecting the large intestine.",
    Gastroenteritis: "Inflammation of the stomach and intestines, often called stomach flu.",
    "Tension Headache": "Most common type of headache, often stress-related.",
    Migraine: "Severe headache often accompanied by nausea and light sensitivity.",
    Hypertension: "High blood pressure, often called the silent killer.",
    Vertigo: "Sensation of spinning or dizziness, often related to inner ear problems.",
    Anemia: "Condition where blood lacks enough healthy red blood cells.",
    Arthritis: "Inflammation of joints causing pain and stiffness.",
    "Heart Attack": "Serious medical emergency requiring immediate treatment.",
    "Viral Infection": "Infection caused by viruses, often self-limiting.",
    Flu: "Influenza - a respiratory illness caused by influenza viruses.",
    "Ear Infection": "Inflammation or infection of the middle or outer ear.",
    "Conjunctivitis": "Inflammation or infection of the outer membrane of the eyeball and the inner eyelid.",
    "Dental Cavity": "Permanently damaged areas in teeth that develop into tiny holes.",
    "UTI": "Urinary Tract Infection - an infection in any part of the urinary system.",
    "Anxiety": "A feeling of worry, nervousness, or unease, typically about an imminent event or something with an uncertain outcome.",
    "Diabetes": "A disease that occurs when your blood glucose, also called blood sugar, is too high.",
    "Vitamin D Deficiency": "Inadequate levels of vitamin D in the body, which can cause bone pain and muscle weakness.",
    "Eczema": "A condition that makes your skin red and itchy.",
    "Fungal Infection": "An inflammatory condition caused by a fungus.",
    "COVID-19": "An infectious disease caused by the SARS-CoV-2 virus.",
    "Tuberculosis": "A potentially serious infectious bacterial disease that mainly affects the lungs.",
    "Dehydration": "A condition caused by the excessive loss of water from the body.",
    "Vitamin B12 Deficiency": "A lack of vitamin B12, which can cause nerve damage and anemia.",
    "Nerve Damage": "Damage to nerves that can cause numbness, tingling, and pain.",
    "Stroke": "A medical emergency when blood supply to part of the brain is interrupted.",
    "Meningitis": "Inflammation of the protective membranes covering the brain and spinal cord.",
    "Hypothyroidism": "A condition in which the thyroid gland doesn't produce enough thyroid hormone.",
    "Hyperthyroidism": "Overactivity of the thyroid gland, resulting in a rapid heartbeat and an increased rate of metabolism.",
    "Laryngitis": "Inflammation of the voice box (larynx) from overuse, irritation, or infection.",
    "Hemorrhoids": "Swollen and inflamed veins in the rectum and anus that cause discomfort and bleeding.",
    "Liver Disease": "Any condition that damages the liver and prevents it from functioning well.",
    "Hepatitis": "Inflammation of the liver, usually caused by a viral infection.",
    "Jaundice": "A medical condition with yellowing of the skin or whites of the eyes, arising from excess of the pigment bilirubin.",
    "Vitamin C Deficiency": "A lack of vitamin C in the diet, leading to scurvy and poor wound healing.",
    "Leukemia": "Cancer of the body's blood-forming tissues, including the bone marrow and the lymphatic system.",
    "Prostate Enlargement": "A common condition as men get older, causing uncomfortable urinary symptoms.",
    "Menstrual Cramps": "Throbbing or cramping pains in the lower abdomen experienced just before and during menstrual periods.",
    "Ovarian Cyst": "Solid or fluid-filled sacs or pockets (cysts) within or on the surface of an ovary.",
    "Nutritional Deficiency": "An inadequate supply of essential nutrients in the diet.",
    "Stress": "A state of mental or emotional strain or tension resulting from adverse or demanding circumstances.",
    "Hypoglycemia": "Low blood sugar, the body's main energy source.",
    "Dementia": "A group of thinking and social symptoms that interferes with daily functioning.",
  }

  return descriptions[condition] || "A medical condition that requires professional evaluation."
}

function getConditionSymptoms(condition: string): string[] {
  const symptomMap: { [key: string]: string[] } = {
    "Common Cold": ["runny nose", "sneezing", "mild cough", "sore throat", "low-grade fever"],
    Bronchitis: ["persistent cough", "mucus production", "chest discomfort", "fatigue"],
    Pneumonia: ["high fever", "chills", "cough with phlegm", "shortness of breath", "chest pain"],
    Asthma: ["wheezing", "shortness of breath", "chest tightness", "coughing"],
    Gastritis: ["stomach pain", "nausea", "bloating", "loss of appetite"],
    "Food Poisoning": ["nausea", "vomiting", "diarrhea", "stomach cramps", "fever"],
    Migraine: ["severe headache", "nausea", "light sensitivity", "sound sensitivity"],
    "Tension Headache": ["dull headache", "pressure around head", "neck stiffness"],
    Arthritis: ["joint pain", "stiffness", "swelling", "reduced range of motion"],
    "Heart Attack": ["chest pain", "shortness of breath", "nausea", "sweating", "arm pain"],
    "UTI": ["painful urination", "frequent urination", "pelvic pain", "cloudy urine"],
    "Ear Infection": ["ear pain", "diminished hearing", "fluid drainage", "fever"],
    "Conjunctivitis": ["eye redness", "itching", "tearing", "discharge"],
    "COVID-19": ["fever", "cough", "loss of taste", "loss of smell", "fatigue"],
    "Tuberculosis": ["persistent cough", "night sweats", "weight loss", "fever"],
    "Dehydration": ["excessive thirst", "dry mouth", "dark urine", "fatigue", "dizziness"],
    "Hypothyroidism": ["fatigue", "weight gain", "cold hands", "muscle weakness", "hair loss"],
    "Hyperthyroidism": ["weight loss", "palpitations", "night sweats", "anxiety"],
    "Stroke": ["numbness", "muscle weakness", "confusion", "difficulty swallowing"],
    "Meningitis": ["stiff neck", "fever", "headache", "confusion"],
    "Liver Disease": ["yellow skin", "dark urine", "fatigue", "nausea"],
    "Diabetes": ["excessive thirst", "frequent urination", "blurred vision", "weight loss", "numbness"],
    "Vitamin B12 Deficiency": ["numbness", "tingling", "fatigue", "memory loss"],
  }

  return symptomMap[condition] || ["various symptoms", "discomfort", "general malaise"]
}

function getConditionRecommendations(condition: string, severity: string): string[] {
  const baseRecommendations = [
    "Monitor your symptoms closely",
    "Stay hydrated and get adequate rest",
    "Maintain a healthy diet",
  ]

  const severityRecommendations: { [key: string]: string[] } = {
    Mild: [
      "Rest and home care may be sufficient",
      "Over-the-counter medications may help",
      "Consult a doctor if symptoms worsen",
    ],
    Moderate: [
      "Schedule an appointment with your doctor",
      "Follow prescribed treatment plans",
      "Monitor symptoms and report changes",
    ],
    Severe: [
      "Seek immediate medical attention",
      "Do not delay treatment",
      "Call emergency services if symptoms worsen rapidly",
    ],
  }

  const conditionSpecific: { [key: string]: string[] } = {
    "Heart Attack": ["Call 112 immediately (108/102 may also operate depending on location)", "Go to the nearest emergency room", "Do not drive yourself"],
    Appendicitis: ["Seek emergency care immediately", "Do not eat or drink", "Do not take pain medications"],
    Asthma: ["Use prescribed inhaler if previously prescribed for you", "Avoid known triggers", "Seek urgent care if breathing does not improve"],
    "Food Poisoning": ["Stay hydrated with clear fluids", "Avoid solid foods initially", "Use ORS solution"],
    "Ear Infection": ["Apply a warm compress", "Avoid getting water in the ear"],
    "UTI": ["Drink plenty of water", "Avoid holding urine"],
  }

  return [
    ...baseRecommendations,
    ...(severityRecommendations[severity] || []),
    ...(conditionSpecific[condition] || []),
    EMERGENCY_NUMBERS_GUIDANCE,
  ]
}

function getWhenToSeekCare(severity: string): string {
  const careAdvice: { [key: string]: string } = {
    Mild: "If symptoms persist for more than 3-5 days or worsen significantly",
    Moderate: "Within 24-48 hours, or sooner if symptoms worsen",
    Severe: "Immediately - do not delay seeking medical care",
  }

  return careAdvice[severity] || "Consult healthcare professional for proper evaluation"
}

function getDefaultCondition(symptoms: string[]): LocalCondition[] {
  return [
    {
      name: "General Health Consultation",
      relevance: "General consideration",
      matchedSymptoms: symptoms,
      description:
        symptoms.length > 0
          ? "Your symptoms would benefit from evaluation by a qualified healthcare professional."
          : "No active emergency or specific condition pattern was matched. Consult a healthcare professional if you have concerns.",
      symptoms,
      severity: symptoms.length > 0 ? "Moderate" : "Mild",
      recommendations: [
        "Schedule an appointment with a healthcare provider if symptoms bother you or persist",
        "Keep track of when symptoms occur and their severity",
        "Stay hydrated and get adequate rest",
        "Avoid self-medication without professional guidance",
        EMERGENCY_NUMBERS_GUIDANCE,
      ],
      whenToSeekCare: "As soon as appropriate for proper evaluation",
      medicines: [],
    },
  ]
}

function toUiShape(
  conditions: LocalCondition[],
  emergency: EmergencyResult | undefined,
  structured: StructuredSymptomAssessment,
  interpretationSource: "emergency" | "local" | "ai",
  extraFollowUpQuestions?: string[],
  extraCareGuidance?: string[],
) {
  const rank: Record<"mild" | "moderate" | "severe" | "critical", number> = {
    mild: 1,
    moderate: 2,
    severe: 3,
    critical: 4,
  }

  let overall: "mild" | "moderate" | "severe" | "critical" = conditions.reduce(
    (acc, c) => {
      const candidate = c.severity.toLowerCase() as "mild" | "moderate" | "severe"
      return rank[candidate] > rank[acc] ? candidate : acc
    },
    "mild" as "mild" | "moderate" | "severe" | "critical",
  )

  if (rank[structured.suggestedUrgency] > rank[overall]) {
    overall = structured.suggestedUrgency
  }

  if (emergency?.level === "critical") {
    overall = "critical"
  } else if (emergency?.level === "warning" && overall === "mild") {
    overall = "moderate"
  }

  const recSet = new Set<string>()
  for (const g of structured.careGuidance) recSet.add(g)
  if (extraCareGuidance) {
    for (const g of extraCareGuidance) {
      if (typeof g === "string" && g.trim()) recSet.add(g.trim())
    }
  }
  conditions.forEach((c) =>
    c.recommendations.forEach((r) => {
      // Avoid medicine/dosage suggestions in symptom analysis recommendations
      if (!/over-the-counter medications/i.test(r)) {
        recSet.add(r)
      }
    }),
  )

  const followUpSet = new Set<string>(structured.followUpQuestions)
  if (extraFollowUpQuestions && emergency?.level !== "critical") {
    for (const q of extraFollowUpQuestions) {
      if (typeof q === "string" && q.trim()) followUpSet.add(q.trim())
    }
  }

  return {
    conditions: conditions.map((c) => ({
      name: c.name,
      relevance: c.relevance || "Possible association",
      matchedSymptoms: c.matchedSymptoms || [],
      description: c.description,
      severity: c.severity.toLowerCase(),
      whenToSeekCare: c.whenToSeekCare,
      // Do not recommend medicines or dosages in symptom analysis
      medicines: [],
    })),
    recommendations: Array.from(recSet),
    severity: overall,
    emergency,
    reportedFacts: structured.reportedFacts,
    missingInformation: structured.missingInformation,
    followUpQuestions: emergency?.level === "critical" ? [] : Array.from(followUpSet).slice(0, 5),
    careGuidance: structured.careGuidance,
    interpretationSource,
    disclaimer: `Informational only — ${EMERGENCY_SAFETY_DISCLAIMER} Always consult a qualified healthcare professional. ${EMERGENCY_NUMBERS_GUIDANCE}`,
  }
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit(`analyze-symptoms:${getClientIdentifier(request)}`, {
      limit: 30,
      windowMs: 60_000,
    })
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${rate.retryAfterSeconds}s before trying again. ${EMERGENCY_NUMBERS_GUIDANCE}`,
        },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      )
    }

    const parsedBody = await readJsonBodyWithLimit(request, 24 * 1024)
    if (!parsedBody.ok) {
      return NextResponse.json({ error: parsedBody.error }, { status: parsedBody.status })
    }

    const validated = validateStructuredSymptomPayload(parsedBody.data)
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }

    const structuredInput = validated.data
    // Run emergency detection across ALL reported fields before any AI call;
    // duration, severity, or trend fields must never suppress emergency detection.
    const emergency = detectEmergency(structuredInput.combinedEmergencyText)
    const structuredAssessment = buildStructuredSymptomAssessment(structuredInput, emergency)

    // Critical emergencies return immediate deterministic safety guidance without LLM delay or medicine suggestions
    if (emergency.level === "critical") {
      const criticalConditions: LocalCondition[] = [
        {
          name: "Potential Medical Emergency",
          relevance: "Immediate safety alert",
          matchedSymptoms: emergency.keywords,
          description: emergency.message,
          symptoms: emergency.keywords,
          severity: "Severe",
          recommendations: [
            "Call 112 (India's unified emergency helpline) immediately or have someone take you to the nearest emergency department",
            "Regional numbers 108 (emergency ambulance) and 102 (ambulance/maternal services) may also operate depending on your state/district — dial 112 if unavailable",
            "Stop all physical activity, rest in a safe position, and do not drive yourself",
            "Do not wait for automated analysis or take unprescribed medication during a suspected emergency",
          ],
          whenToSeekCare: "Immediately — seek emergency medical care right now",
          medicines: [],
        },
      ]

      return NextResponse.json({
        ...toUiShape(criticalConditions, emergency, structuredAssessment, "emergency"),
        aiStatus: "Emergency safety screen triggered",
      })
    }

    // Local analysis first (works without any API keys)
    const localConditions = analyzeSymptoms(structuredInput.input)

    const providers = resolveAiProviderConfigs(process.env, {
      openaiModel: "gpt-4o",
      googleModel: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    })

    // No API key configured: return local-only results cleanly
    if (providers.length === 0) {
      return NextResponse.json({
        ...toUiShape(localConditions, emergency, structuredAssessment, "local"),
        aiStatus: "Local analysis - AI enhancement unavailable",
      })
    }

    const createModel = (config: AiProviderConfig): LanguageModel => {
      if (config.provider === "OpenAI") {
        const openaiClient = createOpenAI({ apiKey: config.apiKey })
        return openaiClient(config.modelId) as LanguageModel
      }
      const google = createGoogleGenerativeAI({ apiKey: config.apiKey })
      return google(config.modelId) as LanguageModel
    }

    const generation = await generateWithTimeoutAndFallback({
      providers,
      createModel,
      generateFn: ({ model, system, prompt, abortSignal, maxOutputTokens }) =>
        generateText({ model, system, prompt, abortSignal, maxOutputTokens }),
      system: `You are an educational medical information assistant (not a diagnostic tool).
- Always include a clear non-diagnostic disclaimer and India's unified emergency number 112 (noting that 108/102 availability varies by state/district).
- Base your analysis strictly on positive (non-negated) symptoms and structured context provided. Ignore negated symptoms such as "no chest pain".
- If the user reports symptoms in Tamil or another Indian language, preserve their original reported symptom text as-is without silently altering their report, and provide clear, cautious educational guidance.
- DO NOT invent numeric probabilities, percentages, or confidence scores.
- DO NOT recommend specific medicines, prescriptions, or dosages. Always return "medicines": [].
- Clearly distinguish cautious educational explanations from confirmed diagnosis and explain when in-person medical consultation may be appropriate.
Return STRICT JSON with:
{
  "disclaimer": "text",
  "followUpQuestions": ["..."],
  "careGuidance": ["..."],
  "possibleConditions": [
    {
      "name": "string",
      "relevance": "Strong symptom overlap" | "Possible association" | "General consideration",
      "description": "string",
      "symptoms": ["..."],
      "severity": "Mild|Moderate|Severe",
      "recommendations": ["..."],
      "whenToSeekCare": "string",
      "medicines": []
    }
  ]
}`,
      prompt: `Analyze these structured symptom details cautiously and educationally for an Indian patient.
${emergency.level === "warning" ? `CAUTION: Potential urgent/uncertain warning keywords detected (${emergency.keywords.join(", ")}). Prioritize prompt medical evaluation.` : ""}

Reported Facts (user-provided):
${JSON.stringify(structuredAssessment.reportedFacts, null, 2)}

Missing Information Identified:
${JSON.stringify(structuredAssessment.missingInformation, null, 2)}

Base local analysis (refine safely without numeric probabilities, medicines, or dosages):
${JSON.stringify(localConditions.map((c) => ({ ...c, medicines: [] })), null, 2)}`,
      timeoutMs: 15000,
      maxOutputTokens: 1200,
    })

    if (!generation.text) {
      const errorCode = generation.errorCode ?? "UNKNOWN_ERROR"
      console.warn("[analyze-symptoms] Falling back to local analysis", {
        errorCode,
        timedOut: generation.timedOut,
        reason: generation.errorReason,
      })
      return NextResponse.json({
        ...toUiShape(localConditions, emergency, structuredAssessment, "local"),
        aiStatus: formatAiFailureStatus(errorCode, "local-analysis"),
        aiErrorCode: errorCode,
      })
    }

    const enhanced = parseAiJsonResponse<{
      disclaimer?: string
      followUpQuestions?: string[]
      careGuidance?: string[]
      possibleConditions?: LocalCondition[]
    }>(generation.text)

    if (enhanced?.possibleConditions?.length) {
      const normalizedConditions: LocalCondition[] = enhanced.possibleConditions
        .filter((c) => c && typeof c.name === "string" && c.name.trim().length > 0)
        .map((c) => ({
          name: c.name.trim(),
          relevance: typeof c.relevance === "string" && c.relevance.trim() ? c.relevance.trim() : "Possible association",
          matchedSymptoms: Array.isArray(c.matchedSymptoms) ? c.matchedSymptoms : [],
          description:
            typeof c.description === "string" && c.description.trim()
              ? c.description.trim()
              : "Consult a healthcare professional for evaluation.",
          symptoms: Array.isArray(c.symptoms) ? c.symptoms : [],
          severity:
            c.severity === "Severe" || c.severity === "Moderate" || c.severity === "Mild"
              ? c.severity
              : "Moderate",
          recommendations: Array.isArray(c.recommendations) ? c.recommendations : [],
          whenToSeekCare:
            typeof c.whenToSeekCare === "string" && c.whenToSeekCare.trim()
              ? c.whenToSeekCare.trim()
              : "Consult a doctor if symptoms persist or worsen.",
          medicines: [],
        }))

      if (normalizedConditions.length > 0) {
        const ui = toUiShape(
          normalizedConditions,
          emergency,
          structuredAssessment,
          "ai",
          Array.isArray(enhanced.followUpQuestions) ? enhanced.followUpQuestions : undefined,
          Array.isArray(enhanced.careGuidance) ? enhanced.careGuidance : undefined,
        )
        return NextResponse.json({
          ...ui,
          disclaimer: enhanced.disclaimer || ui.disclaimer,
          aiStatus: `AI-enhanced analysis successful (${generation.provider})`,
        })
      }
    }

    return NextResponse.json({
      ...toUiShape(localConditions, emergency, structuredAssessment, "local"),
      aiStatus: formatAiFailureStatus("INVALID_RESPONSE", "local-analysis"),
      aiErrorCode: "INVALID_RESPONSE",
    })
  } catch (error) {
    const sanitized = sanitizeAiError(error)
    console.error("Error analyzing symptoms:", {
      code: sanitized.code,
      message: sanitized.message,
    })
    return NextResponse.json(
      {
        error: `Failed to analyze symptoms. Please try again or consult a healthcare professional. ${EMERGENCY_NUMBERS_GUIDANCE}`,
        aiErrorCode: sanitized.code,
      },
      { status: 500 },
    )
  }
}
