import HabitLog from '../models/HabitLog.js';

export const updateHabits = async (req, res) => {
  const { date, habits } = req.body;
  // date should be a string 'YYYY-MM-DD'

  try {
    let habitLog = await HabitLog.findOne({ 
      user: req.user._id,
      date: new Date(date)
    });

    if (habitLog) {
      habitLog.habits = { ...habitLog.habits, ...habits };
      await habitLog.save();
    } else {
      habitLog = await HabitLog.create({
        user: req.user._id,
        date: new Date(date),
        habits
      });
    }

    res.json(habitLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getHabits = async (req, res) => {
  try {
    const logs = await HabitLog.find({ user: req.user._id }).sort({ date: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
