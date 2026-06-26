import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { User, Mail, Lock, Check, Loader2, Palette } from 'lucide-react';
import { showToast } from '../App.jsx';
import api from '../services/api.js';

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || '');
  const [themePreference, setThemePreference] = useState(user?.themePreference || 'dark');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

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

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    if (password && password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name,
        email,
        avatar: selectedAvatar,
        themePreference,
      };

      if (password) {
        payload.password = password;
      }

      const result = await updateProfile(payload);
      if (result.success) {
        showToast('Profile updated successfully!', 'success');
        setPassword('');
        setConfirmPassword('');
      } else {
        showToast(result.message || 'Profile update failed', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Error updating profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
          Profile Settings
        </h1>
        <p className="text-xs text-slate-400 font-semibold mt-1">
          Update your public profile, password credentials, and dashboard display mode.
        </p>
      </div>

      <div className="glass-card border rounded-3xl p-6">
        <form onSubmit={handleProfileSubmit} className="space-y-5">
          {/* Avatar Selector Grid */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase">
              Profile Avatar
            </label>
            <div className="flex flex-col gap-3 p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-850">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <img
                  src={selectedAvatar}
                  alt="Profile avatar"
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-brand-500 shadow-md flex-shrink-0 bg-white"
                />
                <div className="space-y-2">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">Select Avatar:</span>
                  <div className="flex flex-wrap gap-2">
                    {avatars.map((url, index) => (
                      <img
                        key={index}
                        src={url}
                        alt={`Avatar option ${index + 1}`}
                        onClick={() => setSelectedAvatar(url)}
                        className={`w-8 h-8 rounded-xl object-cover cursor-pointer hover:scale-105 border transition-all ${
                          selectedAvatar === url ? 'border-brand-500 scale-105 ring-1 ring-brand-500/55' : 'border-slate-200 dark:border-slate-800 bg-white'
                        }`}
                      />
                    ))}
                  </div>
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

          {/* Name & Email Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Theme Preferences */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase flex items-center gap-1">
              <Palette className="w-3.5 h-3.5 text-indigo-400" />
              Display Theme
            </label>
            <div className="grid grid-cols-2 gap-2.5 max-w-sm">
              {[
                { id: 'light', name: 'Light Mode' },
                { id: 'dark', name: 'Dark Mode (Recommended)' },
              ].map(theme => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setThemePreference(theme.id)}
                  className={`py-2.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                    themePreference === theme.id
                      ? 'bg-brand-500 border-brand-500 text-white shadow-md shadow-brand-500/25 font-bold'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          {/* Change Password fields */}
          <div className="border-t border-slate-100 dark:border-slate-850 pt-4 space-y-4">
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wide">
              Security Update (Leave blank to keep current)
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">New Password</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="New password (min 6 chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Confirm New Password</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white rounded-2xl font-bold tracking-wider text-sm shadow-lg shadow-brand-500/25 transition-all duration-200 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  SAVING SETTINGS...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  SAVE CHANGES
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Profile;
