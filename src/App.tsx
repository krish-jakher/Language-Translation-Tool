import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import { Globe2 } from 'lucide-react';
import './App.css';

const AppContent: React.FC = () => {
  const { theme } = useTheme();

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-gradient-to-br from-[#030014] via-[#090526] to-[#040118] text-white'
          : 'bg-gradient-to-br from-[#f8fafc] via-[#eff2f9] to-[#f5f3ff] text-slate-900'
      }`}
    >
      {/* Navigation Blur Bar */}
      <Navbar />

      {/* Main Pages Mount Slot */}
      <main className="flex-1 w-full relative z-10 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          {/* Catch-all redirection */}
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      {/* Minimal Premium Footer */}
      <footer
        className={`w-full py-8 border-t px-6 md:px-12 flex flex-col sm:flex-row items-center justify-between text-xs font-semibold text-slate-400 select-none ${
          theme === 'dark' ? 'border-white/5 bg-slate-500/2' : 'border-slate-200 bg-white/40'
        }`}
      >
        <div className="flex items-center gap-1">
          <Globe2 className="h-3.5 w-3.5 text-brand-400" />
          <span>© {new Date().getFullYear()} TranslaSaaS. All rights reserved.</span>
        </div>
        
        <div className="flex items-center gap-4 mt-4 sm:mt-0">
          <a href="#" className="hover:text-slate-600 dark:hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-600 dark:hover:text-white transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-slate-600 dark:hover:text-white transition-colors">API Docs</a>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
