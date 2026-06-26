import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';

// Pages
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Groups from './pages/Groups.jsx';
import GroupDetails from './pages/GroupDetails.jsx';
import AddExpense from './pages/AddExpense.jsx';
import Settlement from './pages/Settlement.jsx';
import Analytics from './pages/Analytics.jsx';
import Profile from './pages/Profile.jsx';

// Components
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';

// Simple Alert / Toast notification receiver
const ToastNotification = () => {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const handleToast = (e) => {
      setToast({
        type: e.detail.type || 'info', // success, error, info
        message: e.detail.message,
      });

      // Clear after 3 seconds
      setTimeout(() => {
        setToast(null);
      }, 4000);
    };

    window.addEventListener('show-toast', handleToast);
    return () => window.removeEventListener('show-toast', handleToast);
  }, []);

  if (!toast) return null;

  const bgStyles = {
    success: 'bg-emerald-500/25 border-emerald-500/50 text-emerald-100 backdrop-blur-md shadow-emerald-500/10',
    error: 'bg-rose-500/25 border-rose-500/50 text-rose-100 backdrop-blur-md shadow-rose-500/10',
    info: 'bg-brand-500/25 border-brand-500/50 text-brand-100 backdrop-blur-md shadow-brand-500/10',
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-bounce">
      <div className={`flex items-center gap-3 px-5 py-4 border rounded-xl shadow-lg transition-all duration-300 ${bgStyles[toast.type]}`}>
        <div className={`w-2.5 h-2.5 rounded-full ${toast.type === 'success' ? 'bg-emerald-400' : toast.type === 'error' ? 'bg-rose-400' : 'bg-brand-400'}`} />
        <span className="text-sm font-medium tracking-wide">{toast.message}</span>
        <button onClick={() => setToast(null)} className="ml-3 hover:opacity-85 text-xs font-bold font-mono">X</button>
      </div>
    </div>
  );
};

// Global helper to trigger toasts
export const showToast = (message, type = 'success') => {
  window.dispatchEvent(new CustomEvent('show-toast', { detail: { message, type } }));
};

// Protected Router Wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm font-semibold tracking-wider animate-pulse">LOADING PROFILE...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);
  const location = useLocation();

  // Hide sidebar on auth pages
  const isAuthPage = ['/login', '/register'].includes(location.pathname);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {!isAuthPage && user && (
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      )}

      {/* Mobile Sidebar backdrop overlay */}
      {!isAuthPage && user && sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {!isAuthPage && user && (
          <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        )}

        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8 focus:outline-none">
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
            <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
            
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/groups" element={<ProtectedRoute><Groups /></ProtectedRoute>} />
            <Route path="/groups/:id" element={<ProtectedRoute><GroupDetails /></ProtectedRoute>} />
            <Route path="/groups/:groupId/add-expense" element={<ProtectedRoute><AddExpense /></ProtectedRoute>} />
            <Route path="/groups/:groupId/settlement" element={<ProtectedRoute><Settlement /></ProtectedRoute>} />
            <Route path="/groups/:groupId/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <ToastNotification />
    </div>
  );
}

export default App;
