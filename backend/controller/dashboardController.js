// ==============================  Dashboard Controller ============================== 
import pool from '../config/db.js';

// Student dashboard
const getStudentDashboard = async (req, res) => {
    try {
        // Get enrolled courses count
        const enrolledResult = await pool.query(
            'SELECT COUNT(*) as total FROM enrollments WHERE student_id = $1',
            [req.user.id]
        );

        // Get completed courses count
        const completedResult = await pool.query(
            'SELECT COUNT(*) as total FROM enrollments WHERE student_id = $1 AND completed_at IS NOT NULL',
            [req.user.id]
        );

        // Get in-progress courses
        const inProgressResult = await pool.query(
            `SELECT courses.*, enrollments.progress, enrollments.enrolled_at, users.name as instructor_name
       FROM enrollments
       JOIN courses ON enrollments.course_id = courses.id
       JOIN users ON courses.instructor_id = users.id
       WHERE enrollments.student_id = $1 AND enrollments.completed_at IS NULL
       ORDER BY enrollments.enrolled_at DESC
       LIMIT 5`,
            [req.user.id]
        );

        // Get recent quiz attempts
        const quizAttemptsResult = await pool.query(
            `SELECT quiz_attempts.*, quizzes.title as quiz_title, courses.title as course_title
       FROM quiz_attempts
       JOIN quizzes ON quiz_attempts.quiz_id = quizzes.id
       JOIN lessons ON quizzes.lesson_id = lessons.id
       JOIN sections ON lessons.section_id = sections.id
       JOIN courses ON sections.course_id = courses.id
       JOIN enrollments ON quiz_attempts.enrollment_id = enrollments.id
       WHERE enrollments.student_id = $1
       ORDER BY quiz_attempts.started_at DESC
       LIMIT 5`,
            [req.user.id]
        );

        res.json({
            stats: {
                enrolledCourses: parseInt(enrolledResult.rows[0].total),
                completedCourses: parseInt(completedResult.rows[0].total),
                inProgressCourses: parseInt(enrolledResult.rows[0].total) - parseInt(completedResult.rows[0].total)
            },
            inProgressCourses: inProgressResult.rows,
            recentQuizAttempts: quizAttemptsResult.rows
        });
    } catch (error) {
        console.error('Student dashboard error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// ==============================  Instructor Dashboard ============================== 
const getInstructorDashboard = async (req, res) => {
    try {
        // Get total courses
        const coursesResult = await pool.query(
            'SELECT COUNT(*) as total FROM courses WHERE instructor_id = $1',
            [req.user.id]
        );

        // Get total students (unique enrollments across all courses)
        const studentsResult = await pool.query(
            `SELECT COUNT(DISTINCT enrollments.student_id) as total
       FROM enrollments
       JOIN courses ON enrollments.course_id = courses.id
       WHERE courses.instructor_id = $1`,
            [req.user.id]
        );

        // Get total revenue (sum of course prices * enrollments)
        const revenueResult = await pool.query(
            `SELECT SUM(courses.price) as total
       FROM enrollments
       JOIN courses ON enrollments.course_id = courses.id
       WHERE courses.instructor_id = $1`,
            [req.user.id]
        );

        // Get average rating across all courses
        const ratingResult = await pool.query(
            'SELECT AVG(average_rating) as avg FROM courses WHERE instructor_id = $1',
            [req.user.id]
        );

        // Get recent courses
        const recentCoursesResult = await pool.query(
            `SELECT courses.*, COUNT(DISTINCT enrollments.id) as enrollment_count
       FROM courses
       LEFT JOIN enrollments ON courses.id = enrollments.course_id
       WHERE courses.instructor_id = $1
       GROUP BY courses.id
       ORDER BY courses.created_at DESC
       LIMIT 5`,
            [req.user.id]
        );

        // Get pending assignment submissions
        const pendingSubmissionsResult = await pool.query(
            `SELECT COUNT(*) as total
       FROM assignment_submissions
       JOIN assignments ON assignment_submissions.assignment_id = assignments.id
       JOIN lessons ON assignments.lesson_id = lessons.id
       JOIN sections ON lessons.section_id = sections.id
       JOIN courses ON sections.course_id = courses.id
       WHERE courses.instructor_id = $1 AND assignment_submissions.grade IS NULL`,
            [req.user.id]
        );

        res.json({
            stats: {
                totalCourses: parseInt(coursesResult.rows[0].total),
                totalStudents: parseInt(studentsResult.rows[0].total),
                totalRevenue: parseFloat(revenueResult.rows[0].total || 0),
                averageRating: parseFloat(ratingResult.rows[0].avg || 0),
                pendingSubmissions: parseInt(pendingSubmissionsResult.rows[0].total)
            },
            recentCourses: recentCoursesResult.rows
        });
    } catch (error) {
        console.error('Instructor dashboard error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// ==============================  Get Enrollment Progress ============================== 
const getEnrollmentProgress = async (req, res) => {
    try {
        const { id } = req.params;

        const enrollmentResult = await pool.query(
            `SELECT enrollments.*, courses.title as course_title, courses.total_lessons
       FROM enrollments
       JOIN courses ON enrollments.course_id = courses.id
       WHERE enrollments.id = $1 AND enrollments.student_id = $2`,
            [id, req.user.id]
        );

        if (enrollmentResult.rows.length === 0) {
            return res.status(404).json({ error: 'Enrollment not found' });
        }

        const enrollment = enrollmentResult.rows[0];

        // Get completed lessons
        const completedLessonsResult = await pool.query(
            `SELECT lessons.*, lesson_progress.completed_at
       FROM lesson_progress
       JOIN lessons ON lesson_progress.lesson_id = lessons.id
       WHERE lesson_progress.enrollment_id = $1 AND lesson_progress.completed = true`,
            [id]
        );

        // Get quiz attempts
        const quizAttemptsResult = await pool.query(
            `SELECT quiz_attempts.*, quizzes.title as quiz_title
       FROM quiz_attempts
       JOIN quizzes ON quiz_attempts.quiz_id = quizzes.id
       WHERE quiz_attempts.enrollment_id = $1
       ORDER BY quiz_attempts.started_at DESC`,
            [id]
        );

        res.json({
            enrollment,
            completedLessons: completedLessonsResult.rows,
            quizAttempts: quizAttemptsResult.rows
        });
    } catch (error) {
        console.error('Get enrollment progress error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};



export {
    getStudentDashboard,
    getInstructorDashboard,
    getEnrollmentProgress
};

