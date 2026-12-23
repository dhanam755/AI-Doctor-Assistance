# Testing Report – AI Doctor Assistance

## Test Suites & Coverage

### 1. Node.js Automated Test Suites (`tests/*.test.mjs`)
- `tests/emergency-detector.test.mjs` — Critical emergencies, urgent warnings, negated symptoms, mixed multi-clause inputs, hedged/ambiguous cases, India `112` guidance.
- `tests/phase1-safety.test.mjs` — Removal of fabricated probabilities, prices, ratings, unverified Rx/OTC claims, random barcodes, and fictional doctors.
- `tests/phase2-routing.test.mjs` — Internal Next.js `<Link>` resolution, `Suspense` wrapping for `useSearchParams`, mobile navigation, and Vercel root build config.
- `tests/phase2-ocr.test.mjs` — Raster image validation, multi-line normalization, conservative prescription parsing without inventing fields, editable OCR textarea.
- `tests/phase2-ai-chat.test.mjs` — Gemini/OpenAI provider resolution, timeout + fallback, JSON fence stripping, key redaction, frontend `AbortController` timeouts.
- `tests/phase2-security.test.mjs` — Input validators, secret/PII/log-injection redaction, zero hardcoded secrets, `.gitignore` `.env*` protection.
- `tests/phase3-gemini.test.mjs` — Gemini-first ordering, 7+ error categories, secret redaction, zero-fabrication failure handling, emergency-before-AI ordering.
- `tests/phase3-symptom-analysis.test.mjs` — Duration, severity, associated symptoms, missing optional fields, worsening trend, emergency non-suppression, negated emergencies, invalid inputs, no medicine recommendations.
- `tests/phase3-medicine-intelligence.test.mjs` — Verified OpenFDA vs. unverified local badges, zero-fabrication OpenFDA mapping, HTTP/network/timeout resilience.
- `tests/phase3-prescription-ocr.test.mjs` — Uncertain OCR dosage flagging (OCR-confused units and unitless strengths) and shared editable `StaticImageScanner` flow.
- `tests/phase3-voice-camera.test.mjs` — Real Tesseract OCR in `CameraScanner`, capability checks + native QR `BarcodeDetector` in `LiveCameraScanner`, hardened Web Speech API in `VoiceInput` and `AIDocChat`.
- `tests/phase4-integration.test.mjs` — Accessibility (`aria-label`, `aria-expanded`, `aria-current`, `focus-visible`), trailing-slash API alignment, responsive grids, active routes.
- `tests/phase5-production-readiness.test.mjs` — Sliding-window rate limiting, `413`/`400` payload limits, HTTP `400`/`500` AI classification, layout script/zoom/error-reporter hardening, `.env.example`.
- `tests/phase6-launch-readiness.test.mjs` — Privacy policy page, refined medical/emergency/AI/OCR disclaimers, and documentation completeness.

### 2. Python FastAPI Backend Test Suite (`backend/tests/`)
- `backend/tests/test_auth.py` — JWT token generation/expiry, Werkzeug hash verification, malformed token rejection (`401`), placeholder `AUTH_SECRET` rejection.
- `backend/tests/test_health.py` — `GET /health`, `GET /health/database` (`200` reachable and `503` unreachable), `User` + `Prescription` ORM round-trip against schema columns, `POST /auth/token` `503` DB outage handling.

### 3. Live Local Verification Summary
- **MySQL 8.0.42:** Verified live via SQLAlchemy (`SELECT 1` = `1`, `ai_doctor_db`, `17` tables) and FastAPI `GET /health/database` (`200 OK`).
- **Google Gemini API:** Verified live (`gemini-3.5-flash-lite`) via Next.js `POST /api/analyze-symptoms/` (`200`, `interpretationSource="ai"`) and `POST /api/chat-doctor/` (`200`, `aiStatus="Google"`).
- **OpenFDA Drug Label API:** Verified live HTTP `200` reachability.
- **Next.js Local Production Server (`next start`):** Verified all active pages, deep links, security headers, and all 5 API routes (valid, invalid, empty, emergency).

### 4. Manual Browser / Hardware Tests Required
- Microphone speech dictation (`VoiceInput` and `AIDocChat`) on Chrome/Edge/mobile.
- Live camera OCR, barcode, and QR scanning (`LiveCameraScanner`) over HTTPS/`localhost`.
- Uploading real prescription photos and manually reviewing/editing extracted OCR text.
