import os

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("AUTH_SECRET", "test-secret-that-is-long-enough")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.database import Base, get_db
from backend.main import app
from backend.models import SystemLog


def _make_client():
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_db():
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_db
    return TestClient(app), SessionLocal


def test_patient_registration_records_isolation_and_audit_logs() -> None:
    client, SessionLocal = _make_client()
    try:
        # Unauthenticated records access is rejected with 401
        assert client.get("/records/summary").status_code == 401

        # Register Patient A
        reg_a = client.post(
            "/auth/register",
            json={
                "email": "patient.a@example.com",
                "password": "StrongPassword123",
                "first_name": "Arun",
                "last_name": "Kumar",
                "city": "Chennai",
            },
        )
        assert reg_a.status_code == 201
        token_a = reg_a.json()["access_token"]
        headers_a = {"Authorization": f"Bearer {token_a}"}

        # Duplicate email rejected with 409
        dup = client.post(
            "/auth/register",
            json={
                "email": "patient.a@example.com",
                "password": "StrongPassword123",
                "first_name": "Arun",
                "last_name": "Kumar",
            },
        )
        assert dup.status_code == 409

        # Patient A adds medical history, health record, and emergency contact
        mh = client.post(
            "/records/medical-history",
            headers=headers_a,
            json={
                "condition_name": "Type 2 Diabetes",
                "current_status": "chronic",
                "severity": "moderate",
                "notes": "Managed with diet and regular follow-up",
            },
        )
        assert mh.status_code == 201
        mh_id = mh.json()["id"]

        hr = client.post(
            "/records/health-records",
            headers=headers_a,
            json={
                "record_type": "allergy",
                "title": "Penicillin Allergy",
                "description": "Mild rash reported in 2022",
                "is_critical": True,
            },
        )
        assert hr.status_code == 201
        hr_id = hr.json()["id"]

        ec = client.post(
            "/records/emergency-contacts",
            headers=headers_a,
            json={
                "name": "Priya Kumar",
                "relationship": "Spouse",
                "phone": "9876543210",
                "is_primary": True,
            },
        )
        assert ec.status_code == 201
        ec_id = ec.json()["id"]

        # Patient A summary reflects real DB counts
        sum_a = client.get("/records/summary", headers=headers_a)
        assert sum_a.status_code == 200
        assert sum_a.json()["counts"]["medical_history"] == 1
        assert sum_a.json()["counts"]["health_records"] == 1
        assert sum_a.json()["counts"]["emergency_contacts"] == 1

        # Register Patient B and verify strict cross-patient isolation
        reg_b = client.post(
            "/auth/register",
            json={
                "email": "patient.b@example.com",
                "password": "AnotherPassword123",
                "first_name": "Meena",
                "last_name": "Devi",
            },
        )
        assert reg_b.status_code == 201
        headers_b = {"Authorization": f"Bearer {reg_b.json()['access_token']}"}

        # Patient B sees ZERO of Patient A's records
        sum_b = client.get("/records/summary", headers=headers_b)
        assert sum_b.status_code == 200
        assert sum_b.json()["counts"]["medical_history"] == 0
        assert sum_b.json()["counts"]["health_records"] == 0
        assert sum_b.json()["counts"]["emergency_contacts"] == 0

        # Patient B attempting to delete Patient A's records receives 403
        assert client.delete(f"/records/medical-history/{mh_id}", headers=headers_b).status_code == 403
        assert client.delete(f"/records/health-records/{hr_id}", headers=headers_b).status_code == 403
        assert client.delete(f"/records/emergency-contacts/{ec_id}", headers=headers_b).status_code == 403

        # Patient A can delete own record cleanly
        assert client.delete(f"/records/medical-history/{mh_id}", headers=headers_a).status_code == 204

        # Verify audit logs were written to system_logs
        with SessionLocal() as db:
            actions = {row.action for row in db.query(SystemLog).all()}
            assert "USER_REGISTERED" in actions
            assert "CREATE_MEDICAL_HISTORY" in actions
            assert "VIEW_RECORDS_SUMMARY" in actions
            assert "DELETE_MEDICAL_HISTORY" in actions
    finally:
        app.dependency_overrides.clear()
