import crypto from 'crypto';
import axios from 'axios';
import Record from '../models/Record.js';
import SharedPdf from '../models/SharedPdf.js';
import { createPdfFromImages, uploadPdfToCloudinary, generateQRCode } from '../services/shareService.js';

/**
 * Generate a shareable PDF + QR code from selected records
 * @route POST /api/records/share
 */
export const shareRecords = async (req, res) => {
  try {
    const { recordIds } = req.body;

    if (!recordIds || !Array.isArray(recordIds) || recordIds.length === 0) {
      return res.status(400).json({ message: 'Please select at least one record to share.' });
    }

    console.log('[Share] Generating PDF for', recordIds.length, 'records...');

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

    // 1. Create PDF
    console.log('[Share] 1. Creating PDF from', fileUrls.length, 'files...');
    const pdfBuffer = await createPdfFromImages(fileUrls);

    // 2. Upload to Cloudinary (raw storage)
    console.log('[Share] 2. Uploading PDF to Cloudinary...');
    const cloudResult = await uploadPdfToCloudinary(pdfBuffer);
    const rawPdfUrl = cloudResult.secure_url;
    console.log('[Share] Cloudinary done:', rawPdfUrl);

    // 3. Create a short share ID and save to DB
    const shareId = crypto.randomBytes(6).toString('hex'); // 12-char hex ID
    await SharedPdf.create({
      shareId,
      pdfUrl: rawPdfUrl,
      userId: req.user._id,
      recordCount: records.length,
    });

    // 4. Build the public view URL (frontend page for a professional experience)
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const viewUrl = `${baseUrl}/shared/${shareId}`;
    console.log('[Share] View URL:', viewUrl);

    // 5. Generate QR code pointing to our view endpoint
    console.log('[Share] 3. Generating QR code...');
    const qrCodeDataUrl = await generateQRCode(viewUrl);

    res.json({
      message: 'Records shared successfully',
      pdfUrl: viewUrl,          // Opens PDF in browser
      downloadUrl: rawPdfUrl,   // Direct Cloudinary download
      qrCode: qrCodeDataUrl,
      recordCount: records.length,
    });
  } catch (error) {
    console.error('[Share Error]:', error.message);
    res.status(500).json({ message: 'Failed to generate share package', error: error.message });
  }
};

/**
 * Serve a shared PDF inline in the browser (PUBLIC - no auth required)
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

    // Fetch the PDF from Cloudinary
    const pdfResponse = await axios.get(shared.pdfUrl, {
      responseType: 'arraybuffer',
      timeout: 30000,
    });

    // Serve the PDF with inline headers so the browser displays it
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="CureSure_Medical_Records.pdf"');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(Buffer.from(pdfResponse.data));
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
      pdfUrl: shared.pdfUrl,
      recordCount: shared.recordCount,
      createdAt: shared.createdAt,
    });
  } catch (error) {
    console.error('[Share Info Error]:', error.message);
    res.status(500).json({ message: 'Failed to load share info.' });
  }
};
