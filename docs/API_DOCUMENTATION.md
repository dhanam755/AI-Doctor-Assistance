# API Documentation – AI Doctor Assistance

All Next.js API routes use trailing slashes (`trailingSlash: true` in `next.config.mjs`), enforce per-IP sliding-window rate limits (`429` with `Retry-After`), enforce raw JSON payload size limits (`413`), and return structured JSON errors without exposing stack traces or secrets.

---

## Next.js API Routes (`app/api/`)

### 1. `POST /api/analyze-symptoms/`
- **Rate limit:** 30 requests / 60s per IP | **Max payload:** 24 KB
- **Request JSON:**
  ```json
  {
    "symptoms": "cough, low fever",
    "duration": { "value": 3, "unit": "days" },
    "severity": "moderate",
    "trend": "worsening",
    "associatedSymptoms": ["chills", "fatigue"],
    "context": "optional brief context"
  }
  ```
  *(Only `symptoms` is required; all other fields are optional.)*
- **Behavior:**
  1. Validates payload (`400` on invalid input, `413` on oversized payload).
  2. Runs deterministic `detectEmergency()` across main symptoms, associated symptoms, and context **before** any AI call.
  3. Critical emergencies bypass AI and return deterministic `112` guidance (`interpretationSource: "emergency"`, `medicines: []`).
  4. Non-emergency requests call Google Gemini (`gemini-3.5-flash-lite`) when configured, falling back to deterministic local analysis on provider failure without inventing AI results.
  5. Separates `reportedFacts` from educational `conditions`, includes `missingInformation`, `followUpQuestions`, `careGuidance`, `aiStatus`, and optional `aiErrorCode`. Always returns `medicines: []`.

### 2. `POST /api/chat-doctor/`
- **Rate limit:** 30 requests / 60s per IP | **Max payload:** 32 KB
- **Request JSON:**
  ```json
  {
    "message": "I have a mild sore throat for 2 days.",
    "history": [{ "role": "user", "content": "Hello" }]
  }
  ```
- **Behavior:**
  - Runs `detectEmergency()` before AI calls; critical emergencies return deterministic `Emergency Triage` with `112` guidance.
  - Uses Gemini-first `lib/ai-provider.ts` with 15s timeout and safe offline fallback (`aiStatus` + `aiErrorCode` on failure).

### 3. `POST /api/health-risk-assessment/`
- **Rate limit:** 20 requests / 60s per IP | **Max payload:** 16 KB
- **Request JSON:** Numeric wellness metrics (`age`, `bmi`, `systolic_bp`, `diastolic_bp`, `cholesterol`, etc.) validated against safe ranges.
- **Behavior:** Spawns `scripts/medical-data-processor.py` with an 8s timeout (`504` on timeout, `503` if Python unavailable) and returns an educational wellness assessment.

### 4. `POST /api/python-medical-analysis/`
- **Rate limit:** 20 requests / 60s per IP | **Max payload:** 16 KB
- **Request JSON:** `{ "symptoms": ["fever", "cough"], "patientContext": { "age": 30 } }`
- **Behavior:** Spawns `scripts/medical-ai-service.py` via JSON `stdin` with an 8s timeout.

### 5. `POST /api/log-error/`
- **Rate limit:** 20 requests / 60s per IP | **Max payload:** 8 KB
- **Request JSON:** `{ "message": "Client error", "stack": "optional", "source": "/symptoms" }`
- **Behavior:** Validates message (`400` if missing), redacts API keys/tokens/DB URLs/emails/phone numbers and strips log-injection newlines; logs stacks in `development` mode only.

---

## Standalone FastAPI Endpoints (`backend/main.py`)

- **`GET /health`** → `200 {"status": "ok", "service": "prescription-api"}`
- **`GET /health/database`** → Executes `SELECT 1` via SQLAlchemy; returns `200 {"status": "ok", "database": "reachable"}` or `503 {"status": "error", "database": "unreachable"}`.
- **`POST /auth/token`** → Validates `{ "email", "password" }` against `users` table (`401` invalid credentials, `503` if database unavailable, `200` JWT token).
- **`GET /auth/me`** → Validates `Authorization: Bearer <token>` and returns `{ "id", "email" }`.
