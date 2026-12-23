-- Backward-compatible additions to the existing prescriptions table.
-- Run once against ai_doctor_db after confirming the table exists.
-- No users or existing prescription rows are deleted or rewritten.

ALTER TABLE prescriptions
    ADD COLUMN source_file_path VARCHAR(500) NULL,
    ADD COLUMN source_file_sha256 CHAR(64) NULL,
    ADD COLUMN source_mime_type VARCHAR(100) NULL,
    ADD COLUMN source_file_size_bytes INT NULL,
    ADD COLUMN ocr_text TEXT NULL,
    ADD COLUMN user_verification_status ENUM('pending', 'verified', 'rejected')
        NOT NULL DEFAULT 'pending',
    ADD COLUMN doctor_verification_status ENUM('not_requested', 'pending', 'verified', 'rejected')
        NOT NULL DEFAULT 'not_requested';

CREATE INDEX idx_prescriptions_user_verification
    ON prescriptions (user_id, user_verification_status);
