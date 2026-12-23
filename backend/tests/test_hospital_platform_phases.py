import os
from datetime import date, timedelta

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("AUTH_SECRET", "test-secret-that-is-long-enough")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.database import Base, get_db
from backend.main import app


def _setup_test_client():
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    # Add Migration 003 role column to SQLite in-memory users table for RBAC verification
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
    return TestClient(app), engine


def test_doctor_rbac_appointment_history_consent_summary_journey_and_discharge_approval() -> None:
    client, engine = _setup_test_client()
    try:
        # Register Patient and Doctor accounts
        p_reg = client.post(
            "/auth/register",
            json={
                "email": "p1@example.com",
                "password": "Password123!",
                "first_name": "Karthik",
                "last_name": "R",
            },
        )
        assert p_reg.status_code == 201
        p_headers = {"Authorization": f"Bearer {p_reg.json()['access_token']}"}

        d_reg = client.post(
            "/auth/register",
            json={
                "email": "doc1@example.com",
                "password": "Password123!",
                "first_name": "Dr. Priya",
                "last_name": "S",
            },
        )
        assert d_reg.status_code == 201
        doc_id = d_reg.json()["user"]["id"]
        with engine.begin() as conn:
            conn.execute(text("UPDATE users SET role = 'doctor' WHERE id = :uid"), {"uid": doc_id})
        d_login = client.post("/auth/token", json={"email": "doc1@example.com", "password": "Password123!"})
        d_headers = {"Authorization": f"Bearer {d_login.json()['access_token']}"}

        # Create appointment request
        future_date = (date.today() + timedelta(days=4)).isoformat()
        apt = client.post(
            "/appointments/requests",
            json={
                "patient_name": "Karthik R",
                "contact_number": "9876543210",
                "hospital_name": "Apollo Hospitals, Greams Road",
                "hospital_city": "Chennai",
                "doctor_name": "Dr. Priya S",
                "specialty": "Cardiology",
                "preferred_date": future_date,
                "preferred_time": "11:00",
                "reason": "Routine follow-up",
            },
        )
        assert apt.status_code == 201
        ref_id = apt.json()["reference_id"]

        # Patient CANNOT access Doctor Portal or confirm appointments (403 RBAC)
        assert client.get("/doctor/appointments", headers=p_headers).status_code == 403
        assert (
            client.patch(
                f"/doctor/appointments/{ref_id}/status",
                headers=p_headers,
                json={"status": "Confirmed"},
            ).status_code
            == 403
        )

        # Doctor CAN view queue and confirm appointment, recording real status history
        q = client.get("/doctor/appointments", headers=d_headers)
        assert q.status_code == 200
        assert any(row["reference_id"] == ref_id for row in q.json())

        upd = client.patch(
            f"/doctor/appointments/{ref_id}/status",
            headers=d_headers,
            json={"status": "Confirmed", "note": "Slot verified by Cardiology desk"},
        )
        assert upd.status_code == 200
        assert upd.json()["status"] == "Confirmed"

        hist = client.get(f"/appointments/requests/{ref_id}/history")
        assert hist.status_code == 200
        assert len(hist.json()) == 1
        assert hist.json()[0]["previous_status"] == "Pending Confirmation"
        assert hist.json()[0]["new_status"] == "Confirmed"

        # AI Virtual Doctor summary REQUIRES explicit consent (400 if False)
        no_consent = client.post(
            "/virtual-consultations/summaries",
            headers=p_headers,
            json={
                "language": "ta",
                "summary_text": "Patient reported 2-day mild fever and headache.",
                "consent_granted": False,
            },
        )
        assert no_consent.status_code == 400

        with_consent = client.post(
            "/virtual-consultations/summaries",
            headers=p_headers,
            json={
                "language": "ta",
                "summary_text": "Patient reported 2-day mild fever and headache. Advised clinician follow-up.",
                "consent_granted": True,
            },
        )
        assert with_consent.status_code == 201
        assert with_consent.json()["approval_status"] == "draft"

        # Follow-up & Patient Journey reflect ONLY real DB records
        fu = client.post(
            "/follow-ups",
            headers=p_headers,
            json={"follow_up_date": future_date, "reason": "Review blood pressure log"},
        )
        assert fu.status_code == 201

        journey = client.get("/journey", headers=p_headers)
        assert journey.status_code == 200
        assert journey.json()["counts"]["follow_ups"] == 1
        assert journey.json()["counts"]["summaries"] == 1

        # Discharge summary draft requires clinician approval (patient gets 403, doctor gets 200)
        draft = client.post(
            "/discharge-summaries",
            headers=p_headers,
            json={
                "language": "en",
                "summary_text": "DRAFT discharge explanation preserving Metformin 500mg BD.",
                "follow_up_instructions": "OPD review in 14 days",
            },
        )
        assert draft.status_code == 201
        draft_id = draft.json()["id"]
        assert draft.json()["approval_status"] == "draft"

        assert client.patch(f"/discharge-summaries/{draft_id}/approve", headers=p_headers).status_code == 403
        approved = client.patch(f"/discharge-summaries/{draft_id}/approve", headers=d_headers)
        assert approved.status_code == 200
        assert approved.json()["approval_status"] == "clinician_approved"
    finally:
        app.dependency_overrides.clear()
