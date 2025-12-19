import express from 'express';
const router = express.Router();
import {
    getCourseCertificate,
    getEnrollmentCertificate
} from '../controller/certificateController.js';
import { authenticateToken, isStudent } from '../middleware.js/authMiddleware.js';

// Get certificate by course ID
router.get('/course/:courseId', authenticateToken, isStudent, getCourseCertificate);

// Get certificate by enrollment ID
router.get('/enrollment/:enrollmentId', authenticateToken, getEnrollmentCertificate);

export default router;
