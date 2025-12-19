import pool from '../config/db.js';

// Create review
const createReview = async (req, res) => {
    try {
        const { course_id, rating, review } = req.body;

        if (!course_id || !rating) {
            return res.status(400).json({ error: 'Course ID and rating are required' });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        // Check if student is enrolled
        const enrollmentCheck = await pool.query(
            'SELECT * FROM enrollments WHERE student_id = $1 AND course_id = $2',
            [req.user.id, course_id]
        );

        if (enrollmentCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Must be enrolled to review' });
        }

        // Check if already reviewed
        const existingReview = await pool.query(
            'SELECT * FROM reviews WHERE student_id = $1 AND course_id = $2',
            [req.user.id, course_id]
        );

        if (existingReview.rows.length > 0) {
            return res.status(400).json({ error: 'You have already reviewed this course' });
        }

        const result = await pool.query(
            'INSERT INTO reviews (course_id, student_id, rating, review) VALUES ($1, $2, $3, $4) RETURNING *',
            [course_id, req.user.id, rating, review || null]
        );

        // Update course average rating
        await updateCourseRating(course_id);

        res.status(201).json({
            message: 'Review created successfully',
            review: result.rows[0]
        });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Update review
const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, review } = req.body;

        // Verify review belongs to user
        const reviewCheck = await pool.query(
            'SELECT * FROM reviews WHERE id = $1 AND student_id = $2',
            [id, req.user.id]
        );

        if (reviewCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const result = await pool.query(
            `UPDATE reviews 
       SET rating = COALESCE($1, rating),
           review = COALESCE($2, review),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
            [rating, review, id]
        );

        // Update course average rating
        await updateCourseRating(reviewCheck.rows[0].course_id);

        res.json({
            message: 'Review updated successfully',
            review: result.rows[0]
        });
    } catch (error) {
        console.error('Update review error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Delete review
const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        // Verify review belongs to user
        const reviewCheck = await pool.query(
            'SELECT * FROM reviews WHERE id = $1 AND student_id = $2',
            [id, req.user.id]
        );

        if (reviewCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const courseId = reviewCheck.rows[0].course_id;

        await pool.query('DELETE FROM reviews WHERE id = $1', [id]);

        // Update course average rating
        await updateCourseRating(courseId);

        res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Mark review as helpful
const markHelpful = async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query(
            'UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = $1',
            [id]
        );

        res.json({ message: 'Marked as helpful' });
    } catch (error) {
        console.error('Mark helpful error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get course reviews
const getCourseReviews = async (req, res) => {
    try {
        const { course_id } = req.params;

        const result = await pool.query(
            `SELECT reviews.*, users.name as student_name, users.avatar as student_avatar
       FROM reviews
       JOIN users ON reviews.student_id = users.id
       WHERE reviews.course_id = $1
       ORDER BY reviews.helpful_count DESC, reviews.created_at DESC`,
            [course_id]
        );

        res.json({ reviews: result.rows });
    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Helper function to update course average rating
async function updateCourseRating(courseId) {
    const result = await pool.query(
        'SELECT AVG(rating) as avg_rating FROM reviews WHERE course_id = $1',
        [courseId]
    );

    const avgRating = result.rows[0].avg_rating || 0;

    await pool.query(
        'UPDATE courses SET average_rating = $1 WHERE id = $2',
        [avgRating, courseId]
    );
}

export {
    createReview,
    updateReview,
    deleteReview,
    markHelpful,
    getCourseReviews
};

