import mongoose from 'mongoose';

const sharedPdfSchema = new mongoose.Schema(
  {
    shareId: { type: String, required: true, unique: true },
    pdfUrl: { type: String, required: true },   // Cloudinary raw URL
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    recordCount: { type: Number, default: 1 },
  },
  { timestamps: true }
);

const SharedPdf = mongoose.model('SharedPdf', sharedPdfSchema);
export default SharedPdf;
