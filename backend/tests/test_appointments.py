import os
from datetime import date, timedelta

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("AUTH_SECRET", "test-secret-that-is-long-enough")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.database import get_db
from backend.main import app
from backend.models import AppointmentRequest


def test_create_and_fetch_appointment_request_persists_with_masked_pii() -> None:
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    AppointmentRequest.metadata.create_all(engine)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_db():
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    try:
        client = TestClient(app)
        future_date = (date.today() + timedelta(days=5)).isoformat()
        create_resp = client.post(
            "/appointments/requests",
            json={
                "patient_name": "Ananya Krishnan",
                "contact_number": "9876543210",
                "hospital_name": "Apollo Hospitals, Greams Road",
                "hospital_city": "Chennai",
                "doctor_name": "Hospital Specialty Desk (Assigned by Hospital)",
                "specialty": "Cardiology",
                "preferred_date": future_date,
                "preferred_time": "10:30",
                "reason": "Routine cardiac follow-up",
            },
        )
        assert create_resp.status_code == 201
        created = create_resp.json()
        assert created["reference_id"].startswith("APT-")
        assert created["status"] == "Pending Confirmation"
        assert created["patient_initials"] == "A. K."
        assert created["masked_contact"] == "******3210"
        assert "9876543210" not in str(created)

        get_resp = client.get(f"/appointments/requests/{created['reference_id']}")
        assert get_resp.status_code == 200
        assert get_resp.json()["reference_id"] == created["reference_id"]
        assert get_resp.json()["status"] == "Pending Confirmation"
        assert get_resp.json()["updated_at"] is not None

        # Invalid reference format returns 422
        invalid_ref = client.get("/appointments/requests/INVALID-REF")
        assert invalid_ref.status_code == 422

        # Invalid phone rejected with 400
        bad_phone = client.post(
            "/appointments/requests",
            json={
                "patient_name": "Ananya",
                "contact_number": "1234567890",
                "hospital_name": "PSG Hospitals",
                "hospital_city": "Coimbatore",
                "doctor_name": "Desk",
                "specialty": "General Medicine",
                "preferred_date": future_date,
                "preferred_time": "10:00",
                "reason": "Checkup",
            },
        )
        assert bad_phone.status_code == 400

        # Unknown reference returns 404
        missing = client.get("/appointments/requests/APT-20261206-ABCDEF")
        assert missing.status_code == 404
    finally:
        app.dependency_overrides.clear()


def test_appointment_request_returns_503_when_database_fails() -> None:
    class FailingSession:
        def add(self, *_args, **_kwargs):
            pass

        def commit(self):
            raise OperationalError("INSERT", {}, Exception("db unreachable"))

        def rollback(self):
            pass

    def override_failing():
        yield FailingSession()

    app.dependency_overrides[get_db] = override_failing
    try:
        client = TestClient(app)
        future_date = (date.today() + timedelta(days=2)).isoformat()
        resp = client.post(
            "/appointments/requests",
            json={
                "patient_name": "Ananya Krishnan",
                "contact_number": "9876543210",
                "hospital_name": "MIOT International",
                "hospital_city": "Chennai",
                "doctor_name": "Hospital Specialty Desk",
                "specialty": "Orthopedics",
                "preferred_date": future_date,
                "preferred_time": "11:00",
                "reason": "Knee pain evaluation",
            },
        )
        assert resp.status_code == 503
    finally:
        app.dependency_overrides.clear()


def test_appointment_request_returns_actionable_503_when_mysql_table_missing() -> None:
    class MissingTableError(Exception):
        def __init__(self):
            super().__init__(1146, "Table 'ai_doctor_db.appointment_requests' doesn't exist")

    class MissingTableSession:
        def add(self, *_args, **_kwargs):
            pass

        def commit(self):
            raise OperationalError("INSERT", {}, MissingTableError())

        def rollback(self):
            pass

    def override_missing():
        yield MissingTableSession()

    app.dependency_overrides[get_db] = override_missing
    try:
        client = TestClient(app)
        future_date = (date.today() + timedelta(days=2)).isoformat()
        resp = client.post(
            "/appointments/requests",
            json={
                "patient_name": "Ananya Krishnan",
                "contact_number": "9876543210",
                "hospital_name": "MIOT International",
                "hospital_city": "Chennai",
                "doctor_name": "Hospital Specialty Desk",
                "specialty": "Orthopedics",
                "preferred_date": future_date,
                "preferred_time": "11:00",
                "reason": "Knee pain evaluation",
            },
        )
        assert resp.status_code == 503
        detail = resp.json()["detail"]
        assert "appointment_requests" in detail
        assert "002_appointment_requests.sql" in detail
        assert "9876543210" not in detail
        assert "APT-" not in detail
    finally:
        app.dependency_overrides.clear()
