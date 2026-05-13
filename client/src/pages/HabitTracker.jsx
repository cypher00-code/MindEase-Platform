import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, Circle, Star, Dumbbell, BookOpen, Moon, Music, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';

const MUSIC_TRACKS = [
  { id: 'lFcSrYw2tYQ', title: 'Healing Meditation', artist: '432 Hz' },
  { id: 'HZnQi4XTFWU', title: 'Relaxing Piano', artist: 'Calm Music' },
  { id: '77ZozI0rw7w', title: 'Nature & Piano', artist: 'Zen' },
];

const HabitTracker = () => {
  const { user } = useAuth();
  const [habits, setHabits] = useState({ meditation: false, exercise: false, sleep8Hours: false, read: false });
  const [musicOn, setMusicOn] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => { fetchHabits(); }, []);

  const fetchHabits = async () => {
    try {
      const { data } = await axios.get('/api/habits', { headers: { Authorization: `Bearer ${user.token}` } });
      const todayLog = data.find(log => new Date(log.date).toISOString().split('T')[0] === today);
      if (todayLog) setHabits(todayLog.habits);
    } catch (error) { console.error('Failed to fetch habits', error); }
  };

  const toggleHabit = async (name) => {
    const updated = { ...habits, [name]: !habits[name] };
    setHabits(updated);
    try {
      await axios.post('/api/habits', { date: today, habits: updated }, { headers: { Authorization: `Bearer ${user.token}` } });
    } catch { setHabits(habits); }
  };

  const completed = Object.values(habits).filter(Boolean).length;
  const track = MUSIC_TRACKS[trackIdx];

  return (
    <div className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-blue-900 dark:text-blue-100">Daily Check-ins</h1>
        <p className="text-blue-700 dark:text-blue-300 mt-1 font-medium">Small steps lead to big changes.</p>
        <p className="text-sm font-semibold text-blue-500 mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>

        {/* Progress */}
        <div className="mt-5 max-w-xs mx-auto">
          <div className="flex justify-between text-xs font-bold text-blue-700 dark:text-blue-300 mb-1">
            <span>{completed} of 4 done</span><span>{Math.round((completed / 4) * 100)}%</span>
          </div>
          <div className="w-full bg-blue-100 dark:bg-blue-950 rounded-full h-3">
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-blue-700 h-3 rounded-full"
              animate={{ width: `${(completed / 4) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        {/* Music Control */}
        <div className="mt-4 flex items-center justify-center space-x-3">
          <button
            onClick={() => setMusicOn(m => !m)}
            className={`flex items-center px-4 py-2 rounded-full text-sm font-semibold transition shadow ${musicOn ? 'bg-blue-600 text-white' : 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'}`}
          >
            {musicOn ? <><Music className="w-4 h-4 mr-1" /> {track.title}</> : <><Music className="w-4 h-4 mr-1" /> Play Focus Music</>}
          </button>
          {musicOn && (
            <div className="flex space-x-1">
              {MUSIC_TRACKS.map((_, i) => (
                <button key={i} onClick={() => setTrackIdx(i)}
                  className={`w-2 h-2 rounded-full transition ${i === trackIdx ? 'bg-blue-600' : 'bg-blue-200 dark:bg-blue-700'}`} />
              ))}
            </div>
          )}
        </div>

        {musicOn && (
          <iframe key={track.id}
            src={`https://www.youtube.com/embed/${track.id}?autoplay=1&loop=1&playlist=${track.id}&controls=0&showinfo=0&rel=0`}
            allow="autoplay; encrypted-media" className="w-0 h-0 absolute opacity-0 pointer-events-none" title="bg-music" />
        )}
      </div>

      {/* Habit Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <HabitCard name="meditation" title="Meditation (10m)" desc="Clear your mind and breathe." icon={Star}
          completed={habits.meditation} onToggle={toggleHabit}
          styles={{ card: 'border-blue-400 bg-blue-50', cardDk: 'dark:border-blue-500 dark:bg-blue-950/60',
            title: 'text-blue-900', titleDk: 'dark:text-blue-100', desc: 'text-blue-700', descDk: 'dark:text-blue-300',
            icon: 'text-blue-500', iconBg: 'bg-blue-100 dark:bg-blue-900/60' }} />
        <HabitCard name="exercise" title="Exercise (30m)" desc="Get your body moving." icon={Dumbbell}
          completed={habits.exercise} onToggle={toggleHabit}
          styles={{ card: 'border-indigo-400 bg-indigo-50', cardDk: 'dark:border-indigo-500 dark:bg-indigo-950/60',
            title: 'text-indigo-900', titleDk: 'dark:text-indigo-100', desc: 'text-indigo-700', descDk: 'dark:text-indigo-300',
            icon: 'text-indigo-500', iconBg: 'bg-indigo-100 dark:bg-indigo-900/60' }} />
        <HabitCard name="sleep8Hours" title="Sleep 8 Hours" desc="Essential rest for recovery." icon={Moon}
          completed={habits.sleep8Hours} onToggle={toggleHabit}
          styles={{ card: 'border-cyan-400 bg-cyan-50', cardDk: 'dark:border-cyan-500 dark:bg-cyan-950/60',
            title: 'text-cyan-900', titleDk: 'dark:text-cyan-100', desc: 'text-cyan-700', descDk: 'dark:text-cyan-300',
            icon: 'text-cyan-500', iconBg: 'bg-cyan-100 dark:bg-cyan-900/60' }} />
        <HabitCard name="read" title="Read (15m)" desc="Learn or escape into a story." icon={BookOpen}
          completed={habits.read} onToggle={toggleHabit}
          styles={{ card: 'border-sky-400 bg-sky-50', cardDk: 'dark:border-sky-500 dark:bg-sky-950/60',
            title: 'text-sky-900', titleDk: 'dark:text-sky-100', desc: 'text-sky-700', descDk: 'dark:text-sky-300',
            icon: 'text-sky-500', iconBg: 'bg-sky-100 dark:bg-sky-900/60' }} />
      </div>

      {completed === 4 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mt-8 text-center rounded-2xl p-6 bg-blue-50 dark:bg-blue-950/50 border-2 border-blue-300 dark:border-blue-700">
          <p className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-1">🎉 All done!</p>
          <p className="text-blue-700 dark:text-blue-300">You're doing an amazing job today. Keep it up!</p>
        </motion.div>
      )}
    </div>
  );
};

const HabitCard = ({ name, title, desc, icon: Icon, completed, onToggle, styles }) => (
  <motion.div onClick={() => onToggle(name)} whileTap={{ scale: 0.98 }}
    className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 flex items-center justify-between shadow-sm ${
      completed ? `${styles.card} ${styles.cardDk}` : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-800'
    }`}>
    <div className="flex items-center space-x-4">
      <div className={`p-3 rounded-xl ${completed ? styles.iconBg : 'bg-slate-100 dark:bg-slate-700'}`}>
        <Icon className={`w-6 h-6 ${completed ? styles.icon : 'text-slate-400 dark:text-slate-400'}`} />
      </div>
      <div>
        <h3 className={`text-lg font-bold ${completed ? `${styles.title} ${styles.titleDk}` : 'text-slate-800 dark:text-white'}`}>{title}</h3>
        <p className={`text-sm mt-0.5 ${completed ? `${styles.desc} ${styles.descDk}` : 'text-slate-500 dark:text-slate-400'}`}>{desc}</p>
      </div>
    </div>
    <motion.div whileTap={{ scale: 0.85 }} transition={{ type: 'spring', stiffness: 400 }}>
      {completed
        ? <CheckCircle2 className={`w-9 h-9 ${styles.icon}`} />
        : <Circle className="w-9 h-9 text-slate-300 dark:text-slate-600" />}
    </motion.div>
  </motion.div>
);

export default HabitTracker;
