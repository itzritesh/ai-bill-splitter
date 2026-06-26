import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Mail, Lock, Loader2, KeyRound } from 'lucide-react';
import { showToast } from '../App.jsx';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        showToast('Successfully logged in!', 'success');
        navigate('/');
      } else {
        showToast(result.message || 'Login failed. Verify credentials.', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Server error during login', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full space-y-8 glass-panel border p-8 rounded-3xl shadow-2xl relative z-10">
        <div>
          <div className="w-12 h-12 mx-auto rounded-2xl bg-brand-500 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-brand-500/30">
            $
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Welcome back
          </h2>
          <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            Manage your group expenses with smart AI features
          </p>
        </div>

        <form className="mt-8 space-y-5 text-left" onSubmit={handleLoginSubmit}>
          {/* Email input */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Password input */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase">
                Password
              </label>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Submit */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white rounded-xl font-bold tracking-wider text-sm shadow-lg shadow-brand-500/25 transition-all duration-200 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  LOGGING IN...
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  LOG IN
                </>
              )}
            </button>
          </div>
        </form>

        <div className="text-center pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-500 hover:text-brand-600">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
