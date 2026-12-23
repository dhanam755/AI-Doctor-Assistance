-- =============================================================================
-- Rollback for Migration 004
-- Reverts ONLY the additive columns and table introduced by Migration 004.
-- Does NOT drop existing core tables (`doctors`, `pharmacies`, `medicines`,
-- `prescriptions`, `health_records`, `users`, `consultations`).
-- =============================================================================

USE ai_doctor_db;

DROP TABLE IF EXISTS pharmacy_inventory;

DROP INDEX idx_prescriptions_user_deleted ON prescriptions;
ALTER TABLE prescriptions
    DROP COLUMN deleted_at,
    DROP COLUMN patient_consent_saved,
    DROP COLUMN ocr_status,
    DROP COLUMN doctor_name_extracted;

DROP INDEX idx_pharmacies_verification ON pharmacies;
DROP INDEX idx_pharmacies_district ON pharmacies;
ALTER TABLE pharmacies
    DROP COLUMN inventory_api_enabled,
    DROP COLUMN inventory_provider,
    DROP COLUMN last_verified_at,
    DROP COLUMN source_name,
    DROP COLUMN verification_status,
    DROP COLUMN district;

DROP INDEX idx_doctors_geo ON doctors;
DROP INDEX idx_doctors_verification ON doctors;
DROP INDEX idx_doctors_district ON doctors;
ALTER TABLE doctors
    DROP COLUMN last_verified_at,
    DROP COLUMN verification_source,
    DROP COLUMN verification_status,
    DROP COLUMN longitude,
    DROP COLUMN latitude,
    DROP COLUMN qualification,
    DROP COLUMN district;
