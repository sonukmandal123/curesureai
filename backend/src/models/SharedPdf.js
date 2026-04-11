import mongoose from 'mongoose';

const sharedPdfSchema = new mongoose.Schema(
  {
    shareId: { type: String, required: true, unique: true },
    fileUrls: [{ type: String }],               // Original Cloudinary image URLs
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    recordCount: { type: Number, default: 1 },
  },
  { timestamps: true }
);

const SharedPdf = mongoose.model('SharedPdf', sharedPdfSchema);
export default SharedPdf;
