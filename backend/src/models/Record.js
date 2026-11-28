import mongoose from 'mongoose';

const recordSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fileUrl: { type: String, required: true },
    extractedText: { type: String },
    type: { type: String, enum: ['prescription', 'report'], default: 'report' },
    diagnosis: { type: String },
    medicines: [
      {
        name: { type: String },
        dosage: { type: String },
        frequency: { type: String },
        duration: { type: String }
      }
    ],
    doctorName: { type: String },
    date: { type: String },
    reportType: { type: String }, // MRI, Blood, X-ray, Urine etc
  },
  { timestamps: true }
);

const Record = mongoose.model('Record', recordSchema);
export default Record;
