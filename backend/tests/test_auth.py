import os
from datetime import UTC, datetime, timedelta

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ.setdefault("AUTH_SECRET", "test-secret-that-is-long-enough")

import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from werkzeug.security import generate_password_hash

from backend.auth import create_access_token
from backend.auth import authenticate_user, get_current_user
from backend.config import get_settings
from backend.models import User


def test_access_token_contains_user_and_expiry() -> None:
    token, expires_at = create_access_token(42)

    assert token
    assert expires_at > datetime.now(UTC)
    assert expires_at < datetime.now(UTC) + timedelta(minutes=get_settings().auth_token_minutes + 1)


def test_authenticate_user_verifies_existing_werkzeug_hash() -> None:
    engine = create_engine("sqlite+pysqlite:///:memory:")
    User.metadata.create_all(engine)

    with Session(engine) as db:
        user = User(
            email="patient@example.com",
            password_hash=generate_password_hash("correct-password"),
            first_name="Test",
            last_name="Patient",
        )
        db.add(user)
        db.commit()

        assert authenticate_user(db, "patient@example.com", "correct-password") is not None
        assert authenticate_user(db, "patient@example.com", "wrong-password") is None


def test_expired_or_malformed_token_is_rejected() -> None:
    credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials="not-a-jwt")
    engine = create_engine("sqlite+pysqlite:///:memory:")

    with Session(engine) as db, pytest.raises(HTTPException) as error:
        get_current_user(credentials, db)

    assert error.value.status_code == 401


def test_settings_rejects_placeholder_auth_secret() -> None:
    from pydantic import ValidationError
    from backend.config import Settings

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            database_url="sqlite+pysqlite:///:memory:",
            auth_secret="your-secret-key-here",
        )
