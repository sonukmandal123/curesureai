import express from 'express';
import { viewSharedRecords, getShareInfo } from '../controllers/shareController.js';

const router = express.Router();

// PUBLIC routes - no auth required, anyone with the link can view
router.get('/:shareId/info', getShareInfo);   // JSON metadata for frontend page 
router.post('/:shareId/view', viewSharedRecords); // Validates PIN and fetches records

export default router;
