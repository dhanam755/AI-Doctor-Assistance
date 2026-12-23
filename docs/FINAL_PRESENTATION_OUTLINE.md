# Final-Year Project Presentation Outline – AI Doctor Assistance

> **Integrity Note:** This outline documents only implemented, verified behavior. It intentionally omits fabricated accuracy percentages, clinical validation claims, or simulated patient outcomes.

---

## Slide 1 – Project Title
- **Title:** AI Doctor Assistance – Safe Educational Healthcare Triage, Medicine Intelligence & Prescription OCR Platform
- **Subtitle:** Final-Year Engineering Project (Next.js 15, Google Gemini, Tesseract.js, FastAPI, MySQL 8.0)

## Slide 2 – Introduction
- Overview of the platform's goal: helping users organize symptoms, recognize potential medical emergencies early, explore verified medicine label information, and digitize prescription text safely.

## Slide 3 – Problem Statement
- Unstructured online health searches and unguarded LLM chatbots risk:
  - Missing critical emergencies or delaying urgent care.
  - Misinterpreting negated symptoms (e.g., *"no chest pain"*).
  - Blending user facts with AI guesses or inventing medicine prices, dosages, and doctor contacts.

## Slide 4 – Existing System Limitations
- Basic keyword checkers lack negation awareness and structured duration/severity context.
- Generic chatbots lack deterministic pre-AI emergency bypasses and structured provider error fallbacks.
- OCR prototypes often silently guess unclear prescription text without letting users review or edit output.

## Slide 5 – Proposed System
- A safety-first web platform that places deterministic emergency triage ahead of AI calls, separates user-reported facts from educational interpretations, verifies medicine labels against OpenFDA, and provides editable browser-side prescription OCR.

## Slide 6 – Project Objectives
1. Deterministic, negation-aware emergency screening with India `112` guidance.
2. Structured symptom intake (duration, severity, trend, associated symptoms, context).
3. Reliable Gemini-first AI integration with structured failure classification and offline fallback.
4. Verified vs. unverified medicine transparency without fabricated prices/stock/dosages.
5. Editable multi-line Tesseract.js prescription OCR with manual-review flags.
6. Production-ready security, rate limiting, privacy transparency, and MySQL backend integration.

## Slide 7 – System Architecture
- Next.js 15 App Router frontend + server API routes (`/api/*`), browser-side Tesseract.js/Camera/Web Speech API, OpenFDA API, Google Gemini (`gemini-3.5-flash-lite`), and standalone FastAPI + SQLAlchemy + MySQL 8.0 (`ai_doctor_db`).

## Slide 8 – Technology Stack
- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion
- **AI:** Vercel AI SDK (`ai`) + `@ai-sdk/google` (Gemini-first)
- **OCR / Media:** Tesseract.js 7, `MediaDevices.getUserMedia`, native `BarcodeDetector`, Web Speech API
- **Backend / DB:** FastAPI, SQLAlchemy 2.0, PyMySQL, MySQL 8.0 (`ai_doctor_db`)
- **Hosting:** Vercel

## Slide 9 – Module Descriptions
- Emergency Safety Module (`lib/emergency-detector.ts`)
- Structured Symptom Analysis Module (`lib/symptom-analysis.ts`, `/symptoms`)
- AI Provider & Resilience Module (`lib/ai-provider.ts`, `/api/chat-doctor/`, `/api/analyze-symptoms/`)
- Medicine Intelligence Module (`lib/medicine-database.ts`, `/medicines`)
- Prescription OCR & Scanner Module (`lib/prescription-ocr.ts`, `LiveCameraScanner`, `StaticImageScanner`)
- Security & Privacy Module (`lib/api-security.ts`, `/privacy`)
- FastAPI + MySQL Service (`backend/`)

## Slide 10 – AI Integration
- Server-side Gemini-first configuration (`GOOGLE_GENERATIVE_AI_API_KEY`, default `gemini-3.5-flash-lite`).
- 15-second `AbortController` timeouts, 9-category error classification (`400`, `401`/`403`, `429`, `500`, `503`, timeout, network, invalid JSON, unknown), key redaction, and safe deterministic fallback without fabricating AI output.

## Slide 11 – Symptom Analysis Workflow
- User enters main symptoms + optional duration/severity/trend/associated symptoms/context → Payload validated (`400`/`413`/`429`) → Emergency check runs first → Non-emergency calls Gemini (or local fallback) → UI separates **Reported Facts** from **Possible Educational Considerations** and **Follow-Up Questions** (zero medicine/dosage recommendations).

## Slide 12 – Emergency Detection Workflow
- Clause splitting + negation handling (`"no chest pain"` ignored; `"no fever, but severe chest pain"` caught) → Critical symptoms bypass AI immediately → Deterministic alert with India unified emergency number **112** (plus regional **108**/**102** caveats) and no OTC/medicine suggestions.

## Slide 13 – Medicine Intelligence
- Local catalog explicitly marked **Unverified Local Reference** with `Price & Stock: Not verified` and `Rx/OTC Status: Not verified`.
- On-demand **OpenFDA Drug Label API** lookup (`Verified Source: OpenFDA Drug Label`) with timeout protection and `"Not listed in OpenFDA label"` for missing fields.

## Slide 14 – Prescription OCR
- Browser-side Tesseract.js OCR with file validation (raster formats, max 10 MB), canvas preprocessing, multi-line preservation, editable text box, and manual-review flags for low confidence, fuzzy matches, OCR-confused units (`50O mg`), and unitless strengths.

## Slide 15 – Database Design
- MySQL 8.0 (`ai_doctor_db`, 17 existing tables) with least-privilege application account (`ai_doctor_app`) granted only `SELECT, INSERT, UPDATE, DELETE`.
- FastAPI SQLAlchemy ORM mapped to `users` and `prescriptions` (including OCR metadata columns from `001_prescription_ocr_metadata.sql`), verified live via `SELECT 1` and `GET /health/database` (`200 OK`).

## Slide 16 – Security & Privacy
- Per-IP sliding-window rate limiting (`429` + `Retry-After`) and payload byte-size limits (`413`).
- Secret/PII/log-injection redaction in server logs; security headers (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`); `.env` gitignored with `.env.example`.
- Transparent `/privacy` page documenting stateless Next.js routes and browser-only OCR without fabricated compliance certifications.

## Slide 17 – Testing Results
- Automated Node.js test suite (all unit, safety, OCR, AI, security, integration, and launch-readiness tests passing).
- FastAPI pytest suite (8/8 passing, including `503` DB outage handling).
- TypeScript (`tsc --noEmit`: 0 errors), ESLint (0 errors), production build (`next build`: passed).
- Live local verification of MySQL 8.0 (`SELECT 1`, 17 tables, `/health/database` `200`) and Google Gemini (`gemini-3.5-flash-lite` via `/api/analyze-symptoms/` and `/api/chat-doctor/`).

## Slide 18 – Screenshots Required for Demo Deck
1. Home page (Steep Design System hero & navigation).
2. `/symptoms` structured symptom intake form + **Reported Facts** vs. **Possible Educational Considerations** view.
3. Critical emergency alert banner (`112` guidance) triggered by a red-flag input.
4. AI Doctor Chat live Gemini response + Offline Fallback state.
5. `/medicines` OpenFDA **Verified Source** vs. **Unverified Local Reference** comparison.
6. `/medicines` Prescription OCR editable multi-line textarea with **Manual Review Needed** flags.
7. `/privacy` Privacy & Data Handling Policy page.
8. Terminal screenshot of passing test suites (`node --test`, `pytest`, `next build`) and `/health/database` `200 OK`.

## Slide 19 – Limitations
- Educational tool only — not clinically validated and not a replacement for licensed healthcare professionals.
- Rule-based emergency detection cannot replace emergency medical dispatch or clinical triage.
- In-memory rate limiting is per server instance; `BarcodeDetector` depends on browser support; camera/mic features require physical device testing.

## Slide 20 – Future Enhancements
- Distributed rate limiting (Redis/Upstash) for horizontal scale.
- Integration with officially published Indian drug registries when available.
- Optional user-consented prescription history syncing with the FastAPI + MySQL backend.

## Slide 21 – Conclusion
- AI Doctor Assistance demonstrates how modern web engineering, deterministic safety guardrails, transparent AI fallbacks, verified external drug data, and privacy-respecting client-side OCR can be combined into a reliable, honest educational healthcare platform.
