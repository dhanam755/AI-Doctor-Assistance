# Prescription FastAPI service

This service is dedicated to prescription scanning and uses the existing MySQL
`users` and `prescriptions` tables. It does not create replacement user or
prescription tables and does not modify the existing Flask service.

## Configuration

Set these environment variables before starting the service:

```text
DATABASE_URL=mysql+pymysql://user:password@host/ai_doctor_db
AUTH_SECRET=<long-random-secret>
FRONTEND_ORIGIN=http://localhost:3000
```

Apply `database/migrations/001_prescription_ocr_metadata.sql` once, after
checking `INFORMATION_SCHEMA.COLUMNS` and `INFORMATION_SCHEMA.STATISTICS` for
the target columns and index. Existing rows receive safe default verification
states; do not run it a second time without first confirming the additions are
absent.

## Run

```text
uvicorn backend.main:app --reload --port 8000
```

The service exposes health checks and bearer-token authentication. Prescription
OCR endpoints will be added in the next phase.
