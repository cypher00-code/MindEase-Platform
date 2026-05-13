import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, LogOut, Menu, Sun, Moon, Gamepad2, Timer, Coins, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showWallet, setShowWallet] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  const { t } = useLanguage();

  const credits = user?.credits || 0;
  const rupees = (credits / 10).toFixed(2);

  return (
    <>
      <nav className="glass sticky top-0 z-50 dark:bg-slate-900/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center text-lavender-900 dark:text-lavender-100">
              <Heart className="h-8 w-8 mr-2 text-lavender-500" />
              <span className="font-bold text-xl tracking-tight">MindEase AI</span>
            </Link>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link to="/chat" className="text-slate-600 dark:text-slate-300 hover:text-lavender-500 transition text-sm font-medium">{t('nav_chat')}</Link>
                <Link to="/analytics" className="text-slate-600 dark:text-slate-300 hover:text-lavender-500 transition text-sm font-medium">{t('nav_mood')}</Link>
                <Link to="/habits" className="text-slate-600 dark:text-slate-300 hover:text-lavender-500 transition text-sm font-medium">{t('nav_habits')}</Link>
                <Link to="/resources" className="text-slate-600 dark:text-slate-300 hover:text-lavender-500 transition text-sm font-medium">{t('nav_resources')}</Link>
                <Link to="/cravings" className="flex items-center text-slate-600 dark:text-slate-300 hover:text-lavender-500 transition text-sm font-medium">
                  <Gamepad2 className="w-4 h-4 mr-1" />{t('nav_cravings')}
                </Link>
                <Link to="/focus" className="flex items-center text-slate-600 dark:text-slate-300 hover:text-lavender-500 transition text-sm font-medium">
                  <Timer className="w-4 h-4 mr-1" />Focus
                </Link>
                <button onClick={() => setShowWallet(true)} className="flex items-center text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-full hover:bg-amber-100 dark:hover:bg-amber-900/40 transition text-sm font-bold shadow-sm">
                  <Coins className="w-4 h-4 mr-1.5" />{credits} Credits
                </button>
                <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition">
                  {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>
                <button onClick={logout} className="flex items-center text-slate-600 dark:text-slate-300 hover:text-red-500 transition text-sm font-medium">
                  <LogOut className="h-5 w-5 mr-1" /> {t('nav_logout')}
                </button>
              </>
            ) : (
              <>
                <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition mr-2">
                  {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>
                <Link to="/login" className="text-slate-600 dark:text-slate-300 hover:text-lavender-500 transition">{t('nav_login')}</Link>
                <Link to="/register" className="bg-lavender-500 hover:bg-lavender-900 text-white px-4 py-2 rounded-full transition shadow-md">
                  {t('nav_register')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition mr-2">
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-600 dark:text-slate-300">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden glass border-t border-white/20 dark:border-slate-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 flex flex-col">
            {user ? (
              <>
                <Link to="/chat" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-slate-600 dark:text-slate-300">{t('nav_chat')}</Link>
                <Link to="/analytics" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-slate-600 dark:text-slate-300">{t('nav_mood')}</Link>
                <Link to="/habits" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-slate-600 dark:text-slate-300">{t('nav_habits')}</Link>
                <Link to="/resources" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-slate-600 dark:text-slate-300">{t('nav_resources')}</Link>
                <Link to="/cravings" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-slate-600 dark:text-slate-300 flex items-center">
                  <Gamepad2 className="w-4 h-4 mr-2" />{t('nav_cravings')}
                </Link>
                <Link to="/focus" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-slate-600 dark:text-slate-300 flex items-center">
                  <Timer className="w-4 h-4 mr-2" />Focus Mode
                </Link>
                <button onClick={() => { setIsOpen(false); setShowWallet(true); }} className="block px-3 py-2 text-amber-600 dark:text-amber-400 font-bold flex items-center w-full text-left">
                  <Coins className="w-4 h-4 mr-2" />Wallet ({credits} Credits)
                </button>
                <Link to="/settings" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-slate-600 dark:text-slate-300">{t('nav_settings')}</Link>
                <button onClick={() => { logout(); setIsOpen(false); }} className="block px-3 py-2 text-left text-red-500">{t('nav_logout')}</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-slate-600 dark:text-slate-300">{t('nav_login')}</Link>
                <Link to="/register" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-lavender-900 dark:text-lavender-100 font-medium">{t('nav_register')}</Link>
              </>
            )}
          </div>
        </div>
      )}
      </nav>

      {/* Wallet Modal */}
      <AnimatePresence>
        {showWallet && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-7 max-w-sm w-full shadow-2xl border border-slate-100 dark:border-slate-800 m-auto relative">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
                    <Coins className="w-6 h-6 mr-2 text-amber-500" /> My Wallet
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">100 Credits = ₹10</p>
                </div>
                <button onClick={() => setShowWallet(false)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-gradient-to-br from-amber-100 to-amber-50 dark:from-amber-900/40 dark:to-amber-900/10 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-6 mb-6 text-center">
                <p className="text-amber-800 dark:text-amber-200 font-semibold mb-1">Available Balance</p>
                <p className="text-4xl font-black text-amber-600 dark:text-amber-400">₹{rupees}</p>
                <p className="text-sm text-amber-700/70 dark:text-amber-300/70 mt-2 font-medium">{credits} Credits</p>
              </div>

              <div className="text-sm text-slate-600 dark:text-slate-400 mb-6 bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
                <ul className="space-y-2 list-disc pl-4">
                  <li>Inactivity penalty: Missing a day costs <span className="text-red-500 font-bold">10 credits</span>.</li>
                  <li>Withdrawals are processed automatically to your registered bank account after a month.</li>
                </ul>
              </div>

              <button onClick={() => alert('Withdrawal request noted! Your money will be deposited at the end of the month.')}
                className="w-full py-3.5 bg-slate-900 hover:bg-black dark:bg-amber-500 dark:hover:bg-amber-600 dark:text-slate-900 text-white rounded-xl font-bold transition shadow-md active:scale-95">
                Request Withdrawal
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
