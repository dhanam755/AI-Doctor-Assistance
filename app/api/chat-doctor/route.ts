import { NextResponse } from "next/server"
import { generateText, type LanguageModel } from "ai"
import { createOpenAI } from "@ai-sdk/openai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import {
  detectEmergency,
  EMERGENCY_NUMBERS_GUIDANCE,
  EMERGENCY_SAFETY_DISCLAIMER,
  type EmergencyResult,
} from "@/lib/emergency-detector"
import {
  DEFAULT_GEMINI_MODEL,
  formatAiFailureStatus,
  generateWithTimeoutAndFallback,
  resolveAiProviderConfigs,
  sanitizeAiError,
  type AiProviderConfig,
} from "@/lib/ai-provider"
import {
  checkRateLimit,
  getClientIdentifier,
  readJsonBodyWithLimit,
  validateChatPayload,
} from "@/lib/api-security"

function buildCriticalEmergencyReply(emergency: EmergencyResult): string {
  const detectedList = emergency.keywords.length > 0 ? emergency.keywords.join(", ") : "emergency symptoms"
  return `🚨 **POTENTIAL MEDICAL EMERGENCY DETECTED** 🚨

You mentioned **${detectedList}**, which may require immediate emergency medical care.

**IMMEDIATE ACTIONS:**
- Call **112** (India's unified emergency helpline) RIGHT NOW or go to the nearest hospital emergency department.
- Regional numbers **108** (emergency ambulance) and **102** (ambulance/maternal services) may also operate depending on your state or district — dial **112** if unsure or unavailable.
- Stop all physical activity and sit or lie down safely.
- Do **NOT** drive yourself to the hospital.
- Do **NOT** wait for an AI chat response or take unprescribed medication during a suspected emergency.

*Note: ${EMERGENCY_SAFETY_DISCLAIMER}*`
}

function getFallbackResponse(userMessage: string, emergency?: EmergencyResult): string {
  const checkedEmergency = emergency ?? detectEmergency(userMessage)
  if (checkedEmergency.level === "critical") {
    return buildCriticalEmergencyReply(checkedEmergency)
  }

  const message = userMessage.toLowerCase()

  if (checkedEmergency.level === "warning") {
    return `⚠️ **Urgent Medical Caution**

${checkedEmergency.message}

**Recommended Next Steps:**
- Seek prompt evaluation from a qualified doctor or urgent care clinic.
- If your symptoms are sudden, severe, or worsening, call **112** immediately (regional **108 / 102** services may also apply depending on your state/district).
- Avoid self-medicating until a clinician has assessed these warning signs.

Can you share when these symptoms started and whether they are getting worse?

*Note: ${EMERGENCY_SAFETY_DISCLAIMER}*`
  }

  // Diabetes/blood sugar
  if (message.includes("diabetes") || message.includes("sugar") || message.includes("glucose")) {
    return `🩸 **Diabetes & Blood Sugar Care**

**If your sugar is too low (Hypoglycemia):**
- Consume 15g of fast-acting carbs immediately (e.g., 3 tsp sugar, 1/2 cup fruit juice, or glucose powder like Glucon-D).
- Recheck in 15 minutes.

**If your sugar is very high (Hyperglycemia):**
- Drink plenty of water to help flush sugar through urine.
- Do not exercise if ketones are present.
- Continue your prescribed medications (like Metformin/Glycomet or Insulin) as directed.

**Red Flags (Go to ER or Call 112; 108/102 may vary by state/district):**
- Confusion, extreme drowsiness, or passing out.
- Fruity-smelling breath, vomiting, or deep rapid breathing.

When did you last check your blood sugar, and what was the reading?`
  }

  // Blood pressure/hypertension
  if (message.includes("blood pressure") || message.includes("bp") || message.includes("hypertension")) {
    return `❤️ **Blood Pressure Management**

**For Sudden High BP:**
- Sit down and try to relax in a quiet room.
- Practice deep, slow breathing (inhale for 4s, exhale for 6s).
- Do not suddenly stop or double your prescribed medicines (like Amlodipine or Telmisartan/Telma) without doctor approval.

**Red Flags (Seek Immediate Care / Call 112; 108/102 may vary by state/district):**
- BP reading above 180/120.
- Severe chest pain, shortness of breath, or back pain.
- Numbness, weakness, vision changes, or difficulty speaking (signs of stroke).

Can you share your latest blood pressure reading and any other symptoms you feel?`
  }

  // Allergies/allergic reactions
  if (message.includes("allergy") || message.includes("allergic") || message.includes("hives")) {
    return `🤧 **Allergy & Allergic Reaction Guide**

**Mild Reactions (Itching, Runny Nose, Sneezing):**
- Take an over-the-counter antihistamine like **Cetirizine (Alerid)** or **Levocetirizine**.
- Avoid the suspected allergen (dust, pollen, pet dander).
- Use a cold compress on itchy areas.

**Severe Reactions / Anaphylaxis (🚨 Call 112 IMMEDIATELY; 108/102 may vary by region):**
- Swelling of face, lips, tongue, or throat.
- Difficulty breathing or swallowing.
- Dizziness, fainting, or sudden drop in blood pressure.

What are your exact symptoms and do you know what triggered them?`
  }

  // Back pain/spine issues
  if (message.includes("back pain") || message.includes("spine") || message.includes("sciatica")) {
    return `🦴 **Back Pain Relief Guide**

**Immediate Care:**
- Rest in a comfortable position, but avoid prolonged bed rest.
- Apply a **heating pad** or take a warm bath to relax muscles.
- Use pain relief gels like **Volini or Moov**.
- Take over-the-counter pain relievers like **Ibuprofen (Brufen)** or **Paracetamol**.

**When to Seek Immediate Care:**
- Pain shoots down below the knee.
- Numbness or tingling in the legs, groin, or buttocks.
- Loss of bowel or bladder control (🚨 Medical Emergency).
- Back pain following a severe fall or injury.

How long have you had this back pain, and did it start after any specific activity?`
  }

  // Pregnancy-related
  if (message.includes("pregnant") || message.includes("pregnancy") || message.includes("maternity")) {
    return `🤰 **Pregnancy Care & Guidance**

**General Tips:**
- Take your prescribed **Folic Acid** and iron supplements.
- Stay hydrated and eat small, frequent meals to manage nausea.
- Avoid lifting heavy objects and rest when tired.
- Take **Paracetamol (Crocin)** for mild pain/fever only after consulting your doctor. Avoid Ibuprofen.

**Red Flags (Go to ER / Call 108):**
- Severe abdominal pain or cramping.
- Heavy vaginal bleeding.
- Decreased fetal movement (if past 24 weeks).
- Sudden severe swelling in hands/face or severe headache.

How many weeks pregnant are you, and what specific symptoms are bothering you?`
  }

  // Mental health (anxiety, depression, stress, insomnia)
  if (message.includes("anxiety") || message.includes("depression") || message.includes("stress") || message.includes("sleep")) {
    return `🧠 **Mental Health & Wellness Support**

I hear that you're going through a tough time, and it's completely okay to seek help.

**Immediate Coping Strategies:**
- Try the **4-7-8 breathing method**: Inhale for 4s, hold for 7s, exhale for 8s.
- Ground yourself by noticing 5 things you see, 4 you feel, 3 you hear, 2 you smell, and 1 you taste.
- Limit caffeine intake and establish a calming bedtime routine.

**Professional Support:**
- Speak to a counselor or psychiatrist for proper therapy or medication.
- In India, you can call the **Kiran Mental Health Helpline: 1800-599-0019** for free support.

You don't have to face this alone. Would you like to talk more about what's on your mind?`
  }

  // Dental/tooth issues
  if (message.includes("tooth") || message.includes("dental") || message.includes("gums")) {
    return `🦷 **Dental Care & Toothache Relief**

**Temporary Relief Measures:**
- Rinse your mouth with warm salt water.
- Use a cold compress on the outside of your cheek.
- Apply clove oil (Laung ka tel) gently on the painful tooth using a cotton swab.
- Take an over-the-counter painkiller like **Ketorolac (Ketorol)** or **Ibuprofen** as directed.

**When to See a Dentist Immediately:**
- Severe, throbbing pain that keeps you awake.
- Swelling in your jaw or face.
- A foul-tasting discharge (sign of infection/abscess).

Have you noticed any swelling or fever along with the toothache?`
  }

  // Urinary issues
  if (message.includes("urine") || message.includes("urinary") || message.includes("uti")) {
    return `🚽 **Urinary Issues & UTI Guidance**

**Symptom Relief:**
- Drink plenty of water (at least 2-3 liters a day) to flush out bacteria.
- Avoid caffeine, alcohol, and spicy foods which can irritate the bladder.
- Over-the-counter urinary alkalizers (like **Cital syrup** mixed in water) can help reduce burning sensation.

**When to See a Doctor:**
- Blood in urine (pink, red, or brown).
- High fever with chills or back/flank pain (could indicate kidney infection).
- Inability to pass urine.

Are you experiencing a burning sensation, or do you have any fever/back pain?`
  }

  // Joint pain/arthritis
  if (message.includes("joint") || message.includes("arthritis") || message.includes("knee")) {
    return `🦵 **Joint Pain & Arthritis Management**

**Home Care:**
- Rest the affected joint and avoid heavy stress.
- Use hot/cold therapy: Cold packs for acute swelling, warm compresses for chronic stiffness.
- Apply local pain relief ointments like **Omnigel**.
- Do gentle range-of-motion exercises when the pain is manageable.

**When to Consult a Doctor:**
- The joint is very swollen, red, and warm to the touch.
- You have a fever along with joint pain.
- Inability to bear weight on the joint.

Which joint is bothering you, and is the pain worse in the morning?`
  }

  // Breathing/asthma
  if (message.includes("asthma") || message.includes("wheezing") || message.includes("breath")) {
    return `🫁 **Breathing Issues & Asthma Care**

**If having an Asthma Attack:**
- Sit upright and stay calm.
- Use your rescue inhaler (e.g., **Asthalin/Salbutamol**) immediately (2 puffs, wait 1 minute between puffs).
- Loosen tight clothing.

**🚨 Medical Emergency (Call 112 / Go to ER immediately; 108/102 vary by region):**
- Inhaler doesn't help after 10-15 minutes.
- Severe difficulty breathing (struggling to speak in full sentences).
- Lips or face turning blue.
- Chest pulling in with each breath.

Are you known to have asthma, and do you have an inhaler with you?`
  }

  // Diarrhea/constipation
  if (message.includes("diarrhea") || message.includes("loose motion") || message.includes("constipation")) {
    return `💩 **Digestive Health Guide**

**For Diarrhea (Loose Motions):**
- **Hydration is key:** Drink ORS (Electral), coconut water, or salted buttermilk continuously.
- Eat a bland diet: Bananas, Rice, Applesauce, Toast (BRAT), or plain Khichdi.
- Avoid dairy, caffeine, and spicy foods.
- You may take a probiotic (like **Econorm** or **Enterogermina**).

**For Constipation:**
- Increase water intake and dietary fiber (fruits, veggies, oats).
- Drink warm water with lemon in the morning.
- Mild laxatives like **Cremaffin** or **Isabgol (Psyllium husk)** can help.

**Red Flags:** Blood in stool, high fever, or severe abdominal pain.

How long have you had these symptoms?`
  }

  // Weight issues
  if (message.includes("weight gain") || message.includes("weight loss") || message.includes("obesity")) {
    return `⚖️ **Weight Management Guidance**

**Healthy Approaches:**
- Focus on a balanced diet rich in protein, complex carbs, and fiber.
- Aim for 150 minutes of moderate exercise (like brisk walking) per week.
- Ensure 7-8 hours of quality sleep.
- Stay hydrated.

**When to See a Doctor:**
- Unexplained, rapid weight loss or gain without changes in diet/exercise.
- Accompanied by extreme fatigue, hair loss, or changes in bowel habits (could be thyroid or other issues).

Are you actively trying to change your weight, or did this happen unexpectedly?`
  }

  // Hair loss
  if (message.includes("hair fall") || message.includes("hair loss") || message.includes("alopecia")) {
    return `💇 **Hair Loss Information**

**Common Causes:**
- Stress, nutritional deficiencies (Iron, Vitamin D, B12).
- Hormonal changes (Thyroid, PCOS, postpartum).
- Genetics or scalp infections.

**Care Tips:**
- Eat a protein-rich diet (eggs, nuts, lentils).
- Avoid tight hairstyles and harsh chemical treatments.
- A mild shampoo and biotin supplements may help.
- Minoxidil solutions (consult a dermatologist before use).

Have you experienced any recent stress, illness, or changes in your diet?`
  }

  // Period/menstrual issues
  if (message.includes("period") || message.includes("menstrual") || message.includes("cramps")) {
    return `🩸 **Menstrual Health & Period Cramps**

**For Period Cramps (Dysmenorrhea):**
- Apply a hot water bottle or heating pad to your lower abdomen.
- Drink warm herbal teas (chamomile or ginger).
- Take over-the-counter pain relief like **Meftal-Spas** or **Ibuprofen**.
- Light stretching or yoga can help ease tension.

**When to Consult a Gynecologist:**
- Unbearably severe pain that doesn't improve with medication.
- Extremely heavy bleeding (soaking through a pad every hour).
- Missing periods for more than 3 months (if not pregnant).

Are your periods usually regular, and how severe is the pain on a scale of 1 to 10?`
  }

  // Child/infant health
  if (message.includes("child") || message.includes("baby") || message.includes("infant") || message.includes("pediatric")) {
    return `👶 **Child & Infant Health Care**

**General Guidelines:**
- For fever in children, use **Paracetamol drops/syrup (like Crocin or Calpol)** strictly according to their weight. Do NOT give aspirin to children.
- Keep the child well-hydrated with breast milk, formula, or ORS if they have diarrhea.
- Ensure they are urinating regularly.

**🚨 Red Flags (Seek Immediate Pediatric Care):**
- Baby under 3 months with a fever of 100.4°F (38°C) or higher.
- Extreme lethargy, difficulty waking up, or unresponsiveness.
- Persistent vomiting or inability to keep fluids down.
- Difficulty breathing or fast breathing.

Can you tell me the child's age, weight, and their exact symptoms?`
  }

  // Fever symptoms
  if (message.includes("fever") || message.includes("temperature") || message.includes("hot")) {
    return `🌡️ **Fever Management Guide**

**For fever relief:**
- Take **Paracetamol (Dolo 650 or Crocin)** every 6-8 hours (adults)
- Drink plenty of fluids (water, ORS, coconut water)
- Rest in a cool, well-ventilated room
- Use cold compresses (tap water) on forehead, neck, and armpits
- Wear light, breathable clothing

**When to seek immediate care:**
- Fever above 103°F (39.4°C)
- Fever lasting more than 3 days
- Difficulty breathing or chest pain
- Severe headache with neck stiffness
- Persistent vomiting
- Signs of dehydration

**Call 112 immediately for severe symptoms (regional 108/102 availability varies by state/district).**

Would you like to tell me more about your fever? Are you also experiencing chills or body ache?`
  }

  // Headache symptoms
  if (message.includes("headache") || message.includes("head pain") || message.includes("migraine")) {
    return `🧠 **Headache Relief Guide**

**Immediate relief measures:**
- Rest in a quiet, dark room
- Apply cold compress to forehead or neck
- Take **Paracetamol (Crocin)** or **Ibuprofen (Brufen)** as directed
- Stay hydrated with water
- Gently massage temples and neck
- Practice deep breathing exercises

**Red flag symptoms - seek immediate care:**
- Sudden, severe headache ("worst headache of my life")
- Headache with fever and neck stiffness
- Headache with vision changes, numbness, or confusion
- Headache after a head injury

**Call 112 immediately for severe symptoms (regional 108/102 availability varies by state/district).**

Can you describe your headache in more detail? When did it start and is it throbbing or a dull ache?`
  }

  // Stomach/abdominal pain
  if (message.includes("stomach") || message.includes("abdominal") || message.includes("belly")) {
    return `🤢 **Stomach Pain Management**

**Immediate care:**
- Stop eating solid foods temporarily
- Sip clear fluids (water, ORS, clear broth)
- Apply gentle heat with heating pad (low setting)
- Rest in comfortable position
- You may take an antacid like **Gelusil or Digene** for acidity

**Seek immediate medical care if:**
- Severe, persistent pain that gets worse
- Vomiting blood or black material
- High fever with abdominal pain
- Pain in lower right abdomen (possible appendicitis)

**Call 112 immediately for severe symptoms (regional 108/102 availability varies by state/district).**

Where exactly is the pain located and how long have you had it?`
  }

  // Cough and cold
  if (message.includes("cough") || message.includes("cold") || message.includes("throat")) {
    return `🤧 **Cough & Cold Care**

**Natural remedies:**
- **Honey** - 1-2 teaspoons for throat soothing (only for >1 year old)
- **Warm salt water gargle** - 3-4 times daily
- **Steam inhalation** - with a drop of eucalyptus oil or Vicks
- **Turmeric milk (Haldi Doodh)** before bedtime

**Medications:**
- **Paracetamol** for body aches and fever
- **Cough syrups**: (Consult pharmacist based on wet/dry cough. e.g., Benadryl for dry, Ascoril for wet)
- **Saline nasal drops (Nasivion)** for congestion

**When to see a doctor:**
- Cough lasting more than 2 weeks
- Blood in cough or sputum
- High fever with cough or difficulty breathing

How long have you had the cough? Is it dry or are you producing phlegm?`
  }
  
  // Ear and Eye
  if (message.includes("ear") || message.includes("eye") || message.includes("vision")) {
    return `👁️👂 **Ear & Eye Care Guide**

**For Eye Issues (Redness, Itching):**
- Avoid rubbing your eyes
- Wash with clean, cool water
- Use lubricating eye drops (like **Refresh Tears**)
- Seek immediate care for severe pain, vision changes, or chemical exposure.

**For Ear Pain:**
- Apply a warm compress over the ear
- Keep water out of the ear (use earplugs when showering)
- Take Paracetamol or Ibuprofen for pain relief
- DO NOT use earbuds/Q-tips to clean inside.
- Seek medical care if there is fluid discharge or high fever.

**Call 112 immediately for emergencies (regional 108/102 availability varies by state/district).**

Can you provide more details about your ear or eye discomfort?`
  }
  
  // Skin issues
  if (message.includes("skin") || message.includes("rash") || message.includes("itch")) {
    return `🧴 **Skin Care & Rash Guide**

**For Itching and Mild Rashes:**
- Avoid scratching the area
- Apply a cool compress
- Use **Calamine lotion** or mild over-the-counter hydrocortisone cream
- Take an antihistamine like **Cetirizine** if the itching is severe

**When to see a doctor:**
- Rash spreads rapidly or forms blisters
- Rash is painful, hot to touch, or infected
- Accompanied by fever or difficulty breathing (signs of anaphylaxis - call emergency services immediately)

Can you describe the rash? Is it red, bumpy, or spreading?`
  }

  // General health inquiry
  if (message.includes("help") || message.includes("doctor") || message.includes("health")) {
    return `👨‍⚕️ **Welcome to Dr. AI Medical Assistant**

I'm here to help you with:
- **Symptom analysis** and preliminary guidance
- **Health information** and home remedies
- **When to seek medical care** recommendations
- **Emergency situation** identification
- **General health** questions and advice

**⚠️ Important:** I provide information only, not medical diagnosis. Always consult qualified healthcare professionals for proper medical care.

**🚨 For emergencies in India:**
- **112** - Unified National Emergency Helpline
- **108 / 102** - Regional ambulance/emergency services (availability varies by state/district)

**How can I help you today?**
Please describe your symptoms, ask about a health condition, or get advice on when to see a doctor.`
  }

  // Sleep/insomnia
  if (message.includes("insomnia") || message.includes("can't sleep") || message.includes("sleepless")) {
    return `😴 **Sleep & Insomnia Care**

**Sleep Hygiene Tips:**
- Maintain a consistent sleep schedule
- Avoid screens 1 hour before bed
- Limit caffeine after 2 PM
- Try chamomile tea or warm milk before bed
- Ensure your room is dark, quiet, and cool

Have you been experiencing stress recently, and how many hours are you currently sleeping?`
  }

  // Fatigue/tiredness
  if (message.includes("fatigue") || message.includes("tired") || message.includes("weakness") || message.includes("exhausted")) {
    return `🥱 **Fatigue & Tiredness**

**General Recommendations:**
- Ensure you are getting 7-8 hours of quality sleep
- Stay hydrated and eat balanced meals
- Have your Vitamin B12, Vitamin D, and iron levels checked
- Manage stress through relaxation techniques
- Take a basic multivitamin (e.g., Supradyn or Zincovit) after consulting a doctor

Are you experiencing any other symptoms like weight changes, hair loss, or fever?`
  }

  // Infection/wound
  if (message.includes("wound") || message.includes("cut") || message.includes("infection") || message.includes("pus")) {
    return `🩹 **Wound & Infection Care**

**First Aid Care:**
- Wash the wound gently with mild soap and clean water
- Apply an antiseptic cream like **Betadine** or **Soframycin**
- Cover with a sterile bandage and change it daily
- Keep the area clean and dry

**Seek Medical Attention If:**
- The wound is deep, from a rusty object, or an animal bite (may need Tetanus/Rabies shots)
- There is increasing redness, swelling, warmth, or foul-smelling pus
- You have a fever

How did you get the wound, and is it currently bleeding or draining?`
  }

  // Muscle/body pain
  if (message.includes("muscle") || message.includes("body ache") || message.includes("myalgia") || message.includes("cramps")) {
    return `💪 **Muscle & Body Ache Relief**

**Home Care:**
- Rest the affected muscles
- Apply a warm compress or take a warm bath
- Use a pain relief gel like **Volini** or **Moov**
- Take an over-the-counter pain reliever like **Paracetamol (Crocin)** or **Ibuprofen (Brufen)** if needed
- Stay hydrated (drink Electral if you suspect dehydration)

Did this pain start after physical activity, or did it begin with a fever/chills?`
  }

  // Chest/heart issues (non-emergency)
  if (message.includes("palpitations") || message.includes("heartbeat") || message.includes("chest discomfort")) {
    return `❤️ **Chest & Heart Care**

**Initial Steps:**
- Sit down, rest, and practice deep breathing
- Stay hydrated and avoid caffeine or heavy meals
- If you have an antacid (like Digene), try it in case it is acidity/gas

**🚨 RED FLAGS (Call 112 IMMEDIATELY if you have; 108/102 vary by state/district):**
- Severe or crushing chest pain
- Pain radiating to your left arm, jaw, or back
- Shortness of breath, sweating, or dizziness

Are you currently feeling short of breath, or is the discomfort mild?`
  }

  // Throat/voice issues
  if (message.includes("hoarse") || message.includes("voice") || message.includes("sore throat")) {
    return `🗣️ **Throat & Voice Care**

**Soothing Remedies:**
- Gargle with warm salt water 3-4 times a day
- Sip warm water, herbal teas, or honey and lemon
- Rest your voice (avoid whispering, as it strains vocal cords)
- You can use throat lozenges like **Strepsils** or **Koflet**

When to see a doctor:
- Difficulty swallowing or breathing
- High fever or coughing up blood
- Symptoms lasting more than 2 weeks

How long have you had this issue, and do you have a fever?`
  }

  // Default response
  return `👨‍⚕️ **Dr. AI Medical Assistant**

I understand you are asking about: "${userMessage.substring(0, 50)}${userMessage.length > 50 ? '...' : ''}".

While I can't give a specific diagnosis for this right now, I want to help you feel better. 

**General Guidance & Remedies:**
- **Rest and Hydrate:** Drink plenty of fluids (water, ORS, fresh juices) and get adequate rest.
- **Symptom Relief:** For mild pain or fever, over-the-counter medicines like **Paracetamol (Dolo 650/Crocin)** can be taken. For acidity, try **Digene or Gelusil**.
- **Monitor Symptoms:** Keep track of whether your symptoms are improving or worsening over the next 24-48 hours.

**Follow-up Questions:**
1. How long have you been experiencing this?
2. Are you having any severe pain, fever, or difficulty breathing?

**🚨 Warning Signs:**
If you experience any sudden, severe symptoms, difficulty breathing, or unbearable pain, please seek immediate medical attention.

**Emergency Contacts (India):**
- **112** (Unified National Emergency Helpline)
- **108 / 102** (Regional ambulance services — availability varies by state/district)

Please let me know more details so I can assist you better.`
}

export async function POST(req: Request) {
  const reqStart = Date.now()
  let fallbackMsg = "hello"

  try {
    const rate = checkRateLimit(`chat-doctor:${getClientIdentifier(req)}`, {
      limit: 30,
      windowMs: 60_000,
    })
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${rate.retryAfterSeconds}s before sending another message. ${EMERGENCY_NUMBERS_GUIDANCE}`,
        },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      )
    }

    const parsedBody = await readJsonBodyWithLimit(req, 32 * 1024)
    if (!parsedBody.ok) {
      return NextResponse.json({ error: parsedBody.error }, { status: parsedBody.status })
    }

    const validated = validateChatPayload(parsedBody.data)
    if (!validated.ok) {
      console.warn("[chat-doctor] Invalid request payload")
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }

    const { message, history } = validated.data
    fallbackMsg = message // Capture the actual user message for the fallback!
    const emergency = detectEmergency(message)

    // Critical emergency bypass: return deterministic safety triage before any AI call
    if (emergency.level === "critical") {
      return NextResponse.json(
        {
          response: buildCriticalEmergencyReply(emergency),
          aiStatus: "Emergency Triage",
          emergency,
        },
        { status: 200 },
      )
    }

    const providers = resolveAiProviderConfigs(process.env, {
      openaiModel: "gpt-4o-mini",
      googleModel: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    })

    if (providers.length === 0) {
      return NextResponse.json({
        response: getFallbackResponse(fallbackMsg, emergency),
        aiStatus: "Offline Fallback Mode",
        emergency,
      })
    }

    console.log("[chat-doctor] Incoming", {
      providers: providers.map((p) => p.provider),
      messageLen: message.length,
      historyLen: history.length,
    })

    // Build short conversation context
    const conversation = history
      .slice(-8)
      .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
      .join("\n")

    const systemPrompt = [
      "You are 'Dr. AI', an educational virtual medical information assistant (not a replacement for a real clinician).",
      "Your tone must be clinical, empathetic, cautious, and interactive.",
      "Always ask 1 or 2 follow-up questions to understand the patient's symptoms better.",
      "Do NOT diagnose definitively or invent numeric probabilities or confidence percentages.",
      "Pay careful attention to negated symptoms (e.g., 'no chest pain') and never treat negated symptoms as present.",
      "Recommend seeing a qualified doctor or specialist when symptoms are concerning.",
      "When mentioning over-the-counter options for mild non-emergency symptoms, advise consulting a doctor or pharmacist and never suggest unprescribed emergency medications.",
      `When emergencies are relevant, cite ${EMERGENCY_NUMBERS_GUIDANCE}`,
      emergency.level === "warning"
        ? `CAUTION: Urgent or uncertain warning keywords were detected (${emergency.keywords.join(", ")}). Prioritize prompt medical evaluation and advise calling 112 immediately if symptoms worsen.`
        : "",
      "Do not hallucinate conditions without proper basis.",
    ]
      .filter(Boolean)
      .join(" ")

    const fewShot = `
Example Interaction:
User: I have a throbbing headache on one side with nausea.
Assistant: 🧠 **Clinical Impression:** Your symptoms of a throbbing one-sided headache with nausea are highly indicative of a migraine.
**Differential Diagnosis:**
- Migraine
- Tension headache
- Sinusitis

**Actionable Management Plan:**
- Rest in a quiet, dark, well-ventilated room.
- Apply a cold compress to your forehead or the back of your neck.
- You can take an over-the-counter pain reliever like **Paracetamol (Crocin / Dolo 650)** or **Ibuprofen (Brufen)** after food.
- Stay hydrated and avoid bright screens.

**Red Flags:** If you experience any vision changes, weakness on one side of your body, or if this is the "worst headache of your life," please seek immediate medical care.

**Follow-up Questions:**
1. How long have you been experiencing this headache?
2. Do you have any sensitivity to light or sound right now?

Please let me know so I can help you further!

Format your answers logically, similarly to the example above. Ensure you use markdown (bold, lists, emojis).
    `.trim()

    const createModel = (config: AiProviderConfig): LanguageModel => {
      if (config.provider === "OpenAI") {
        const openaiClient = createOpenAI({ apiKey: config.apiKey })
        return openaiClient(config.modelId) as LanguageModel
      }
      const google = createGoogleGenerativeAI({ apiKey: config.apiKey })
      return google(config.modelId) as LanguageModel
    }

    const genStart = Date.now()
    const generation = await generateWithTimeoutAndFallback({
      providers,
      createModel,
      generateFn: ({ model, system, prompt, abortSignal, maxOutputTokens }) =>
        generateText({ model, system, prompt, abortSignal, maxOutputTokens }),
      system: systemPrompt,
      prompt: `${conversation ? conversation + "\n" : ""}${fewShot}\n\nUser: ${message}\nAssistant:`,
      timeoutMs: 15000,
      maxOutputTokens: 900,
    })

    if (!generation.text) {
      const errorCode = generation.errorCode ?? "UNKNOWN_ERROR"
      console.warn("[chat-doctor] Falling back to offline mode", {
        errorCode,
        timedOut: generation.timedOut,
        reason: generation.errorReason,
      })
      return NextResponse.json(
        {
          response: getFallbackResponse(fallbackMsg, emergency),
          aiStatus: formatAiFailureStatus(errorCode, "offline-chat"),
          aiErrorCode: errorCode,
          emergency,
        },
        { status: 200 },
      )
    }

    const genMs = Date.now() - genStart
    const totalMs = Date.now() - reqStart
    console.log("[chat-doctor] Completed", {
      aiStatus: generation.provider,
      model: generation.modelId,
      genMs,
      totalMs,
      chars: generation.text.length,
    })

    return NextResponse.json(
      {
        response: generation.text,
        aiStatus: generation.provider || "AI",
        emergency,
      },
      { status: 200 },
    )
  } catch (err: unknown) {
    const totalMs = Date.now() - reqStart
    const sanitized = sanitizeAiError(err)
    console.error("[chat-doctor] Error", {
      totalMs,
      code: sanitized.code,
      message: sanitized.message,
    })

    const fallbackEmergency = detectEmergency(fallbackMsg)
    return NextResponse.json(
      {
        response: getFallbackResponse(fallbackMsg, fallbackEmergency),
        aiStatus: formatAiFailureStatus(sanitized.code, "offline-chat"),
        aiErrorCode: sanitized.code,
        emergency: fallbackEmergency,
      },
      { status: 200 },
    )
  }
}
