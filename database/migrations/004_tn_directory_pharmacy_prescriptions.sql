-- =============================================================================
-- Migration 004: Tamil Nadu 38-District Directory, Live Pharmacy Inventory &
--                Prescription Upload/Delete Metadata
-- Target Database: ai_doctor_db
-- Execution: Run MANUALLY in MySQL Workbench using root@localhost (DDL owner).
--            Keep application user `ai_doctor_app` strictly DML-only.
-- Safety: Strictly additive & non-destructive. Zero existing tables or rows
--         are dropped or modified destructively.
-- =============================================================================

USE ai_doctor_db;

-- 1. Extend existing `doctors` table with district, qualification, coordinates,
--    and verification provenance metadata.
ALTER TABLE doctors
    ADD COLUMN district VARCHAR(60) NULL AFTER city,
    ADD COLUMN qualification VARCHAR(150) NULL AFTER specialty,
    ADD COLUMN latitude DECIMAL(10, 8) NULL AFTER pincode,
    ADD COLUMN longitude DECIMAL(11, 8) NULL AFTER latitude,
    ADD COLUMN verification_status ENUM('verified', 'pending', 'unverified')
        NOT NULL DEFAULT 'unverified' AFTER languages_spoken,
    ADD COLUMN verification_source VARCHAR(160) NULL AFTER verification_status,
    ADD COLUMN last_verified_at DATETIME NULL AFTER verification_source;

CREATE INDEX idx_doctors_district ON doctors (district);
CREATE INDEX idx_doctors_verification ON doctors (verification_status);
CREATE INDEX idx_doctors_geo ON doctors (latitude, longitude);

-- 2. Extend existing `pharmacies` table with district, verification provenance,
--    and live inventory provider integration flags.
ALTER TABLE pharmacies
    ADD COLUMN district VARCHAR(60) NULL AFTER city,
    ADD COLUMN verification_status ENUM('verified', 'pending', 'unverified')
        NOT NULL DEFAULT 'unverified' AFTER online_payment,
    ADD COLUMN source_name VARCHAR(160) NULL AFTER verification_status,
    ADD COLUMN last_verified_at DATETIME NULL AFTER source_name,
    ADD COLUMN inventory_provider VARCHAR(80) NULL AFTER last_verified_at,
    ADD COLUMN inventory_api_enabled TINYINT(1) NOT NULL DEFAULT 0 AFTER inventory_provider;

CREATE INDEX idx_pharmacies_district ON pharmacies (district);
CREATE INDEX idx_pharmacies_verification ON pharmacies (verification_status);

-- 3. Additive `pharmacy_inventory` table for participating pharmacy live stock
--    and retail price feeds (strictly separate from OpenFDA reference data).
CREATE TABLE IF NOT EXISTS pharmacy_inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pharmacy_id INT NOT NULL,
    medicine_id INT NULL,
    medicine_name VARCHAR(150) NOT NULL,
    generic_name VARCHAR(150) NULL,
    stock_status ENUM('in_stock', 'out_of_stock', 'limited_stock', 'unverified')
        NOT NULL DEFAULT 'unverified',
    price_inr DECIMAL(10, 2) NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'INR',
    source_type ENUM('live_api', 'manual', 'unverified') NOT NULL DEFAULT 'unverified',
    provider_name VARCHAR(100) NULL,
    last_updated_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_pharmacy_inventory_pharmacy
        FOREIGN KEY (pharmacy_id) REFERENCES pharmacies (id) ON DELETE CASCADE,
    CONSTRAINT fk_pharmacy_inventory_medicine
        FOREIGN KEY (medicine_id) REFERENCES medicines (id) ON DELETE SET NULL,
    INDEX idx_pharmacy_inventory_lookup (pharmacy_id, medicine_name),
    INDEX idx_pharmacy_inventory_medicine (medicine_name, stock_status),
    INDEX idx_pharmacy_inventory_updated (last_updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Extend existing `prescriptions` table with OCR status, extracted doctor
--    name, explicit patient consent flag, and retention-safe soft delete timestamp.
ALTER TABLE prescriptions
    ADD COLUMN doctor_name_extracted VARCHAR(120) NULL AFTER doctor_id,
    ADD COLUMN ocr_status ENUM('not_started', 'completed', 'needs_manual_review', 'failed')
        NOT NULL DEFAULT 'not_started' AFTER ocr_text,
    ADD COLUMN patient_consent_saved TINYINT(1) NOT NULL DEFAULT 0 AFTER doctor_verification_status,
    ADD COLUMN deleted_at DATETIME NULL AFTER updated_at;

CREATE INDEX idx_prescriptions_user_deleted ON prescriptions (user_id, deleted_at);

-- 5. Grant DML-only privileges on new `pharmacy_inventory` table to `ai_doctor_app`.
--    (Do NOT grant DROP, ALTER, or CREATE privileges to the application account.)
GRANT SELECT, INSERT, UPDATE, DELETE ON ai_doctor_db.pharmacy_inventory TO 'ai_doctor_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON ai_doctor_db.pharmacy_inventory TO 'ai_doctor_app'@'127.0.0.1';
FLUSH PRIVILEGES;
