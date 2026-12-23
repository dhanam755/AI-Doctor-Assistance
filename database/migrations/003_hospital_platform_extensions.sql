-- ============================================================================
-- Migration 003: Hospital-Level Platform Extensions (Additive & Non-Destructive)
-- Target Database: ai_doctor_db (MySQL 8.0+)
-- Execute manually in MySQL Workbench as root@localhost.
--
-- SAFETY GUARANTEES:
-- 1. Zero destructive operations (no DROP TABLE, TRUNCATE, or DELETE).
-- 2. Preserves all 16 existing tables, 2 views, and all existing records.
-- 3. Keeps ai_doctor_app DML-only (SELECT, INSERT, UPDATE, DELETE on ai_doctor_db.*).
-- ============================================================================

USE ai_doctor_db;

-- ----------------------------------------------------------------------------
-- 1. Extend existing `users` table with role-based access control (RBAC)
-- ----------------------------------------------------------------------------
ALTER TABLE users
    ADD COLUMN role ENUM('patient', 'doctor', 'admin') NOT NULL DEFAULT 'patient' AFTER email,
    ADD INDEX idx_users_role (role);

-- ----------------------------------------------------------------------------
-- 2. Extend existing `doctors` table with user link, qualification & verification
-- ----------------------------------------------------------------------------
ALTER TABLE doctors
    ADD COLUMN user_id INT NULL AFTER id,
    ADD COLUMN qualification VARCHAR(150) NULL AFTER specialty,
    ADD COLUMN verification_status ENUM('unverified', 'pending', 'verified', 'rejected')
        NOT NULL DEFAULT 'unverified' AFTER license_number,
    ADD CONSTRAINT fk_doctors_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    ADD INDEX idx_doctors_verification (verification_status),
    ADD INDEX idx_doctors_user (user_id);

-- ----------------------------------------------------------------------------
-- 3. Extend existing `appointment_requests` with optional patient & doctor FKs
--    (Preserves all existing rows; NULL allowed for legacy unauthenticated rows)
-- ----------------------------------------------------------------------------
ALTER TABLE appointment_requests
    ADD COLUMN user_id INT NULL AFTER reference_id,
    ADD COLUMN doctor_id INT NULL AFTER user_id,
    ADD CONSTRAINT fk_appointment_requests_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_appointment_requests_doctor
        FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL,
    ADD INDEX idx_appointment_requests_user (user_id),
    ADD INDEX idx_appointment_requests_doctor (doctor_id);

-- ----------------------------------------------------------------------------
-- 4. Appointment Status History (real audited transitions only — never invented)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointment_status_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_request_id INT NOT NULL,
    previous_status VARCHAR(40) NULL,
    new_status VARCHAR(40) NOT NULL,
    changed_by_user_id INT NULL,
    change_note VARCHAR(300) NULL,
    changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_apt_history_request
        FOREIGN KEY (appointment_request_id) REFERENCES appointment_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_apt_history_user
        FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_apt_history_request_time (appointment_request_id, changed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Doctor Verifications (separates verified clinicians from unverified listings)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_verifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id INT NOT NULL,
    registration_council VARCHAR(120) NOT NULL,
    registration_number VARCHAR(80) NOT NULL,
    document_reference VARCHAR(255) NULL,
    status ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
    reviewed_by_user_id INT NULL,
    review_notes VARCHAR(500) NULL,
    verified_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_doc_verif_doctor
        FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    CONSTRAINT fk_doc_verif_reviewer
        FOREIGN KEY (reviewed_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY uq_doc_verif_reg (registration_council, registration_number),
    INDEX idx_doc_verif_doctor_status (doctor_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Patient Consents (explicit opt-in before storing AI summaries / sharing records)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patient_consents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    consent_type ENUM(
        'ai_consultation_summary',
        'doctor_record_access',
        'discharge_summary_draft',
        'teleconsultation_session'
    ) NOT NULL,
    granted TINYINT(1) NOT NULL DEFAULT 0,
    granted_to_doctor_id INT NULL,
    scope_note VARCHAR(300) NULL,
    granted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at DATETIME NULL,
    CONSTRAINT fk_consents_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_consents_doctor
        FOREIGN KEY (granted_to_doctor_id) REFERENCES doctors(id) ON DELETE SET NULL,
    INDEX idx_consents_user_type (user_id, consent_type, granted)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. AI Virtual Doctor Sessions (no audio recordings stored by default)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS virtual_consultation_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_token VARCHAR(64) NOT NULL UNIQUE,
    user_id INT NULL,
    language ENUM('en', 'ta') NOT NULL DEFAULT 'en',
    emergency_triggered TINYINT(1) NOT NULL DEFAULT 0,
    consent_to_save TINYINT(1) NOT NULL DEFAULT 0,
    status ENUM('active', 'ended', 'emergency_escalated') NOT NULL DEFAULT 'active',
    started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME NULL,
    CONSTRAINT fk_vcs_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_vcs_user_started (user_id, started_at),
    INDEX idx_vcs_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Consultation & Discharge Draft Summaries (AI drafts require clinician approval)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS consultation_summaries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    virtual_session_id INT NULL,
    consultation_id INT NULL,
    summary_type ENUM('ai_virtual_consultation', 'human_consultation', 'discharge_draft')
        NOT NULL DEFAULT 'ai_virtual_consultation',
    language ENUM('en', 'ta') NOT NULL DEFAULT 'en',
    summary_text TEXT NOT NULL,
    follow_up_instructions TEXT NULL,
    approval_status ENUM('draft', 'clinician_approved', 'rejected') NOT NULL DEFAULT 'draft',
    approved_by_doctor_id INT NULL,
    approved_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_csum_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_csum_vcs
        FOREIGN KEY (virtual_session_id) REFERENCES virtual_consultation_sessions(id) ON DELETE SET NULL,
    CONSTRAINT fk_csum_consultation
        FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE SET NULL,
    CONSTRAINT fk_csum_doctor
        FOREIGN KEY (approved_by_doctor_id) REFERENCES doctors(id) ON DELETE SET NULL,
    INDEX idx_csum_user_type (user_id, summary_type, created_at),
    INDEX idx_csum_approval (approval_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. Follow-Up Records (real patient follow-up reminders for Journey Tracker)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS follow_up_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    consultation_id INT NULL,
    appointment_request_id INT NULL,
    doctor_id INT NULL,
    follow_up_date DATE NOT NULL,
    reason VARCHAR(255) NOT NULL,
    notes TEXT NULL,
    status ENUM('scheduled', 'completed', 'missed', 'cancelled') NOT NULL DEFAULT 'scheduled',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_followup_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_followup_consultation
        FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE SET NULL,
    CONSTRAINT fk_followup_apt_req
        FOREIGN KEY (appointment_request_id) REFERENCES appointment_requests(id) ON DELETE SET NULL,
    CONSTRAINT fk_followup_doctor
        FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL,
    INDEX idx_followup_user_date (user_id, follow_up_date, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
