import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatDashboard from './pages/ChatDashboard';
import MoodAnalytics from './pages/MoodAnalytics';
import HabitTracker from './pages/HabitTracker';
import WellnessResources from './pages/WellnessResources';
import Settings from './pages/Settings';
import SubstanceSupport from './pages/SubstanceSupport';
import CravingsGame from './pages/CravingsGame';
import FocusMode from './pages/FocusMode';

function App() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300">
      <Navbar />
      <main className="flex-grow flex flex-col">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Protected Routes */}
          <Route path="/chat" element={user ? <ChatDashboard /> : <LoginPage />} />
          <Route path="/analytics" element={user ? <MoodAnalytics /> : <LoginPage />} />
          <Route path="/habits" element={user ? <HabitTracker /> : <LoginPage />} />
          <Route path="/resources" element={<WellnessResources />} />
          <Route path="/recovery" element={<SubstanceSupport />} />
          <Route path="/cravings" element={user ? <CravingsGame /> : <LoginPage />} />
          <Route path="/focus" element={user ? <FocusMode /> : <LoginPage />} />
          <Route path="/settings" element={user ? <Settings /> : <LoginPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
