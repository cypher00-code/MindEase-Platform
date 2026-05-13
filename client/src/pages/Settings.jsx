import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Settings as SettingsIcon, Volume2, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

const Settings = () => {
  const { user, updatePreferences } = useAuth();
  const { t, language: currentLang, setLanguage } = useLanguage();
  const [voices, setVoices] = useState([]);
  const [formData, setFormData] = useState({
    pitch: 1.1,
    rate: 0.9,
    voiceURI: '',
    language: 'English'
  });
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user?.preferences) {
      setFormData({
        pitch: user.preferences.voice?.pitch ?? 1.1,
        rate: user.preferences.voice?.rate ?? 0.9,
        voiceURI: user.preferences.voice?.voiceURI ?? '',
        language: user.preferences.language || 'English'
      });
    }

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage('');
    
    const { language, ...voiceData } = formData;
    const result = await updatePreferences({ voice: voiceData, language });
    setIsSaving(false);
    
    if (result.success) {
      setMessage(t('settings_save_success') || 'Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } else {
      setMessage(t('settings_save_error') || 'Failed to save settings.');
    }
  };

  const testVoice = () => {
    window.speechSynthesis.cancel();
    const testText = currentLang === 'Hindi' ? "नमस्ते! यह मेरी आवाज़ है।" : 
                     currentLang === 'Kannada' ? "ನಮಸ್ಕಾರ! ಇದು ನನ್ನ ಧ್ವನಿ." :
                     currentLang === 'Telugu' ? "నమస్కారం! ఇది నా గొంతు." :
                     "Hello! This is how I will sound.";
                     
    const utterance = new SpeechSynthesisUtterance(testText);
    if (formData.voiceURI) {
      const selectedVoice = voices.find(v => v.voiceURI === formData.voiceURI);
      if (selectedVoice) utterance.voice = selectedVoice;
    }
    utterance.pitch = formData.pitch;
    utterance.rate = formData.rate;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex-grow max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
          <SettingsIcon className="w-8 h-8 mr-3 text-lavender-500" /> {t('settings_title')}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">{t('settings_subtitle')}</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-3xl p-8 dark:bg-slate-900/50 dark:border-slate-800"
      >
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center">
          <Volume2 className="w-6 h-6 mr-2 text-skyblue-500" /> {t('settings_voice')}
        </h2>
        
        {message && (
          <div className={`p-4 rounded-xl mb-6 text-sm ${message.includes('saved') || message.includes('सफलतापूर्वक') ? 'bg-mintgreen-50 text-mintgreen-900 border border-mintgreen-200' : 'bg-red-50 text-red-900 border border-red-200'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center">
              <Globe className="w-4 h-4 mr-2 text-lavender-500" />{t('settings_language')}
            </label>
            <select 
              value={formData.language}
              onChange={(e) => {
                setFormData({...formData, language: e.target.value});
                setLanguage(e.target.value); // Live preview
              }}
              className="w-full border-slate-300 dark:border-slate-700 rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-800 border focus:ring-lavender-500 focus:border-lavender-500 font-medium dark:text-white"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi (हिन्दी)</option>
              <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
              <option value="Telugu">Telugu (తెలుగు)</option>
            </select>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 italic">The entire app will switch to this language instantly.</p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('settings_voice')}</label>
            <select 
              value={formData.voiceURI}
              onChange={(e) => setFormData({...formData, voiceURI: e.target.value})}
              className="w-full border-slate-300 dark:border-slate-700 rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-800 border focus:ring-lavender-500 focus:border-lavender-500 dark:text-white"
            >
              <option value="">Default (Female Preferred)</option>
              {voices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('settings_pitch')} ({formData.pitch})</label>
            <input 
              type="range" min="0" max="2" step="0.1"
              value={formData.pitch}
              onChange={(e) => setFormData({...formData, pitch: parseFloat(e.target.value)})}
              className="w-full accent-lavender-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t('settings_speed')} ({formData.rate}x)</label>
            <input 
              type="range" min="0.5" max="2" step="0.1"
              value={formData.rate}
              onChange={(e) => setFormData({...formData, rate: parseFloat(e.target.value)})}
              className="w-full accent-lavender-500"
            />
          </div>

          <div className="flex space-x-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button 
              type="button" 
              onClick={testVoice}
              className="px-6 py-3 border-2 border-lavender-500 text-lavender-900 dark:text-lavender-100 rounded-xl font-medium hover:bg-lavender-50 dark:hover:bg-lavender-900/30 transition"
            >
              {t('settings_test')}
            </button>
            <button 
              type="submit" 
              disabled={isSaving}
              className="flex-1 px-6 py-3 bg-lavender-500 hover:bg-lavender-900 text-white rounded-xl font-medium transition shadow-lg disabled:opacity-70 active:scale-95"
            >
              {isSaving ? t('settings_saving') : t('settings_save')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default Settings;
