import express from 'express';
import { viewSharedPdf, getShareInfo } from '../controllers/shareController.js';

const router = express.Router();

// PUBLIC routes - no auth required, anyone with the link can view
router.get('/:shareId/info', getShareInfo);   // JSON metadata for frontend page
router.get('/:shareId', viewSharedPdf);        // Raw PDF stream for inline viewing

export default router;
