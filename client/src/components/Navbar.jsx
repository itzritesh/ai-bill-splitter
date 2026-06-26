import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';
import { Sun, Moon, LogOut, Menu, User as UserIcon } from 'lucide-react';

const Navbar = ({ sidebarOpen, setSidebarOpen }) => {
  const { user, logout, setTheme } = useAuth();

  const toggleTheme = () => {
    const nextTheme = user?.themePreference === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  };

  return (
    <nav className="glass-panel sticky top-0 z-40 flex items-center justify-between h-16 px-6 border-b transition-colors duration-200">
      {/* Sidebar Toggle & Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link to="/" className="text-xl font-bold tracking-tight bg-gradient-to-r from-brand-500 to-indigo-400 bg-clip-text text-transparent font-sans">
          Bilvora
        </Link>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-4">
        {/* Dark Mode Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
          title="Toggle Theme"
        >
          {user?.themePreference === 'light' ? (
            <Moon className="w-4 h-4 text-indigo-500" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" />
          )}
        </button>

        {/* Profile Card & Logout */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800">
          <Link to="/profile" className="flex items-center gap-2.5 hover:opacity-85 transition-opacity">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
              alt={user?.name || 'User'}
              className="w-8 h-8 rounded-xl object-cover ring-2 ring-brand-500/30"
            />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[100px]">
                {user?.name || 'Profile'}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                Member
              </p>
            </div>
          </Link>

          <button
            onClick={logout}
            className="p-2 rounded-xl text-rose-500 hover:bg-rose-50/10 hover:text-rose-600 transition-colors ml-1"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
