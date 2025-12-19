-- ============================================
-- DROP PROMO_VIDEO_URL COLUMN FROM COURSES
-- ============================================
-- Use this to remove the promo_video_url column
-- from an existing courses table
-- ============================================

-- Drop the promo_video_url column
ALTER TABLE courses 
DROP COLUMN IF EXISTS promo_video_url;

-- Verify the column was removed
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'courses' 
ORDER BY ordinal_position;
