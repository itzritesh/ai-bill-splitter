import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, User, CreditCard, ChevronLeft, ChevronRight } from 'lucide-react';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Groups', path: '/groups', icon: Users },
    { name: 'Profile Settings', path: '/profile', icon: User },
  ];

  const handleLinkClick = () => {
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  return (
    <aside
      className={`glass-panel fixed md:relative h-full border-r bg-white/95 dark:bg-slate-950/95 transition-all duration-300 z-50 flex flex-col ${
        isOpen 
          ? 'w-64 translate-x-0' 
          : 'w-20 -translate-x-full md:translate-x-0'
      }`}
    >
      {/* Header / Brand Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b">
        {isOpen && (
          <div className="flex items-center gap-2 pl-2">
            <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-brand-500/30">
              B
            </div>
            <span className="font-bold tracking-wide text-slate-800 dark:text-slate-100 font-sans">
              Bilvora
            </span>
          </div>
        )}
        {!isOpen && (
          <div className="w-8 h-8 mx-auto rounded-xl bg-brand-500 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-brand-500/30">
            B
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={handleLinkClick}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 hover:text-slate-700 dark:hover:text-slate-200'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {isOpen && <span>{item.name}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer / Collapse trigger */}
      <div className="p-4 border-t flex justify-end">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors mx-auto"
          title={isOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
        >
          {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
