import Record from '../models/Record.js';
import MedicalRecord from '../models/MedicalRecord.js';
import cloudinary from '../config/cloudinary.js';
import { extractTextFromImageBuffer } from '../services/ocrService.js';
import { extractMedicalData } from '../services/aiService.js';
import User from '../models/User.js';
import { generateHealthInsights } from '../services/aiService.js';

// @desc    Get all records for logged in user
// @route   GET /api/records
export const getMyRecords = async (req, res) => {
  try {
    const records = await Record.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload record with OCR and AI processing
// @route   POST /api/records/upload
export const uploadRecord = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    // 1. Upload to Cloudinary (Size check for OCR.space limit)
    const MAX_OCR_SIZE = 5 * 1024 * 1024; // 5MB
    if (req.file.size > MAX_OCR_SIZE) {
      return res.status(400).json({ message: 'File size too large. Maximum 5MB allowed for OCR processing.' });
    }

    const uploadFromBuffer = (buffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'curesure/records' },
          (error, result) => {
            if (result) resolve(result);
            else reject(error);
          }
        );
        stream.end(buffer);
      });
    };

    console.log('[Pipeline] 1. Uploading to Cloudinary...');
    const cloudinaryResult = await uploadFromBuffer(req.file.buffer);
    console.log('[Pipeline] Cloudinary finished:', cloudinaryResult.secure_url);

    // 2. OCR with OCR.space
    console.log('[Pipeline] 2. Sending buffer to OCR.space...');
    const extractedText = await extractTextFromImageBuffer(req.file.buffer, req.file.mimetype);
    
    if (!extractedText || extractedText.trim() === "") {
        console.warn('[Pipeline] No text extracted by OCR.space.');
    } else {
        console.log('[Pipeline] OCR Text extracted successfully.');
    }

    // 3. AI Extraction with Groq
    console.log('[Pipeline] 3. Categorizing data with Groq Llama3...');
    const aiData = await extractMedicalData(extractedText || "No text provided.");
    console.log('[Pipeline] Groq categorization finished:', JSON.stringify(aiData, null, 2));

    // Normalize medications: AI might return objects or strings
    let meds = [];
    if (Array.isArray(aiData.medications)) {
      meds = aiData.medications.map(m => {
        if (typeof m === 'string') return m;
        if (typeof m === 'object' && m !== null) {
          // Convert {name: "Amox", dosage: "500mg"} → "Amox 500mg"
          return [m.name, m.dosage, m.frequency, m.duration].filter(Boolean).join(' - ');
        }
        return String(m);
      });
    }

    // 4. Save to Database
    const newRecord = new Record({
      user: req.user._id,
      fileUrl: cloudinaryResult.secure_url,
      extractedText: extractedText || "No readable text detected.",
      type: aiData.type || 'report',
      issue: aiData.issue || aiData.diagnosis || 'General Medical Record',
      medications: meds,
      doctorName: aiData.doctor_name || '',
      date: aiData.date || '',
      reportType: aiData.report_type || ''
    });

    await newRecord.save();
    console.log('[Pipeline] 4. Record saved to MongoDB:', newRecord._id);

    // 5. Also save to MedicalRecord (Documents section) for sync
    try {
      const newDocument = new MedicalRecord({
        userId: req.user._id,
        fileUrl: cloudinaryResult.secure_url,
        publicId: cloudinaryResult.public_id,
        fileName: req.file.originalname || 'medical_record',
      });
      await newDocument.save();
      console.log('[Pipeline] 5. Document synced to Documents collection.');
    } catch (syncErr) {
      console.warn('[Pipeline] Document sync failed (record still saved):', syncErr.message);
    }

    res.status(201).json({
      message: 'Record processed successfully',
      record: newRecord
    });
  } catch (error) {
    console.error('[Pipeline Error]:', error.message);
    res.status(500).json({ message: 'Failed at AI/OCR pipeline', error: error.message });
  }
};

// @desc    Get medical profile summary
// @route   GET /api/records/profile
export const getMedicalProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json({
        bloodGroup: user.bloodGroup || 'O+',
        allergies: user.allergies || [],
        conditions: user.chronicConditions || [],
        insurance: user.insuranceProvider || 'None',
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get AI generated insights for dashboard
// @route   GET /api/records/insights
export const getDashboardInsights = async (req, res) => {
  try {
    const records = await Record.find({ user: req.user._id }).sort({ date: -1 }).limit(5);
    
    if (records.length === 0) {
      return res.json([{ type: 'success', title: 'Welcome!', description: 'Upload your first record to see AI insights.' }]);
    }

    const timelineText = records.map(r => `${r.date || 'Unknown'}: ${r.type} - ${r.issue || 'General'}`).join('\n');
    const insights = await generateHealthInsights(timelineText);
    
    res.json(insights);
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({ message: 'Failed to generate insights' });
  }
};

// @desc    Get doctor visit summaries
// @route   GET /api/records/visits
export const getVisitSummaries = async (req, res) => {
  try {
    const records = await Record.find({ user: req.user._id }).sort({ createdAt: -1 });

    const visits = records.map(record => ({
      _id: record._id,
      doctorName: record.doctorName || 'Unknown Doctor',
      date: record.date || '',
      type: record.type || 'report',
      issue: record.issue || 'General Consultation',
      medications: record.medications || [],
      reportType: record.reportType || '',
      fileUrl: record.fileUrl || '',
      createdAt: record.createdAt,
    }));

    res.json(visits);
  } catch (error) {
    console.error('Visit summaries error:', error);
    res.status(500).json({ message: 'Failed to fetch visit summaries' });
  }
};
