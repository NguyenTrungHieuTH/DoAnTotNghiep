-- Migration: Add consultation form columns to medical_records table
-- This stores patient/service/follow-up information from doctor's consultation form

-- Drop old extended_data_json column if it exists
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
           WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'extended_data_json')
BEGIN
    ALTER TABLE medical_records DROP COLUMN extended_data_json;
    PRINT 'Dropped old extended_data_json column';
END

-- Add patient info columns from form
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'patient_owner_name')
    ALTER TABLE medical_records ADD patient_owner_name NVARCHAR(100) NULL;

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'patient_pet_name')
    ALTER TABLE medical_records ADD patient_pet_name NVARCHAR(100) NULL;

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'patient_phone')
    ALTER TABLE medical_records ADD patient_phone NVARCHAR(30) NULL;

-- Add service info columns from form
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'service_purpose')
    ALTER TABLE medical_records ADD service_purpose NVARCHAR(255) NULL;

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'service_mode')
    ALTER TABLE medical_records ADD service_mode NVARCHAR(30) NULL;

-- Add follow-up columns
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'has_follow_up')
    ALTER TABLE medical_records ADD has_follow_up BIT NULL;

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'follow_up_date')
    ALTER TABLE medical_records ADD follow_up_date DATE NULL;

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'follow_up_time')
    ALTER TABLE medical_records ADD follow_up_time TIME NULL;

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'follow_up_note')
    ALTER TABLE medical_records ADD follow_up_note NVARCHAR(500) NULL;

-- Add vaccination and grooming data (stored as JSON for complex nested data)
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'vaccination_data_json')
    ALTER TABLE medical_records ADD vaccination_data_json NVARCHAR(MAX) NULL;

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'medical_records' AND COLUMN_NAME = 'grooming_data_json')
    ALTER TABLE medical_records ADD grooming_data_json NVARCHAR(MAX) NULL;

-- Add helpful index on pharmacist_fulfilled for faster filtering
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_medical_records_pharmacist_fulfilled')
BEGIN
    CREATE INDEX idx_medical_records_pharmacist_fulfilled 
    ON medical_records(pharmacist_fulfilled) 
    WHERE pharmacist_fulfilled = 0;
    PRINT 'Created index for pharmacist_fulfilled';
END

PRINT 'Migration completed: All consultation columns added successfully';
