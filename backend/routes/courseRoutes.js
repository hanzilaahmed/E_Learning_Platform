import express from 'express';
const router = express.Router();
import {
    getAllCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    getCourseCurriculum,
    getMyTeaching
} from '../controller/courseController.js';
import { authenticateToken, isInstructor, isStudent } from '../middleware.js/authMiddleware.js';

// Public routes
router.get('/', getAllCourses);
router.get('/:id', getCourseById);
router.get('/:id/curriculum', getCourseCurriculum);



// Instructor routes
router.post('/', authenticateToken, isInstructor, createCourse);
router.put('/:id', authenticateToken, isInstructor, updateCourse);
router.delete('/:id', authenticateToken, isInstructor, deleteCourse);
router.get('/instructor/my-teaching', authenticateToken, isInstructor, getMyTeaching);

export default router;
