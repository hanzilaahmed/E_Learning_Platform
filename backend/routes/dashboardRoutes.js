import express from 'express';
const router = express.Router();
import {
    getStudentDashboard,
    getInstructorDashboard,
    getEnrollmentProgress
} from '../controller/dashboardController.js';
import { authenticateToken, isStudent, isInstructor } from '../middleware.js/authMiddleware.js';

router.get('/student', authenticateToken, isStudent, getStudentDashboard);
router.get('/instructor', authenticateToken, isInstructor, getInstructorDashboard);
router.get('/enrollments/:id/progress', authenticateToken, getEnrollmentProgress);

export default router;

