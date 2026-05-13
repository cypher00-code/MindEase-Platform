import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MessageCircle, Activity, Brain, ShieldCheck } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex-grow flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-lavender-100 via-white to-skyblue-100 dark:from-slate-900 dark:via-slate-950 dark:to-lavender-900/20 flex-grow flex items-center justify-center py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-5xl md:text-6xl font-extrabold text-slate-900 dark:text-white mb-6"
            >
              Your AI Companion for <span className="text-lavender-500">Emotional Wellness</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-xl text-slate-600 dark:text-slate-400 mb-10"
            >
              Understand your emotions, build healthier habits, and find a safe space to talk, 24/7.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex justify-center space-x-4"
            >
              <Link to="/register" className="bg-lavender-500 hover:bg-lavender-900 text-white font-semibold py-3 px-8 rounded-full shadow-lg transform transition hover:-translate-y-1">
                Start Your Journey
              </Link>
              <Link to="/login" className="bg-white dark:bg-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 text-lavender-900 font-semibold py-3 px-8 rounded-full shadow-md transform transition hover:-translate-y-1">
                Welcome Back
              </Link>
            </motion.div>
          </div>
        </div>
        
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-40">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-skyblue-100 blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-mintgreen-100 blur-3xl"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Everything you need for your mind</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<MessageCircle className="w-10 h-10 text-lavender-500" />}
              title="Empathetic AI Chat"
              description="A safe space to vent, talk through anxiety, and get emotional support without judgment."
            />
            <FeatureCard 
              icon={<Activity className="w-10 h-10 text-skyblue-500" />}
              title="Mood & Habit Tracking"
              description="Visualize your emotional trends and build routines that stick with beautiful daily analytics."
            />
            <FeatureCard 
              icon={<Brain className="w-10 h-10 text-mintgreen-500" />}
              title="Guided Journaling"
              description="Reflect on your day with AI-generated prompts tailored to your current emotional state."
            />
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8 text-center">
        <p className="opacity-70">MindEase AI - Not a replacement for professional therapy. If you are in crisis, please seek immediate medical help.</p>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-slate-50 dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800"
  >
    <div className="bg-white dark:bg-slate-800 w-16 h-16 rounded-xl shadow-sm flex items-center justify-center mb-6">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{title}</h3>
    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{description}</p>
  </motion.div>
);

export default LandingPage;
