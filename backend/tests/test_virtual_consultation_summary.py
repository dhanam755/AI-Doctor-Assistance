import os
from unittest.mock import patch

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("AUTH_SECRET", "test-secret-that-is-long-enough")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from backend.database import Base, get_db
from backend.main import app
from backend.models import ConsultationSummary, PatientConsent, VirtualConsultationSession


def _setup_test_client():
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'patient'"))

    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_db():
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    return TestClient(app), SessionLocal, engine


def _register_patient(client: TestClient, email: str = "patient1@example.com") -> dict[str, str]:
    reg = client.post(
        "/auth/register",
        json={
            "email": email,
            "password": "Password123!",
            "first_name": "Arun",
            "last_name": "Kumar",
        },
    )
    assert reg.status_code == 201
    return {"Authorization": f"Bearer {reg.json()['access_token']}"}


def test_save_summary_consent_granted_persists_record_and_session() -> None:
    client, SessionLocal, _ = _setup_test_client()
    try:
        headers = _register_patient(client)
        payload = {
            "language": "ta",
            "session_token": "VCS-SESSION-001",
            "summary_text": "நோயாளி 3 நாட்களாக காய்ச்சல் மற்றும் தொண்டை வலி இருப்பதாகத் தெரிவித்தார். மருத்துவரை அணுக அறிவுறுத்தப்பட்டது.",
            "follow_up_instructions": "Drink warm fluids and consult a physician if fever persists.",
            "emergency_triggered": False,
            "consent_granted": True,
        }
        res = client.post("/virtual-consultations/summaries", headers=headers, json=payload)
        assert res.status_code == 201
        body = res.json()
        assert body["id"] >= 1
        assert body["language"] == "ta"
        assert body["approval_status"] == "draft"
        assert body["session_token"] == "VCS-SESSION-001"
        assert body["already_saved"] is False

        with SessionLocal() as db:
            assert db.query(PatientConsent).count() == 1
            consent = db.query(PatientConsent).first()
            assert consent is not None and consent.granted == 1
            assert "no audio stored" in (consent.scope_note or "").lower()

            session_row = db.query(VirtualConsultationSession).first()
            assert session_row is not None
            assert session_row.session_token == "VCS-SESSION-001"
            assert session_row.consent_to_save == 1

            summary_row = db.query(ConsultationSummary).first()
            assert summary_row is not None
            assert summary_row.user_id == consent.user_id
            assert summary_row.virtual_session_id == session_row.id

        listed = client.get("/virtual-consultations/summaries", headers=headers)
        assert listed.status_code == 200
        assert len(listed.json()) == 1
        assert listed.json()[0]["id"] == body["id"]
    finally:
        app.dependency_overrides.clear()


def test_save_summary_consent_denied_writes_nothing() -> None:
    client, SessionLocal, _ = _setup_test_client()
    try:
        headers = _register_patient(client)
        res = client.post(
            "/virtual-consultations/summaries",
            headers=headers,
            json={
                "language": "en",
                "session_token": "VCS-DENIED-001",
                "summary_text": "Patient reported 2-day mild headache without red-flag symptoms.",
                "consent_granted": False,
            },
        )
        assert res.status_code == 400
        assert "consent" in res.json()["detail"].lower()

        with SessionLocal() as db:
            assert db.query(ConsultationSummary).count() == 0
            assert db.query(PatientConsent).count() == 0
            assert db.query(VirtualConsultationSession).count() == 0
    finally:
        app.dependency_overrides.clear()


def test_save_summary_requires_auth_and_blocks_cross_patient_session() -> None:
    client, SessionLocal, _ = _setup_test_client()
    try:
        unauth = client.post(
            "/virtual-consultations/summaries",
            json={
                "language": "en",
                "summary_text": "Unauthenticated summary payload should never persist.",
                "consent_granted": True,
            },
        )
        assert unauth.status_code == 401

        p1_headers = _register_patient(client, "p1@example.com")
        p2_headers = _register_patient(client, "p2@example.com")

        first = client.post(
            "/virtual-consultations/summaries",
            headers=p1_headers,
            json={
                "language": "en",
                "session_token": "VCS-OWNER-CHECK",
                "summary_text": "Patient 1 reported mild sore throat for 2 days.",
                "consent_granted": True,
            },
        )
        assert first.status_code == 201

        hijack = client.post(
            "/virtual-consultations/summaries",
            headers=p2_headers,
            json={
                "language": "en",
                "session_token": "VCS-OWNER-CHECK",
                "summary_text": "Patient 2 attempting to attach to Patient 1 session.",
                "consent_granted": True,
            },
        )
        assert hijack.status_code == 403

        with SessionLocal() as db:
            assert db.query(ConsultationSummary).count() == 1
    finally:
        app.dependency_overrides.clear()


def test_save_summary_rejects_whitespace_and_short_text() -> None:
    client, _, _ = _setup_test_client()
    try:
        headers = _register_patient(client)
        blank_res = client.post(
            "/virtual-consultations/summaries",
            headers=headers,
            json={
                "language": "en",
                "summary_text": "              ",
                "consent_granted": True,
            },
        )
        assert blank_res.status_code == 422

        short_res = client.post(
            "/virtual-consultations/summaries",
            headers=headers,
            json={
                "language": "en",
                "summary_text": "Too short",
                "consent_granted": True,
            },
        )
        assert short_res.status_code == 422
    finally:
        app.dependency_overrides.clear()


def test_save_summary_prevents_duplicate_submissions() -> None:
    client, SessionLocal, _ = _setup_test_client()
    try:
        headers = _register_patient(client)
        payload = {
            "language": "en",
            "session_token": "VCS-IDEMPOTENT-01",
            "summary_text": "Patient reported 3 days of cough and mild fatigue. Advised hydration and clinical review.",
            "consent_granted": True,
        }

        first = client.post("/virtual-consultations/summaries", headers=headers, json=payload)
        assert first.status_code == 201
        first_id = first.json()["id"]

        retry = client.post("/virtual-consultations/summaries", headers=headers, json=payload)
        assert retry.status_code == 200
        assert retry.json()["id"] == first_id
        assert retry.json()["already_saved"] is True

        # Retry without session_token with identical summary text also prevents duplicate insert
        retry_no_token = client.post(
            "/virtual-consultations/summaries",
            headers=headers,
            json={
                "language": "en",
                "summary_text": payload["summary_text"],
                "consent_granted": True,
            },
        )
        assert retry_no_token.status_code == 200
        assert retry_no_token.json()["id"] == first_id
        assert retry_no_token.json()["already_saved"] is True

        # Reusing the same closed session token with different summary text returns 409 Conflict
        conflict = client.post(
            "/virtual-consultations/summaries",
            headers=headers,
            json={
                "language": "en",
                "session_token": "VCS-IDEMPOTENT-01",
                "summary_text": "Completely altered summary text for the same session token.",
                "consent_granted": True,
            },
        )
        assert conflict.status_code == 409

        with SessionLocal() as db:
            assert db.query(ConsultationSummary).count() == 1
            assert db.query(PatientConsent).count() == 1
            assert db.query(VirtualConsultationSession).count() == 1
    finally:
        app.dependency_overrides.clear()


def test_save_summary_missing_table_returns_actionable_503() -> None:
    client, _, engine = _setup_test_client()
    try:
        headers = _register_patient(client)
        # Simulate pre-Migration-003 database where consultation_summaries is absent
        with engine.begin() as conn:
            conn.execute(text("DROP TABLE consultation_summaries"))
            conn.execute(text("DROP TABLE virtual_consultation_sessions"))
            conn.execute(text("DROP TABLE patient_consents"))

        res = client.post(
            "/virtual-consultations/summaries",
            headers=headers,
            json={
                "language": "en",
                "session_token": "VCS-MISSING-TABLE",
                "summary_text": "Patient reported 2-day mild fever and dry cough.",
                "consent_granted": True,
            },
        )
        assert res.status_code == 503
        detail = res.json()["detail"]
        assert "consultation_summaries" in detail
        assert "003_hospital_platform_extensions.sql" in detail
    finally:
        app.dependency_overrides.clear()


def test_save_summary_database_failure_returns_503_safely() -> None:
    client, _, _ = _setup_test_client()
    try:
        headers = _register_patient(client)

        class FakeOrig:
            args = (1205, "Lock wait timeout exceeded")

        with patch.object(
            Session,
            "commit",
            side_effect=OperationalError("COMMIT", {}, FakeOrig()),
        ):
            res = client.post(
                "/virtual-consultations/summaries",
                headers=headers,
                json={
                    "language": "en",
                    "session_token": "VCS-DB-FAILURE",
                    "summary_text": "Patient reported mild fever and body ache for 2 days.",
                    "consent_granted": True,
                },
            )
        assert res.status_code == 503
        detail = res.json()["detail"]
        assert "password" not in detail.lower()
        assert "mysql+pymysql" not in detail.lower()
        assert "preserved" in detail.lower()
    finally:
        app.dependency_overrides.clear()
