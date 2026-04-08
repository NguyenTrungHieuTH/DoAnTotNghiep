-- Migration: Add extended_data_json column to medical_records table to store comprehensive consultation data
-- This stores patient info, service details, vaccination/grooming data, follow-up info, etc. that frontend sends

ALTER TABLE medical_records
ADD extended_data_json NVARCHAR(MAX) NULL;

-- Add index to help queries if needed in future
CREATE INDEX idx_medical_records_pharmacist_fulfilled 
ON medical_records(pharmacist_fulfilled) 
WHERE pharmacist_fulfilled = 0;
