import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Mail, Lock, Loader2, User, UserPlus } from 'lucide-react';
import { showToast } from '../App.jsx';
import api from '../services/api.js';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('https://api.dicebear.com/7.x/adventurer/svg?seed=Aria');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setUploading(true);
    try {
      const res = await api.post('/auth/upload-avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.success && res.url) {
        setSelectedAvatar(res.url);
        showToast('Avatar uploaded successfully!', 'success');
      } else {
        showToast('Failed to upload avatar', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Error uploading avatar', 'error');
    } finally {
      setUploading(false);
    }
  };

  const avatars = [
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Aria',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Jack',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Lily',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Mason',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Zoe',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Rocky',
  ];

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    setLoading(true);

    try {
      const result = await register(name, email, password, selectedAvatar);
      if (result.success) {
        showToast('Successfully registered account!', 'success');
        navigate('/');
      } else {
        showToast(result.message || 'Registration failed.', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Server error during registration', 'error');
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
            Create account
          </h2>
          <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            Get started splitting expenses with friends
          </p>
        </div>

        <form className="mt-6 space-y-4 text-left" onSubmit={handleRegisterSubmit}>
          {/* Avatar selector */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase">
              Choose Avatar
            </label>
            <div className="flex flex-col gap-3 mb-2 p-3 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-850">
              <div className="flex justify-between items-center gap-2">
                <img
                  src={selectedAvatar}
                  alt="Selected avatar"
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-brand-500 bg-white"
                />
                <div className="grid grid-cols-6 gap-2">
                  {avatars.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Avatar option ${index + 1}`}
                      onClick={() => setSelectedAvatar(url)}
                      className={`w-8 h-8 rounded-xl object-cover cursor-pointer hover:scale-105 border transition-all ${
                        selectedAvatar === url ? 'border-brand-500 scale-105 ring-1 ring-brand-500/50' : 'border-slate-200 dark:border-slate-850 bg-white'
                      }`}
                    />
                  ))}
                </div>
              </div>
              
              <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800 flex flex-col gap-2">
                <div>
                  <label className="block text-[8px] font-extrabold text-slate-400 mb-1 uppercase">
                    Or upload profile image file:
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="block w-full text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-bold file:bg-brand-500 file:text-white hover:file:bg-brand-600 cursor-pointer"
                  />
                  {uploading && <p className="text-[9px] text-brand-500 font-semibold mt-1 animate-pulse">Uploading image...</p>}
                </div>
                
                <div className="pt-1.5 border-t border-slate-100 dark:border-slate-900">
                  <label className="block text-[8px] font-extrabold text-slate-400 mb-1 uppercase">
                    Or paste custom profile picture URL:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. https://domain.com/photo.jpg"
                    value={selectedAvatar}
                    onChange={(e) => setSelectedAvatar(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-55 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-brand-500 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Name input */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
              Full Name
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
              />
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Email input */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Password input */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white rounded-xl font-bold tracking-wider text-sm shadow-lg shadow-brand-500/25 transition-all duration-200 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  CREATING ACCOUNT...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  SIGN UP
                </>
              )}
            </button>
          </div>
        </form>

        <div className="text-center pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-500 hover:text-brand-600">
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
