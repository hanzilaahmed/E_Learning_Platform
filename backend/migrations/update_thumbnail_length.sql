-- Migration: Increase thumbnail field length from VARCHAR(255) to VARCHAR(500)
-- This allows for longer cloud storage URLs (AWS S3, Cloudinary, etc.)

-- Backup current data (optional but recommended)
-- CREATE TABLE courses_backup AS SELECT * FROM courses;

-- Alter the thumbnail column to support longer URLs
ALTER TABLE courses 
ALTER COLUMN thumbnail TYPE VARCHAR(500);

-- Verify the change
SELECT column_name, data_type, character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'courses' AND column_name = 'thumbnail';

-- Expected output:
-- column_name | data_type      | character_maximum_length
-- thumbnail   | character varying | 500
