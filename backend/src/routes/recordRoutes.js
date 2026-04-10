import express from 'express';
import { getMyRecords, getMedicalProfile, getDashboardInsights, uploadRecord, getVisitSummaries } from '../controllers/recordController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/multer.js';

const router = express.Router();

router.get('/', protect, getMyRecords);
router.post('/upload', protect, upload.single('file'), uploadRecord);
router.get('/profile', protect, getMedicalProfile);
router.get('/insights', protect, getDashboardInsights);
router.get('/visits', protect, getVisitSummaries);

export default router;
