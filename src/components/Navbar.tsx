import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, LogOut, LayoutDashboard, Globe2, User2, ChevronDown } from 'lucide-react';
import Button from './UI/Button';

export const Navbar: React.FC = () => {
  const { user, signInWithGoogle, logout, isDemoMode } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDashboardRedirect = () => {
    setDropdownOpen(false);
    navigate('/dashboard');
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/');
  };

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (e) {
      console.error(e);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-300">
      {/* Dynamic blurred border bottom */}
      <div
        className={`w-full py-4 px-6 md:px-12 flex items-center justify-between border-b ${
          theme === 'dark'
            ? 'bg-space-dark/60 backdrop-blur-md border-white/5'
            : 'bg-white/60 backdrop-blur-md border-slate-200 shadow-sm'
        }`}
      >
        {/* Brand Logo & Name */}
        <Link to="/" className="flex items-center gap-2 group cursor-pointer select-none">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-600 to-fuchsia-600 text-white shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform duration-300">
            <Globe2 className="h-5 w-5 animate-pulse-slow" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 via-brand-700 to-fuchsia-600 dark:from-white dark:via-slate-100 dark:to-brand-300 bg-clip-text text-transparent font-sans">
            Transla<span className="text-brand-500 font-extrabold">SaaS</span>
          </span>
        </Link>

        {/* Navigation Actions */}
        <nav className="flex items-center gap-4">
          <Link
            to="/"
            className={`text-sm font-medium transition-all ${
              isActive('/')
                ? 'text-brand-500 dark:text-brand-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            Workspace
          </Link>
          <Link
            to="/dashboard"
            className={`text-sm font-medium transition-all ${
              isActive('/dashboard')
                ? 'text-brand-500 dark:text-brand-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            Dashboard
          </Link>

          {/* Vertical Separator */}
          <div className="h-5 w-[1px] bg-slate-200 dark:bg-white/10" />

          {/* Theme Toggler */}
          <button
            onClick={toggleTheme}
            type="button"
            className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-brand-300'
                : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-brand-600'
            }`}
          >
            {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>

          {/* Auth State Button / Dropdown */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl border transition-all ${
                  theme === 'dark'
                    ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white'
                    : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-800'
                }`}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Profile'}
                    className="h-7 w-7 rounded-lg object-cover ring-2 ring-brand-500/30"
                  />
                ) : (
                  <div className="h-7 w-7 rounded-lg bg-brand-500 flex items-center justify-center text-white">
                    <User2 className="h-4 w-4" />
                  </div>
                )}
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>

              {/* Profile Context Dropdown */}
              {dropdownOpen && (
                <div
                  className={`absolute right-0 mt-2 w-52 rounded-xl overflow-hidden shadow-2xl border z-50 ${
                    theme === 'dark'
                      ? 'bg-space-card border-white/10 text-white'
                      : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  {/* Dropdown User Info */}
                  <div className="p-3 border-b border-white/5 dark:border-white/5 border-slate-100 bg-slate-500/5 select-none">
                    <p className="text-xs font-semibold text-slate-400">Signed in as</p>
                    <p className="text-sm font-bold truncate max-w-full">
                      {user.displayName || 'Demo User'}
                    </p>
                    {isDemoMode && (
                      <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] bg-brand-500/10 text-brand-400 font-bold border border-brand-500/20">
                        Demo Mode
                      </span>
                    )}
                  </div>

                  {/* Dropdown Navigation Actions */}
                  <div className="py-1">
                    <button
                      onClick={handleDashboardRedirect}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left hover:bg-slate-500/10 transition-colors"
                    >
                      <LayoutDashboard className="h-4 w-4 text-brand-400" />
                      SaaS Dashboard
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left text-red-500 hover:bg-red-500/5 transition-colors font-medium"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Button size="sm" onClick={handleLogin}>
              Sign In
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
};
export default Navbar;
