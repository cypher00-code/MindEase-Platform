import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Music, VolumeX, Timer, Leaf, Brain, Coffee } from 'lucide-react';

const FOCUS_TRACKS = [
  { id: 'lFcSrYw2tYQ', title: 'Deep Focus — 432 Hz', mood: '🧘 Meditative' },
  { id: 'HZnQi4XTFWU', title: 'Lo-Fi Study Beats', mood: '📚 Study' },
  { id: '77ZozI0rw7w', title: 'Rain & Piano', mood: '🌧️ Calming' },
  { id: 'jfKfPfyJRdk', title: 'Lo-Fi Hip Hop', mood: '☕ Chill' },
  { id: 'DWcJFNfaw9c', title: 'Nature Sounds', mood: '🌿 Nature' },
];

const PRESETS = [
  { label: 'Focus', minutes: 25, icon: Brain, color: 'blue' },
  { label: 'Short Break', minutes: 5, icon: Coffee, color: 'green' },
  { label: 'Long Break', minutes: 15, icon: Leaf, color: 'teal' },
  { label: 'Meditation', minutes: 10, icon: Timer, color: 'purple' },
];

const FocusMode = () => {
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PRESETS[0].minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [completed, setCompleted] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    setSecondsLeft(PRESETS[selectedPreset].minutes * 60);
    setIsRunning(false);
    clearInterval(intervalRef.current);
  }, [selectedPreset]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            setCompleted(c => c + 1);
            // Browser notification
            if (Notification.permission === 'granted') {
              new Notification('MindEase ✅', { body: `${PRESETS[selectedPreset].label} session complete!` });
            }
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, selectedPreset]);

  const reset = () => {
    setIsRunning(false);
    setSecondsLeft(PRESETS[selectedPreset].minutes * 60);
  };

  const total = PRESETS[selectedPreset].minutes * 60;
  const progress = ((total - secondsLeft) / total) * 100;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const track = FOCUS_TRACKS[trackIdx];
  const preset = PRESETS[selectedPreset];

  const circumference = 2 * Math.PI * 90;
  const dashOffset = circumference - (progress / 100) * circumference;

  const requestNotify = () => {
    if (Notification.permission === 'default') Notification.requestPermission();
  };

  return (
    <div className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">🎯 Focus Mode</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Deep focus with relaxation music. Stay present, stay calm.</p>
        {completed > 0 && (
          <p className="text-sm text-lavender-500 font-semibold mt-1">✨ {completed} session{completed > 1 ? 's' : ''} completed today!</p>
        )}
      </div>

      {/* Preset Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {PRESETS.map((p, i) => {
          const Icon = p.icon;
          return (
            <button key={i} onClick={() => setSelectedPreset(i)}
              className={`p-4 rounded-2xl border-2 text-center transition font-semibold ${
                selectedPreset === i
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 shadow-md'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-300'
              }`}>
              <Icon className={`w-6 h-6 mx-auto mb-1 ${selectedPreset === i ? 'text-blue-500' : 'text-slate-400'}`} />
              <div className="text-sm">{p.label}</div>
              <div className="text-xs opacity-70">{p.minutes} min</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Timer Circle */}
        <div className="glass dark:bg-slate-900/50 rounded-3xl p-8 flex flex-col items-center justify-center">
          <div className="relative w-56 h-56 mb-8">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor"
                className="text-slate-100 dark:text-slate-800" strokeWidth="10" />
              <motion.circle cx="100" cy="100" r="90" fill="none"
                stroke="#3b82f6" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transition={{ duration: 0.5 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-black text-slate-900 dark:text-white tabular-nums">{mins}:{secs}</span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">{preset.label}</span>
            </div>
          </div>

          <div className="flex space-x-4">
            <button onClick={reset}
              className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition text-slate-600 dark:text-slate-300">
              <RotateCcw className="w-5 h-5" />
            </button>
            <button onClick={() => { setIsRunning(r => !r); requestNotify(); }}
              className="px-10 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold text-lg transition shadow-lg active:scale-95">
              {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
            </button>
          </div>

          {secondsLeft === 0 && (
            <AnimatePresence>
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="mt-6 text-blue-600 dark:text-blue-300 font-bold text-lg">
                🎉 Session complete! Take a breath.
              </motion.p>
            </AnimatePresence>
          )}
        </div>

        {/* Music Player */}
        <div className="glass dark:bg-slate-900/50 rounded-3xl p-8 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center">
              <Music className="w-5 h-5 mr-2 text-blue-500" /> Relaxation Music
            </h2>
            <button onClick={() => setMusicOn(m => !m)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                musicOn ? 'bg-blue-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
              {musicOn ? '🔊 Playing' : '▶ Play'}
            </button>
          </div>

          <div className="space-y-3 flex-1">
            {FOCUS_TRACKS.map((t, i) => (
              <button key={i} onClick={() => { setTrackIdx(i); setMusicOn(true); }}
                className={`w-full text-left p-4 rounded-2xl border-2 transition ${
                  trackIdx === i && musicOn
                    ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/50'
                    : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800/50 hover:border-blue-200'
                }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`font-semibold ${trackIdx === i && musicOn ? 'text-blue-800 dark:text-blue-200' : 'text-slate-800 dark:text-white'}`}>
                      {t.title}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{t.mood}</p>
                  </div>
                  {trackIdx === i && musicOn && (
                    <div className="flex space-x-0.5 items-end h-5">
                      {[1, 2, 3].map(n => (
                        <motion.div key={n} className="w-1 bg-blue-500 rounded-full"
                          animate={{ height: [4, 16, 8, 20, 4] }}
                          transition={{ repeat: Infinity, duration: 0.8, delay: n * 0.15 }} />
                      ))}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {musicOn && (
            <iframe key={track.id}
              src={`https://www.youtube.com/embed/${track.id}?autoplay=1&loop=1&playlist=${track.id}&controls=0&rel=0`}
              allow="autoplay; encrypted-media"
              className="w-0 h-0 absolute opacity-0 pointer-events-none" title="focus-music" />
          )}

          <p className="text-xs text-slate-400 dark:text-slate-600 mt-4 text-center">
            Music plays in background via YouTube
          </p>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { emoji: '🧠', tip: 'Focus on one task at a time for best results.' },
          { emoji: '💧', tip: 'Drink water every 25 minutes to stay energized.' },
          { emoji: '🌿', tip: 'After each session, step away and breathe deeply.' },
        ].map((item, i) => (
          <div key={i} className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 rounded-2xl p-4 text-center">
            <div className="text-2xl mb-2">{item.emoji}</div>
            <p className="text-sm text-blue-800 dark:text-blue-200 font-medium">{item.tip}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FocusMode;
