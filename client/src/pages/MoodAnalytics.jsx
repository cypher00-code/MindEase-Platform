import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Play, Youtube, X, PlusCircle } from 'lucide-react';

// YouTube music by mood
const MOOD_MUSIC = {
  Happy:      [{ id: 'ZbZSe6N_BXs', title: 'Happy – Pharrell Williams' }, { id: '60nZcI', title: 'Walking on Sunshine' }],
  Calm:       [{ id: 'lFcSrYw2tYQ', title: 'Peaceful 432 Hz Meditation' }, { id: 'HZnQi4XTFWU', title: 'Soft Relaxing Piano' }],
  Motivated:  [{ id: 'btPJPFnesV4', title: 'Eye of the Tiger – Survivor' }, { id: 'Y2NkuFPM98c', title: 'Stronger – Kanye West' }],
  Neutral:    [{ id: 'jfKfPfyJRdk', title: 'Lo-Fi Hip Hop – Beats to Study' }, { id: 'DWcJFNfaw9c', title: 'Nature Ambience' }],
  Sad:        [{ id: 'lFcSrYw2tYQ', title: 'Healing 432 Hz' }, { id: 'HZnQi4XTFWU', title: 'Calming Piano' }],
  Anxious:    [{ id: '77ZozI0rw7w', title: 'Rain & Nature Sounds' }, { id: 'lFcSrYw2tYQ', title: 'Deep Meditation' }],
  Stressed:   [{ id: 'HZnQi4XTFWU', title: 'Soft Piano – Stress Relief' }, { id: '77ZozI0rw7w', title: 'Nature Sounds' }],
  'Burned Out': [{ id: 'lFcSrYw2tYQ', title: '432 Hz Healing Frequency' }, { id: 'DWcJFNfaw9c', title: 'Forest & Rain Sounds' }],
};

const MOOD_EMOJIS = { Happy: '😊', Calm: '😌', Motivated: '💪', Neutral: '😐', Sad: '😔', Anxious: '😰', Stressed: '😤', 'Burned Out': '😵' };

const MoodAnalytics = () => {
  const { user } = useAuth();
  const [moodHistory, setMoodHistory] = useState([]);
  const [showLogModal, setShowLogModal] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const [formData, setFormData] = useState({ mood: 'Happy', stressLevel: 5, sleepHours: 8, waterIntake: 4, notes: '' });

  useEffect(() => { fetchMoods(); }, []);

  const fetchMoods = async () => {
    try {
      const { data } = await axios.get('/api/mood', { headers: { Authorization: `Bearer ${user.token}` } });
      setMoodHistory(data.map(log => ({
        ...log,
        dateFormatted: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
        stressLevel: Number(log.stressLevel)
      })).reverse());
    } catch (error) { console.error('Failed to fetch moods', error); }
  };

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/mood', formData, { headers: { Authorization: `Bearer ${user.token}` } });
      setShowLogModal(false);
      fetchMoods();
    } catch (error) { console.error('Failed to log mood', error); }
  };

  const latestMood = moodHistory[moodHistory.length - 1]?.mood || 'Neutral';
  const songs = MOOD_MUSIC[latestMood] || MOOD_MUSIC.Neutral;

  return (
    <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Mood Analytics</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Track your emotional well-being over time.</p>
        </div>
        <button onClick={() => setShowLogModal(true)}
          className="flex items-center bg-lavender-500 hover:bg-lavender-600 text-white px-5 py-2.5 rounded-xl font-semibold transition shadow-md active:scale-95">
          <PlusCircle className="w-4 h-4 mr-2" /> Daily Check-in
        </button>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-6 rounded-3xl shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5">Stress Trend</h3>
          <div className="h-64">
            {moodHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={moodHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" vertical={false} />
                  <XAxis dataKey="dateFormatted" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 10]} stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.15)', background: '#1e293b', color: '#f1f5f9' }} />
                  <Line type="monotone" dataKey="stressLevel" stroke="#967BB6" strokeWidth={3} dot={{ r: 5, fill: '#967BB6', stroke: '#fff', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <EmptyChart text="Log your first check-in to see stress trends" />}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-6 rounded-3xl shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5">Sleep Duration (hours)</h3>
          <div className="h-64">
            {moodHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moodHistory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="dateFormatted" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.15)', background: '#1e293b', color: '#f1f5f9' }} cursor={{ fill: 'rgba(150,123,182,0.08)' }} />
                  <Bar dataKey="sleepHours" fill="#87CEEB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyChart text="Log your first check-in to see sleep data" />}
          </div>
        </motion.div>
      </div>

      {/* YouTube Music by Mood */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="mt-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-6 rounded-3xl shadow-sm">
        <div className="flex items-center mb-5">
          <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-xl mr-3">
            <Youtube className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Music for Your Mood</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Feeling <span className="font-semibold text-lavender-500">{MOOD_EMOJIS[latestMood]} {latestMood}</span> — here's what fits
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {songs.map((song, i) => (
            <button key={i} onClick={() => setPlayingId(playingId === song.id ? null : song.id)}
              className={`flex items-center justify-between p-4 rounded-2xl border-2 transition text-left w-full group ${
                playingId === song.id
                  ? 'border-red-400 bg-red-50 dark:bg-red-950/40'
                  : 'border-slate-100 dark:border-slate-700 hover:border-lavender-300 dark:hover:border-lavender-700 bg-slate-50 dark:bg-slate-900/50'
              }`}>
              <div className="flex items-center">
                <div className={`p-2.5 rounded-xl mr-3 transition ${playingId === song.id ? 'bg-red-500 text-white' : 'bg-lavender-100 dark:bg-lavender-900/30 text-lavender-600 group-hover:bg-lavender-500 group-hover:text-white'}`}>
                  <Play className="w-4 h-4" />
                </div>
                <span className="font-semibold text-slate-800 dark:text-white text-sm">{song.title}</span>
              </div>
              {playingId === song.id && (
                <div className="flex space-x-0.5 items-end h-4">
                  {[1,2,3].map(n => <motion.div key={n} className="w-1 bg-red-500 rounded-full" animate={{ height: [3, 14, 6, 14, 3] }} transition={{ repeat: Infinity, duration: 0.8, delay: n * 0.15 }} />)}
                </div>
              )}
            </button>
          ))}
        </div>
        {playingId && (
          <iframe key={playingId} src={`https://www.youtube.com/embed/${playingId}?autoplay=1&loop=1&playlist=${playingId}&controls=0&rel=0`}
            allow="autoplay; encrypted-media" className="w-0 h-0 absolute opacity-0 pointer-events-none" title="mood-music" />
        )}
      </motion.div>

      {/* Check-in Modal */}
      <AnimatePresence>
        {showLogModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-7 max-w-md w-full shadow-2xl border border-slate-100 dark:border-slate-700">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Daily Check-in ✨</h2>
                <button onClick={() => setShowLogModal(false)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleLogSubmit} className="space-y-5">
                {/* Mood */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">How are you feeling? 💭</label>
                  <select value={formData.mood} onChange={(e) => setFormData({...formData, mood: e.target.value})}
                    className="w-full rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white focus:ring-2 focus:ring-lavender-500 focus:border-transparent outline-none font-medium">
                    {Object.keys(MOOD_EMOJIS).map(m => <option key={m} value={m}>{MOOD_EMOJIS[m]} {m}</option>)}
                  </select>
                </div>

                {/* Stress */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Stress Level</label>
                    <span className={`text-sm font-bold px-2 py-0.5 rounded-full ${formData.stressLevel <= 3 ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' : formData.stressLevel <= 6 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'}`}>
                      {formData.stressLevel}/10
                    </span>
                  </div>
                  <input type="range" min="1" max="10" value={formData.stressLevel}
                    onChange={(e) => setFormData({...formData, stressLevel: Number(e.target.value)})}
                    className="w-full accent-lavender-500 h-2" />
                  <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 mt-1">
                    <span>😌 Relaxed</span><span>😤 Overwhelmed</span>
                  </div>
                </div>

                {/* Sleep + Water */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">😴 Sleep (hrs)</label>
                    <input type="number" min="0" max="24" value={formData.sleepHours}
                      onChange={(e) => setFormData({...formData, sleepHours: Number(e.target.value)})}
                      className="w-full rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white focus:ring-2 focus:ring-lavender-500 outline-none font-medium" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">💧 Water (glasses)</label>
                    <input type="number" min="0" max="20" value={formData.waterIntake}
                      onChange={(e) => setFormData({...formData, waterIntake: Number(e.target.value)})}
                      className="w-full rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white focus:ring-2 focus:ring-lavender-500 outline-none font-medium" />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">📝 Notes / Journal</label>
                  <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="How was your day? What's on your mind?"
                    className="w-full rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-lavender-500 outline-none h-24 resize-none" />
                </div>

                <div className="flex space-x-3 pt-2">
                  <button type="button" onClick={() => setShowLogModal(false)}
                    className="flex-1 px-4 py-3 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex-1 px-4 py-3 bg-lavender-500 hover:bg-lavender-600 text-white rounded-xl font-semibold transition shadow-md active:scale-95">
                    Save Check-in ✓
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const EmptyChart = ({ text }) => (
  <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
    <div className="text-3xl mb-2">📊</div>
    <p className="text-sm text-center">{text}</p>
  </div>
);

export default MoodAnalytics;
