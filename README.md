# AI Doctor Assistance

An educational healthcare assistance web application combining deterministic emergency safety screening, structured symptom analysis, Google Gemini AI integration, verified OpenFDA medicine lookups, browser-based Tesseract.js prescription OCR, and a FastAPI + MySQL backend service.

> **Important Medical Disclaimer:** AI Doctor Assistance is an educational final-year academic project. It does **not** provide a confirmed medical diagnosis, prescribe medications or dosages, or replace a qualified healthcare professional. For medical emergencies in India, call **112** (India's unified emergency helpline; regional **108** / **102** availability varies by state and district).

---

## 1. Project Overview
AI Doctor Assistance helps users organize symptom details, screen for critical red-flag emergency symptoms before AI processing, ask follow-up educational health questions, look up medicine details with explicit verified vs. unverified source labelling, and extract multi-line text from prescription or medicine images using client-side OCR.

## 2. Problem Statement
General-purpose web searches and unguarded chatbots often present unverified medical claims, fail to separate user-reported facts from generated interpretations, ignore negated symptoms (e.g., *"no chest pain"*), or fail to escalate life-threatening emergency symptoms immediately.

## 3. Project Objectives
- Screen symptom inputs deterministically for critical emergencies before any LLM call, preserving negation awareness and mixed-clause detection.
- Collect optional structured symptom details (duration, self-reported severity, trend, associated symptoms, context) and separate reported facts from educational interpretations.
- Integrate Google Gemini safely with structured error classification (`400`, `401`/`403`, `429`, `500`, `503`, timeouts, network errors, invalid JSON) and deterministic offline fallback.
- Distinguish verified OpenFDA drug label records from unverified local medicine catalog entries without fabricating prices, stock, dosages, or prescription status.
- Extract multi-line prescription text in the browser via Tesseract.js with editable text and manual-review flags for low confidence or unclear dosages.
- Maintain a standalone FastAPI + SQLAlchemy + MySQL backend aligned with the existing `ai_doctor_db` schema.

## 4. Existing Technology Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Lucide Icons
- **Next.js API Routes:** TypeScript route handlers with sliding-window rate limiting, body-size guards, and log redaction
- **AI SDK:** Vercel AI SDK (`ai`) + `@ai-sdk/google` (Gemini-first, default `gemini-3.5-flash-lite`) + optional `@ai-sdk/openai` fallback
- **OCR, Camera & Voice:** Tesseract.js 7, Web `MediaDevices.getUserMedia`, native `BarcodeDetector` (when supported), Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
- **Backend & Database:** FastAPI, SQLAlchemy 2.0, PyMySQL, MySQL 8.0 (`ai_doctor_db`), plus Python scripts bridged by Next.js API routes and legacy Flask (`app.py`, reference only)
- **Deployment Target:** Vercel (Next.js frontend & API routes)

## 5. System Architecture
See [docs/PROJECT_ARCHITECTURE.md](docs/PROJECT_ARCHITECTURE.md) for full architecture diagrams and component boundaries.

- **Next.js App Router (`app/`):** Serves pages (`/`, `/symptoms`, `/medicines`, `/doctors`, `/privacy`, `/booking-coming-soon`, `/presentation`) and active API routes (`/api/analyze-symptoms/`, `/api/chat-doctor/`, `/api/health-risk-assessment/`, `/api/python-medical-analysis/`, `/api/log-error/`).
- **Standalone FastAPI Service (`backend/`):** Connects to MySQL 8.0 (`ai_doctor_db`) via SQLAlchemy + PyMySQL for `/health`, `/health/database`, `/auth/token`, and `/auth/me`.
- **Client-Side Capabilities:** Tesseract.js OCR, camera scanning, and Web Speech API run entirely in the browser.

## 6. Existing Features
- **Emergency Safety Screening:** Negation-aware critical and warning symptom detection with India `112` guidance (`lib/emergency-detector.ts`).
- **Structured Symptom Analysis:** Optional duration (`hours`/`days`/`weeks`), severity (`mild`/`moderate`/`severe`), trend (`improving`/`worsening`/`unchanged`), associated symptoms, and context (`lib/symptom-analysis.ts`, `app/symptoms/page.tsx`).
- **AI Doctor Chat:** Gemini-powered conversational assistant with critical emergency bypass and safe offline fallback (`app/api/chat-doctor/route.ts`, `components/ai-doc-chat.tsx`).
- **Medicine Intelligence:** Local reference catalog + live OpenFDA Drug Label lookup with explicit verified vs. unverified badges (`lib/medicine-database.ts`, `app/medicines/page.tsx`).
- **Prescription OCR:** Multi-line Tesseract.js extraction, editable textarea, and manual-review flags for low confidence, fuzzy matches, and ambiguous dosages (`lib/prescription-ocr.ts`).
- **Camera & Voice:** Live camera OCR/barcode/QR (using native `BarcodeDetector` when supported) and Web Speech API voice dictation with graceful unsupported-device handling.
- **Educational Wellness Estimate:** Deterministic health risk calculator clearly labelled as an educational wellness estimate (`components/health-risk-calculator.tsx`).
- **Privacy & Data Handling Policy:** Transparent documentation at `/privacy` (`app/privacy/page.tsx`).

## 7. Frontend Setup
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

## 8. Backend Setup (FastAPI)
```bash
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

## 9. MySQL Database Setup
See [docs/DATABASE_DOCUMENTATION.md](docs/DATABASE_DOCUMENTATION.md) for full schema and least-privilege user setup (`ai_doctor_app` on `ai_doctor_db`).

## 10. Environment Variable Configuration
Copy `.env.example` to `.env` and fill in your local values (never commit `.env`):
- `GOOGLE_GENERATIVE_AI_API_KEY` (or `GEMINI_API_KEY`)
- `GEMINI_MODEL` (optional; defaults to `gemini-3.5-flash-lite`)
- `OPENAI_API_KEY`, `OPENAI_MODEL`, `AI_PROVIDER_PREFERENCE` (optional fallback)
- `DATABASE_URL`, `AUTH_SECRET`, `AUTH_ALGORITHM`, `AUTH_TOKEN_MINUTES`, `FRONTEND_ORIGIN`

## 11. Gemini API Configuration
1. Generate an API key at [Google AI Studio](https://aistudio.google.com/api-keys).
2. Add `GOOGLE_GENERATIVE_AI_API_KEY=<your-key>` to local `.env` and to Vercel Project Settings → Environment Variables.
3. Gemini is prioritized automatically (`gemini-3.5-flash-lite`) with 15s timeouts, structured error codes, and safe offline fallback.

## 12. OCR Setup
Tesseract.js (`tesseract.js`) runs directly in the browser with no external OCR API key required. Images are validated (raster formats, max 10 MB) and preprocessed on an HTML canvas before recognition.

## 13. API Documentation
See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for all Next.js and FastAPI endpoints, payloads, status codes, and rate limits.

## 14. Testing Instructions
```bash
# All Node.js unit & integration tests
node --test tests/*.test.mjs

# FastAPI backend pytest suite
python -m pytest backend/tests -v --tb=short

# TypeScript & ESLint
npx tsc --noEmit
npm run lint

# Production build
npm run build
```
See [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md) for detailed verified test results.

## 15. Deployment Instructions
See [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) for Vercel deployment steps, environment variables, and post-deploy verification.

## 16. Medical Safety Limitations
- Rule-based emergency detection is not a clinically validated diagnostic or triage system.
- Symptom analysis and AI chat provide educational considerations only and never diagnose conditions or recommend medicine dosages.
- Health risk calculations are deterministic educational wellness estimates, not clinically validated medical risk scores.

## 17. Privacy Considerations
- No login or user registration is required for the web application.
- Next.js symptom and chat API routes are stateless and do not persist user inputs to a database.
- Prescription OCR runs locally in the browser. See `/privacy` for full details.

## 18. Known Limitations
- In-memory rate limiting is per server instance in serverless environments.
- `BarcodeDetector` is supported primarily in Chromium-based browsers; other browsers fall back to Text OCR mode.
- Live camera, barcode/QR, and microphone dictation require manual verification on physical devices over HTTPS or `localhost`.
- Local medicine catalog entries remain explicitly marked unverified unless verified via OpenFDA.

## 19. Future Enhancements
- Distributed rate limiting (e.g., Redis/Upstash) for multi-instance deployments.
- Integration with verified Indian regulatory drug databases (e.g., CDSCO/Jan Aushadhi datasets) when officially available.
- Optional user-consented prescription storage connecting the Next.js frontend to the FastAPI + MySQL backend.

## 20. Additional Documentation
- [Project Architecture](docs/PROJECT_ARCHITECTURE.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Documentation](docs/DATABASE_DOCUMENTATION.md)
- [Testing Report](docs/TESTING_REPORT.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [User Guide](docs/USER_GUIDE.md)
- [Final Presentation Outline](docs/FINAL_PRESENTATION_OUTLINE.md)
