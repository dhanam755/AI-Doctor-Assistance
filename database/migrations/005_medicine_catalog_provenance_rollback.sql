-- =============================================================================
-- Rollback for Migration 005
-- Reverts ONLY the additive columns and indexes added to `medicines`.
-- Does NOT drop `medicines` or delete existing medicine records.
-- =============================================================================

USE ai_doctor_db;

DROP INDEX idx_medicines_brand_form ON medicines;
DROP INDEX idx_medicines_source ON medicines;
DROP INDEX idx_medicines_rxcui ON medicines;

ALTER TABLE medicines
    DROP COLUMN last_updated_at,
    DROP COLUMN source_url,
    DROP COLUMN source_name,
    DROP COLUMN dailymed_setid,
    DROP COLUMN rxcui,
    DROP COLUMN pregnancy_caution,
    DROP COLUMN allergy_warnings,
    DROP COLUMN drug_interactions,
    DROP COLUMN boxed_warning,
    DROP COLUMN warnings,
    DROP COLUMN salt_composition,
    DROP COLUMN active_ingredients;
