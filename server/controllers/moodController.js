import MoodLog from '../models/MoodLog.js';

export const logMood = async (req, res) => {
  const { mood, stressLevel, sleepHours, waterIntake, notes } = req.body;

  try {
    const moodLog = await MoodLog.create({
      user: req.user._id,
      mood,
      stressLevel,
      sleepHours,
      waterIntake,
      notes
    });

    res.status(201).json(moodLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMoodHistory = async (req, res) => {
  try {
    const logs = await MoodLog.find({ user: req.user._id }).sort({ date: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
