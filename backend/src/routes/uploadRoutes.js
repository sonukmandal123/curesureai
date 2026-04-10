import express from 'express';
import upload from '../middleware/multer.js';
import { uploadFile, deleteFile, getMyDocuments } from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';
import multer from 'multer';

const router = express.Router();

// Error handler for Multer specifically
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size too large. Max limit is 5MB.' });
    }
    return res.status(400).json({ message: err.message });
  } else if (err) {
    return res.status(400).json({ message: err.message });
  }
  next();
};

// Routes
router.get('/', protect, getMyDocuments);
router.post('/', protect, upload.single('file'), handleMulterError, uploadFile);
router.delete('/:id', protect, deleteFile);

export default router;
