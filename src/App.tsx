/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  CreditCard, 
  Stethoscope, 
  Bot, 
  Plus, 
  Menu, 
  X,
  Bell,
  Search,
  Settings,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { auth } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

// Components (to be implemented in separate files or below for brevity in first pass)
import Dashboard from './components/Dashboard';
import PatientList from './components/PatientList';
import AppointmentCalendar from './components/AppointmentCalendar';
import BillingSystem from './components/BillingSystem';
import TreatmentPlanning from './components/TreatmentPlanning';
import AIAssistant from './components/AIAssistant';

function Navigation() {
  const location = useLocation();
  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/patients', icon: Users, label: 'Patients' },
    { path: '/appointments', icon: Calendar, label: 'Schedule' },
    { path: '/treatment', icon: Stethoscope, label: 'Clinical' },
    { path: '/billing', icon: CreditCard, label: 'Billing' },
    { path: '/ai', icon: Bot, label: 'AI' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-1 flex justify-around items-center z-50 md:top-0 md:bottom-auto md:left-0 md:w-20 md:flex-col md:h-screen md:border-r md:border-t-0">
      <div className="hidden md:flex flex-col items-center py-4 mb-8">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">D</div>
      </div>
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200",
              isActive ? "text-blue-600 bg-blue-50" : "text-gray-500 hover:text-blue-400"
            )}
          >
            <item.icon className={cn("w-6 h-6", isActive && "stroke-[2.5px]")} />
            <span className="text-[10px] mt-1 font-medium md:hidden">{item.label}</span>
          </Link>
        );
      })}
      <div className="hidden md:flex flex-col items-center mt-auto py-4 gap-4">
        <button className="p-2 text-gray-500 hover:text-blue-600">
          <Settings className="w-6 h-6" />
        </button>
        <button onClick={() => signOut(auth)} className="p-2 text-gray-500 hover:text-red-600">
          <LogOut className="w-6 h-6" />
        </button>
      </div>
    </nav>
  );
}

function Header({ user }: { user: User }) {
  return (
    <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-3 flex items-center justify-between z-40 md:ml-20">
      <div className="flex items-center gap-3">
        <div className="md:hidden w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">D</div>
        <h1 className="text-lg font-bold text-gray-900 md:text-xl">DentaCare India</h1>
      </div>
      <div className="flex items-center gap-4">
        <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-gray-900">{user.displayName}</p>
            <p className="text-[10px] text-gray-500">Dr. Dentist</p>
          </div>
          <img src={user.photoURL || ''} alt="User" className="w-8 h-8 rounded-full border border-gray-200" />
        </div>
      </div>
    </header>
  );
}

function Login() {
  const handleLogin = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-gray-100"
      >
        <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-4xl mx-auto mb-6 shadow-lg shadow-blue-200">D</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">DentaCare India</h1>
        <p className="text-gray-500 mb-8">The smart clinical assistant for Indian Dentists. Manage patients, clinical plans, and billing with ease.</p>
        
        <button 
          onClick={handleLogin}
          className="w-full bg-white border border-gray-300 text-gray-700 font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-50 transition-colors shadow-sm"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
          Sign in with Google
        </button>
        
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-blue-600 font-bold text-lg">100%</div>
            <div className="text-[10px] text-gray-400 uppercase tracking-wider">Secure</div>
          </div>
          <div className="text-center">
            <div className="text-blue-600 font-bold text-lg">Offline</div>
            <div className="text-[10px] text-gray-400 uppercase tracking-wider">Ready</div>
          </div>
          <div className="text-center">
            <div className="text-blue-600 font-bold text-lg">AI</div>
            <div className="text-[10px] text-gray-400 uppercase tracking-wider">Powered</div>
          </div>
        </div>
      </motion.div>
      <p className="mt-8 text-gray-400 text-sm">Built for Indian Dental Clinics in Tier 2/3 Cities</p>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 pb-20 md:pb-0">
        <Navigation />
        <Header user={user} />
        <main className="md:ml-20 p-4 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/patients" element={<PatientList />} />
              <Route path="/appointments" element={<AppointmentCalendar />} />
              <Route path="/treatment" element={<TreatmentPlanning />} />
              <Route path="/billing" element={<BillingSystem />} />
              <Route path="/ai" element={<AIAssistant />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  );
}
