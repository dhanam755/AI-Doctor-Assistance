from __future__ import annotations

import hashlib
import logging
import secrets
from dataclasses import dataclass
from pathlib import Path

logger = logging.getLogger("ai_doctor.prescription_storage")

MAX_PRESCRIPTION_FILE_BYTES = 10 * 1024 * 1024  # 10 MB

ALLOWED_PRESCRIPTION_MIME_TYPES: dict[str, str] = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "application/pdf": ".pdf",
}

PRESCRIPTION_STORAGE_ROOT = (
    Path(__file__).resolve().parent / "private_uploads" / "prescriptions"
).resolve()


@dataclass(frozen=True)
class StoredPrescriptionFile:
    relative_path: str
    sha256: str
    mime_type: str
    size_bytes: int


def validate_magic_bytes(content: bytes, mime_type: str) -> bool:
    if mime_type in ("image/jpeg", "image/jpg"):
        return content.startswith(b"\xff\xd8\xff")
    if mime_type == "image/png":
        return content.startswith(b"\x89PNG\r\n\x1a\n")
    if mime_type == "image/webp":
        return len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP"
    if mime_type == "application/pdf":
        return content.startswith(b"%PDF-")
    return False


def save_prescription_file(
    *,
    user_id: int,
    content: bytes,
    mime_type: str,
) -> StoredPrescriptionFile:
    normalized_mime = (mime_type or "").split(";")[0].strip().lower()
    if normalized_mime not in ALLOWED_PRESCRIPTION_MIME_TYPES:
        raise ValueError("Unsupported file type. Only JPG, PNG, WebP, and PDF files are allowed.")

    size_bytes = len(content)
    if size_bytes == 0:
        raise ValueError("Uploaded file is empty.")
    if size_bytes > MAX_PRESCRIPTION_FILE_BYTES:
        raise ValueError("File exceeds the 10 MB maximum upload limit.")

    if not validate_magic_bytes(content, normalized_mime):
        raise ValueError("File content does not match its declared image or PDF format.")

    sha256_hex = hashlib.sha256(content).hexdigest()
    ext = ALLOWED_PRESCRIPTION_MIME_TYPES[normalized_mime]
    user_dir = (PRESCRIPTION_STORAGE_ROOT / str(int(user_id))).resolve()
    if not user_dir.is_relative_to(PRESCRIPTION_STORAGE_ROOT):
        raise ValueError("Invalid storage destination.")
    user_dir.mkdir(parents=True, exist_ok=True)

    filename = f"rx_{secrets.token_hex(12)}{ext}"
    full_path = (user_dir / filename).resolve()
    if not full_path.is_relative_to(user_dir):
        raise ValueError("Invalid filename.")

    full_path.write_bytes(content)
    rel_path = full_path.relative_to(PRESCRIPTION_STORAGE_ROOT).as_posix()
    return StoredPrescriptionFile(
        relative_path=rel_path,
        sha256=sha256_hex,
        mime_type="image/jpeg" if normalized_mime == "image/jpg" else normalized_mime,
        size_bytes=size_bytes,
    )


def resolve_stored_prescription_path(relative_path: str | None) -> Path | None:
    if not relative_path:
        return None
    candidate = (PRESCRIPTION_STORAGE_ROOT / relative_path).resolve()
    if not candidate.is_relative_to(PRESCRIPTION_STORAGE_ROOT):
        return None
    return candidate


def delete_stored_prescription_file(relative_path: str | None) -> bool:
    target = resolve_stored_prescription_path(relative_path)
    if target is None or not target.exists():
        return False
    try:
        target.unlink()
        return True
    except OSError as exc:
        logger.warning("Failed to remove stored prescription file: %s", type(exc).__name__)
        return False
