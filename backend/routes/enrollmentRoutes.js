import express from 'express';
const router = express.Router();
import {
    enrollInCourse,
    getMyCourses
} from '../controller/enrollmentController.js';
import { authenticateToken, isStudent } from '../middleware.js/authMiddleware.js';

// Enroll in a course
router.post('/:id/enroll', authenticateToken, isStudent, enrollInCourse);

// Get student's enrolled courses
router.get('/student/my-courses', authenticateToken, isStudent, getMyCourses);

export default router;
