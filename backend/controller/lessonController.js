import pool from '../config/db.js';

// Create lesson
const createLesson = async (req, res) => {
    try {
        const { section_id, title, content_type, video_url, text_content, duration, order_index, is_preview } = req.body;

        if (!section_id || !title || !content_type || order_index === undefined) {
            return res.status(400).json({ error: 'Section ID, title, content type, and order are required' });
        }

        // Verify section belongs to instructor's course
        const sectionCheck = await pool.query(
            `SELECT sections.* FROM sections
       JOIN courses ON sections.course_id = courses.id
       WHERE sections.id = $1 AND courses.instructor_id = $2`,
            [section_id, req.user.id]
        );

        if (sectionCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const result = await pool.query(
            `INSERT INTO lessons (section_id, title, content_type, video_url, text_content, duration, order_index, is_preview)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [section_id, title, content_type, video_url || null, text_content || null, duration || null, order_index, is_preview || false]
        );

        // Update course total lessons
        const courseId = sectionCheck.rows[0].course_id;
        await pool.query(
            'UPDATE courses SET total_lessons = total_lessons + 1 WHERE id = $1',
            [courseId]
        );

        res.status(201).json({
            message: 'Lesson created successfully',
            lesson: result.rows[0]
        });
    } catch (error) {
        console.error('Create lesson error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get lesson by ID
const getLessonById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query('SELECT * FROM lessons WHERE id = $1', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Lesson not found' });
        }

        res.json({ lesson: result.rows[0] });
    } catch (error) {
        console.error('Get lesson error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Update lesson
const updateLesson = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content_type, video_url, text_content, duration, order_index, is_preview } = req.body;

        // Verify lesson belongs to instructor's course
        const lessonCheck = await pool.query(
            `SELECT lessons.* FROM lessons
       JOIN sections ON lessons.section_id = sections.id
       JOIN courses ON sections.course_id = courses.id
       WHERE lessons.id = $1 AND courses.instructor_id = $2`,
            [id, req.user.id]
        );

        if (lessonCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const result = await pool.query(
            `UPDATE lessons 
       SET title = COALESCE($1, title),
           content_type = COALESCE($2, content_type),
           video_url = COALESCE($3, video_url),
           text_content = COALESCE($4, text_content),
           duration = COALESCE($5, duration),
           order_index = COALESCE($6, order_index),
           is_preview = COALESCE($7, is_preview)
       WHERE id = $8
       RETURNING *`,
            [title, content_type, video_url, text_content, duration, order_index, is_preview, id]
        );

        res.json({
            message: 'Lesson updated successfully',
            lesson: result.rows[0]
        });
    } catch (error) {
        console.error('Update lesson error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Delete lesson
const deleteLesson = async (req, res) => {
    try {
        const { id } = req.params;

        // Verify lesson belongs to instructor's course
        const lessonCheck = await pool.query(
            `SELECT lessons.*, sections.course_id FROM lessons
       JOIN sections ON lessons.section_id = sections.id
       JOIN courses ON sections.course_id = courses.id
       WHERE lessons.id = $1 AND courses.instructor_id = $2`,
            [id, req.user.id]
        );

        if (lessonCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const courseId = lessonCheck.rows[0].course_id;

        await pool.query('DELETE FROM lessons WHERE id = $1', [id]);

        // Update course total lessons
        await pool.query(
            'UPDATE courses SET total_lessons = total_lessons - 1 WHERE id = $1',
            [courseId]
        );

        res.json({ message: 'Lesson deleted successfully' });
    } catch (error) {
        console.error('Delete lesson error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Mark lesson as complete
const markLessonComplete = async (req, res) => {
    try {
        const { id } = req.params;

        // Get enrollment for this lesson's course
        const enrollmentResult = await pool.query(
            `SELECT enrollments.id as enrollment_id, enrollments.course_id FROM enrollments
       JOIN courses ON enrollments.course_id = courses.id
       JOIN sections ON sections.course_id = courses.id
       JOIN lessons ON lessons.section_id = sections.id
       WHERE lessons.id = $1 AND enrollments.student_id = $2`,
            [id, req.user.id]
        );

        if (enrollmentResult.rows.length === 0) {
            return res.status(404).json({ error: 'Enrollment not found' });
        }

        const enrollmentId = enrollmentResult.rows[0].enrollment_id;
        const courseId = enrollmentResult.rows[0].course_id;

        // Check if already completed
        const progressCheck = await pool.query(
            'SELECT * FROM lesson_progress WHERE enrollment_id = $1 AND lesson_id = $2',
            [enrollmentId, id]
        );

        if (progressCheck.rows.length > 0) {
            return res.json({ message: 'Lesson already completed' });
        }

        // Mark as complete
        await pool.query(
            'INSERT INTO lesson_progress (enrollment_id, lesson_id, completed, completed_at) VALUES ($1, $2, true, CURRENT_TIMESTAMP)',
            [enrollmentId, id]
        );

        // Calculate and update course progress
        const totalLessons = await pool.query(
            `SELECT COUNT(*) as total FROM lessons
       JOIN sections ON lessons.section_id = sections.id
       WHERE sections.course_id = $1`,
            [courseId]
        );

        const completedLessons = await pool.query(
            `SELECT COUNT(*) as completed FROM lesson_progress
       JOIN lessons ON lesson_progress.lesson_id = lessons.id
       JOIN sections ON lessons.section_id = sections.id
       WHERE lesson_progress.enrollment_id = $1 AND sections.course_id = $2 AND lesson_progress.completed = true`,
            [enrollmentId, courseId]
        );

        const progress = Math.round((completedLessons.rows[0].completed / totalLessons.rows[0].total) * 100);

        await pool.query(
            'UPDATE enrollments SET progress = $1 WHERE id = $2',
            [progress, enrollmentId]
        );

        // Check if course is 100% complete
        if (progress === 100) {
            await pool.query(
                'UPDATE enrollments SET completed_at = CURRENT_TIMESTAMP WHERE id = $1',
                [enrollmentId]
            );
        }

        res.json({
            message: 'Lesson marked as complete',
            progress
        });
    } catch (error) {
        console.error('Mark lesson complete error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

export {
    createLesson,
    getLessonById,
    updateLesson,
    deleteLesson,
    markLessonComplete
};

