import cloudinary from '../config/cloudinary.js';
import MedicalRecord from '../models/MedicalRecord.js';

/**
 * Handle file upload to Cloudinary and store metadata in MongoDB
 * @route POST /api/upload
 */
export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Use upload_stream to handle buffer from multer
    const uploadFromBuffer = (buffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'curesure/records',
            resource_type: 'auto', // Detects images or PDFs automatically
          },
          (error, result) => {
            if (result) {
              resolve(result);
            } else {
              reject(error);
            }
          }
        );
        stream.end(buffer);
      });
    };

    const cloudinaryResult = await uploadFromBuffer(req.file.buffer);

    // Save metadata to MongoDB
    const newRecord = new MedicalRecord({
      userId: req.user._id, // Populated by protect middleware
      fileUrl: cloudinaryResult.secure_url,
      publicId: cloudinaryResult.public_id,
      fileName: req.file.originalname,
    });

    await newRecord.save();

    res.status(201).json({
      message: 'File uploaded successfully',
      data: {
        fileUrl: newRecord.fileUrl,
        publicId: newRecord.publicId,
        fileName: newRecord.fileName,
        uploadedAt: newRecord.uploadedAt,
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
 * Delete file from Cloudinary and MongoDB
 * @route DELETE /api/upload/:id
 */
export const deleteFile = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    // Check if the record belongs to the user
    if (record.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this record' });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(record.publicId);

    // Delete from MongoDB
    await MedicalRecord.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'File and record deleted successfully' });
  } catch (error) {
    console.error('Delete Error:', error);
    res.status(500).json({ message: 'Deletion failure', error: error.message });
  }
};
