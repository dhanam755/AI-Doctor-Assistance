# Project Architecture – AI Doctor Assistance

## High-Level System Overview

AI Doctor Assistance uses a hybrid architecture anchored by a **Next.js 15 App Router** web application (frontend + server API routes) alongside a standalone **FastAPI + SQLAlchemy + MySQL 8.0** backend service (`backend/`).

```mermaid
flowchart LR
    U[User Browser] --> UI[Next.js 15 App Router UI]
    UI -->|Client-side| OCR[Tesseract.js OCR / Camera / Web Speech API]
    UI -->|Client-side| FDA[OpenFDA Drug Label API]
    UI -->|POST /api/*| API[Next.js API Routes]
    API -->|Pre-AI Safety| EM[lib/emergency-detector.ts]
    API -->|Non-Emergency| AI[lib/ai-provider.ts -> Google Gemini]
    API -->|Subprocess JSON| PY[scripts/medical-*.py]
    FA[FastAPI Service backend/] -->|SQLAlchemy + PyMySQL| DB[(MySQL 8.0 ai_doctor_db)]
```

## Active Layers & Ownership

### 1. Frontend Pages (`app/`)
- `/` ([app/page.tsx](file:///c:/ALL_PROJECTS/AI_Doctor/AI-Doctor-Assistance/app/page.tsx)): Landing page, feature overview, and entry links.
- `/symptoms` ([app/symptoms/page.tsx](file:///c:/ALL_PROJECTS/AI_Doctor/AI-Doctor-Assistance/app/symptoms/page.tsx)): Structured symptom intake, emergency alerts, educational analysis, voice input, and embedded AI Doctor Chat.
- `/medicines` ([app/medicines/page.tsx](file:///c:/ALL_PROJECTS/AI_Doctor/AI-Doctor-Assistance/app/medicines/page.tsx)): Medicine search, OpenFDA label verification, multi-line editable prescription OCR, and live camera scanner.
- `/doctors` ([app/doctors/page.tsx](file:///c:/ALL_PROJECTS/AI_Doctor/AI-Doctor-Assistance/app/doctors/page.tsx)): Specialty care guidance and real consultation links (no fabricated doctor listings).
- `/privacy` ([app/privacy/page.tsx](file:///c:/ALL_PROJECTS/AI_Doctor/AI-Doctor-Assistance/app/privacy/page.tsx)): Transparent privacy and data-handling policy.
- `/booking-coming-soon` & `/presentation`: Informational placeholder and presentation helper pages.

### 2. Core Libraries (`lib/`)
- `lib/emergency-detector.ts`: Clause-splitting, negation-aware deterministic emergency screening (`critical`, `warning`, `none`) with India `112` guidance.
- `lib/symptom-analysis.ts`: Optional structured symptom validation (duration, severity, trend, associated symptoms, context) and cautious educational assessment.
- `lib/ai-provider.ts`: Gemini-first provider resolution (`gemini-3.5-flash-lite`), 15s timeout, 9-category error classification (`BAD_REQUEST`, `RATE_LIMIT`, `SERVER_ERROR`, `SERVICE_UNAVAILABLE`, `NETWORK_ERROR`, `TIMEOUT`, `INVALID_RESPONSE`, `AUTHENTICATION_ERROR`, `UNKNOWN_ERROR`), and key redaction.
- `lib/api-security.ts`: Input validators, secret/PII log redaction, in-memory sliding-window rate limiting (`429`), and raw payload byte-size guards (`413`).
- `lib/medicine-database.ts`: Local catalog (explicitly marked `unverified_local`) + `AbortController`-protected OpenFDA Drug Label API lookup (`verified_openfda`).
- `lib/prescription-ocr.ts`: Image validation, canvas preprocessing, line-preserving normalization, uncertain dosage/name flagging, and conservative prescription line parsing.

### 3. Next.js API Routes (`app/api/`)
- `/api/analyze-symptoms/`
- `/api/chat-doctor/`
- `/api/health-risk-assessment/`
- `/api/python-medical-analysis/`
- `/api/log-error/`

### 4. Standalone FastAPI Backend (`backend/`)
- `backend/main.py`, `backend/config.py`, `backend/database.py`, `backend/models.py`, `backend/auth.py`, `backend/schemas.py`.
- Connects to MySQL 8.0 (`ai_doctor_db`) via SQLAlchemy 2.0 + PyMySQL with `pool_pre_ping=True` and `pool_recycle=1800`.

### 5. Legacy Reference Backend (`app.py`)
- Legacy Flask monolith retained for reference only; unused by the active Next.js/Vercel frontend. Hardcoded credentials and wildcard CORS have been removed.
