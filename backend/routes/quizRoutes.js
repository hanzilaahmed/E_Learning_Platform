import express from 'express';
const router = express.Router();
import {
    createQuiz,
    getQuiz,
    startQuizAttempt,
    submitQuiz,
    getQuizResults,
    updateQuiz
} from '../controller/quizController.js';
import { authenticateToken, isInstructor } from '../middleware.js/authMiddleware.js';

// Create quiz
router.post('/', authenticateToken, isInstructor, createQuiz);

// Update quiz
router.put('/:id', authenticateToken, isInstructor, updateQuiz);

// Get quiz
router.get('/:id', authenticateToken, getQuiz); // Changed to authenticate
router.post('/:id/attempt', authenticateToken, startQuizAttempt);
router.post('/:id/submit', authenticateToken, submitQuiz);
router.get('/:id/results', authenticateToken, getQuizResults);

export default router;
