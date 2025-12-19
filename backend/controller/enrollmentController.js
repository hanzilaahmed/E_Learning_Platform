import pool from '../config/db.js';

// Enroll in course (Student only)
const enrollInCourse = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if course exists and is published
        const courseCheck = await pool.query(
            'SELECT * FROM courses WHERE id = $1 AND status = $2',
            [id, 'published']
        );

        if (courseCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Course not found or not available' });
        }

        // Check if already enrolled
        const enrollmentCheck = await pool.query(
            'SELECT * FROM enrollments WHERE student_id = $1 AND course_id = $2',
            [req.user.id, id]
        );

        if (enrollmentCheck.rows.length > 0) {
            return res.status(400).json({ error: 'Already enrolled in this course' });
        }

        // Create enrollment
        const result = await pool.query(
            'INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) RETURNING *',
            [req.user.id, id]
        );

        // Update course enrollment count
        await pool.query(
            'UPDATE courses SET total_enrollments = total_enrollments + 1 WHERE id = $1',
            [id]
        );

        res.status(201).json({
            message: 'Enrolled successfully',
            enrollment: result.rows[0]
        });
    } catch (error) {
        console.error('Enrollment error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get student's enrolled courses
const getMyCourses = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT courses.*, enrollments.progress, enrollments.enrolled_at, enrollments.completed_at, users.name as instructor_name
       FROM enrollments
       JOIN courses ON enrollments.course_id = courses.id
       LEFT JOIN users ON courses.instructor_id = users.id
       WHERE enrollments.student_id = $1
       ORDER BY enrollments.enrolled_at DESC`,
            [req.user.id]
        );

        res.json({ courses: result.rows });
    } catch (error) {
        console.error('Get my courses error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

export {
    enrollInCourse,
    getMyCourses
};
