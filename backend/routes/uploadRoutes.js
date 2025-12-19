import express from 'express';
import multer from 'multer';
import upload from '../config/multer.js';
import { authenticateToken, isInstructor } from '../middleware.js/authMiddleware.js';

const router = express.Router();

// Upload thumbnail image (Instructor only)
router.post('/thumbnail', authenticateToken, isInstructor, upload.single('thumbnail'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Return the URL path to the uploaded file
        const fileUrl = `/uploads/thumbnails/${req.file.filename}`;

        res.json({
            message: 'File uploaded successfully',
            url: fileUrl,
            filename: req.file.filename,
            size: req.file.size
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Failed to upload file' });
    }
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File size too large. Maximum size is 5MB' });
        }
        return res.status(400).json({ error: error.message });
    }
    next(error);
});

export default router;
