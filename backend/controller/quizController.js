import pool from '../config/db.js';

// Create quiz
const createQuiz = async (req, res) => {
    try {
        const { lesson_id, title, passing_score, time_limit, questions } = req.body;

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

        // Create quiz
        const quizResult = await pool.query(
            'INSERT INTO quizzes (lesson_id, title, passing_score, time_limit) VALUES ($1, $2, $3, $4) RETURNING *',
            [lesson_id, title, passing_score || 70, time_limit || null]
        );

        const quizId = quizResult.rows[0].id;

        // Insert questions
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            await pool.query(
                `INSERT INTO quiz_questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_answer, points, order_index)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                [quizId, q.question, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer, q.points || 1, i]
            );
        }

        res.status(201).json({
            message: 'Quiz created successfully',
            quiz: quizResult.rows[0]
        });
    } catch (error) {
        console.error('Create quiz error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get quiz
const getQuiz = async (req, res) => {
    try {
        const { id } = req.params;

        const quizResult = await pool.query('SELECT * FROM quizzes WHERE id = $1', [id]);

        if (quizResult.rows.length === 0) {
            return res.status(404).json({ error: 'Quiz not found' });
        }

        const questionsResult = await pool.query(
            'SELECT id, question, option_a, option_b, option_c, option_d, points, order_index FROM quiz_questions WHERE quiz_id = $1 ORDER BY order_index',
            [id]
        );

        res.json({
            quiz: quizResult.rows[0],
            questions: questionsResult.rows
        });
    } catch (error) {
        console.error('Get quiz error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Start quiz attempt
const startQuizAttempt = async (req, res) => {
    try {
        const { id } = req.params;

        // Get enrollment for this quiz's course
        const enrollmentResult = await pool.query(
            `SELECT enrollments.id as enrollment_id FROM enrollments
       JOIN courses ON enrollments.course_id = courses.id
       JOIN sections ON sections.course_id = courses.id
       JOIN lessons ON lessons.section_id = sections.id
       JOIN quizzes ON quizzes.lesson_id = lessons.id
       WHERE quizzes.id = $1 AND enrollments.student_id = $2`,
            [id, req.user.id]
        );

        if (enrollmentResult.rows.length === 0) {
            return res.status(404).json({ error: 'Enrollment not found' });
        }

        const enrollmentId = enrollmentResult.rows[0].enrollment_id;

        // Create attempt
        const result = await pool.query(
            'INSERT INTO quiz_attempts (enrollment_id, quiz_id) VALUES ($1, $2) RETURNING *',
            [enrollmentId, id]
        );

        res.status(201).json({
            message: 'Quiz attempt started',
            attempt: result.rows[0]
        });
    } catch (error) {
        console.error('Start quiz attempt error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Submit quiz
const submitQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const { attempt_id, answers } = req.body; // answers: { question_id: 'A' }

        if (!attempt_id || !answers) {
            return res.status(400).json({ error: 'Attempt ID and answers are required' });
        }

        // Get quiz questions with correct answers
        const questionsResult = await pool.query(
            'SELECT * FROM quiz_questions WHERE quiz_id = $1',
            [id]
        );

        const corrections = {};
        let score = 0;
        let totalPoints = 0;
        questionsResult.rows.forEach(question => {
            totalPoints += question.points;
            corrections[question.id] = question.correct_answer;
            if (answers[question.id] === question.correct_answer) {
                score += question.points;
            }
        });

        const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0;

        // Get passing score
        const quizResult = await pool.query('SELECT passing_score FROM quizzes WHERE id = $1', [id]);
        const passingScore = quizResult.rows[0].passing_score;
        const passed = percentage >= passingScore;

        // Update attempt
        await pool.query(
            `UPDATE quiz_attempts 
       SET score = $1, total_points = $2, percentage = $3, passed = $4, completed_at = CURRENT_TIMESTAMP
       WHERE id = $5`,
            [score, totalPoints, percentage, passed, attempt_id]
        );

        res.json({
            message: 'Quiz submitted successfully',
            score,
            totalPoints,
            percentage,
            passed,
            corrections // Return correct answers for review
        });
    } catch (error) {
        console.error('Submit quiz error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get quiz results
const getQuizResults = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT quiz_attempts.* FROM quiz_attempts
       JOIN enrollments ON quiz_attempts.enrollment_id = enrollments.id
       WHERE quiz_attempts.quiz_id = $1 AND enrollments.student_id = $2
       ORDER BY quiz_attempts.started_at DESC`,
            [id, req.user.id]
        );

        res.json({ attempts: result.rows });
    } catch (error) {
        console.error('Get quiz results error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Update quiz
const updateQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, passing_score, time_limit, questions } = req.body;

        // Verify quiz belongs to instructor
        const quizCheck = await pool.query(
            `SELECT quizzes.* FROM quizzes
             JOIN lessons ON quizzes.lesson_id = lessons.id
             JOIN sections ON lessons.section_id = sections.id
             JOIN courses ON sections.course_id = courses.id
             WHERE quizzes.id = $1 AND courses.instructor_id = $2`,
            [id, req.user.id]
        );

        if (quizCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        // Update quiz details
        const result = await pool.query(
            `UPDATE quizzes 
             SET title = COALESCE($1, title),
                 passing_score = COALESCE($2, passing_score),
                 time_limit = COALESCE($3, time_limit)
             WHERE id = $4
             RETURNING *`,
            [title, passing_score, time_limit, id]
        );

        // If questions are provided, replace them (simplest strategy for now)
        if (questions && questions.length > 0) {
            // Delete existing questions
            await pool.query('DELETE FROM quiz_questions WHERE quiz_id = $1', [id]);

            // Insert new questions
            for (let i = 0; i < questions.length; i++) {
                const q = questions[i];
                await pool.query(
                    `INSERT INTO quiz_questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_answer, points, order_index)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                    [id, q.question, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer, q.points || 1, i]
                );
            }
        }

        res.json({
            message: 'Quiz updated successfully',
            quiz: result.rows[0]
        });
    } catch (error) {
        console.error('Update quiz error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

export {
    createQuiz,
    getQuiz,
    startQuizAttempt,
    submitQuiz,
    getQuizResults,
    updateQuiz
};

