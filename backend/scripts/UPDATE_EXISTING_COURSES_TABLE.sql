-- ============================================
-- UPDATE EXISTING COURSES TABLE
-- ============================================
-- Use this if you already have a courses table
-- and want to update the thumbnail field length
-- ============================================

-- Option 1: Update thumbnail column length
ALTER TABLE courses 
ALTER COLUMN thumbnail TYPE VARCHAR(500);

-- Verify the change
SELECT 
    column_name, 
    data_type, 
    character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'courses' 
AND column_name IN ('thumbnail', 'promo_video_url');

-- Expected output:
-- column_name      | data_type          | character_maximum_length
-- thumbnail        | character varying  | 500
-- promo_video_url  | character varying  | 500
