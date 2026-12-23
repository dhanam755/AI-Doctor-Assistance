-- =============================================================================
-- Migration 005: Medicine Catalog Clinical Safety & Source Provenance Extensions
-- Target Database: ai_doctor_db
-- Execution: Run MANUALLY in MySQL Workbench as root@localhost (DDL owner).
--            Keep application user `ai_doctor_app` strictly DML-only.
-- Safety: Strictly additive & non-destructive. Zero existing tables or rows
--         are dropped, truncated, or overwritten.
-- =============================================================================

USE ai_doctor_db;

ALTER TABLE medicines
    ADD COLUMN active_ingredients VARCHAR(500) NULL AFTER generic_name,
    ADD COLUMN salt_composition VARCHAR(500) NULL AFTER active_ingredients,
    ADD COLUMN warnings TEXT NULL AFTER side_effects,
    ADD COLUMN boxed_warning TEXT NULL AFTER warnings,
    ADD COLUMN drug_interactions TEXT NULL AFTER contraindications,
    ADD COLUMN allergy_warnings TEXT NULL AFTER drug_interactions,
    ADD COLUMN pregnancy_caution TEXT NULL AFTER allergy_warnings,
    ADD COLUMN rxcui VARCHAR(32) NULL AFTER barcode,
    ADD COLUMN dailymed_setid VARCHAR(64) NULL AFTER rxcui,
    ADD COLUMN source_name VARCHAR(160) NULL AFTER dailymed_setid,
    ADD COLUMN source_url VARCHAR(500) NULL AFTER source_name,
    ADD COLUMN last_updated_at DATETIME NULL AFTER source_url;

CREATE INDEX idx_medicines_rxcui ON medicines (rxcui);
CREATE INDEX idx_medicines_source ON medicines (source_name);
CREATE INDEX idx_medicines_brand_form ON medicines (brand, form);
