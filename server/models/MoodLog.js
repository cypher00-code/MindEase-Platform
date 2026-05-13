import mongoose from 'mongoose';

const MoodLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mood: { type: String, required: true }, // 'Happy', 'Sad', 'Anxious', 'Burned Out', etc.
  stressLevel: { type: Number, min: 1, max: 10, required: true },
  sleepHours: { type: Number },
  waterIntake: { type: Number }, // in glasses
  notes: { type: String },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('MoodLog', MoodLogSchema);
