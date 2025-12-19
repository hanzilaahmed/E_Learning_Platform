import express from 'express';
const router = express.Router();
import { 
    createLesson,
    getLessonById,
    updateLesson,
    deleteLesson,
    markLessonComplete
 } from '../controller/lessonController.js';
import {  authenticateToken, isInstructor  } from '../middleware.js/authMiddleware.js';

router.get('/:id', authenticateToken, getLessonById);
router.post('/', authenticateToken, isInstructor, createLesson);
router.put('/:id', authenticateToken, isInstructor, updateLesson);
router.delete('/:id', authenticateToken, isInstructor, deleteLesson);
router.post('/:id/complete', authenticateToken, markLessonComplete);

export default router;

