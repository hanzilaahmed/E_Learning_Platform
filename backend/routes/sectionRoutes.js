import express from 'express';
const router = express.Router();
import { createSection, updateSection, deleteSection } from '../controller/sectionController.js';
import { authenticateToken, isInstructor } from '../middleware.js/authMiddleware.js';

router.post('/', authenticateToken, isInstructor, createSection);
router.put('/:id', authenticateToken, isInstructor, updateSection);
router.delete('/:id', authenticateToken, isInstructor, deleteSection);

export default router;
