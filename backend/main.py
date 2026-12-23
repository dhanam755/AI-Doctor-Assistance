from datetime import UTC, date, datetime
import logging
import re
import secrets
from typing import Annotated

from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from .auth import (
    authenticate_user,
    create_access_token,
    get_current_user,
    get_user_role,
    hash_password,
    require_roles,
    write_audit_log,
)
from .config import get_settings
from .database import get_db
from .models import (
    AppointmentRequest,
    AppointmentStatusHistory,
    Consultation,
    ConsultationSummary,
    EmergencyContact,
    FollowUpRecord,
    HealthRecord,
    MedicalHistory,
    PatientConsent,
    Prescription,
    User,
    VirtualConsultationSession,
)
from .schemas import (
    AppointmentRequestCreate,
    AppointmentRequestPublicResponse,
    AppointmentStatusHistoryItem,
    AppointmentStatusUpdateRequest,
    ConsultationItemResponse,
    ConsultationSummaryResponse,
    DischargeDraftCreateRequest,
    EmergencyContactCreate,
    EmergencyContactResponse,
    FollowUpCreateRequest,
    FollowUpResponse,
    HealthRecordCreate,
    HealthRecordResponse,
    LoginRequest,
    MedicalHistoryCreate,
    MedicalHistoryResponse,
    PatientDashboardSummaryResponse,
    PatientJourneyResponse,
    PrescriptionResponse,
    ProfileUpdateRequest,
    RegisterRequest,
    TokenResponse,
    TTSRequest,
    UserProfileResponse,
    VirtualSummarySaveRequest,
)
from .directory_providers import (
    AbdmHfrProvider,
    GooglePlacesHospitalProvider,
    OSM_ATTRIBUTION,
    OSM_COPYRIGHT_URL,
    OsmNominatimPhotonProvider,
    OverpassDirectoryProvider,
    TAMIL_NADU_DISTRICTS,
    TAMIL_NADU_DISTRICT_BBOXES,
    canonical_district_name,
    deduplicate_hospitals,
    deduplicate_pharmacies,
    nearest_tn_district,
    query_registered_doctors,
    query_verified_db_hospitals,
    resolve_tn_location_query,
    split_bbox_into_overlapping_tiles,
)
from .medicine_service import (
    INDIA_TO_STANDARD_SALT_MAP,
    _fetch_rxnorm_suggestions,
    query_mysql_medicines,
    search_medicines_comprehensive,
)
from .pharmacy_service import (
    AVAILABILITY_UNVERIFIED_LABEL,
    query_live_medicine_inventory,
    query_registered_pharmacies,
)
from .prescription_storage import (
    delete_stored_prescription_file,
    resolve_stored_prescription_path,
    save_prescription_file,
)
from .tts import TTSUnavailableError, synthesize_speech

settings = get_settings()
logger = logging.getLogger("ai_doctor.backend")
allowed_origins = [
    origin.strip() for origin in settings.frontend_origin.split(",") if origin.strip()
]
app = FastAPI(title="AI Doctor Prescription API", version="1.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins or ["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _to_user_profile(db: Session, user: User) -> UserProfileResponse:
    return UserProfileResponse(
        id=user.id,
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
        role=get_user_role(db, user.id),
        age=user.age,
        gender=user.gender,
        phone=user.phone,
        city=user.city,
        state=user.state,
        blood_group=user.blood_group,
        emergency_contact=user.emergency_contact,
    )


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "prescription-api"}


@app.get("/health/database", response_model=None)
def database_health(
    db: Annotated[Session, Depends(get_db)],
) -> dict[str, str] | JSONResponse:
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ok", "database": "reachable"}
    except SQLAlchemyError:
        return JSONResponse(
            status_code=503,
            content={"status": "error", "database": "unreachable"},
        )


@app.post("/auth/register", response_model=TokenResponse, status_code=201)
def register_user(
    payload: RegisterRequest,
    request: Request,
    db: Annotated[Session, Depends(get_db)],
) -> TokenResponse:
    email = payload.email.strip().lower()
    if not EMAIL_REGEX.match(email):
        raise HTTPException(status_code=422, detail="Please enter a valid email address")

    try:
        existing = db.query(User).filter(User.email == email).one_or_none()
        if existing is not None:
            raise HTTPException(status_code=409, detail="An account with this email already exists")

        now = datetime.now(UTC).replace(tzinfo=None)
        user = User(
            email=email,
            password_hash=hash_password(payload.password),
            first_name=payload.first_name.strip(),
            last_name=payload.last_name.strip(),
            phone=payload.phone.strip() if payload.phone else None,
            city=payload.city.strip() if payload.city else None,
            state=payload.state.strip() if payload.state else None,
            created_at=now,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    except HTTPException:
        raise
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="An account with this email already exists") from exc
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail="Database temporarily unavailable") from exc

    role = get_user_role(db, user.id)
    token, expires_at = create_access_token(user.id, role=role)
    write_audit_log(
        db,
        user_id=user.id,
        action="USER_REGISTERED",
        entity_type="user",
        entity_id=user.id,
        details=f"role={role}",
        request=request,
    )
    return TokenResponse(
        access_token=token,
        expires_at=expires_at,
        user=_to_user_profile(db, user),
    )


@app.post("/auth/token", response_model=TokenResponse)
def issue_token(
    payload: LoginRequest,
    request: Request,
    db: Annotated[Session, Depends(get_db)],
) -> TokenResponse:
    try:
        user = authenticate_user(db, payload.email, payload.password)
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="Database temporarily unavailable") from exc
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    role = get_user_role(db, user.id)
    token, expires_at = create_access_token(user.id, role=role)
    write_audit_log(
        db,
        user_id=user.id,
        action="USER_LOGIN",
        entity_type="user",
        entity_id=user.id,
        request=request,
    )
    return TokenResponse(
        access_token=token,
        expires_at=expires_at,
        user=_to_user_profile(db, user),
    )


@app.get("/auth/me", response_model=UserProfileResponse)
def current_user(
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> UserProfileResponse:
    return _to_user_profile(db, user)


@app.put("/auth/profile", response_model=UserProfileResponse)
def update_profile(
    payload: ProfileUpdateRequest,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> UserProfileResponse:
    if payload.first_name is not None:
        user.first_name = payload.first_name.strip()
    if payload.last_name is not None:
        user.last_name = payload.last_name.strip()
    if payload.age is not None:
        user.age = payload.age
    if payload.gender is not None:
        user.gender = payload.gender
    if payload.phone is not None:
        user.phone = payload.phone.strip() or None
    if payload.city is not None:
        user.city = payload.city.strip() or None
    if payload.state is not None:
        user.state = payload.state.strip() or None
    if payload.blood_group is not None:
        user.blood_group = payload.blood_group.strip().upper()[:5] or None
    if payload.emergency_contact is not None:
        user.emergency_contact = payload.emergency_contact.strip() or None

    try:
        db.commit()
        db.refresh(user)
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail="Database temporarily unavailable") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="PROFILE_UPDATED",
        entity_type="user",
        entity_id=user.id,
        request=request,
    )
    return _to_user_profile(db, user)


# ---------------------------------------------------------------------------
# Patient Medical Records & Dashboard Summary (Strict Patient-Owner Isolation)
# ---------------------------------------------------------------------------


def _to_medical_history_resp(item: MedicalHistory) -> MedicalHistoryResponse:
    return MedicalHistoryResponse(
        id=item.id,
        condition_name=item.condition_name,
        diagnosed_date=item.diagnosed_date,
        current_status=item.current_status,
        severity=item.severity,
        notes=item.notes,
        doctor_name=item.doctor_name,
        hospital_name=item.hospital_name,
        created_at=item.created_at,
    )


def _to_health_record_resp(item: HealthRecord) -> HealthRecordResponse:
    return HealthRecordResponse(
        id=item.id,
        record_type=item.record_type,
        title=item.title,
        description=item.description,
        record_date=item.record_date,
        doctor_name=item.doctor_name,
        hospital_name=item.hospital_name,
        tags=item.tags,
        is_critical=bool(item.is_critical),
        created_at=item.created_at,
    )


def _to_emergency_contact_resp(item: EmergencyContact) -> EmergencyContactResponse:
    return EmergencyContactResponse(
        id=item.id,
        name=item.name,
        relationship=item.relationship,
        phone=item.phone,
        email=item.email,
        is_primary=bool(item.is_primary),
    )


def _to_prescription_resp(item: Prescription) -> PrescriptionResponse:
    return PrescriptionResponse(
        id=item.id,
        user_id=item.user_id,
        prescription_date=item.prescription_date,
        medicines=item.medicines,
        dosage_instructions=item.dosage_instructions,
        duration_days=item.duration_days,
        status=item.status,
        ocr_text=item.ocr_text,
        user_verification_status=item.user_verification_status,
        doctor_verification_status=item.doctor_verification_status,
        created_at=item.created_at,
    )


def _to_consultation_resp(item: Consultation) -> ConsultationItemResponse:
    return ConsultationItemResponse(
        id=item.id,
        symptoms=item.symptoms,
        diagnosis=item.diagnosis,
        recommendations=item.recommendations,
        consultation_type=item.consultation_type,
        status=item.status,
        follow_up_date=item.follow_up_date,
        created_at=item.created_at,
    )


@app.get("/records/summary", response_model=PatientDashboardSummaryResponse)
def get_patient_dashboard_summary(
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> PatientDashboardSummaryResponse:
    try:
        history_items = (
            db.query(MedicalHistory)
            .filter(MedicalHistory.user_id == user.id)
            .order_by(MedicalHistory.id.desc())
            .all()
        )
        health_items = (
            db.query(HealthRecord)
            .filter(HealthRecord.user_id == user.id)
            .order_by(HealthRecord.id.desc())
            .all()
        )
        contacts = (
            db.query(EmergencyContact)
            .filter(EmergencyContact.user_id == user.id)
            .order_by(EmergencyContact.is_primary.desc(), EmergencyContact.id.desc())
            .all()
        )
        prescriptions = (
            db.query(Prescription)
            .filter(Prescription.user_id == user.id)
            .order_by(Prescription.id.desc())
            .all()
        )
        consultations = (
            db.query(Consultation)
            .filter(Consultation.user_id == user.id)
            .order_by(Consultation.id.desc())
            .all()
        )
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="Database temporarily unavailable") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="VIEW_RECORDS_SUMMARY",
        entity_type="patient_records",
        entity_id=user.id,
        request=request,
    )

    return PatientDashboardSummaryResponse(
        profile=_to_user_profile(db, user),
        counts={
            "medical_history": len(history_items),
            "health_records": len(health_items),
            "emergency_contacts": len(contacts),
            "prescriptions": len(prescriptions),
            "consultations": len(consultations),
        },
        recent_medical_history=[_to_medical_history_resp(i) for i in history_items[:10]],
        recent_health_records=[_to_health_record_resp(i) for i in health_items[:10]],
        emergency_contacts=[_to_emergency_contact_resp(i) for i in contacts[:10]],
        recent_prescriptions=[_to_prescription_resp(i) for i in prescriptions[:10]],
        recent_consultations=[_to_consultation_resp(i) for i in consultations[:10]],
    )


@app.get("/records/medical-history", response_model=list[MedicalHistoryResponse])
def list_medical_history(
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> list[MedicalHistoryResponse]:
    items = (
        db.query(MedicalHistory)
        .filter(MedicalHistory.user_id == user.id)
        .order_by(MedicalHistory.id.desc())
        .all()
    )
    return [_to_medical_history_resp(i) for i in items]


@app.post("/records/medical-history", response_model=MedicalHistoryResponse, status_code=201)
def create_medical_history(
    payload: MedicalHistoryCreate,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> MedicalHistoryResponse:
    now = datetime.now(UTC).replace(tzinfo=None)
    item = MedicalHistory(
        user_id=user.id,
        condition_name=payload.condition_name.strip(),
        diagnosed_date=payload.diagnosed_date,
        current_status=payload.current_status,
        severity=payload.severity,
        notes=payload.notes.strip() if payload.notes else None,
        doctor_name=payload.doctor_name.strip() if payload.doctor_name else None,
        hospital_name=payload.hospital_name.strip() if payload.hospital_name else None,
        created_at=now,
        updated_at=now,
    )
    try:
        db.add(item)
        db.commit()
        db.refresh(item)
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail="Database temporarily unavailable") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="CREATE_MEDICAL_HISTORY",
        entity_type="medical_history",
        entity_id=item.id,
        request=request,
    )
    return _to_medical_history_resp(item)


@app.delete("/records/medical-history/{record_id}", status_code=204)
def delete_medical_history(
    record_id: int,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> None:
    item = db.get(MedicalHistory, record_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Medical history entry not found")
    if item.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied to another patient's record")
    db.delete(item)
    db.commit()
    write_audit_log(
        db,
        user_id=user.id,
        action="DELETE_MEDICAL_HISTORY",
        entity_type="medical_history",
        entity_id=record_id,
        request=request,
    )


@app.get("/records/health-records", response_model=list[HealthRecordResponse])
def list_health_records(
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> list[HealthRecordResponse]:
    items = (
        db.query(HealthRecord)
        .filter(HealthRecord.user_id == user.id)
        .order_by(HealthRecord.id.desc())
        .all()
    )
    return [_to_health_record_resp(i) for i in items]


@app.post("/records/health-records", response_model=HealthRecordResponse, status_code=201)
def create_health_record(
    payload: HealthRecordCreate,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> HealthRecordResponse:
    now = datetime.now(UTC).replace(tzinfo=None)
    item = HealthRecord(
        user_id=user.id,
        record_type=payload.record_type,
        title=payload.title.strip(),
        description=payload.description.strip() if payload.description else None,
        record_date=payload.record_date,
        doctor_name=payload.doctor_name.strip() if payload.doctor_name else None,
        hospital_name=payload.hospital_name.strip() if payload.hospital_name else None,
        tags=payload.tags.strip() if payload.tags else None,
        is_critical=1 if payload.is_critical else 0,
        created_at=now,
        updated_at=now,
    )
    try:
        db.add(item)
        db.commit()
        db.refresh(item)
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail="Database temporarily unavailable") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="CREATE_HEALTH_RECORD",
        entity_type="health_record",
        entity_id=item.id,
        request=request,
    )
    return _to_health_record_resp(item)


@app.delete("/records/health-records/{record_id}", status_code=204)
def delete_health_record(
    record_id: int,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> None:
    item = db.get(HealthRecord, record_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Health record not found")
    if item.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied to another patient's record")
    db.delete(item)
    db.commit()
    write_audit_log(
        db,
        user_id=user.id,
        action="DELETE_HEALTH_RECORD",
        entity_type="health_record",
        entity_id=record_id,
        request=request,
    )


@app.get("/records/emergency-contacts", response_model=list[EmergencyContactResponse])
def list_emergency_contacts(
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> list[EmergencyContactResponse]:
    items = (
        db.query(EmergencyContact)
        .filter(EmergencyContact.user_id == user.id)
        .order_by(EmergencyContact.is_primary.desc(), EmergencyContact.id.desc())
        .all()
    )
    return [_to_emergency_contact_resp(i) for i in items]


@app.post("/records/emergency-contacts", response_model=EmergencyContactResponse, status_code=201)
def create_emergency_contact(
    payload: EmergencyContactCreate,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> EmergencyContactResponse:
    now = datetime.now(UTC).replace(tzinfo=None)
    item = EmergencyContact(
        user_id=user.id,
        name=payload.name.strip(),
        relationship=payload.relationship.strip() if payload.relationship else None,
        phone=payload.phone.strip(),
        email=payload.email.strip() if payload.email else None,
        is_primary=1 if payload.is_primary else 0,
        created_at=now,
        updated_at=now,
    )
    try:
        db.add(item)
        db.commit()
        db.refresh(item)
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail="Database temporarily unavailable") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="CREATE_EMERGENCY_CONTACT",
        entity_type="emergency_contact",
        entity_id=item.id,
        request=request,
    )
    return _to_emergency_contact_resp(item)


@app.delete("/records/emergency-contacts/{contact_id}", status_code=204)
def delete_emergency_contact(
    contact_id: int,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> None:
    item = db.get(EmergencyContact, contact_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Emergency contact not found")
    if item.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied to another patient's record")
    db.delete(item)
    db.commit()
    write_audit_log(
        db,
        user_id=user.id,
        action="DELETE_EMERGENCY_CONTACT",
        entity_type="emergency_contact",
        entity_id=contact_id,
        request=request,
    )


# ---------------------------------------------------------------------------
# Appointment Requests (Existing Verified Endpoints Preserved)
# ---------------------------------------------------------------------------


def _mask_contact(raw: str) -> str:
    digits = re.sub(r"\D", "", raw)
    if len(digits) < 4:
        return "****"
    return f"{'*' * max(4, len(digits) - 4)}{digits[-4:]}"


def _initials(name: str) -> str:
    parts = [p[0].upper() for p in name.strip().split() if p]
    return ". ".join(parts[:3]) + "." if parts else "P."


def _extract_mysql_error_code(exc: SQLAlchemyError) -> int | None:
    orig = getattr(exc, "orig", None)
    args = getattr(orig, "args", None)
    if args and isinstance(args[0], int):
        return args[0]
    return None


def _appointment_db_error_detail(exc: SQLAlchemyError) -> str:
    code = _extract_mysql_error_code(exc)
    logger.error("Appointment database operation failed (mysql_code=%s, type=%s)", code, type(exc).__name__)
    if code == 1146:
        return (
            "The appointment_requests table is not present in ai_doctor_db yet. "
            "Run database/migrations/002_appointment_requests.sql in MySQL Workbench."
        )
    if code == 1142:
        return "Database user lacks INSERT/SELECT permission on appointment_requests."
    return "Appointment database is temporarily unavailable. Please try again shortly."


def _to_public_appointment(record: AppointmentRequest) -> AppointmentRequestPublicResponse:
    return AppointmentRequestPublicResponse(
        reference_id=record.reference_id,
        patient_initials=_initials(record.patient_name),
        masked_contact=_mask_contact(record.contact_number),
        hospital_name=record.hospital_name,
        hospital_city=record.hospital_city,
        doctor_name=record.doctor_name,
        specialty=record.specialty,
        preferred_date=record.preferred_date,
        preferred_time=record.preferred_time,
        status=record.status,
        created_at=record.created_at,
        updated_at=record.updated_at,
    )


@app.post(
    "/appointments/requests",
    response_model=AppointmentRequestPublicResponse,
    status_code=201,
)
def create_appointment_request(
    payload: AppointmentRequestCreate,
    db: Annotated[Session, Depends(get_db)],
) -> AppointmentRequestPublicResponse:
    digits = re.sub(r"\D", "", payload.contact_number)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    if len(digits) != 10 or digits[0] not in "6789":
        raise HTTPException(status_code=400, detail="Invalid 10-digit Indian mobile number")

    if payload.preferred_date < date.today():
        raise HTTPException(status_code=400, detail="Preferred appointment date cannot be in the past")

    now = datetime.now(UTC).replace(tzinfo=None)
    reference_id = f"APT-{now.strftime('%Y%m%d')}-{secrets.token_hex(3).upper()}"

    record = AppointmentRequest(
        reference_id=reference_id,
        patient_name=payload.patient_name.strip(),
        contact_number=digits,
        hospital_name=payload.hospital_name.strip(),
        hospital_city=payload.hospital_city.strip(),
        doctor_name=payload.doctor_name.strip(),
        specialty=payload.specialty.strip(),
        preferred_date=payload.preferred_date,
        preferred_time=payload.preferred_time.strip(),
        reason=payload.reason.strip(),
        status="Pending Confirmation",
        created_at=now,
        updated_at=now,
    )

    try:
        db.add(record)
        db.commit()
        db.refresh(record)
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=503,
            detail=_appointment_db_error_detail(exc),
        ) from exc

    return _to_public_appointment(record)


@app.get(
    "/appointments/requests/{reference_id}",
    response_model=AppointmentRequestPublicResponse,
)
def get_appointment_request(
    reference_id: str,
    db: Annotated[Session, Depends(get_db)],
) -> AppointmentRequestPublicResponse:
    cleaned = reference_id.strip().upper()
    if not re.fullmatch(r"APT-\d{8}-[A-F0-9]{6}", cleaned):
        raise HTTPException(
            status_code=422,
            detail="Invalid appointment reference ID format. Expected format: APT-YYYYMMDD-XXXXXX.",
        )

    try:
        record = (
            db.query(AppointmentRequest)
            .filter(AppointmentRequest.reference_id == cleaned)
            .first()
        )
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=503,
            detail=_appointment_db_error_detail(exc),
        ) from exc

    if record is None:
        raise HTTPException(status_code=404, detail="Appointment request not found")

    return _to_public_appointment(record)


# ---------------------------------------------------------------------------
# Phase 4: Appointment History, Patient Cancel & Doctor Portal (RBAC)
# ---------------------------------------------------------------------------


def _migration_003_error(exc: SQLAlchemyError, table_hint: str) -> HTTPException:
    code = _extract_mysql_error_code(exc)
    orig = getattr(exc, "orig", None)
    orig_msg = str(orig or "").lower()
    logger.error("Migration 003 table operation failed (table=%s, mysql_code=%s)", table_hint, code)
    if code == 1146 or "doesn't exist" in orig_msg or "no such table" in orig_msg:
        return HTTPException(
            status_code=503,
            detail=(
                f"Table '{table_hint}' is not present in ai_doctor_db yet. "
                "Execute database/migrations/003_hospital_platform_extensions.sql in MySQL Workbench."
            ),
        )
    if code == 1142:
        return HTTPException(
            status_code=503,
            detail=f"Database user lacks permission for table '{table_hint}'.",
        )
    return HTTPException(
        status_code=503,
        detail="Unable to save consultation record right now due to a database error. Your text has been preserved; please retry shortly.",
    )


@app.get(
    "/appointments/requests/{reference_id}/history",
    response_model=list[AppointmentStatusHistoryItem],
)
def get_appointment_status_history(
    reference_id: str,
    db: Annotated[Session, Depends(get_db)],
) -> list[AppointmentStatusHistoryItem]:
    cleaned = reference_id.strip().upper()
    if not re.fullmatch(r"APT-\d{8}-[A-F0-9]{6}", cleaned):
        raise HTTPException(status_code=422, detail="Invalid appointment reference ID format")

    record = (
        db.query(AppointmentRequest)
        .filter(AppointmentRequest.reference_id == cleaned)
        .first()
    )
    if record is None:
        raise HTTPException(status_code=404, detail="Appointment request not found")

    try:
        items = (
            db.query(AppointmentStatusHistory)
            .filter(AppointmentStatusHistory.appointment_request_id == record.id)
            .order_by(AppointmentStatusHistory.changed_at.desc(), AppointmentStatusHistory.id.desc())
            .all()
        )
    except SQLAlchemyError:
        # If Migration 003 hasn't been executed yet, return empty history honestly without inventing events
        db.rollback()
        return []

    return [
        AppointmentStatusHistoryItem(
            id=h.id,
            previous_status=h.previous_status,
            new_status=h.new_status,
            change_note=h.change_note,
            changed_at=h.changed_at,
        )
        for h in items
    ]


@app.post(
    "/appointments/requests/{reference_id}/cancel",
    response_model=AppointmentRequestPublicResponse,
)
def cancel_appointment_request(
    reference_id: str,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> AppointmentRequestPublicResponse:
    cleaned = reference_id.strip().upper()
    record = (
        db.query(AppointmentRequest)
        .filter(AppointmentRequest.reference_id == cleaned)
        .first()
    )
    if record is None:
        raise HTTPException(status_code=404, detail="Appointment request not found")
    if record.status in ("Completed", "Rejected", "Cancelled"):
        raise HTTPException(
            status_code=400,
            detail=f"Cannot cancel an appointment with status '{record.status}'",
        )

    prev_status = record.status
    now = datetime.now(UTC).replace(tzinfo=None)
    record.status = "Cancelled"
    record.updated_at = now
    try:
        db.commit()
        db.refresh(record)
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail=_appointment_db_error_detail(exc)) from exc

    try:
        db.add(
            AppointmentStatusHistory(
                appointment_request_id=record.id,
                previous_status=prev_status,
                new_status="Cancelled",
                changed_by_user_id=user.id,
                change_note="Cancelled by authenticated user",
                changed_at=now,
            )
        )
        db.commit()
    except SQLAlchemyError:
        db.rollback()

    write_audit_log(
        db,
        user_id=user.id,
        action="APPOINTMENT_CANCELLED",
        entity_type="appointment_request",
        entity_id=record.id,
        details=f"ref={record.reference_id}",
        request=request,
    )
    return _to_public_appointment(record)


@app.get(
    "/doctor/appointments",
    response_model=list[AppointmentRequestPublicResponse],
)
def doctor_list_appointments(
    doctor_user: Annotated[User, Depends(require_roles("doctor", "admin"))],
    db: Annotated[Session, Depends(get_db)],
) -> list[AppointmentRequestPublicResponse]:
    del doctor_user
    try:
        rows = (
            db.query(AppointmentRequest)
            .order_by(AppointmentRequest.created_at.desc())
            .limit(50)
            .all()
        )
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail=_appointment_db_error_detail(exc)) from exc
    return [_to_public_appointment(r) for r in rows]


@app.patch(
    "/doctor/appointments/{reference_id}/status",
    response_model=AppointmentRequestPublicResponse,
)
def doctor_update_appointment_status(
    reference_id: str,
    payload: AppointmentStatusUpdateRequest,
    request: Request,
    doctor_user: Annotated[User, Depends(require_roles("doctor", "admin"))],
    db: Annotated[Session, Depends(get_db)],
) -> AppointmentRequestPublicResponse:
    cleaned = reference_id.strip().upper()
    record = (
        db.query(AppointmentRequest)
        .filter(AppointmentRequest.reference_id == cleaned)
        .first()
    )
    if record is None:
        raise HTTPException(status_code=404, detail="Appointment request not found")

    prev_status = record.status
    now = datetime.now(UTC).replace(tzinfo=None)
    record.status = payload.status
    record.updated_at = now
    try:
        db.commit()
        db.refresh(record)
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail=_appointment_db_error_detail(exc)) from exc

    try:
        db.add(
            AppointmentStatusHistory(
                appointment_request_id=record.id,
                previous_status=prev_status,
                new_status=payload.status,
                changed_by_user_id=doctor_user.id,
                change_note=payload.note.strip() if payload.note else None,
                changed_at=now,
            )
        )
        db.commit()
    except SQLAlchemyError:
        db.rollback()

    write_audit_log(
        db,
        user_id=doctor_user.id,
        action="DOCTOR_UPDATED_APPOINTMENT_STATUS",
        entity_type="appointment_request",
        entity_id=record.id,
        details=f"ref={record.reference_id};status={payload.status}",
        request=request,
    )
    return _to_public_appointment(record)


# ---------------------------------------------------------------------------
# Phase 5: AI Virtual Doctor Consent-Based Summary Storage
# ---------------------------------------------------------------------------


def _to_summary_resp(
    item: ConsultationSummary,
    *,
    session_token: str | None = None,
    already_saved: bool = False,
) -> ConsultationSummaryResponse:
    return ConsultationSummaryResponse(
        id=item.id,
        summary_type=item.summary_type,
        language=item.language,
        summary_text=item.summary_text,
        follow_up_instructions=item.follow_up_instructions,
        approval_status=item.approval_status,
        approved_at=item.approved_at,
        created_at=item.created_at,
        virtual_session_id=item.virtual_session_id,
        session_token=session_token,
        already_saved=already_saved,
    )


@app.post(
    "/virtual-consultations/summaries",
    response_model=ConsultationSummaryResponse,
    status_code=201,
)
def save_virtual_consultation_summary(
    payload: VirtualSummarySaveRequest,
    request: Request,
    response: Response,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> ConsultationSummaryResponse:
    if not payload.consent_granted:
        raise HTTPException(
            status_code=400,
            detail="Explicit patient consent is required before saving an AI Virtual Doctor summary.",
        )

    cleaned_summary = payload.summary_text.strip()
    cleaned_follow_up = (
        payload.follow_up_instructions.strip() if payload.follow_up_instructions else None
    )
    now = datetime.now(UTC).replace(tzinfo=None)

    try:
        existing_session: VirtualConsultationSession | None = None
        if payload.session_token:
            existing_session = (
                db.query(VirtualConsultationSession)
                .filter(VirtualConsultationSession.session_token == payload.session_token)
                .first()
            )
            if existing_session is not None:
                if existing_session.user_id is not None and existing_session.user_id != user.id:
                    raise HTTPException(
                        status_code=403,
                        detail="Consultation session does not belong to the authenticated patient.",
                    )
                existing_for_session = (
                    db.query(ConsultationSummary)
                    .filter(
                        ConsultationSummary.user_id == user.id,
                        ConsultationSummary.virtual_session_id == existing_session.id,
                    )
                    .order_by(ConsultationSummary.id.desc())
                    .first()
                )
                if existing_for_session is not None:
                    if existing_for_session.summary_text.strip() == cleaned_summary:
                        response.status_code = 200
                        return _to_summary_resp(
                            existing_for_session,
                            session_token=existing_session.session_token,
                            already_saved=True,
                        )
                    raise HTTPException(
                        status_code=409,
                        detail="A consultation summary has already been saved for this session.",
                    )
        else:
            existing_duplicate = (
                db.query(ConsultationSummary)
                .filter(
                    ConsultationSummary.user_id == user.id,
                    ConsultationSummary.summary_type == "ai_virtual_consultation",
                    ConsultationSummary.language == payload.language,
                    ConsultationSummary.summary_text == cleaned_summary,
                )
                .order_by(ConsultationSummary.id.desc())
                .first()
            )
            if existing_duplicate is not None:
                response.status_code = 200
                linked_token: str | None = None
                if existing_duplicate.virtual_session_id is not None:
                    linked_session = db.get(
                        VirtualConsultationSession,
                        existing_duplicate.virtual_session_id,
                    )
                    if linked_session is not None:
                        linked_token = linked_session.session_token
                return _to_summary_resp(
                    existing_duplicate,
                    session_token=linked_token,
                    already_saved=True,
                )

        consent = PatientConsent(
            user_id=user.id,
            consent_type="ai_consultation_summary",
            granted=1,
            scope_note="Explicit patient consent for AI Virtual Doctor text summary (no audio stored)",
            granted_at=now,
        )
        db.add(consent)

        if existing_session is not None:
            session_rec = existing_session
            session_rec.user_id = user.id
            session_rec.language = payload.language
            session_rec.emergency_triggered = 1 if payload.emergency_triggered else 0
            session_rec.consent_to_save = 1
            session_rec.status = (
                "emergency_escalated" if payload.emergency_triggered else "ended"
            )
            session_rec.ended_at = now
        else:
            session_rec = VirtualConsultationSession(
                session_token=payload.session_token or f"VCS-{secrets.token_hex(12).upper()}",
                user_id=user.id,
                language=payload.language,
                emergency_triggered=1 if payload.emergency_triggered else 0,
                consent_to_save=1,
                status="emergency_escalated" if payload.emergency_triggered else "ended",
                started_at=now,
                ended_at=now,
            )
            db.add(session_rec)
        db.flush()

        summary = ConsultationSummary(
            user_id=user.id,
            virtual_session_id=session_rec.id,
            summary_type="ai_virtual_consultation",
            language=payload.language,
            summary_text=cleaned_summary,
            follow_up_instructions=cleaned_follow_up,
            approval_status="draft",
            created_at=now,
            updated_at=now,
        )
        db.add(summary)
        db.commit()
        db.refresh(summary)
    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        raise _migration_003_error(exc, "consultation_summaries") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="VIRTUAL_CONSULTATION_SUMMARY_SAVED",
        entity_type="consultation_summary",
        entity_id=summary.id,
        details=f"lang={payload.language};session={session_rec.id}",
        request=request,
    )
    return _to_summary_resp(summary, session_token=session_rec.session_token, already_saved=False)


@app.get(
    "/virtual-consultations/summaries",
    response_model=list[ConsultationSummaryResponse],
)
def list_virtual_consultation_summaries(
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> list[ConsultationSummaryResponse]:
    try:
        rows = (
            db.query(ConsultationSummary)
            .filter(ConsultationSummary.user_id == user.id)
            .order_by(ConsultationSummary.id.desc())
            .limit(25)
            .all()
        )
    except SQLAlchemyError:
        db.rollback()
        return []
    return [_to_summary_resp(r) for r in rows]


# ---------------------------------------------------------------------------
# Phase 7: Patient Journey Tracker, Follow-Ups & Discharge Summary Assistant
# ---------------------------------------------------------------------------


@app.get("/follow-ups", response_model=list[FollowUpResponse])
def list_follow_ups(
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> list[FollowUpResponse]:
    try:
        rows = (
            db.query(FollowUpRecord)
            .filter(FollowUpRecord.user_id == user.id)
            .order_by(FollowUpRecord.follow_up_date.asc())
            .all()
        )
    except SQLAlchemyError:
        db.rollback()
        return []
    return [
        FollowUpResponse(
            id=r.id,
            follow_up_date=r.follow_up_date,
            reason=r.reason,
            notes=r.notes,
            status=r.status,
            created_at=r.created_at,
        )
        for r in rows
    ]


@app.post("/follow-ups", response_model=FollowUpResponse, status_code=201)
def create_follow_up(
    payload: FollowUpCreateRequest,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> FollowUpResponse:
    now = datetime.now(UTC).replace(tzinfo=None)
    item = FollowUpRecord(
        user_id=user.id,
        follow_up_date=payload.follow_up_date,
        reason=payload.reason.strip(),
        notes=payload.notes.strip() if payload.notes else None,
        status="scheduled",
        created_at=now,
        updated_at=now,
    )
    try:
        db.add(item)
        db.commit()
        db.refresh(item)
    except SQLAlchemyError as exc:
        db.rollback()
        raise _migration_003_error(exc, "follow_up_records") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="CREATE_FOLLOW_UP",
        entity_type="follow_up_record",
        entity_id=item.id,
        request=request,
    )
    return FollowUpResponse(
        id=item.id,
        follow_up_date=item.follow_up_date,
        reason=item.reason,
        notes=item.notes,
        status=item.status,
        created_at=item.created_at,
    )


@app.post(
    "/discharge-summaries",
    response_model=ConsultationSummaryResponse,
    status_code=201,
)
def save_discharge_draft(
    payload: DischargeDraftCreateRequest,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> ConsultationSummaryResponse:
    now = datetime.now(UTC).replace(tzinfo=None)
    item = ConsultationSummary(
        user_id=user.id,
        summary_type="discharge_draft",
        language=payload.language,
        summary_text=payload.summary_text.strip(),
        follow_up_instructions=(
            payload.follow_up_instructions.strip() if payload.follow_up_instructions else None
        ),
        approval_status="draft",
        created_at=now,
        updated_at=now,
    )
    try:
        db.add(item)
        db.commit()
        db.refresh(item)
    except SQLAlchemyError as exc:
        db.rollback()
        raise _migration_003_error(exc, "consultation_summaries") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="DISCHARGE_DRAFT_CREATED",
        entity_type="consultation_summary",
        entity_id=item.id,
        request=request,
    )
    return _to_summary_resp(item)


@app.patch(
    "/discharge-summaries/{summary_id}/approve",
    response_model=ConsultationSummaryResponse,
)
def clinician_approve_discharge_summary(
    summary_id: int,
    request: Request,
    doctor_user: Annotated[User, Depends(require_roles("doctor", "admin"))],
    db: Annotated[Session, Depends(get_db)],
) -> ConsultationSummaryResponse:
    try:
        item = db.get(ConsultationSummary, summary_id)
    except SQLAlchemyError as exc:
        raise _migration_003_error(exc, "consultation_summaries") from exc
    if item is None:
        raise HTTPException(status_code=404, detail="Discharge summary draft not found")

    now = datetime.now(UTC).replace(tzinfo=None)
    item.approval_status = "clinician_approved"
    item.approved_at = now
    item.updated_at = now
    db.commit()
    db.refresh(item)

    write_audit_log(
        db,
        user_id=doctor_user.id,
        action="DISCHARGE_SUMMARY_APPROVED",
        entity_type="consultation_summary",
        entity_id=item.id,
        request=request,
    )
    return _to_summary_resp(item)


@app.get("/journey", response_model=PatientJourneyResponse)
def get_patient_journey(
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> PatientJourneyResponse:
    history_count = db.query(MedicalHistory).filter(MedicalHistory.user_id == user.id).count()
    records_count = db.query(HealthRecord).filter(HealthRecord.user_id == user.id).count()
    rx_count = db.query(Prescription).filter(Prescription.user_id == user.id).count()
    consult_count = db.query(Consultation).filter(Consultation.user_id == user.id).count()

    try:
        follow_ups = (
            db.query(FollowUpRecord)
            .filter(FollowUpRecord.user_id == user.id)
            .order_by(FollowUpRecord.follow_up_date.asc())
            .all()
        )
    except SQLAlchemyError:
        db.rollback()
        follow_ups = []

    try:
        summaries = (
            db.query(ConsultationSummary)
            .filter(ConsultationSummary.user_id == user.id)
            .order_by(ConsultationSummary.id.desc())
            .limit(15)
            .all()
        )
    except SQLAlchemyError:
        db.rollback()
        summaries = []

    stages = [
        {"key": "profile", "completed": True, "count": 1},
        {"key": "medical_records", "completed": (history_count + records_count) > 0, "count": history_count + records_count},
        {"key": "ai_virtual_summary", "completed": len(summaries) > 0, "count": len(summaries)},
        {"key": "consultations", "completed": consult_count > 0, "count": consult_count},
        {"key": "prescriptions", "completed": rx_count > 0, "count": rx_count},
        {"key": "follow_ups", "completed": len(follow_ups) > 0, "count": len(follow_ups)},
    ]

    completed_keys = [s["key"] for s in stages if s["completed"]]
    current_stage = str(completed_keys[-1]) if completed_keys else "profile"

    return PatientJourneyResponse(
        current_stage=current_stage,
        stages=stages,
        follow_ups=[
            FollowUpResponse(
                id=f.id,
                follow_up_date=f.follow_up_date,
                reason=f.reason,
                notes=f.notes,
                status=f.status,
                created_at=f.created_at,
            )
            for f in follow_ups
        ],
        consultation_summaries=[_to_summary_resp(s) for s in summaries],
        counts={
            "medical_history": history_count,
            "health_records": records_count,
            "prescriptions": rx_count,
            "consultations": consult_count,
            "follow_ups": len(follow_ups),
            "summaries": len(summaries),
        },
    )


@app.post("/tts/speak")
async def tts_speak(payload: TTSRequest) -> Response:
    lang = "ta" if payload.language == "ta" else "en"
    try:
        result = await synthesize_speech(payload.text, lang)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except TTSUnavailableError as exc:
        raise HTTPException(
            status_code=503,
            detail="Text-to-speech service is temporarily unavailable.",
        ) from exc

    return Response(
        content=result.audio_bytes,
        media_type=result.content_type,
        headers={
            "Cache-Control": "no-store",
            "X-TTS-Provider": result.provider,
            "X-TTS-Voice": result.voice,
            "X-TTS-Language": result.language,
        },
    )


# ---------------------------------------------------------------------------
# Phase A: Tamil Nadu 38-District Healthcare Directory (DB + OSM Overpass)
# ---------------------------------------------------------------------------

_OVERPASS_PROVIDER = OverpassDirectoryProvider()
_OSM_SEARCH_PROVIDER = OsmNominatimPhotonProvider()
_GOOGLE_PLACES_PROVIDER = GooglePlacesHospitalProvider()
_ABDM_HFR_PROVIDER = AbdmHfrProvider()


@app.get("/directory/geocode")
async def geocode_tn_location(
    q: str,
    district: str | None = None,
) -> dict[str, object]:
    try:
        return await resolve_tn_location_query(q, district_hint=district)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/directory/districts")
def list_tn_districts() -> dict[str, object]:
    return {
        "state": "Tamil Nadu",
        "count": len(TAMIL_NADU_DISTRICTS),
        "districts": [
            {
                "name": name,
                "lat": coords[0],
                "lng": coords[1],
                "bbox": list(TAMIL_NADU_DISTRICT_BBOXES[name]),
            }
            for name, coords in TAMIL_NADU_DISTRICTS.items()
        ],
    }


@app.get("/directory/hospitals")
async def search_tn_hospitals(
    db: Annotated[Session, Depends(get_db)],
    district: str | None = None,
    q: str | None = None,
    specialty: str | None = None,
    ownership: str | None = None,
    town: str | None = None,
    lat: float | None = None,
    lng: float | None = None,
    radius_km: int = 25,
    max_distance_km: float | None = None,
    page: int = 1,
    page_size: int = 40,
    limit: int | None = None,
) -> dict[str, object]:
    canon_district = canonical_district_name(district)
    if district and district.strip().lower() not in ("all", "all districts", "") and not canon_district:
        raise HTTPException(status_code=400, detail=f"Unknown Tamil Nadu district: {district}")

    if lat is not None and lng is not None:
        if not (-90.0 <= lat <= 90.0 and -180.0 <= lng <= 180.0):
            raise HTTPException(status_code=400, detail="Invalid latitude or longitude")
        origin_lat, origin_lng = lat, lng
        detected_district = nearest_tn_district(lat, lng)
        effective_district = canon_district or detected_district
        search_mode = "gps"
        search_bbox = None
        tiles_count = 0
        radius_m = max(2, min(radius_km, 35)) * 1000
    else:
        effective_district = canon_district or "Chennai"
        detected_district = None
        origin_lat, origin_lng = TAMIL_NADU_DISTRICTS[effective_district]
        search_mode = "district"
        search_bbox = TAMIL_NADU_DISTRICT_BBOXES[effective_district]
        tiles_count = len(split_bbox_into_overlapping_tiles(search_bbox))
        radius_m = max(10, min(radius_km, 35)) * 1000

    # Query verified DB hospitals + external providers (Overpass, OSM Search, Google Places, ABDM HFR)
    import asyncio as _asyncio

    db_res = query_verified_db_hospitals(
        db,
        district=effective_district,
        origin_lat=origin_lat,
        origin_lng=origin_lng,
    )

    async def _bounded_overpass():
        try:
            return await _asyncio.wait_for(
                _OVERPASS_PROVIDER.search_facilities(
                    category="hospital",
                    lat=origin_lat,
                    lng=origin_lng,
                    radius_meters=radius_m,
                    district_hint=effective_district,
                    limit=400,
                    bbox=search_bbox,
                ),
                timeout=7.5,
            )
        except _asyncio.TimeoutError:
            from .directory_providers import ProviderDiagnostic, ProviderLookupResult

            now_iso = datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")
            return ProviderLookupResult(
                items=[],
                provider=_OVERPASS_PROVIDER.name,
                status="unavailable",
                attribution=OSM_ATTRIBUTION,
                attribution_url=OSM_COPYRIGHT_URL,
                fetched_at=now_iso,
                note="Overpass exceeded 7.5s SLA; fast OSM/DB sources retained.",
                diagnostic=ProviderDiagnostic(
                    provider=_OVERPASS_PROVIDER.name,
                    status="unavailable",
                    http_status=None,
                    raw_count=0,
                    parsed_count=0,
                    cache_hit=False,
                    duration_ms=7500,
                    error="TimeoutError (>7.5s SLA)",
                ),
            )

    osm_res, nompho_res, gplaces_res, abdm_res = await _asyncio.gather(
        _bounded_overpass(),
        _OSM_SEARCH_PROVIDER.search_facilities(
            category="hospital",
            lat=origin_lat,
            lng=origin_lng,
            radius_meters=radius_m,
            district_hint=effective_district,
            limit=100,
            bbox=search_bbox,
        ),
        _GOOGLE_PLACES_PROVIDER.search_facilities(
            category="hospital",
            lat=origin_lat,
            lng=origin_lng,
            radius_meters=radius_m,
            district_hint=effective_district,
            limit=40,
            bbox=search_bbox,
        ),
        _ABDM_HFR_PROVIDER.search_facilities(
            category="hospital",
            lat=origin_lat,
            lng=origin_lng,
            radius_meters=radius_m,
            district_hint=effective_district,
            limit=100,
            bbox=search_bbox,
        ),
    )

    combined_raw = [*db_res.items, *abdm_res.items, *gplaces_res.items, *osm_res.items, *nompho_res.items]
    merged_unique = deduplicate_hospitals(combined_raw)
    for it in merged_unique:
        ver_s = str(it.get("verification_status") or "")
        prov = str(it.get("provider") or "")
        if prov == "mysql-verified-registry" and ver_s in ("officially_verified", "verified"):
            it["platform_status"] = "registered"
            it["platform_status_label"] = "Registered on Platform"
        elif ver_s in ("officially_verified", "verified"):
            it["platform_status"] = "verified"
            it["platform_status_label"] = "Verified Hospital"
        elif ver_s in ("verification_pending", "pending"):
            it["platform_status"] = "pending"
            it["platform_status_label"] = "Verification Pending"
        else:
            it["platform_status"] = "nearby"
            it["platform_status_label"] = "Nearby Location Result"

    items = merged_unique
    if q and q.strip():
        ql = q.strip().lower()
        items = [
            it
            for it in items
            if ql in str(it["name"]).lower()
            or ql in str(it["address"]).lower()
            or ql in str(it.get("city") or "").lower()
            or ql in str(it.get("town") or "").lower()
            or ql in str(it.get("pincode") or "").lower()
        ]
    if town and town.strip():
        tl = town.strip().lower()
        items = [
            it
            for it in items
            if tl in str(it.get("town") or "").lower()
            or tl in str(it.get("city") or "").lower()
            or tl in str(it.get("address") or "").lower()
        ]
    if ownership and ownership.strip().lower() not in ("all", ""):
        ol = ownership.strip().lower()
        if ol == "government":
            items = [it for it in items if "government" in str(it.get("ownership") or "").lower()]
        elif ol == "private":
            items = [it for it in items if "government" not in str(it.get("ownership") or "").lower()]
    if specialty and specialty.strip().lower() not in ("all", "all specialties", ""):
        sl = specialty.strip().lower()
        items = [
            it
            for it in items
            if any(sl in s.lower() for s in (it.get("specialties") or [])) or sl in str(it["name"]).lower()
        ]
    if max_distance_km is not None and max_distance_km > 0:
        items = [
            it
            for it in items
            if isinstance(it.get("distance_km"), (int, float)) and float(it["distance_km"]) <= max_distance_km
        ]

    eff_page = max(1, page)
    eff_page_size = max(1, min(limit if limit is not None else page_size, 100))
    start_idx = (eff_page - 1) * eff_page_size
    paged_items = items[start_idx : start_idx + eff_page_size]

    verified_count = sum(
        1 for it in items if str(it.get("verification_status")) in ("officially_verified", "verified")
    )
    pending_count = sum(
        1 for it in items if str(it.get("verification_status")) in ("verification_pending", "pending")
    )
    unverified_count = len(items) - verified_count - pending_count

    provider_diagnostics = [
        d.to_dict()
        for d in (
            db_res.diagnostic,
            osm_res.diagnostic,
            nompho_res.diagnostic,
            gplaces_res.diagnostic,
            abdm_res.diagnostic,
        )
        if d is not None
    ]
    provider_errors = [
        f"{d['provider']}: {d['error']}" for d in provider_diagnostics if d.get("error")
    ]
    any_external_ok = any(
        r.status in ("ok", "cached") for r in (osm_res, nompho_res, gplaces_res, abdm_res) if r.items or r.status == "ok"
    )
    any_stale_cache = osm_res.stale_fallback or nompho_res.stale_fallback
    if any_stale_cache:
        overall_provider_status = "cached"
    elif any_external_ok:
        overall_provider_status = "ok"
    else:
        overall_provider_status = "unavailable"

    best_fetched_at = (
        osm_res.fetched_at
        if osm_res.items
        else nompho_res.fetched_at
        if nompho_res.items
        else gplaces_res.fetched_at
        if gplaces_res.items
        else osm_res.fetched_at
    )
    combined_note = (
        "Showing cached OpenStreetMap results during a temporary live provider outage."
        if any_stale_cache
        else None
        if any_external_ok
        else (osm_res.note or nompho_res.note or "External map providers are temporarily unavailable.")
    )

    logger.info(
        "directory.hospitals district=%s mode=%s lat=%.4f lng=%.4f bbox=%s tiles=%d merged=%d filtered=%d status=%s providers=%s",
        effective_district,
        search_mode,
        origin_lat,
        origin_lng,
        search_bbox,
        tiles_count,
        len(merged_unique),
        len(items),
        overall_provider_status,
        [(d["provider"], d["status"], d["raw_count"], d["parsed_count"], d["cache_hit"]) for d in provider_diagnostics],
    )

    return {
        "district": effective_district,
        "detected_district": detected_district,
        "search_mode": search_mode,
        "provider": osm_res.provider if osm_res.items else nompho_res.provider if nompho_res.items else gplaces_res.provider,
        "provider_status": overall_provider_status,
        "stale_fallback": any_stale_cache,
        "attribution": osm_res.attribution,
        "attribution_url": osm_res.attribution_url,
        "fetched_at": best_fetched_at,
        "note": combined_note,
        "coverage_disclaimer": (
            "Public map listings are sourced from OpenStreetMap (ODbL) and are NOT officially verified "
            "hospital registrations. Complete 100% statewide coverage cannot be guaranteed without official NHA HFR access."
        ),
        "counts": {
            "merged_unique": len(merged_unique),
            "filtered_total": len(items),
            "returned": len(paged_items),
            "verified_count": verified_count,
            "pending_count": pending_count,
            "unverified_count": unverified_count,
        },
        "pagination": {
            "page": eff_page,
            "page_size": eff_page_size,
            "total": len(items),
            "has_more": (start_idx + eff_page_size) < len(items),
        },
        "diagnostics": {
            "selected_district": effective_district,
            "latitude": origin_lat,
            "longitude": origin_lng,
            "search_area": (
                {"type": "bbox", "bbox": list(search_bbox), "tiles": tiles_count}
                if search_bbox
                else {"type": "radius", "radius_km": radius_m // 1000}
            ),
            "providers": provider_diagnostics,
            "errors": provider_errors,
        },
        "items": paged_items,
    }


@app.get("/directory/doctors")
async def search_tn_doctors(
    db: Annotated[Session, Depends(get_db)],
    district: str | None = None,
    city: str | None = None,
    specialty: str | None = None,
    q: str | None = None,
    lat: float | None = None,
    lng: float | None = None,
    include_public_clinics: bool = True,
    limit: int = 30,
) -> dict[str, object]:
    canon_district = canonical_district_name(district)
    if district and district.strip().lower() not in ("all", "all districts", "") and not canon_district:
        raise HTTPException(status_code=400, detail=f"Unknown Tamil Nadu district: {district}")

    if lat is not None and lng is not None:
        if not (-90.0 <= lat <= 90.0 and -180.0 <= lng <= 180.0):
            raise HTTPException(status_code=400, detail="Invalid latitude or longitude")
        origin_lat, origin_lng = lat, lng
        detected_district = nearest_tn_district(lat, lng)
        effective_district = canon_district or detected_district
        search_mode = "gps"
    else:
        effective_district = canon_district
        detected_district = None
        origin_lat, origin_lng = (
            TAMIL_NADU_DISTRICTS[canon_district] if canon_district else (None, None)
        )
        search_mode = "district" if canon_district else "all"

    registered = query_registered_doctors(
        db,
        district=effective_district,
        city=city,
        specialty=specialty,
        search=q,
        origin_lat=origin_lat,
        origin_lng=origin_lng,
        limit=max(1, min(limit, 50)),
    )
    verified_doctors = [d for d in registered if d["verification_status"] == "verified"]
    unverified_registered = [d for d in registered if d["verification_status"] != "verified"]

    public_clinics: list[dict[str, object]] = []
    osm_status = "skipped"
    osm_fetched_at: str | None = None
    osm_note: str | None = None

    if include_public_clinics:
        lookup_lat, lookup_lng = (
            (origin_lat, origin_lng)
            if (origin_lat is not None and origin_lng is not None)
            else TAMIL_NADU_DISTRICTS["Chennai"]
        )
        lookup = await _OVERPASS_PROVIDER.search_facilities(
            category="doctor",
            lat=lookup_lat,
            lng=lookup_lng,
            radius_meters=12000,
            district_hint=effective_district or "Chennai",
            limit=20,
        )
        osm_status = lookup.status
        osm_fetched_at = lookup.fetched_at
        osm_note = lookup.note
        public_clinics = lookup.items
        if q and q.strip():
            ql = q.strip().lower()
            public_clinics = [
                c
                for c in public_clinics
                if ql in str(c["name"]).lower() or ql in str(c["address"]).lower()
            ]

    return {
        "district": effective_district or "All Districts",
        "detected_district": detected_district,
        "search_mode": search_mode,
        "verified_doctors": verified_doctors,
        "unverified_registered_doctors": unverified_registered,
        "public_clinics": public_clinics,
        "provider": _OVERPASS_PROVIDER.name,
        "provider_status": osm_status,
        "attribution": OSM_ATTRIBUTION,
        "attribution_url": OSM_COPYRIGHT_URL,
        "fetched_at": osm_fetched_at,
        "note": osm_note,
        "coverage_disclaimer": (
            "Verified doctors come only from verified registrations in ai_doctor_db. "
            "Public map clinic listings from OpenStreetMap (ODbL) are NOT verified individual doctors."
        ),
    }


# ---------------------------------------------------------------------------
# Phase B: Nearby Pharmacies & Live Medicine Availability (Strict No-Fake-Stock)
# ---------------------------------------------------------------------------


@app.get("/pharmacies/nearby")
async def search_nearby_pharmacies(
    db: Annotated[Session, Depends(get_db)],
    district: str | None = None,
    city: str | None = None,
    pincode: str | None = None,
    q: str | None = None,
    lat: float | None = None,
    lng: float | None = None,
    radius_km: int = 12,
    max_distance_km: float | None = None,
    limit: int = 50,
) -> dict[str, object]:
    canon_district = canonical_district_name(district)
    if district and district.strip().lower() not in ("all", "all districts", "") and not canon_district:
        raise HTTPException(status_code=400, detail=f"Unknown Tamil Nadu district: {district}")

    if lat is not None and lng is not None:
        if not (-90.0 <= lat <= 90.0 and -180.0 <= lng <= 180.0):
            raise HTTPException(status_code=400, detail="Invalid latitude or longitude")
        origin_lat, origin_lng = lat, lng
        detected_district = nearest_tn_district(lat, lng)
        effective_district = canon_district or detected_district
        search_mode = "gps"
        search_bbox = None
    else:
        effective_district = canon_district or "Chennai"
        detected_district = None
        origin_lat, origin_lng = TAMIL_NADU_DISTRICTS[effective_district]
        search_mode = "district"
        search_bbox = TAMIL_NADU_DISTRICT_BBOXES[effective_district]

    import asyncio as _asyncio

    registered = query_registered_pharmacies(
        db,
        district=effective_district,
        city=city,
        pincode=pincode,
        search=q,
        origin_lat=origin_lat,
        origin_lng=origin_lng,
        limit=max(1, min(limit, 50)),
    )

    radius_m = max(2, min(radius_km, 30)) * 1000

    async def _bounded_overpass_pharm():
        try:
            return await _asyncio.wait_for(
                _OVERPASS_PROVIDER.search_facilities(
                    category="pharmacy",
                    lat=origin_lat,
                    lng=origin_lng,
                    radius_meters=radius_m,
                    district_hint=effective_district,
                    limit=max(1, min(limit, 60)),
                    bbox=search_bbox,
                ),
                timeout=7.5,
            )
        except _asyncio.TimeoutError:
            from .directory_providers import ProviderDiagnostic, ProviderLookupResult

            now_iso = datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")
            return ProviderLookupResult(
                items=[],
                provider=_OVERPASS_PROVIDER.name,
                status="unavailable",
                attribution=OSM_ATTRIBUTION,
                attribution_url=OSM_COPYRIGHT_URL,
                fetched_at=now_iso,
                note="Overpass pharmacy query exceeded 7.5s SLA; fallback map provider retained.",
                diagnostic=ProviderDiagnostic(
                    provider=_OVERPASS_PROVIDER.name,
                    status="unavailable",
                    http_status=None,
                    raw_count=0,
                    parsed_count=0,
                    cache_hit=False,
                    duration_ms=7500,
                    error="TimeoutError (>7.5s SLA)",
                ),
            )

    osm_res, nompho_res, gplaces_res = await _asyncio.gather(
        _bounded_overpass_pharm(),
        _OSM_SEARCH_PROVIDER.search_facilities(
            category="pharmacy",
            lat=origin_lat,
            lng=origin_lng,
            radius_meters=radius_m,
            district_hint=effective_district,
            limit=max(1, min(limit, 60)),
            bbox=search_bbox,
        ),
        _GOOGLE_PLACES_PROVIDER.search_facilities(
            category="pharmacy",
            lat=origin_lat,
            lng=origin_lng,
            radius_meters=radius_m,
            district_hint=effective_district,
            limit=30,
            bbox=search_bbox,
        ),
    )

    external_raw = [
        {
            **item,
            "platform_status": "nearby",
            "platform_status_label": "Nearby Location Result",
            "live_inventory_integrated": False,
            "availability_status": "unverified",
            "availability_label": AVAILABILITY_UNVERIFIED_LABEL,
        }
        for item in [*gplaces_res.items, *osm_res.items, *nompho_res.items]
    ]

    unified_items = deduplicate_pharmacies([*registered, *external_raw])

    if pincode and pincode.strip():
        pc = pincode.strip()
        unified_items = [
            p for p in unified_items if pc in str(p.get("pincode") or "") or pc in str(p.get("address") or "")
        ]
    if q and q.strip():
        ql = q.strip().lower()
        unified_items = [
            p
            for p in unified_items
            if ql in str(p["name"]).lower()
            or ql in str(p["address"]).lower()
            or ql in str(p.get("city") or "").lower()
            or ql in str(p.get("pincode") or "").lower()
        ]
    if max_distance_km is not None and max_distance_km > 0:
        unified_items = [
            p
            for p in unified_items
            if isinstance(p.get("distance_km"), (int, float)) and float(p["distance_km"]) <= max_distance_km
        ]

    reg_filtered = [p for p in unified_items if str(p.get("id", "")).startswith("db-pharmacy-")]
    pub_filtered = [p for p in unified_items if not str(p.get("id", "")).startswith("db-pharmacy-")]

    any_ext_ok = any(r.status in ("ok", "cached") for r in (osm_res, nompho_res, gplaces_res) if r.items or r.status == "ok")
    any_stale = osm_res.stale_fallback or nompho_res.stale_fallback
    provider_status = "cached" if any_stale else "ok" if any_ext_ok else "unavailable"
    provider_diagnostics = [
        d.to_dict() for d in (osm_res.diagnostic, nompho_res.diagnostic, gplaces_res.diagnostic) if d is not None
    ]

    return {
        "district": effective_district,
        "detected_district": detected_district,
        "search_mode": search_mode,
        "items": unified_items[:limit],
        "registered_pharmacies": reg_filtered[:limit],
        "public_pharmacies": pub_filtered[:limit],
        "counts": {
            "total": len(unified_items),
            "registered": len(reg_filtered),
            "nearby": len(pub_filtered),
        },
        "provider": osm_res.provider if osm_res.items else nompho_res.provider if nompho_res.items else gplaces_res.provider,
        "provider_status": provider_status,
        "stale_fallback": any_stale,
        "diagnostics": provider_diagnostics,
        "attribution": osm_res.attribution,
        "attribution_url": osm_res.attribution_url,
        "fetched_at": osm_res.fetched_at or nompho_res.fetched_at,
        "note": (
            "Showing cached OpenStreetMap pharmacy listings during temporary provider slowdown."
            if any_stale
            else None
            if any_ext_ok
            else (osm_res.note or nompho_res.note or "External pharmacy map providers are temporarily unavailable.")
        ),
        "inventory_disclaimer": (
            "OpenStreetMap and OpenFDA do not provide live Indian pharmacy stock or retail prices. "
            "Unless a pharmacy has an active verified inventory API integration, availability is shown as "
            f"'{AVAILABILITY_UNVERIFIED_LABEL}'."
        ),
    }


@app.get("/pharmacies/availability")
async def check_medicine_availability(
    db: Annotated[Session, Depends(get_db)],
    medicine: str,
    district: str | None = None,
    pincode: str | None = None,
    lat: float | None = None,
    lng: float | None = None,
) -> dict[str, object]:
    cleaned_med = medicine.strip()
    if len(cleaned_med) < 2:
        raise HTTPException(status_code=400, detail="Medicine name must be at least 2 characters")

    canon_district = canonical_district_name(district)
    if district and district.strip().lower() not in ("all", "all districts", "") and not canon_district:
        raise HTTPException(status_code=400, detail=f"Unknown Tamil Nadu district: {district}")

    if lat is not None and lng is not None:
        if not (-90.0 <= lat <= 90.0 and -180.0 <= lng <= 180.0):
            raise HTTPException(status_code=400, detail="Invalid latitude or longitude")
        origin_lat, origin_lng = lat, lng
        effective_district = canon_district or nearest_tn_district(lat, lng)
    else:
        effective_district = canon_district or "Chennai"
        origin_lat, origin_lng = TAMIL_NADU_DISTRICTS[effective_district]

    inventory_table_ready, live_matches = query_live_medicine_inventory(
        db,
        medicine=cleaned_med,
        district=effective_district,
        pincode=pincode,
    )

    verified_live_items = [item for item in live_matches if item["is_live_verified"]]
    import asyncio as _asyncio

    async def _bounded_avail_overpass():
        try:
            return await _asyncio.wait_for(
                _OVERPASS_PROVIDER.search_facilities(
                    category="pharmacy",
                    lat=origin_lat,
                    lng=origin_lng,
                    radius_meters=10000,
                    district_hint=effective_district,
                    limit=12,
                ),
                timeout=7.0,
            )
        except _asyncio.TimeoutError:
            from .directory_providers import ProviderLookupResult

            return ProviderLookupResult(
                items=[],
                provider=_OVERPASS_PROVIDER.name,
                status="unavailable",
                attribution=OSM_ATTRIBUTION,
                attribution_url=OSM_COPYRIGHT_URL,
                fetched_at=None,
            )

    nearby_lookup, nompho_pharm = await _asyncio.gather(
        _bounded_avail_overpass(),
        _OSM_SEARCH_PROVIDER.search_facilities(
            category="pharmacy",
            lat=origin_lat,
            lng=origin_lng,
            radius_meters=10000,
            district_hint=effective_district,
            limit=12,
        ),
    )
    merged_nearby = deduplicate_pharmacies([*nearby_lookup.items, *nompho_pharm.items])[:15]
    unverified_nearby = [
        {
            "id": p["id"],
            "pharmacy_name": p["name"],
            "pharmacy_address": p["address"],
            "pharmacy_district": p["district"],
            "pharmacy_phone": p.get("phone"),
            "distance_km": p["distance_km"],
            "directions_url": p["directions_url"],
            "stock_status": "unverified",
            "stock_label": AVAILABILITY_UNVERIFIED_LABEL,
            "price_inr": None,
            "is_live_verified": False,
            "last_updated_at": None,
        }
        for p in merged_nearby
    ]

    return {
        "medicine_query": cleaned_med,
        "district": effective_district,
        "inventory_table_ready": inventory_table_ready,
        "live_inventory_connected": len(verified_live_items) > 0,
        "verified_live_results": verified_live_items,
        "unverified_nearby_pharmacies": unverified_nearby,
        "default_unavailable_label": AVAILABILITY_UNVERIFIED_LABEL,
        "attribution": nearby_lookup.attribution,
        "attribution_url": nearby_lookup.attribution_url,
        "fetched_at": nearby_lookup.fetched_at,
        "openfda_notice": (
            "OpenFDA provides US FDA reference drug labels only — it does NOT provide Indian retail prices "
            "or local Tamil Nadu pharmacy stock levels."
        ),
    }


# ---------------------------------------------------------------------------
# Comprehensive Medicine Intelligence (MySQL + RxNorm + DailyMed + OpenFDA)
# ---------------------------------------------------------------------------


@app.get("/medicines/suggestions")
async def medicine_autocomplete_suggestions(
    db: Annotated[Session, Depends(get_db)],
    q: str,
) -> dict[str, object]:
    cleaned = q.strip()
    if len(cleaned) < 2:
        return {"query": cleaned, "suggestions": []}

    _, mysql_rows = query_mysql_medicines(db, query=cleaned, limit=8)
    lower = cleaned.lower()
    salt_entry = INDIA_TO_STANDARD_SALT_MAP.get(lower)
    _, rx_suggestions, _ = await _fetch_rxnorm_suggestions(salt_entry[0] if salt_entry else cleaned)

    suggestions: list[str] = []
    for key, label_pair in INDIA_TO_STANDARD_SALT_MAP.items():
        if lower in key or key in lower:
            suggestions.append(label_pair[1])
    for row in mysql_rows:
        if row["name"] not in suggestions:
            suggestions.append(str(row["name"]))
    for s in rx_suggestions:
        if s not in suggestions:
            suggestions.append(s)

    return {"query": cleaned, "suggestions": suggestions[:12]}


@app.get("/medicines/search")
async def search_medicines_multi_source(
    db: Annotated[Session, Depends(get_db)],
    q: str,
    category: str | None = None,
    form: str | None = None,
    page: int = 1,
    page_size: int = 15,
) -> dict[str, object]:
    try:
        return await search_medicines_comprehensive(
            db,
            query=q,
            category=category,
            form=form,
            page=page,
            page_size=page_size,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


# ---------------------------------------------------------------------------
# Phase C: Patient Prescriptions (Upload Image/PDF, OCR Review, View & Delete)
# ---------------------------------------------------------------------------


def _serialize_prescription_detail(item: Prescription) -> dict[str, object]:
    doctor_extracted = None
    ocr_status = "completed" if (item.ocr_text and item.ocr_text.strip()) else "not_started"
    if item.notes:
        for line in item.notes.splitlines():
            if line.startswith("Doctor:"):
                doctor_extracted = line.split(":", 1)[1].strip() or None
            elif line.startswith("OCR Status:"):
                ocr_status = line.split(":", 1)[1].strip() or ocr_status

    return {
        "id": item.id,
        "user_id": item.user_id,
        "prescription_date": item.prescription_date.isoformat(),
        "medicines": item.medicines,
        "dosage_instructions": item.dosage_instructions,
        "doctor_name_extracted": doctor_extracted,
        "ocr_text": item.ocr_text,
        "ocr_status": ocr_status,
        "source_mime_type": item.source_mime_type,
        "source_file_size_bytes": item.source_file_size_bytes,
        "has_file": bool(item.source_file_path),
        "status": item.status,
        "user_verification_status": item.user_verification_status,
        "doctor_verification_status": item.doctor_verification_status,
        "can_delete": item.doctor_verification_status != "verified",
        "created_at": item.created_at.isoformat() if item.created_at else None,
    }


@app.get("/prescriptions")
def list_patient_prescriptions(
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> list[dict[str, object]]:
    try:
        items = (
            db.query(Prescription)
            .filter(Prescription.user_id == user.id)
            .order_by(Prescription.id.desc())
            .all()
        )
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="Database temporarily unavailable") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="LIST_PRESCRIPTIONS",
        entity_type="prescription",
        entity_id=user.id,
        request=request,
    )
    return [_serialize_prescription_detail(i) for i in items]


@app.post("/prescriptions/upload", status_code=201)
async def upload_patient_prescription(
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
    file: UploadFile = File(...),
    medicines: str = Form(...),
    ocr_text: str = Form(default=""),
    doctor_name_extracted: str = Form(default=""),
    dosage_instructions: str = Form(default=""),
    ocr_status: str = Form(default="needs_manual_review"),
    consent_granted: bool = Form(default=False),
    prescription_date_str: str = Form(default=""),
) -> dict[str, object]:
    if not consent_granted:
        raise HTTPException(
            status_code=400,
            detail="Explicit patient confirmation and consent are required before saving a prescription.",
        )

    cleaned_medicines = medicines.strip()
    if not cleaned_medicines:
        raise HTTPException(
            status_code=400,
            detail="Please review and enter at least one medicine name or label before saving.",
        )

    raw_bytes = await file.read()
    try:
        stored = save_prescription_file(
            user_id=user.id,
            content=raw_bytes,
            mime_type=file.content_type or "",
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    rx_date = date.today()
    if prescription_date_str.strip():
        try:
            rx_date = date.fromisoformat(prescription_date_str.strip())
        except ValueError:
            delete_stored_prescription_file(stored.relative_path)
            raise HTTPException(status_code=400, detail="Invalid prescription date format (YYYY-MM-DD).")

    safe_ocr_status = (
        ocr_status
        if ocr_status in ("not_started", "completed", "needs_manual_review", "failed")
        else "needs_manual_review"
    )
    notes_lines = [f"OCR Status: {safe_ocr_status}", "Patient Consent: Confirmed"]
    if doctor_name_extracted.strip():
        notes_lines.insert(0, f"Doctor: {doctor_name_extracted.strip()[:120]}")

    now = datetime.now(UTC).replace(tzinfo=None)
    item = Prescription(
        user_id=user.id,
        prescription_date=rx_date,
        medicines=cleaned_medicines[:4000],
        dosage_instructions=dosage_instructions.strip()[:2000] or None,
        status="active",
        notes="\n".join(notes_lines),
        source_file_path=stored.relative_path,
        source_file_sha256=stored.sha256,
        source_mime_type=stored.mime_type,
        source_file_size_bytes=stored.size_bytes,
        ocr_text=ocr_text.strip()[:8000] or None,
        user_verification_status="verified",
        doctor_verification_status="not_requested",
        created_at=now,
        updated_at=now,
    )

    try:
        db.add(item)
        db.commit()
        db.refresh(item)
    except SQLAlchemyError as exc:
        db.rollback()
        delete_stored_prescription_file(stored.relative_path)
        raise HTTPException(status_code=503, detail="Database temporarily unavailable") from exc

    write_audit_log(
        db,
        user_id=user.id,
        action="UPLOAD_PRESCRIPTION",
        entity_type="prescription",
        entity_id=item.id,
        details=f"mime={stored.mime_type};bytes={stored.size_bytes};ocr_status={safe_ocr_status}",
        request=request,
    )
    return _serialize_prescription_detail(item)


@app.get("/prescriptions/{prescription_id}/file")
def download_patient_prescription_file(
    prescription_id: int,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> FileResponse:
    item = db.get(Prescription, prescription_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Prescription not found")
    if item.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied to another patient's prescription")

    path = resolve_stored_prescription_path(item.source_file_path)
    if path is None or not path.exists():
        raise HTTPException(status_code=404, detail="Uploaded prescription file not found")

    write_audit_log(
        db,
        user_id=user.id,
        action="VIEW_PRESCRIPTION_FILE",
        entity_type="prescription",
        entity_id=item.id,
        request=request,
    )
    return FileResponse(
        path=path,
        media_type=item.source_mime_type or "application/octet-stream",
        headers={"Cache-Control": "private, no-store"},
    )


@app.delete("/prescriptions/{prescription_id}", status_code=204)
def delete_patient_prescription(
    prescription_id: int,
    request: Request,
    user: Annotated[User, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> None:
    item = db.get(Prescription, prescription_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Prescription not found")
    if item.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied to another patient's prescription")
    if item.doctor_verification_status == "verified":
        raise HTTPException(
            status_code=403,
            detail=(
                "Doctor-verified prescriptions are protected by medical record retention rules "
                "and cannot be deleted by patients."
            ),
        )

    stored_rel_path = item.source_file_path
    try:
        db.delete(item)
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail="Unable to delete prescription record right now.") from exc

    file_removed = delete_stored_prescription_file(stored_rel_path)
    write_audit_log(
        db,
        user_id=user.id,
        action="DELETE_PRESCRIPTION",
        entity_type="prescription",
        entity_id=prescription_id,
        details=f"file_removed={file_removed}",
        request=request,
    )
