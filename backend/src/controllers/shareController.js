import crypto from 'crypto';
import Record from '../models/Record.js';
import Share from '../models/Share.js';
import User from '../models/User.js';
import { generateQRCode } from '../services/shareService.js';

/**
 * Generate a secure shareable link for records
 * @route POST /api/records/share
 */
export const shareRecords = async (req, res) => {
  try {
    const { recordIds, expiryDays = 1, pin } = req.body;

    if (!recordIds || !Array.isArray(recordIds) || recordIds.length === 0) {
      return res.status(400).json({ message: 'Please select at least one record to share.' });
    }

    const records = await Record.find({
      _id: { $in: recordIds },
      user: req.user._id,
    });

    if (records.length === 0) {
      return res.status(404).json({ message: 'No matching records found.' });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + parseInt(expiryDays, 10));

    const shareId = crypto.randomUUID(); // Better standard UUID
    await Share.create({
      shareId,
      userId: req.user._id,
      recordIds: records.map(r => r._id),
      expiresAt,
      accessToken: pin || null,
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5174';
    const shareUrl = `${frontendUrl}/shared/${shareId}`;
    
    console.log('[Share] New Link Generated:', shareUrl);
    const qrCodeDataUrl = await generateQRCode(shareUrl);

    res.json({
      message: 'Records shared successfully',
      shareId,
      shareUrl,
      qrCode: qrCodeDataUrl,
      expiresAt,
      requiresPin: !!pin
    });
  } catch (error) {
    console.error('[Share Error]:', error.message);
    res.status(500).json({ message: 'Failed to generate share link', error: error.message });
  }
};

/**
 * Validates PIN and fetches the shared records (PUBLIC for doctors)
 * @route POST /api/share/:shareId/view
 */
export const viewSharedRecords = async (req, res) => {
  try {
    const { shareId } = req.params;
    const { pin } = req.body;

    const session = await Share.findOne({ shareId }).populate('userId', 'name bloodGroup allergies chronicConditions');
    
    if (!session) {
      return res.status(404).json({ message: 'Share link missing or has expired.' });
    }

    if (session.expiresAt < new Date()) {
       return res.status(403).json({ message: 'This share link has expired.' });
    }

    if (session.accessToken && session.accessToken !== pin) {
       return res.status(401).json({ message: 'Invalid PIN provided.' });
    }

    // Fetch the detailed records
    const records = await Record.find({ _id: { $in: session.recordIds } }).sort({ date: -1 });

    res.json({
      patientName: session.userId.name,
      emergencyProfile: {
        bloodGroup: session.userId.bloodGroup,
        allergies: session.userId.allergies,
        chronicConditions: session.userId.chronicConditions
      },
      records: records.map(r => ({
        id: r._id,
        type: r.type,
        diagnosis: r.diagnosis || r.issue,
        medicines: r.medicines || [],
        medications: r.medications || [], // Fallback for legacy data
        doctorName: r.doctorName,
        date: r.date,
        reportType: r.reportType,
        fileUrl: r.fileUrl // fallback for Original Scan button
      })),
      expiresAt: session.expiresAt
    });
  } catch (error) {
    console.error('[Share View Error]:', error.message);
    res.status(500).json({ message: 'Failed to load the shared document.' });
  }
};

/**
 * Ping share metadata to see if it requires a PIN
 * @route GET /api/share/:shareId/info
 */
export const getShareInfo = async (req, res) => {
  try {
    const { shareId } = req.params;
    const session = await Share.findOne({ shareId }).populate('userId', 'name');

    if (!session || session.expiresAt < new Date()) {
      return res.status(404).json({ message: 'Share not found or expired.' });
    }

    res.json({
      patientName: session.userId.name,
      requiresPin: !!session.accessToken,
      recordCount: session.recordIds.length,
      expiresAt: session.expiresAt
    });
  } catch (error) {
    console.error('[Share Info Error]:', error.message);
    res.status(500).json({ message: 'Failed to load share info.' });
  }
};
