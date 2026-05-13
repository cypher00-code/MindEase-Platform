import mongoose from 'mongoose';

const HabitLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  habits: {
    meditation: { type: Boolean, default: false },
    exercise: { type: Boolean, default: false },
    sleep8Hours: { type: Boolean, default: false },
    read: { type: Boolean, default: false }
  }
}, { timestamps: true });

export default mongoose.model('HabitLog', HabitLogSchema);
