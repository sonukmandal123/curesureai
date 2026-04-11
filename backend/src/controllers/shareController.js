import crypto from 'crypto';
import Record from '../models/Record.js';
import SharedPdf from '../models/SharedPdf.js';
import { generateQRCode } from '../services/shareService.js';

/**
 * Generate a shareable link + QR code from selected records
 * Stores original Cloudinary file URLs directly (no PDF conversion)
 * @route POST /api/records/share
 */
export const shareRecords = async (req, res) => {
  try {
    const { recordIds } = req.body;

    if (!recordIds || !Array.isArray(recordIds) || recordIds.length === 0) {
      return res.status(400).json({ message: 'Please select at least one record to share.' });
    }

    console.log('[Share] Sharing', recordIds.length, 'records...');

    // Fetch selected records for this user
    const records = await Record.find({
      _id: { $in: recordIds },
      user: req.user._id,
    });

    if (records.length === 0) {
      return res.status(404).json({ message: 'No matching records found.' });
    }

    const fileUrls = records.map(r => r.fileUrl).filter(Boolean);
    if (fileUrls.length === 0) {
      return res.status(400).json({ message: 'Selected records have no files attached.' });
    }

    // 1. Create a short share ID and save file URLs to DB
    const shareId = crypto.randomBytes(6).toString('hex');
    await SharedPdf.create({
      shareId,
      fileUrls,
      userId: req.user._id,
      recordCount: records.length,
    });

    // 2. QR encodes the direct Cloudinary image URL
    const directUrl = fileUrls[0];
    console.log('[Share] Direct URL for QR:', directUrl);

    // 3. Generate QR code pointing to the Cloudinary image
    console.log('[Share] Generating QR code...');
    const qrCodeDataUrl = await generateQRCode(directUrl);

    res.json({
      message: 'Records shared successfully',
      pdfUrl: directUrl,
      downloadUrl: directUrl,     // Direct Cloudinary link
      qrCode: qrCodeDataUrl,
      recordCount: records.length,
    });
  } catch (error) {
    console.error('[Share Error]:', error.message);
    res.status(500).json({ message: 'Failed to generate share package', error: error.message });
  }
};

/**
 * Redirect to the original file (PUBLIC - no auth required)
 * @route GET /api/share/:shareId
 */
export const viewSharedPdf = async (req, res) => {
  try {
    const { shareId } = req.params;

    const shared = await SharedPdf.findOne({ shareId });
    if (!shared) {
      return res.status(404).send(`
        <html>
          <body style="font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f8fafc;">
            <div style="text-align: center;">
              <h1 style="color: #334155;">Link Expired</h1>
              <p style="color: #64748b;">This shared medical record is no longer available.</p>
            </div>
          </body>
        </html>
      `);
    }

    // Redirect to the first file URL (Cloudinary image)
    res.redirect(shared.fileUrls[0]);
  } catch (error) {
    console.error('[Share View Error]:', error.message);
    res.status(500).send('Failed to load the shared document.');
  }
};

/**
 * Return share metadata as JSON (for the frontend page)
 * @route GET /api/share/:shareId/info
 */
export const getShareInfo = async (req, res) => {
  try {
    const { shareId } = req.params;

    const shared = await SharedPdf.findOne({ shareId });
    if (!shared) {
      return res.status(404).json({ message: 'Share not found or expired.' });
    }

    res.json({
      shareId: shared.shareId,
      fileUrls: shared.fileUrls,
      recordCount: shared.recordCount,
      createdAt: shared.createdAt,
    });
  } catch (error) {
    console.error('[Share Info Error]:', error.message);
    res.status(500).json({ message: 'Failed to load share info.' });
  }
};
