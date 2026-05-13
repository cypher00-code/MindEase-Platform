import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, AlertTriangle, ShieldAlert, X, Heart, Smile, Mic, MicOff, Volume2, ImagePlus } from 'lucide-react';

const DRUG_TIPS = [
  { emoji: '📞', text: 'iCall Helpline: 9152987821', urgent: true },
  { emoji: '📞', text: 'NIMHANS: 080-46110007', urgent: true },
  { emoji: '💪', text: 'Cravings last only 15–30 mins. Play the distraction games!', urgent: false },
  { emoji: '🧘', text: 'Do the 4-4-6 breathing exercise to calm withdrawal anxiety.', urgent: false }
];

const QUICK_PROMPTS = [
  "I'm feeling stressed",
  "I need motivation",
  "Help me breathe",
  "I'm feeling lonely"
];

const ChatDashboard = () => {
  const { user } = useAuth();
  const { t, language, langCodes } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [drugMode, setDrugMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [imageBase64, setImageBase64] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result);
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Speech Recognition Setup
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;
  if (recognition) {
    recognition.lang = langCodes?.[language] || 'en-US';
    recognition.onresult = (e) => { setInput(e.results[0][0].transcript); setIsListening(false); };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  }

  const toggleListen = () => {
    if (!recognition) return alert('Voice typing is not supported in this browser.');
    isListening ? recognition.stop() : (setIsListening(true), recognition.start());
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langCodes?.[language] || 'en-US';
    u.rate = 0.95; 
    u.pitch = 1.05;
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    fetchChatHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const fetchChatHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/chat', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setMessages(res.data);
    } catch (err) { console.error(err); }
  };

  const sendMessage = async (e) => {
    e?.preventDefault();
    const text = (typeof e === 'string' ? e : input).trim();
    if ((!text && !imageBase64) || isTyping) return;

    const newMsg = { role: 'user', content: text, image: imageBase64 };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setImageBase64(null);
    setImagePreview(null);
    setIsTyping(true);
    inputRef.current?.focus();

    try {
      const res = await axios.post('http://localhost:5000/api/chat', { content: text, image: newMsg.image }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setMessages(prev => [...prev.slice(0, -1), res.data.userMessage, res.data.aiMessage]);
      if (res.data.aiMessage.isEmergency) setEmergency(true);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: "I'm having a moment — please try again 💙" }]);
    } finally {
      setIsTyping(false);
    }
  };

  const sendQuick = (text) => {
    setInput(text);
    setTimeout(() => sendMessage(text), 50);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] w-[70%] mx-auto px-4 sm:px-6">
      {/* Top Header Controls */}
      <div className="flex justify-between items-center py-4 shrink-0">
        <h1 className="font-bold text-slate-800 dark:text-slate-200 text-lg flex items-center">
          MindEase Assistant
        </h1>
        <div className="flex space-x-2">
          <button onClick={() => setDrugMode(d => !d)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition flex items-center ${drugMode ? 'bg-red-500 text-white' : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
            <ShieldAlert className="w-3.5 h-3.5 mr-1" /> Recovery Mode
          </button>
          <button onClick={() => { if(window.confirm('Clear history?')) { axios.delete('http://localhost:5000/api/chat', {headers:{Authorization:`Bearer ${user.token}`}}); setMessages([]); } }}
            className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition">
            Clear Chat
          </button>
        </div>
      </div>

      {/* Emergency & Recovery Banners */}
      <AnimatePresence>
        {emergency && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="bg-red-500 text-white px-4 py-3 rounded-2xl mb-4 flex items-start space-x-3 shrink-0 shadow-sm">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1 text-sm">
              <strong>You're not alone.</strong> Call iCall: <strong>9152987821</strong> or NIMHANS: <strong>080-46110007</strong>
            </div>
            <button onClick={() => setEmergency(false)}><X className="w-4 h-4" /></button>
          </motion.div>
        )}
        
        {drugMode && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-2xl mb-4 p-4 shrink-0 overflow-hidden">
            <h3 className="font-bold text-red-800 dark:text-red-300 text-sm mb-3">🛡️ Recovery Support Activated</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DRUG_TIPS.map((tip, i) => (
                <div key={i} className={`flex items-start space-x-2 p-2 rounded-xl text-xs ${tip.urgent ? 'bg-red-100 dark:bg-red-900/50 text-red-900 dark:text-red-200 font-semibold' : 'text-slate-700 dark:text-slate-300'}`}>
                  <span>{tip.emoji}</span><span>{tip.text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-6 scrollbar-hide">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center pb-12">
            <div className="w-16 h-16 rounded-2xl bg-lavender-100 dark:bg-lavender-900/30 flex items-center justify-center mb-4 text-lavender-500">
              <Smile className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-medium text-slate-800 dark:text-slate-200 mb-2">How can I support you today?</h2>
            
            <div className="flex flex-wrap justify-center gap-2 mt-6 max-w-lg">
              {QUICK_PROMPTS.map((p, i) => (
                <button key={i} onClick={() => sendQuick(p)}
                  className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm text-slate-600 dark:text-slate-300 hover:border-lavender-400 hover:bg-lavender-50 dark:hover:bg-lavender-900/20 transition shadow-sm">
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => {
          const isUser = msg.role === 'user';
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-start space-x-3`}>
              {!isUser && (
                <div className="w-8 h-8 rounded-full bg-lavender-500 flex items-center justify-center shrink-0 mt-1 shadow-sm text-white">
                  <Heart className="w-4 h-4" />
                </div>
              )}
              <div className={`max-w-[85%] sm:max-w-[75%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                {msg.image && (
                  <img src={msg.image} alt="User upload" className="max-w-[200px] rounded-xl mb-2 border border-slate-200 dark:border-slate-700 shadow-sm" />
                )}
                <div className={`px-5 py-3.5 shadow-sm text-[15px] leading-relaxed ${
                  isUser
                    ? 'bg-slate-800 dark:bg-slate-700 text-white rounded-[20px] rounded-br-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700/60 rounded-[20px] rounded-bl-sm'
                }`}>
                  {msg.content}
                </div>
                {!isUser && (
                  <button onClick={() => speakText(msg.content)} className="mt-1 p-1.5 rounded-full text-slate-400 hover:text-lavender-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}

        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-full bg-lavender-500 flex items-center justify-center shrink-0 mt-1">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 rounded-[20px] rounded-bl-sm px-5 py-4 shadow-sm flex space-x-1.5 items-center">
              {[0, 0.2, 0.4].map((d, i) => (
                <motion.span key={i} className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full"
                  animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d }} />
              ))}
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Input Area */}
      <div className="pb-6 pt-2 shrink-0 bg-transparent relative">
        <AnimatePresence>
          {imagePreview && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
              className="absolute bottom-full left-4 mb-2 relative inline-block">
              <img src={imagePreview} alt="Preview" className="h-20 rounded-lg border-2 border-lavender-400 shadow-md" />
              <button onClick={() => { setImagePreview(null); setImageBase64(null); }} className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full shadow-md hover:scale-110 transition">
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <form onSubmit={sendMessage} className="relative group">
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
          <button type="button" onClick={() => fileInputRef.current?.click()}
            className="absolute left-2 top-2 p-2.5 rounded-xl text-slate-400 hover:text-lavender-500 transition">
            <ImagePlus className="w-4 h-4" />
          </button>
          <button type="button" onClick={toggleListen}
            className={`absolute left-10 top-2 p-2.5 rounded-xl transition ${isListening ? 'text-red-500 bg-red-50 dark:bg-red-900/30 animate-pulse' : 'text-slate-400 hover:text-lavender-500'}`}>
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message MindEase..."
            className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-2xl pl-[80px] pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600 transition shadow-sm border border-slate-200 dark:border-slate-700"
          />
          <button type="submit" disabled={(!input.trim() && !imageBase64) || isTyping}
            className="absolute right-2.5 top-2.5 p-2 bg-black dark:bg-white disabled:opacity-30 disabled:bg-slate-200 dark:disabled:bg-slate-700 text-white dark:text-black rounded-xl transition shadow-sm active:scale-95">
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-center text-[11px] text-slate-400 mt-3 font-medium">
          MindEase AI can make mistakes. Consider verifying important information.
        </p>
      </div>
    </div>
  );
};

export default ChatDashboard;
