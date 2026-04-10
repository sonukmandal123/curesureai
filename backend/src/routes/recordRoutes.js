import express from 'express';
import { getMyRecords, getMedicalProfile, getDashboardInsights } from '../controllers/recordController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getMyRecords);
router.get('/profile', protect, getMedicalProfile);
router.get('/insights', protect, getDashboardInsights);

export default router;
