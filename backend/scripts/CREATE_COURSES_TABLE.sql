-- ============================================
-- COURSES TABLE - CORRECTED SCHEMA
-- ============================================
-- This schema supports image upload feature
-- thumbnail VARCHAR(500) allows for:
--   - Local uploads: /uploads/thumbnails/image.png
--   - Cloud storage: https://cloudinary.com/...
--   - External URLs: https://example.com/image.jpg
-- ============================================

CREATE TABLE courses (
    id SERIAL PRIMARY KEY,
    instructor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    category_id INTEGER REFERENCES categories(id),
    level VARCHAR(20) CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    price DECIMAL(10,2) DEFAULT 0,
    
    -- Image URL/Path (increased from 255 to 500 for cloud storage support)
    thumbnail VARCHAR(500),
    
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    total_duration INTEGER,
    total_lessons INTEGER DEFAULT 0,
    total_enrollments INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_courses_instructor ON courses(instructor_id);
CREATE INDEX idx_courses_category ON courses(category_id);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_courses_slug ON courses(slug);
CREATE INDEX idx_courses_created_at ON courses(created_at);

-- Add comment to explain thumbnail field
COMMENT ON COLUMN courses.thumbnail IS 'Stores image URL/path (NOT the image itself). Supports local uploads and cloud storage URLs up to 500 characters.';
