import express from 'express';
const router = express.Router();
import { 
    createReview,
    updateReview,
    deleteReview,
    markHelpful,
    getCourseReviews
 } from '../controller/reviewController.js';
import {  authenticateToken  } from '../middleware.js/authMiddleware.js';

router.post('/', authenticateToken, createReview);
router.put('/:id', authenticateToken, updateReview);
router.delete('/:id', authenticateToken, deleteReview);
router.post('/:id/helpful', authenticateToken, markHelpful);
router.get('/course/:course_id', getCourseReviews);

export default router;

