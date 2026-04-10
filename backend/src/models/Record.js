import mongoose from 'mongoose';

const recordSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorName: { type: String },
    type: { type: String, enum: ['Prescription', 'Lab Report', 'Scan', 'Note'], required: true },
    title: { type: String, required: true },
    date: { type: Date, default: Date.now },
    description: { type: String },
    fileUrl: { type: String },
    
    // AI Extracted Data for Prescriptions
    medications: [
      {
        name: { type: String },
        dosage: { type: String },
        frequency: { type: String },
        duration: { type: String }
      }
    ],
    
    // Tracking processing state
    aiProcessed: { type: Boolean, default: false },
    source: { type: String, enum: ['Manual', 'Telegram', 'Doctor'], default: 'Manual' }
  },
  { timestamps: true }
);

const Record = mongoose.model('Record', recordSchema);
export default Record;
