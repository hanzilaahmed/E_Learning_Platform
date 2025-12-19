import pool from '../config/db.js';
import { generateCertificate } from '../utils/generateCertificate.js';

// ===============================
// Get certificate by course ID
// ===============================
const getCourseCertificate = async (req, res) => {
    try {
        const { courseId } = req.params;
        const studentId = req.user.id;

        const enrollment = await pool.query(
            `SELECT enrollments.*, courses.title AS course_title,
                    instructors.name AS instructor_name,
                    students.name AS student_name
             FROM enrollments
             JOIN courses ON enrollments.course_id = courses.id
             LEFT JOIN users AS instructors ON courses.instructor_id = instructors.id
             JOIN users AS students ON enrollments.student_id = students.id
             WHERE enrollments.course_id = $1 AND enrollments.student_id = $2`,
            [courseId, studentId]
        );

        if (enrollment.rows.length === 0) {
            return res.status(404).json({ error: 'Enrollment not found' });
        }

        const data = enrollment.rows[0];

        if (data.progress < 100) {
            return res.status(403).json({ error: 'Course not completed yet' });
        }

        // Headers BEFORE streaming
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=certificate-${courseId}.pdf`
        );

        const doc = generateCertificate({
            studentName: data.student_name,
            courseName: data.course_title,
            instructorName: data.instructor_name,
            completionDate: new Date().toLocaleDateString()
        });

        doc.pipe(res);

        doc.on('error', (err) => {
            console.error('PDF stream error:', err);
            if (!res.headersSent) res.status(500).end();
        });

        doc.end();

    } catch (error) {
        console.error('Get course certificate error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'Server error' });
        }
    }
};

// ===============================
// Get certificate by enrollment ID
// ===============================
const getEnrollmentCertificate = async (req, res) => {
    try {
        const { enrollmentId } = req.params;

        const result = await pool.query(
            `SELECT enrollments.*, courses.title AS course_title,
                    instructors.name AS instructor_name,
                    students.name AS student_name
             FROM enrollments
             JOIN courses ON enrollments.course_id = courses.id
             JOIN users AS instructors ON courses.instructor_id = instructors.id
             JOIN users AS students ON enrollments.student_id = students.id
             WHERE enrollments.id = $1
               AND enrollments.student_id = $2
               AND enrollments.completed_at IS NOT NULL`,
            [enrollmentId, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Certificate not available' });
        }

        res.json({ certificate: result.rows[0] });

    } catch (error) {
        console.error('Get enrollment certificate error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// ===============================
// EXPORTS (ONLY ONCE)
// ===============================
export {
    getCourseCertificate,
    getEnrollmentCertificate
};
