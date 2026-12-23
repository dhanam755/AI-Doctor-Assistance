# Database Documentation – AI Doctor Assistance

## Overview
The project uses **MySQL 8.0** (`ai_doctor_db`) for the standalone FastAPI prescription service (`backend/`), connected via **SQLAlchemy 2.0** and **PyMySQL**.

- **Schema definition:** `database/schema.sql`
- **Migration:** `database/migrations/001_prescription_ocr_metadata.sql`
- **Verified live local table count:** 17 tables in `ai_doctor_db`

## ORM Models (`backend/models.py`)
The active FastAPI service maps directly to two existing tables without altering the schema:
1. **`users`** (`User`): `id`, `email`, `password_hash`, `first_name`, `last_name`, `age`, `phone`, `created_at`
2. **`prescriptions`** (`Prescription`): `id`, `user_id`, `doctor_id`, `consultation_id`, `prescription_date`, `medicines`, `instructions`, `status`, `refills_allowed`, `created_at`, `updated_at`, plus OCR metadata columns (`ocr_text`, `ocr_confidence`, `ocr_engine`, `ocr_processed_at`, `image_mime_type`, `image_size_bytes`, `user_verification_status`, `doctor_verification_status`, `verified_by_user_at`, `verified_by_doctor_at`, `verification_notes`).

## Least-Privilege Local User Setup
Never run the backend with the MySQL `root` account. Create a dedicated application user in MySQL Workbench with DML-only privileges on `ai_doctor_db.*` (on Windows MySQL 8.0, create both `'127.0.0.1'` and `'localhost'` host entries because loopback connections may reverse-resolve to `'localhost'`):

```sql
CREATE USER IF NOT EXISTS 'ai_doctor_app'@'127.0.0.1'
  IDENTIFIED BY '<YOUR_STRONG_PASSWORD>';
CREATE USER IF NOT EXISTS 'ai_doctor_app'@'localhost'
  IDENTIFIED BY '<YOUR_STRONG_PASSWORD>';

GRANT SELECT, INSERT, UPDATE, DELETE ON ai_doctor_db.* TO 'ai_doctor_app'@'127.0.0.1';
GRANT SELECT, INSERT, UPDATE, DELETE ON ai_doctor_db.* TO 'ai_doctor_app'@'localhost';
FLUSH PRIVILEGES;
```

Configure `DATABASE_URL` in `.env` (never commit `.env`):
```env
DATABASE_URL=mysql+pymysql://ai_doctor_app:<YOUR_STRONG_PASSWORD>@127.0.0.1:3306/ai_doctor_db
```

## Connection Resilience
- `backend/database.py` configures `pool_pre_ping=True` and `pool_recycle=1800` for MySQL URLs.
- `GET /health/database` and `POST /auth/token` catch `SQLAlchemyError` and return structured HTTP `503` responses without exposing credentials or internal tracebacks.
- All active queries use parameterized SQLAlchemy ORM/Core expressions.
