-- Safe, additive migration for public doctor appointment requests (no login required).
-- Preserves all existing tables (including appointments and doctor_appointments) untouched.

USE ai_doctor_db;

CREATE TABLE IF NOT EXISTS appointment_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_id VARCHAR(32) NOT NULL UNIQUE,
    patient_name VARCHAR(100) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    hospital_name VARCHAR(160) NOT NULL,
    hospital_city VARCHAR(80) NOT NULL,
    doctor_name VARCHAR(120) NOT NULL,
    specialty VARCHAR(100) NOT NULL,
    preferred_date DATE NOT NULL,
    preferred_time VARCHAR(16) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'Pending Confirmation',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_appointment_requests_reference (reference_id),
    INDEX idx_appointment_requests_status (status),
    INDEX idx_appointment_requests_date (preferred_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
