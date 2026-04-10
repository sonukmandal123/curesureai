import cloudinary from '../config/cloudinary.js';
import MedicalRecord from '../models/MedicalRecord.js';
import Record from '../models/Record.js';
import { extractTextFromImageBuffer } from '../services/ocrService.js';
import { extractMedicalData } from '../services/aiService.js';

/**
 * Handle file upload to Cloudinary, run AI pipeline, and save to BOTH models
 * @route POST /api/upload
 */
export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Upload to Cloudinary
    const uploadFromBuffer = (buffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'curesure/records',
            resource_type: 'auto',
          },
          (error, result) => {
            if (result) resolve(result);
            else reject(error);
          }
        );
        stream.end(buffer);
      });
    };

    console.log('[Documents] 1. Uploading to Cloudinary...');
    const cloudinaryResult = await uploadFromBuffer(req.file.buffer);
    console.log('[Documents] Cloudinary finished:', cloudinaryResult.secure_url);

    // Save to MedicalRecord (Documents section)
    const newDocument = new MedicalRecord({
      userId: req.user._id,
      fileUrl: cloudinaryResult.secure_url,
      publicId: cloudinaryResult.public_id,
      fileName: req.file.originalname,
    });
    await newDocument.save();
    console.log('[Documents] Document saved to MedicalRecord collection.');

    // Run OCR + AI Pipeline and save to Record (My Records section)
    try {
      console.log('[Documents] 2. Running OCR pipeline...');
      const extractedText = await extractTextFromImageBuffer(req.file.buffer, req.file.mimetype);

      console.log('[Documents] 3. Running AI classification...');
      const aiData = await extractMedicalData(extractedText || 'No text provided.');

      // Normalize medications
      let meds = [];
      if (Array.isArray(aiData.medications)) {
        meds = aiData.medications.map(m => {
          if (typeof m === 'string') return m;
          if (typeof m === 'object' && m !== null) {
            return [m.name, m.dosage, m.frequency, m.duration].filter(Boolean).join(' - ');
          }
          return String(m);
        });
      }

      const newRecord = new Record({
        user: req.user._id,
        fileUrl: cloudinaryResult.secure_url,
        extractedText: extractedText || 'No readable text detected.',
        type: aiData.type || 'report',
        issue: aiData.issue || aiData.diagnosis || 'General Medical Record',
        medications: meds,
        doctorName: aiData.doctor_name || '',
        date: aiData.date || '',
        reportType: aiData.report_type || '',
      });
      await newRecord.save();
      console.log('[Documents] Record also saved to Records collection:', newRecord._id);
    } catch (pipelineErr) {
      // AI pipeline failed, but the document is still saved — don't block the upload
      console.error('[Documents] AI pipeline failed (document still saved):', pipelineErr.message);
    }

    res.status(201).json({
      message: 'File uploaded and processed successfully',
      data: {
        fileUrl: newDocument.fileUrl,
        publicId: newDocument.publicId,
        fileName: newDocument.fileName,
        uploadedAt: newDocument.uploadedAt,
      },
    });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ message: 'Upload failure', error: error.message });
  }
};

/**
 * Get all documents for the logged-in user
 * @route GET /api/upload
 */
export const getMyDocuments = async (req, res) => {
  try {
    const documents = await MedicalRecord.find({ userId: req.user._id }).sort({ uploadedAt: -1 });
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch documents', error: error.message });
  }
};

/**
 * Delete file from Cloudinary, MedicalRecord, and also the linked Record
 * @route DELETE /api/upload/:id
 */
export const deleteFile = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    if (record.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this record' });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(record.publicId);

    // Delete from MedicalRecord (Documents)
    await MedicalRecord.findByIdAndDelete(req.params.id);

    // Also delete the linked Record (My Records) by matching fileUrl
    await Record.deleteOne({ user: req.user._id, fileUrl: record.fileUrl });

    res.status(200).json({ message: 'File and record deleted successfully' });
  } catch (error) {
    console.error('Delete Error:', error);
    res.status(500).json({ message: 'Deletion failure', error: error.message });
  }
};
