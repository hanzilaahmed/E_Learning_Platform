import pool from '../config/db.js';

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
    getAllCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    enrollInCourse,
    getCourseCurriculum,
    getMyCourses,
    getMyTeaching
};
