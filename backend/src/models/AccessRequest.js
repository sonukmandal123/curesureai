import mongoose from 'mongoose';

const accessRequestSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Revoked'], default: 'Pending' },
    expiresAt: { type: Date }, // Optional: time-limited access
  },
  { timestamps: true }
);

const AccessRequest = mongoose.model('AccessRequest', accessRequestSchema);
export default AccessRequest;
