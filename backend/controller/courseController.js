import pool from '../config/db.js';

// Helper function to generate slug from title
const generateSlug = (title) => {
    const baseSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    // Limit to 200 characters to leave room for uniqueness suffix
    const truncatedSlug = baseSlug.substring(0, 200);

    // Add timestamp for uniqueness
    const timestamp = Date.now();
    return `${truncatedSlug}-${timestamp}`.substring(0, 255);
};

// ==============================  Get All Courses ==============================
const getAllCourses = async (req, res) => {
    try {
        const { search, category, level, minPrice, maxPrice, sort = 'newest' } = req.query;

        let query = `
      SELECT courses.*, users.name as instructor_name, categories.name as category_name,
             COUNT(DISTINCT enrollments.id) as enrollment_count
      FROM courses
      LEFT JOIN users ON courses.instructor_id = users.id
      LEFT JOIN categories ON courses.category_id = categories.id
      LEFT JOIN enrollments ON courses.id = enrollments.course_id
      WHERE courses.status = 'published'
    `;

        const params = [];
        let paramCount = 0;

        if (search) {
            paramCount++;
            query += ` AND (courses.title ILIKE $${paramCount} OR courses.description ILIKE $${paramCount})`;
            params.push(`%${search}%`);
        }

        if (category) {
            paramCount++;
            query += ` AND courses.category_id = $${paramCount}`;
            params.push(category);
        }

        if (level) {
            paramCount++;
            query += ` AND courses.level = $${paramCount}`;
            params.push(level);
        }

        if (minPrice) {
            paramCount++;
            query += ` AND courses.price >= $${paramCount}`;
            params.push(minPrice);
        }

        if (maxPrice) {
            paramCount++;
            query += ` AND courses.price <= $${paramCount}`;
            params.push(maxPrice);
        }

        query += ' GROUP BY courses.id, users.name, categories.name';

        // Sorting
        switch (sort) {
            case 'popular':
                query += ' ORDER BY courses.total_enrollments DESC';
                break;
            case 'rating':
                query += ' ORDER BY courses.average_rating DESC';
                break;
            case 'price_low':
                query += ' ORDER BY courses.price ASC';
                break;
            case 'price_high':
                query += ' ORDER BY courses.price DESC';
                break;
            default:
                query += ' ORDER BY courses.created_at DESC';
        }

        const result = await pool.query(query, params);
        res.json({ courses: result.rows });
    } catch (error) {
        console.error('Get courses error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// ==============================  Get Course by ID ==============================
const getCourseById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT courses.*, users.name as instructor_name, users.bio as instructor_bio, users.avatar as instructor_avatar,
              categories.name as category_name,
              (SELECT COUNT(*)::int FROM reviews WHERE course_id = courses.id) as review_count
       FROM courses
       LEFT JOIN users ON courses.instructor_id = users.id
       LEFT JOIN categories ON courses.category_id = categories.id
       WHERE courses.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }

        res.json({ course: result.rows[0] });
    } catch (error) {
        console.error('Get course error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// ==============================  Create Course (Instructor only) ==============================
const createCourse = async (req, res) => {
    try {
        const { title, description, category_id, level, price, thumbnail } = req.body;

        if (!title || !description) {
            return res.status(400).json({ error: 'Title and description are required' });
        }

        const slug = generateSlug(title);

        // Log all field lengths for debugging
        console.log('Field lengths:', {
            title: title?.length,
            slug: slug?.length,
            description: description?.length,
            thumbnail: thumbnail?.length,
            level: level?.length
        });

        // Validate and truncate VARCHAR(255) fields
        if (title && title.length > 255) {
            return res.status(400).json({ error: 'Title must be 255 characters or less' });
        }

        // Validate thumbnail URL length (VARCHAR(500) in database)
        let thumbnailUrl = thumbnail;
        if (thumbnail && thumbnail.length > 500) {
            console.warn('Thumbnail URL too long, truncating from', thumbnail.length, 'to 500 characters');
            thumbnailUrl = thumbnail.substring(0, 500);
        }

        if (slug && slug.length > 255) {
            return res.status(400).json({ error: 'Generated slug is too long, please use a shorter title' });
        }

        console.log('Inserting course with data:', {
            instructor_id: req.user.id,
            title,
            slug,
            description: description.substring(0, 50) + '...',
            category_id: category_id || null,
            level: level || 'beginner',
            price: price || 0,
            thumbnail: thumbnailUrl || null
        });

        const result = await pool.query(
            `INSERT INTO courses (instructor_id, title, slug, description, category_id, level, price, thumbnail)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
            [req.user.id, title, slug, description, category_id || null, level || 'beginner', price || 0, thumbnailUrl || null]
        );

        res.status(201).json({
            message: 'Course created successfully',
            course: result.rows[0]
        });
    } catch (error) {
        console.error('Create course error:', error);
        if (error.code === '23505') { // Unique violation
            res.status(400).json({ error: 'Course with this title already exists' });
        } else {
            res.status(500).json({ error: 'Server error' });
        }
    }
};

// ==============================  Update course (Instructor only) ==============================

const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category_id, level, price, thumbnail, status } = req.body;

        // Check if course created by instructor
        const courseCheck = await pool.query(
            'SELECT * FROM courses WHERE id = $1 AND instructor_id = $2',
            [id, req.user.id]
        );

        if (courseCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized to update this course' });
        }

        // This will generate slug if title is updated
        let slug = courseCheck.rows[0].slug;
        if (title && title !== courseCheck.rows[0].title) {
            slug = generateSlug(title);
        }

        const result = await pool.query(
            `UPDATE courses 
       SET title = COALESCE($1, title),
           slug = $2,
           description = COALESCE($3, description),
           category_id = COALESCE($4, category_id),
           level = COALESCE($5, level),
           price = COALESCE($6, price),
           thumbnail = COALESCE($7, thumbnail),
           status = COALESCE($8, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
            [title, slug, description, category_id, level, price, thumbnail, status, id]
        );

        res.json({
            message: 'Course updated successfully',
            course: result.rows[0]
        });
    } catch (error) {
        console.error('Update course error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// ==============================  Delete course (Instructor only) ============================== 

const deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if course created by instructor
        const courseCheck = await pool.query(
            'SELECT * FROM courses WHERE id = $1 AND instructor_id = $2',
            [id, req.user.id]
        );

        if (courseCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized to delete this course' });
        }

        await pool.query('DELETE FROM courses WHERE id = $1', [id]);

        res.json({ message: 'Course deleted successfully' });
    } catch (error) {
        console.error('Delete course error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};



// Get course curriculum
const getCourseCurriculum = async (req, res) => {
    try {
        const { id } = req.params;

        const sections = await pool.query(
            'SELECT * FROM sections WHERE course_id = $1 ORDER BY order_index',
            [id]
        );

        const curriculum = await Promise.all(
            sections.rows.map(async (section) => {
                const lessons = await pool.query(
                    `SELECT lessons.*, quizzes.id as quiz_id 
                     FROM lessons 
                     LEFT JOIN quizzes ON lessons.id = quizzes.lesson_id 
                     WHERE lessons.section_id = $1 
                     ORDER BY lessons.order_index`,
                    [section.id]
                );
                return {
                    ...section,
                    lessons: lessons.rows
                };
            })
        );

        res.json({ curriculum });
    } catch (error) {
        console.error('Get curriculum error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};



// Get instructor's courses
const getMyTeaching = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT courses.*, COUNT(DISTINCT enrollments.id) as enrollment_count
       FROM courses
       LEFT JOIN enrollments ON courses.id = enrollments.course_id
       WHERE courses.instructor_id = $1
       GROUP BY courses.id
       ORDER BY courses.created_at DESC`,
            [req.user.id]
        );

        res.json({ courses: result.rows });
    } catch (error) {
        console.error('Get my teaching error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};



export {
    getAllCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    getCourseCurriculum,
    getMyTeaching
};
