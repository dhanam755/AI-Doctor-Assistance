import os
from datetime import date, datetime

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("AUTH_SECRET", "test-secret-that-is-long-enough")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from backend.database import Base, get_db
from backend.main import app
from backend.models import Prescription, User


def test_health_endpoint() -> None:
    response = TestClient(app).get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "prescription-api"}


def test_database_health_handles_reachable_and_unreachable_states() -> None:
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    def override_ok():
        with Session(engine) as db:
            yield db

    app.dependency_overrides[get_db] = override_ok
    try:
        ok_response = TestClient(app).get("/health/database")
        assert ok_response.status_code == 200
        assert ok_response.json() == {"status": "ok", "database": "reachable"}
    finally:
        app.dependency_overrides.clear()

    class FailingSession:
        def execute(self, *_args, **_kwargs):
            raise OperationalError("SELECT 1", {}, Exception("connection refused"))

    def override_fail():
        yield FailingSession()

    app.dependency_overrides[get_db] = override_fail
    try:
        fail_response = TestClient(app).get("/health/database")
        assert fail_response.status_code == 503
        assert fail_response.json() == {"status": "error", "database": "unreachable"}
    finally:
        app.dependency_overrides.clear()


def test_user_and_prescription_orm_models_match_existing_schema() -> None:
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as db:
        user = User(
            email="rx-test@example.com",
            password_hash="hashed",
            first_name="Test",
            last_name="User",
        )
        db.add(user)
        db.flush()

        now = datetime(2026, 12, 6, 12, 0, 0)
        prescription = Prescription(
            user_id=user.id,
            prescription_date=date(2026, 12, 6),
            medicines='[{"name":"Paracetamol"}]',
            status="active",
            refills_allowed=0,
            created_at=now,
            updated_at=now,
            ocr_text="Tab. Paracetamol 500mg",
            user_verification_status="pending",
            doctor_verification_status="not_requested",
        )
        db.add(prescription)
        db.commit()

        loaded = db.query(Prescription).filter(Prescription.user_id == user.id).one()
        assert loaded.ocr_text == "Tab. Paracetamol 500mg"
        assert loaded.user_verification_status == "pending"
        assert loaded.doctor_verification_status == "not_requested"


def test_auth_token_returns_503_when_database_is_unavailable() -> None:
    class FailingSession:
        def query(self, *_args, **_kwargs):
            raise OperationalError("SELECT", {}, Exception("db down"))

    def override_failing_db():
        yield FailingSession()

    app.dependency_overrides[get_db] = override_failing_db
    try:
        client = TestClient(app)
        response = client.post(
            "/auth/token",
            json={"email": "patient@example.com", "password": "secret"},
        )
        assert response.status_code == 503
        assert response.json()["detail"] == "Database temporarily unavailable"
    finally:
        app.dependency_overrides.clear()
