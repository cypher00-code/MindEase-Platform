import { motion } from 'framer-motion';
import { PhoneCall, HeartHandshake, CalendarCheck, ShieldAlert, Pill } from 'lucide-react';

const SubstanceSupport = () => {
  return (
    <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900"><Pill className="inline w-8 h-8 mr-2 text-mintgreen-600" />Rehabilitation &amp; Recovery</h1>
        <p className="text-slate-600 mt-2 max-w-2xl mx-auto">
          You are taking a brave step. MindEase AI is here to provide non-judgmental support, 
          but remember that professional medical advice and human connection are vital parts of recovery.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Emergency Hotlines */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 glass rounded-3xl p-8 border-l-4 border-red-500"
        >
          <div className="flex items-center mb-6">
            <ShieldAlert className="w-8 h-8 text-red-500 mr-3" />
            <h2 className="text-2xl font-bold text-slate-900">Immediate Support Hotlines</h2>
          </div>
          
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">SAMHSA National Helpline</h3>
                <p className="text-sm text-slate-500">Free, confidential, 24/7 treatment referral and info service.</p>
              </div>
              <a href="tel:1-800-662-4357" className="flex items-center px-4 py-2 bg-red-50 text-red-600 rounded-full font-medium hover:bg-red-100 transition">
                <PhoneCall className="w-4 h-4 mr-2" /> 1-800-662-4357
              </a>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">Crisis Text Line</h3>
                <p className="text-sm text-slate-500">Connect with a volunteer Crisis Counselor 24/7.</p>
              </div>
              <a href="sms:741741" className="flex items-center px-4 py-2 bg-lavender-50 text-lavender-600 rounded-full font-medium hover:bg-lavender-100 transition">
                <PhoneCall className="w-4 h-4 mr-2" /> Text HOME to 741741
              </a>
            </div>
            
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">Suicide & Crisis Lifeline</h3>
                <p className="text-sm text-slate-500">24/7 support for people in distress.</p>
              </div>
              <a href="tel:988" className="flex items-center px-4 py-2 bg-skyblue-50 text-skyblue-600 rounded-full font-medium hover:bg-skyblue-100 transition">
                <PhoneCall className="w-4 h-4 mr-2" /> Dial 988
              </a>
            </div>
          </div>
        </motion.div>

        {/* Milestone Tracker (Static for now, can be linked to habits) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-3xl p-8 bg-gradient-to-br from-mintgreen-50 to-white"
        >
          <div className="text-center">
            <div className="w-20 h-20 bg-mintgreen-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarCheck className="w-10 h-10 text-mintgreen-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">One Day at a Time</h2>
            <p className="text-slate-600 mt-2 mb-6">Every hour, every day, every moment counts. Be proud of your progress.</p>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-mintgreen-100">
              <span className="block text-4xl font-extrabold text-mintgreen-600 mb-1">Today</span>
              <span className="text-sm text-slate-500 uppercase tracking-wide font-medium">Is a fresh start</span>
            </div>
            
            <button className="mt-6 w-full py-3 bg-mintgreen-500 text-white rounded-xl font-medium hover:bg-mintgreen-600 transition shadow-sm">
              Log Sobriety Check-in
            </button>
          </div>
        </motion.div>

      </div>

      {/* Advice Section */}
      <div className="mt-12 text-center max-w-3xl mx-auto">
        <HeartHandshake className="w-12 h-12 text-lavender-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Tips for Coping with Urges</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-left">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-900">1. Delay the Decision</h4>
            <p className="text-slate-600 text-sm mt-1">Tell yourself you will wait 15 minutes before acting. Usually, the urge peaks and passes.</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-900">2. Change Environment</h4>
            <p className="text-slate-600 text-sm mt-1">Leave the room, take a walk, or change the activity you are currently doing.</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-900">3. Talk it Out</h4>
            <p className="text-slate-600 text-sm mt-1">Call a sponsor, friend, or use the MindEase AI chat to vent about the craving.</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-900">4. Grounding (5-4-3-2-1)</h4>
            <p className="text-slate-600 text-sm mt-1">Find 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubstanceSupport;
