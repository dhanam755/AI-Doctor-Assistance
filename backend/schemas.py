from datetime import date, datetime
import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=120)
    password: str = Field(min_length=1, max_length=128)


class RegisterRequest(BaseModel):
    email: str = Field(min_length=5, max_length=120)
    password: str = Field(min_length=8, max_length=128)
    first_name: str = Field(min_length=1, max_length=50)
    last_name: str = Field(min_length=1, max_length=50)
    phone: str | None = Field(default=None, max_length=20)
    city: str | None = Field(default=None, max_length=50)
    state: str | None = Field(default=None, max_length=50)


class ProfileUpdateRequest(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=50)
    last_name: str | None = Field(default=None, min_length=1, max_length=50)
    age: int | None = Field(default=None, ge=0, le=120)
    gender: Literal["male", "female", "other"] | None = None
    phone: str | None = Field(default=None, max_length=20)
    city: str | None = Field(default=None, max_length=50)
    state: str | None = Field(default=None, max_length=50)
    blood_group: str | None = Field(default=None, max_length=5)
    emergency_contact: str | None = Field(default=None, max_length=20)


class UserProfileResponse(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    role: str = "patient"
    age: int | None = None
    gender: str | None = None
    phone: str | None = None
    city: str | None = None
    state: str | None = None
    blood_group: str | None = None
    emergency_contact: str | None = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_at: datetime
    user: UserProfileResponse | None = None


class PrescriptionCreate(BaseModel):
    prescription_date: date
    medicines: str = Field(min_length=1, max_length=10000)
    dosage_instructions: str | None = Field(default=None, max_length=5000)
    duration_days: int | None = Field(default=None, ge=1, le=3650)
    refills_allowed: int = Field(default=0, ge=0, le=24)
    pharmacy_name: str | None = Field(default=None, max_length=100)
    notes: str | None = Field(default=None, max_length=5000)
    ocr_text: str | None = Field(default=None, max_length=20000)


class PrescriptionResponse(BaseModel):
    id: int
    user_id: int
    prescription_date: date
    medicines: str
    dosage_instructions: str | None
    duration_days: int | None
    status: str
    ocr_text: str | None
    user_verification_status: str
    doctor_verification_status: str
    created_at: datetime


class AppointmentRequestCreate(BaseModel):
    patient_name: str = Field(min_length=2, max_length=100)
    contact_number: str = Field(min_length=10, max_length=20)
    hospital_name: str = Field(min_length=2, max_length=160)
    hospital_city: str = Field(min_length=2, max_length=80)
    doctor_name: str = Field(min_length=2, max_length=120)
    specialty: str = Field(min_length=2, max_length=100)
    preferred_date: date
    preferred_time: str = Field(min_length=4, max_length=16)
    reason: str = Field(min_length=3, max_length=500)


class AppointmentRequestPublicResponse(BaseModel):
    reference_id: str
    patient_initials: str
    masked_contact: str
    hospital_name: str
    hospital_city: str
    doctor_name: str
    specialty: str
    preferred_date: date
    preferred_time: str
    status: str
    created_at: datetime
    updated_at: datetime | None = None


class MedicalHistoryCreate(BaseModel):
    condition_name: str = Field(min_length=2, max_length=100)
    diagnosed_date: date | None = None
    current_status: Literal["active", "resolved", "chronic", "in_remission"] = "active"
    severity: Literal["mild", "moderate", "severe"] = "moderate"
    notes: str | None = Field(default=None, max_length=1000)
    doctor_name: str | None = Field(default=None, max_length=100)
    hospital_name: str | None = Field(default=None, max_length=100)


class MedicalHistoryResponse(BaseModel):
    id: int
    condition_name: str
    diagnosed_date: date | None
    current_status: str | None
    severity: str | None
    notes: str | None
    doctor_name: str | None
    hospital_name: str | None
    created_at: datetime | None


class HealthRecordCreate(BaseModel):
    record_type: Literal["lab_report", "imaging", "prescription", "vaccination", "allergy", "discharge_summary", "other"] = "other"
    title: str = Field(min_length=2, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    record_date: date | None = None
    doctor_name: str | None = Field(default=None, max_length=100)
    hospital_name: str | None = Field(default=None, max_length=100)
    tags: str | None = Field(default=None, max_length=200)
    is_critical: bool = False


class HealthRecordResponse(BaseModel):
    id: int
    record_type: str
    title: str
    description: str | None
    record_date: date | None
    doctor_name: str | None
    hospital_name: str | None
    tags: str | None
    is_critical: bool
    created_at: datetime | None


class EmergencyContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    relationship: str | None = Field(default=None, max_length=50)
    phone: str = Field(min_length=10, max_length=20)
    email: str | None = Field(default=None, max_length=120)
    is_primary: bool = False


class EmergencyContactResponse(BaseModel):
    id: int
    name: str
    relationship: str | None
    phone: str
    email: str | None
    is_primary: bool


class ConsultationItemResponse(BaseModel):
    id: int
    symptoms: str
    diagnosis: str | None
    recommendations: str | None
    consultation_type: str | None
    status: str | None
    follow_up_date: date | None
    created_at: datetime | None


class PatientDashboardSummaryResponse(BaseModel):
    profile: UserProfileResponse
    counts: dict[str, int]
    recent_medical_history: list[MedicalHistoryResponse]
    recent_health_records: list[HealthRecordResponse]
    emergency_contacts: list[EmergencyContactResponse]
    recent_prescriptions: list[PrescriptionResponse]
    recent_consultations: list[ConsultationItemResponse]


class AppointmentStatusUpdateRequest(BaseModel):
    status: Literal["Pending Confirmation", "Confirmed", "Rejected", "Cancelled", "Completed"]
    note: str | None = Field(default=None, max_length=300)


class AppointmentStatusHistoryItem(BaseModel):
    id: int
    previous_status: str | None
    new_status: str
    change_note: str | None
    changed_at: datetime


class VirtualSummarySaveRequest(BaseModel):
    language: Literal["en", "ta"] = "en"
    summary_text: str = Field(min_length=10, max_length=8000)
    follow_up_instructions: str | None = Field(default=None, max_length=2000)
    session_token: str | None = Field(default=None, max_length=64)
    emergency_triggered: bool = False
    consent_granted: bool

    @field_validator("summary_text")
    @classmethod
    def validate_summary_text(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise ValueError("Consultation summary must contain at least 10 non-whitespace characters.")
        return cleaned

    @field_validator("follow_up_instructions")
    @classmethod
    def validate_follow_up_instructions(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @field_validator("session_token")
    @classmethod
    def validate_session_token(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            return None
        if not re.fullmatch(r"[A-Za-z0-9_-]{8,64}", cleaned):
            raise ValueError("Invalid consultation session token format.")
        return cleaned


class ConsultationSummaryResponse(BaseModel):
    id: int
    summary_type: str
    language: str
    summary_text: str
    follow_up_instructions: str | None
    approval_status: str
    approved_at: datetime | None
    created_at: datetime
    virtual_session_id: int | None = None
    session_token: str | None = None
    already_saved: bool = False


class DischargeDraftCreateRequest(BaseModel):
    language: Literal["en", "ta"] = "en"
    summary_text: str = Field(min_length=10, max_length=12000)
    follow_up_instructions: str | None = Field(default=None, max_length=3000)


class FollowUpCreateRequest(BaseModel):
    follow_up_date: date
    reason: str = Field(min_length=3, max_length=255)
    notes: str | None = Field(default=None, max_length=1000)


class FollowUpResponse(BaseModel):
    id: int
    follow_up_date: date
    reason: str
    notes: str | None
    status: str
    created_at: datetime


class PatientJourneyResponse(BaseModel):
    current_stage: str
    stages: list[dict[str, object]]
    follow_ups: list[FollowUpResponse]
    consultation_summaries: list[ConsultationSummaryResponse]
    counts: dict[str, int]


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=1500)
    language: str = Field(default="ta", pattern="^(ta|en)$")
