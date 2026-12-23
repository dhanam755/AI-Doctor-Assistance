# Deployment Guide – AI Doctor Assistance

## 1. Pre-Deployment Checklist
1. Ensure all tests and builds pass locally:
   ```bash
   npx tsc --noEmit
   npm run lint
   node --test tests/*.test.mjs
   python -m pytest backend/tests -v --tb=short
   npm run build
   ```
2. Verify `.env` is **not** staged in Git (`.gitignore` ignores `.env*` while keeping `.env.example`).
3. Verify no hardcoded secrets or API keys exist in source files.

## 2. Vercel Deployment (Frontend + Next.js API Routes)
1. Push your verified branch to your connected Git repository (or deploy explicitly via Vercel CLI after review).
2. In **Vercel Dashboard → Project Settings → Environment Variables**, configure:
   - `GOOGLE_GENERATIVE_AI_API_KEY` *(required for live Gemini AI responses; obtain from https://aistudio.google.com/api-keys)*
   - `GEMINI_MODEL` *(optional; defaults to `gemini-3.5-flash-lite`)*
   - `OPENAI_API_KEY` *(optional secondary fallback)*
   - `AI_PROVIDER_PREFERENCE` *(optional; defaults to Gemini first)*
3. Trigger a production deployment and verify:
   - `GET /`, `/symptoms/`, `/medicines/`, `/doctors/`, `/privacy/` return HTTP `200`.
   - Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) are present.
   - `POST /api/analyze-symptoms/` returns `reportedFacts` and live Gemini enhancement (`aiStatus: "AI-enhanced analysis successful (Google)"`).
   - Critical emergency test (`"severe chest pain and shortness of breath"`) returns deterministic `112` emergency guidance without AI delay.

## 3. Standalone FastAPI + MySQL Backend (Optional Hosting)
If hosting the FastAPI prescription service (`backend/`) alongside a managed MySQL 8.0 database:
1. Configure `DATABASE_URL`, `AUTH_SECRET` (strong random value), `AUTH_ALGORITHM=HS256`, `AUTH_TOKEN_MINUTES=30`, and `FRONTEND_ORIGIN=https://ai-doctor-assistance-s2ac.vercel.app`.
2. Start with:
   ```bash
   uvicorn backend.main:app --host 0.0.0.0 --port 8000
   ```
3. Verify `GET /health` (`200`) and `GET /health/database` (`200`).

## 4. Note on Python Subprocess Routes on Vercel
`/api/health-risk-assessment/` and `/api/python-medical-analysis/` spawn local Python scripts (`scripts/medical-*.py`). In standard Node.js serverless environments where Python is not installed, those routes cleanly return HTTP `503` without crashing; the frontend Health Risk Calculator falls back gracefully.
