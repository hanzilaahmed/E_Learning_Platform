-- Improved Courses Table Schema
-- This schema stores image URLs/paths, NOT the actual image data

CREATE TABLE courses (
    id SERIAL PRIMARY KEY,
    instructor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    category_id INTEGER REFERENCES categories(id),
    level VARCHAR(20) CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    price DECIMAL(10,2) DEFAULT 0,
    
    -- Image URL/Path (stores the location of the image file, not the image itself)
    -- Increased to 500 to accommodate cloud storage URLs (AWS S3, Cloudinary, etc.)
    thumbnail VARCHAR(500),
    
    -- Promo video URL (YouTube, Vimeo, etc.)
    promo_video_url VARCHAR(500),
    
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    total_duration INTEGER,
    total_lessons INTEGER DEFAULT 0,
    total_enrollments INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX idx_courses_instructor ON courses(instructor_id);
CREATE INDEX idx_courses_category ON courses(category_id);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_courses_slug ON courses(slug);

-- Example of what gets stored in the thumbnail field:
-- Local uploads: '/uploads/thumbnails/course-1734345678901-123456789.png'
-- Cloud URLs: 'https://res.cloudinary.com/demo/image/upload/v1234567890/course-thumbnail.jpg'
-- External URLs: 'https://images.unsplash.com/photo-1234567890/image.jpg'
