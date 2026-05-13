import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Wind, Volume2, VolumeX, Music } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

// Pleasant ambient/meditation music from YouTube (audio-only or calm videos)
const MUSIC_TRACKS = [
  { id: 'lFcSrYw2tYQ', title: 'Peaceful Meditation Music', artist: '432 Hz Healing' },
  { id: 'HZnQi4XTFWU', title: 'Soft Relaxing Piano', artist: 'Calm Music' },
  { id: '77ZozI0rw7w', title: 'Nature Sounds + Piano', artist: 'Zen Ambience' },
];

const WellnessResources = () => {
  const { t } = useLanguage();
  const [breathingPhase, setBreathingPhase] = useState('idle');
  const [isActive, setIsActive] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [cycleCount, setCycleCount] = useState(0);
  const timerRef = useRef(null);

  const speak = (text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.72;
    utterance.pitch = 1.1;
    const voices = window.speechSynthesis.getVoices();
    const calmVoice = voices.find(v =>
      v.name.toLowerCase().includes('samantha') ||
      v.name.toLowerCase().includes('zira') ||
      v.name.toLowerCase().includes('google us english') ||
      (v.name.toLowerCase().includes('female') && v.lang.startsWith('en'))
    );
    if (calmVoice) utterance.voice = calmVoice;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    clearTimeout(timerRef.current);
    if (!isActive) {
      setBreathingPhase('idle');
      window.speechSynthesis?.cancel();
      return;
    }

    if (breathingPhase === 'idle') {
      speak('Let\'s begin. Breathe in slowly for 4 counts...');
      timerRef.current = setTimeout(() => setBreathingPhase('inhale'), 100);
      return;
    }
    if (breathingPhase === 'inhale') {
      timerRef.current = setTimeout(() => {
        speak('Hold...');
        setBreathingPhase('hold');
      }, 4000);
      return;
    }
    if (breathingPhase === 'hold') {
      timerRef.current = setTimeout(() => {
        speak('Now breathe out slowly for 6 counts...');
        setBreathingPhase('exhale');
      }, 4000);
      return;
    }
    if (breathingPhase === 'exhale') {
      timerRef.current = setTimeout(() => {
        setCycleCount(c => c + 1);
        speak('Breathe in slowly...');
        setBreathingPhase('inhale');
      }, 6000);
      return;
    }
    return () => clearTimeout(timerRef.current);
  }, [isActive, breathingPhase, voiceEnabled]);

  const handleStart = () => {
    if (!isActive) {
      window.speechSynthesis?.getVoices();
      setCycleCount(0);
      setIsActive(true);
      setBreathingPhase('idle');
    } else {
      setIsActive(false);
      setBreathingPhase('idle');
      window.speechSynthesis?.cancel();
    }
  };

  const getScale = () => {
    if (breathingPhase === 'inhale') return 1.65;
    if (breathingPhase === 'hold') return 1.65;
    return 1;
  };

  const getDuration = () => {
    if (breathingPhase === 'inhale') return 4;
    if (breathingPhase === 'hold') return 0.3;
    if (breathingPhase === 'exhale') return 6;
    return 0.5;
  };

  const getPhaseInfo = () => {
    switch (breathingPhase) {
      case 'inhale': return { label: 'Breathe In...', color: 'text-sky-500', seconds: 4 };
      case 'hold':   return { label: 'Hold...', color: 'text-violet-500', seconds: 4 };
      case 'exhale': return { label: 'Breathe Out...', color: 'text-emerald-500', seconds: 6 };
      default:       return { label: isActive ? 'Starting...' : 'Ready', color: 'text-slate-400', seconds: null };
    }
  };

  const phase = getPhaseInfo();
  const track = MUSIC_TRACKS[currentTrack];

  return (
    <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Wellness Resources</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Tools to help you stay grounded and calm.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

        {/* ── Breathing Exercise ── */}
        <div className="glass rounded-3xl p-8 flex flex-col items-center justify-center min-h-[520px] relative overflow-hidden dark:bg-slate-900/50">

          {/* Controls row */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">4 · 4 · 6 Breathing</span>
            <div className="flex space-x-2">
              <button
                onClick={() => setMusicEnabled(m => !m)}
                className={`p-2 rounded-full transition-all ${musicEnabled ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                title="Toggle ambient music"
              >
                <Music className="w-4 h-4" />
              </button>
              <button
                onClick={() => { setVoiceEnabled(v => !v); window.speechSynthesis?.cancel(); }}
                className={`p-2 rounded-full transition-all ${voiceEnabled ? 'bg-sky-100 dark:bg-sky-900/40 text-sky-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                title={voiceEnabled ? 'Mute voice' : 'Enable voice'}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Cycle counter */}
          {cycleCount > 0 && (
            <div className="absolute top-14 text-xs text-slate-400 font-medium">
              {cycleCount} cycle{cycleCount > 1 ? 's' : ''} completed 🌿
            </div>
          )}

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1 z-10 mt-8">Guided Breathing</h2>
          <p className="text-slate-400 mb-8 z-10 text-sm text-center">
            {voiceEnabled ? '🔊 Voice on' : '🔇 Voice off'} · {musicEnabled ? '🎵 Music on' : '🎵 Music off'}
          </p>

          {/* Animated Breathing Circle */}
          <div className="relative w-52 h-52 flex items-center justify-center z-10 mb-8">
            <motion.div
              animate={{ scale: isActive ? getScale() * 1.3 : 1, opacity: isActive ? 0.15 : 0 }}
              transition={{ duration: getDuration(), ease: 'easeInOut' }}
              className="absolute w-36 h-36 bg-sky-300 rounded-full"
            />
            <motion.div
              animate={{ scale: isActive ? getScale() * 1.12 : 1, opacity: isActive ? 0.3 : 0.1 }}
              transition={{ duration: getDuration(), ease: 'easeInOut' }}
              className="absolute w-36 h-36 bg-sky-200 rounded-full"
            />
            <motion.div
              animate={{ scale: isActive ? getScale() : 1 }}
              transition={{ duration: getDuration(), ease: 'easeInOut' }}
              className="absolute w-36 h-36 bg-gradient-to-br from-sky-400 to-violet-500 rounded-full flex items-center justify-center text-white shadow-2xl shadow-sky-400/30"
            >
              <Wind className="w-12 h-12" />
            </motion.div>
          </div>

          {/* Phase label */}
          <AnimatePresence mode="wait">
            <motion.div
              key={breathingPhase}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              className={`text-2xl font-semibold min-h-[34px] z-10 ${phase.color}`}
            >
              {phase.label}
            </motion.div>
          </AnimatePresence>

          <button
            onClick={handleStart}
            className="mt-8 flex items-center px-8 py-3 bg-slate-900 dark:bg-violet-600 text-white rounded-full font-medium hover:bg-slate-700 dark:hover:bg-violet-700 transition z-10 shadow-lg active:scale-95"
          >
            {isActive ? <><Pause className="w-5 h-5 mr-2" /> Stop</> : <><Play className="w-5 h-5 mr-2" /> Start</>}
          </button>

          {/* YouTube Music Embed */}
          {musicEnabled && (
            <div className="mt-6 w-full z-10">
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-3 flex items-center space-x-3">
                <Music className="w-5 h-5 text-emerald-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{track.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{track.artist}</p>
                </div>
                <div className="flex space-x-1">
                  {MUSIC_TRACKS.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentTrack(i)}
                      className={`w-2 h-2 rounded-full transition ${i === currentTrack ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                    />
                  ))}
                </div>
              </div>
              <iframe
                key={track.id}
                src={`https://www.youtube.com/embed/${track.id}?autoplay=1&loop=1&playlist=${track.id}&controls=0&showinfo=0&rel=0&mute=0`}
                allow="autoplay; encrypted-media"
                allowFullScreen
                className="w-full h-0 overflow-hidden opacity-0 absolute"
                title="Ambient music"
                style={{ pointerEvents: 'none' }}
              />
            </div>
          )}
        </div>

        {/* ── Resource Links ── */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Articles & Guides</h2>
          <ResourceCard title="Understanding Burnout" category="Mental Health" readTime="5 min read" />
          <ResourceCard title="10 Ways to Improve Sleep Hygiene" category="Habits" readTime="7 min read" />
          <ResourceCard title="Grounding Techniques for Anxiety" category="Coping" readTime="4 min read" />
          <ResourceCard title="The Power of Journaling" category="Growth" readTime="6 min read" />
          <ResourceCard title="Drug Rehabilitation: First Steps" category="Recovery" readTime="8 min read" accent />
        </div>
      </div>
    </div>
  );
};

const ResourceCard = ({ title, category, readTime, accent }) => (
  <a href="#" className={`block glass p-5 rounded-2xl hover:shadow-md transition-all group dark:bg-slate-900/50 border ${accent ? 'border-violet-200 dark:border-violet-800 hover:border-violet-400' : 'border-slate-100 dark:border-slate-800 hover:border-lavender-400'}`}>
    <div className="flex justify-between items-start">
      <div>
        <span className={`text-xs font-bold uppercase tracking-wider ${accent ? 'text-violet-500' : 'text-lavender-500'}`}>{category}</span>
        <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{readTime}</p>
      </div>
      <Play className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-lavender-500 mt-1 transition shrink-0" />
    </div>
  </a>
);

export default WellnessResources;
