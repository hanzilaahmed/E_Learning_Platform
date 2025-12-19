import express from 'express';
const router = express.Router();
import { register, login, getProfile, updateProfile } from '../controller/authController.js';
import { authenticateToken } from '../middleware.js/authMiddleware.js';

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);

export default router;
