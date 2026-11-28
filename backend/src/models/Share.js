import mongoose from 'mongoose';

const shareSchema = new mongoose.Schema({
  shareId: { type: String, required: true, unique: true }, // Short UUID
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recordIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Record' }],
  expiresAt: { type: Date, required: true },
  accessToken: { type: String }, // Optional 4-digit pin
  createdAt: { type: Date, default: Date.now }
});

// Auto-delete expired documents
shareSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('Share', shareSchema);
