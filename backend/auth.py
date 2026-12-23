from datetime import UTC, datetime, timedelta
from typing import Annotated, Callable

import jwt
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from werkzeug.security import check_password_hash, generate_password_hash

from .config import get_settings
from .database import get_db
from .models import SystemLog, User

bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    return generate_password_hash(password)


def create_access_token(user_id: int, role: str = "patient") -> tuple[str, datetime]:
    settings = get_settings()
    expires_at = datetime.now(UTC) + timedelta(minutes=settings.auth_token_minutes)
    payload = {"sub": str(user_id), "role": role, "exp": expires_at}
    return jwt.encode(payload, settings.auth_secret, algorithm=settings.auth_algorithm), expires_at


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    user = db.query(User).filter(User.email == email.strip().lower()).one_or_none()
    if user is None or not check_password_hash(user.password_hash, password):
        return None
    return user


_USERS_ROLE_COLUMN_BY_ENGINE: dict[int, bool] = {}


def get_user_role(db: Session, user_id: int) -> str:
    """Safely read users.role when Migration 003 is applied; default to 'patient' otherwise."""
    bind_key = id(db.get_bind())
    if _USERS_ROLE_COLUMN_BY_ENGINE.get(bind_key) is False:
        return "patient"
    try:
        val = db.execute(
            text("SELECT role FROM users WHERE id = :uid"),
            {"uid": user_id},
        ).scalar_one_or_none()
        _USERS_ROLE_COLUMN_BY_ENGINE[bind_key] = True
        if isinstance(val, str) and val in ("patient", "doctor", "admin"):
            return val
    except SQLAlchemyError:
        db.rollback()
        _USERS_ROLE_COLUMN_BY_ENGINE[bind_key] = False
    return "patient"


def write_audit_log(
    db: Session,
    *,
    user_id: int | None,
    action: str,
    entity_type: str | None = None,
    entity_id: int | None = None,
    details: str | None = None,
    request: Request | None = None,
) -> None:
    """Write a non-sensitive audit entry to system_logs without leaking PII or failing primary requests."""
    try:
        ip = None
        ua = None
        if request is not None:
            forwarded = request.headers.get("x-forwarded-for")
            ip = (forwarded.split(",")[0].strip() if forwarded else (request.client.host if request.client else None))
            if ip:
                ip = ip[:45]
            raw_ua = request.headers.get("user-agent")
            if raw_ua:
                ua = raw_ua[:255]

        entry = SystemLog(
            user_id=user_id,
            action=action[:100],
            entity_type=entity_type[:50] if entity_type else None,
            entity_id=entity_id,
            details=details[:500] if details else None,
            ip_address=ip,
            user_agent=ua,
            created_at=datetime.now(UTC).replace(tzinfo=None),
        )
        db.add(entry)
        db.commit()
    except SQLAlchemyError:
        db.rollback()


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    if credentials is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")

    try:
        settings = get_settings()
        payload = jwt.decode(
            credentials.credentials,
            settings.auth_secret,
            algorithms=[settings.auth_algorithm],
        )
        user_id = int(payload["sub"])
    except (jwt.InvalidTokenError, KeyError, TypeError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token",
        ) from error

    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


def require_roles(*allowed_roles: str) -> Callable:
    def _checker(
        user: Annotated[User, Depends(get_current_user)],
        db: Annotated[Session, Depends(get_db)],
    ) -> User:
        role = get_user_role(db, user.id)
        if role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions for this action",
            )
        return user

    return _checker
