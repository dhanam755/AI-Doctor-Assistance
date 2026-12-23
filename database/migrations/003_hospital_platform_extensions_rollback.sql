-- ============================================================================
-- Rollback Script for Migration 003: Hospital-Level Platform Extensions
-- Target Database: ai_doctor_db
--
-- WARNING: Execute ONLY if you intentionally want to revert Migration 003.
-- This script ONLY removes the 6 new tables and columns introduced by 003.
-- It does NOT drop or delete any of the 16 pre-existing tables or existing rows.
-- ============================================================================

USE ai_doctor_db;

-- Drop new tables in reverse foreign-key dependency order
DROP TABLE IF EXISTS follow_up_records;
DROP TABLE IF EXISTS consultation_summaries;
DROP TABLE IF EXISTS virtual_consultation_sessions;
DROP TABLE IF EXISTS patient_consents;
DROP TABLE IF EXISTS doctor_verifications;
DROP TABLE IF EXISTS appointment_status_history;

-- Revert additive columns on appointment_requests
ALTER TABLE appointment_requests
    DROP FOREIGN KEY fk_appointment_requests_doctor,
    DROP FOREIGN KEY fk_appointment_requests_user,
    DROP INDEX idx_appointment_requests_doctor,
    DROP INDEX idx_appointment_requests_user,
    DROP COLUMN doctor_id,
    DROP COLUMN user_id;

-- Revert additive columns on doctors
ALTER TABLE doctors
    DROP FOREIGN KEY fk_doctors_user,
    DROP INDEX idx_doctors_user,
    DROP INDEX idx_doctors_verification,
    DROP COLUMN verification_status,
    DROP COLUMN qualification,
    DROP COLUMN user_id;

-- Revert additive role column on users
ALTER TABLE users
    DROP INDEX idx_users_role,
    DROP COLUMN role;
