import pool from '../config/db.js';

// Create assignment
const createAssignment = async (req, res) => {
    try {
        const { lesson_id, title, description, due_date, max_score } = req.body;

        if (!lesson_id || !title) {
            return res.status(400).json({ error: 'Lesson ID and title are required' });
        }

        // Verify lesson belongs to instructor's course
        const lessonCheck = await pool.query(
            `SELECT lessons.* FROM lessons
       JOIN sections ON lessons.section_id = sections.id
       JOIN courses ON sections.course_id = courses.id
       WHERE lessons.id = $1 AND courses.instructor_id = $2`,
            [lesson_id, req.user.id]
        );

        if (lessonCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const result = await pool.query(
            'INSERT INTO assignments (lesson_id, title, description, due_date, max_score) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [lesson_id, title, description || null, due_date || null, max_score || 100]
        );

        res.status(201).json({
            message: 'Assignment created successfully',
            assignment: result.rows[0]
        });
    } catch (error) {
        console.error('Create assignment error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get assignment
const getAssignment = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query('SELECT * FROM assignments WHERE id = $1', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        // Check if student has submitted
        if (req.user.role === 'student') {
            const submissionResult = await pool.query(
                'SELECT * FROM assignment_submissions WHERE assignment_id = $1 AND student_id = $2',
                [id, req.user.id]
            );

            return res.json({
                assignment: result.rows[0],
                submission: submissionResult.rows[0] || null
            });
        }

        res.json({ assignment: result.rows[0] });
    } catch (error) {
        console.error('Get assignment error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Submit assignment
const submitAssignment = async (req, res) => {
    try {
        const { id } = req.params;
        const { content, file_url } = req.body;

        if (!content && !file_url) {
            return res.status(400).json({ error: 'Content or file URL is required' });
        }

        // Check if already submitted
        const existingSubmission = await pool.query(
            'SELECT * FROM assignment_submissions WHERE assignment_id = $1 AND student_id = $2',
            [id, req.user.id]
        );

        if (existingSubmission.rows.length > 0) {
            // Update existing submission
            const result = await pool.query(
                `UPDATE assignment_submissions 
         SET content = $1, file_url = $2, submitted_at = CURRENT_TIMESTAMP
         WHERE assignment_id = $3 AND student_id = $4
         RETURNING *`,
                [content || null, file_url || null, id, req.user.id]
            );

            return res.json({
                message: 'Assignment resubmitted successfully',
                submission: result.rows[0]
            });
        }

        // Create new submission
        const result = await pool.query(
            'INSERT INTO assignment_submissions (assignment_id, student_id, content, file_url) VALUES ($1, $2, $3, $4) RETURNING *',
            [id, req.user.id, content || null, file_url || null]
        );

        res.status(201).json({
            message: 'Assignment submitted successfully',
            submission: result.rows[0]
        });
    } catch (error) {
        console.error('Submit assignment error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Grade submission (Instructor only)
const gradeSubmission = async (req, res) => {
    try {
        const { id } = req.params;
        const { grade, feedback } = req.body;

        if (grade === undefined) {
            return res.status(400).json({ error: 'Grade is required' });
        }

        // Verify submission belongs to instructor's course
        const submissionCheck = await pool.query(
            `SELECT assignment_submissions.* FROM assignment_submissions
       JOIN assignments ON assignment_submissions.assignment_id = assignments.id
       JOIN lessons ON assignments.lesson_id = lessons.id
       JOIN sections ON lessons.section_id = sections.id
       JOIN courses ON sections.course_id = courses.id
       WHERE assignment_submissions.id = $1 AND courses.instructor_id = $2`,
            [id, req.user.id]
        );

        if (submissionCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const result = await pool.query(
            `UPDATE assignment_submissions 
       SET grade = $1, feedback = $2, graded_by = $3, graded_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
            [grade, feedback || null, req.user.id, id]
        );

        res.json({
            message: 'Assignment graded successfully',
            submission: result.rows[0]
        });
    } catch (error) {
        console.error('Grade submission error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get submissions for an assignment (Instructor only)
const getAssignmentSubmissions = async (req, res) => {
    try {
        const { id } = req.params;

        // Verify assignment belongs to instructor's course
        const assignmentCheck = await pool.query(
            `SELECT assignments.* FROM assignments
       JOIN lessons ON assignments.lesson_id = lessons.id
       JOIN sections ON lessons.section_id = sections.id
       JOIN courses ON sections.course_id = courses.id
       WHERE assignments.id = $1 AND courses.instructor_id = $2`,
            [id, req.user.id]
        );

        if (assignmentCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const result = await pool.query(
            `SELECT assignment_submissions.*, users.name as student_name, users.email as student_email
       FROM assignment_submissions
       JOIN users ON assignment_submissions.student_id = users.id
       WHERE assignment_submissions.assignment_id = $1
       ORDER BY assignment_submissions.submitted_at DESC`,
            [id]
        );

        res.json({ submissions: result.rows });
    } catch (error) {
        console.error('Get submissions error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

export {
    createAssignment,
    getAssignment,
    submitAssignment,
    gradeSubmission,
    getAssignmentSubmissions
};

