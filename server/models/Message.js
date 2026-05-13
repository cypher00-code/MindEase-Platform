import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['user', 'ai'], required: true },
  content: { type: String, required: true },
  emotionDetected: { type: String }, // e.g., 'happy', 'sad', 'anxious'
  confidenceScore: { type: Number },
  isEmergency: { type: Boolean, default: false },
  image: { type: String } // Base64 image data
}, { timestamps: true });

export default mongoose.model('Message', MessageSchema);
