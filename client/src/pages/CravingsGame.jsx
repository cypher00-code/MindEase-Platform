import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gamepad2, RotateCcw, Trophy, Heart, Timer, Zap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const BUBBLE_COLORS = [
  'bg-gradient-to-br from-pink-400 to-rose-500',
  'bg-gradient-to-br from-blue-400 to-cyan-500',
  'bg-gradient-to-br from-green-400 to-emerald-500',
  'bg-gradient-to-br from-purple-400 to-violet-500',
  'bg-gradient-to-br from-yellow-400 to-orange-500',
  'bg-gradient-to-br from-teal-400 to-sky-500',
  'bg-gradient-to-br from-red-400 to-pink-500',
];

const MEMORY_EMOJIS = ['🌸', '🌊', '🌿', '🦋', '🌈', '⭐', '🎵', '🍀'];

// ─── Bubble Pop Game ────────────────────────────────────────
const BubblePopGame = ({ t }) => {
  const [bubbles, setBubbles] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const areaRef = useRef(null);

  const spawnBubble = useCallback(() => {
    if (!areaRef.current) return;
    const area = areaRef.current.getBoundingClientRect();
    const size = Math.random() * 40 + 30;
    const newBubble = {
      id: Date.now() + Math.random(),
      x: Math.random() * (area.width - size - 20),
      y: Math.random() * (area.height - size - 20),
      size,
      color: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
    };
    setBubbles(prev => [...prev.slice(-15), newBubble]);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const spawnInterval = setInterval(spawnBubble, 600);
    return () => clearInterval(spawnInterval);
  }, [isPlaying, spawnBubble]);

  useEffect(() => {
    if (!isPlaying || timeLeft <= 0) return;
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [isPlaying, timeLeft]);

  useEffect(() => {
    if (timeLeft <= 0 && isPlaying) {
      setIsPlaying(false);
      setGameOver(true);
    }
  }, [timeLeft, isPlaying]);

  const popBubble = (id) => {
    setBubbles(prev => prev.filter(b => b.id !== id));
    setScore(s => s + 10);
  };

  const startGame = () => {
    setBubbles([]);
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    setIsPlaying(true);
  };

  return (
    <div className="glass rounded-3xl p-6 dark:bg-slate-900/50">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center">
          <Zap className="w-5 h-5 mr-2 text-yellow-500" /> {t('cravings_bubble_title')}
        </h3>
        <div className="flex space-x-4 text-sm font-medium">
          <span className="text-lavender-600 dark:text-lavender-400"><Trophy className="w-4 h-4 inline mr-1" />{t('cravings_score')}: {score}</span>
          <span className={`${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-slate-600 dark:text-slate-300'}`}>
            <Timer className="w-4 h-4 inline mr-1" />{t('cravings_timer')}: {timeLeft}s
          </span>
        </div>
      </div>

      <div
        ref={areaRef}
        className="relative w-full h-72 sm:h-80 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-2xl overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-700"
      >
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
            <p className="text-slate-500 dark:text-slate-400 mb-4 text-center px-4">{t('cravings_bubble_desc')}</p>
            <button onClick={startGame} className="px-6 py-3 bg-lavender-500 text-white rounded-full font-medium hover:bg-lavender-600 transition shadow-lg">
              {t('cravings_start')}
            </button>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
              <p className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t('cravings_congrats')}</p>
              <p className="text-4xl font-black text-lavender-500 mb-2">{score}</p>
              <p className="text-slate-500 dark:text-slate-400 mb-4">{t('cravings_encourage')}</p>
              <button onClick={startGame} className="px-6 py-3 bg-lavender-500 text-white rounded-full font-medium hover:bg-lavender-600 transition shadow-lg flex items-center mx-auto">
                <RotateCcw className="w-4 h-4 mr-2" /> {t('cravings_start')}
              </button>
            </motion.div>
          </div>
        )}

        <AnimatePresence>
          {bubbles.map(bubble => (
            <motion.button
              key={bubble.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => popBubble(bubble.id)}
              className={`absolute rounded-full ${bubble.color} shadow-lg cursor-pointer hover:scale-110 transition-transform active:scale-75`}
              style={{ left: bubble.x, top: bubble.y, width: bubble.size, height: bubble.size }}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ─── Memory Match Game ──────────────────────────────────────
const MemoryMatchGame = ({ t }) => {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [gameWon, setGameWon] = useState(false);

  const initGame = () => {
    const pairs = [...MEMORY_EMOJIS, ...MEMORY_EMOJIS];
    const shuffled = pairs.sort(() => Math.random() - 0.5).map((emoji, i) => ({ id: i, emoji, flipped: false }));
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setGameWon(false);
  };

  useEffect(() => {
    if (flipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = flipped;
      if (cards[first].emoji === cards[second].emoji) {
        setMatched(prev => [...prev, first, second]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
    }
  }, [flipped, cards]);

  useEffect(() => {
    if (matched.length === cards.length && cards.length > 0) {
      setGameWon(true);
    }
  }, [matched, cards]);

  const flipCard = (index) => {
    if (flipped.length >= 2 || flipped.includes(index) || matched.includes(index)) return;
    setFlipped(prev => [...prev, index]);
  };

  return (
    <div className="glass rounded-3xl p-6 dark:bg-slate-900/50">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center">
          <Gamepad2 className="w-5 h-5 mr-2 text-mintgreen-600" /> {t('cravings_memory_title')}
        </h3>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Moves: {moves}
        </span>
      </div>

      {cards.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-72 sm:h-80 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
          <p className="text-slate-500 dark:text-slate-400 mb-4 text-center px-4">{t('cravings_memory_desc')}</p>
          <button onClick={initGame} className="px-6 py-3 bg-mintgreen-500 text-white rounded-full font-medium hover:bg-mintgreen-600 transition shadow-lg">
            {t('cravings_start')}
          </button>
        </div>
      ) : gameWon ? (
        <div className="flex flex-col items-center justify-center h-72 sm:h-80 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-2xl">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
            <p className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t('cravings_congrats')}</p>
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-1">Moves: {moves}</p>
            <p className="text-slate-500 dark:text-slate-400 mb-4">{t('cravings_encourage')}</p>
            <button onClick={initGame} className="px-6 py-3 bg-mintgreen-500 text-white rounded-full font-medium hover:bg-mintgreen-600 transition shadow-lg flex items-center mx-auto">
              <RotateCcw className="w-4 h-4 mr-2" /> {t('cravings_start')}
            </button>
          </motion.div>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {cards.map((card, index) => {
            const isFlipped = flipped.includes(index) || matched.includes(index);
            return (
              <motion.button
                key={card.id}
                onClick={() => flipCard(index)}
                whileTap={{ scale: 0.95 }}
                className={`aspect-square rounded-xl text-2xl sm:text-3xl flex items-center justify-center font-bold transition-all duration-300 ${
                  isFlipped
                    ? matched.includes(index)
                      ? 'bg-mintgreen-100 dark:bg-mintgreen-900/30 border-2 border-mintgreen-400'
                      : 'bg-white dark:bg-slate-700 border-2 border-lavender-400'
                    : 'bg-gradient-to-br from-lavender-400 to-lavender-600 hover:from-lavender-500 hover:to-lavender-700 cursor-pointer shadow-md'
                }`}
              >
                {isFlipped ? card.emoji : '?'}
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── Main Page ──────────────────────────────────────────────
const CravingsGame = () => {
  const { t } = useLanguage();

  return (
    <div className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-lavender-100 dark:bg-lavender-900/30 rounded-full mb-4">
          <Heart className="w-8 h-8 text-lavender-500" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{t('cravings_title')}</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2 max-w-lg mx-auto">{t('cravings_subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <BubblePopGame t={t} />
        <MemoryMatchGame t={t} />
      </div>

      <div className="mt-8 glass rounded-3xl p-6 dark:bg-slate-900/50 text-center">
        <p className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">
          💡 {t('cravings_encourage')}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Every minute you spend here is a minute of victory. You are stronger than your cravings.
        </p>
      </div>
    </div>
  );
};

export default CravingsGame;
