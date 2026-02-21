-- Migration: Add Appointments Table for Appointment System
-- Description: Creates appointments table with international user support

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    
    -- Patient Information
    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    patient_name VARCHAR(200) NOT NULL,
    patient_phone VARCHAR(20) NOT NULL,
    patient_email VARCHAR(255),
    
    -- Location Information for International Support
    country VARCHAR(50) NOT NULL DEFAULT 'India',
    city VARCHAR(100),
    timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
    
    -- Appointment Details
    appointment_type VARCHAR(50) NOT NULL,
    department VARCHAR(100),
    doctor_name VARCHAR(200),
    appointment_date TIMESTAMP NOT NULL,
    appointment_end_time TIMESTAMP,
    duration_minutes INTEGER DEFAULT 30,
    
    -- Status and Management
    status VARCHAR(50) NOT NULL DEFAULT 'Scheduled',
    priority VARCHAR(20) DEFAULT 'Normal',
    
    -- Additional Information
    reason TEXT,
    notes TEXT,
    special_requirements TEXT,
    
    -- Reference and Tracking
    reference_number VARCHAR(50) UNIQUE NOT NULL,
    is_followup BOOLEAN DEFAULT FALSE,
    followup_of_appointment_id INTEGER REFERENCES appointments(id) ON DELETE SET NULL,
    
    -- Metadata
    created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    
    -- Constraints
    CONSTRAINT chk_priority CHECK (priority IN ('Low', 'Normal', 'High', 'Emergency')),
    CONSTRAINT chk_status CHECK (status IN ('Scheduled', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'No Show')),
    CONSTRAINT chk_appointment_type CHECK (appointment_type IN ('General Checkup', 'Follow-up', 'Consultation', 'Emergency', 'Vaccination', 'Diagnostic Test', 'Surgery', 'Therapy'))
);

-- Create indexes for better query performance
CREATE INDEX idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX idx_appointments_reference_number ON appointments(reference_number);
CREATE INDEX idx_appointments_appointment_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_country ON appointments(country);
CREATE INDEX idx_appointments_created_at ON appointments(created_at);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_appointments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_appointments_updated_at
    BEFORE UPDATE ON appointments
    FOR EACH ROW
    EXECUTE FUNCTION update_appointments_updated_at();

-- Comments for documentation
COMMENT ON TABLE appointments IS 'Stores appointment information with support for both Indian and international patients';
COMMENT ON COLUMN appointments.country IS 'Patient country for international appointment scheduling';
COMMENT ON COLUMN appointments.timezone IS 'Timezone for appointment scheduling (default: Asia/Kolkata for India)';
COMMENT ON COLUMN appointments.special_requirements IS 'Special requirements for international patients (language preference, etc.)';
COMMENT ON COLUMN appointments.reference_number IS 'Unique reference number for appointment tracking';
