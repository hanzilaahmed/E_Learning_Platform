import express from 'express';
const router = express.Router();
import { 
    createAssignment,
    getAssignment,
    submitAssignment,
    gradeSubmission,
    getAssignmentSubmissions
 } from '../controller/assignmentController.js';
import {  authenticateToken, isInstructor  } from '../middleware.js/authMiddleware.js';

router.post('/', authenticateToken, isInstructor, createAssignment);
router.get('/:id', authenticateToken, getAssignment);
router.post('/:id/submit', authenticateToken, submitAssignment);
router.put('/submissions/:id/grade', authenticateToken, isInstructor, gradeSubmission);
router.get('/:id/submissions', authenticateToken, isInstructor, getAssignmentSubmissions);

export default router;

