import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and check current user from localStorage
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        if (storedUser && token) {
          const parsed = JSON.parse(storedUser);
          setUser(parsed);
          applyTheme(parsed.themePreference || 'dark');
        } else {
          // Default to dark mode if no user is logged in
          applyTheme('dark');
        }
      } catch (err) {
        console.error('Failed to parse stored user:', err);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Theme applier
  const applyTheme = (theme) => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.success && response.data) {
        const { token, ...userData } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        applyTheme(userData.themePreference || 'dark');
        return { success: true };
      }
      return { success: false, message: 'Invalid response structure' };
    } catch (error) {
      return { success: false, message: error.message || 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, avatar) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { name, email, password, avatar });
      if (response.success && response.data) {
        const { token, ...userData } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        applyTheme(userData.themePreference || 'dark');
        return { success: true };
      }
      return { success: false, message: 'Invalid response structure' };
    } catch (error) {
      return { success: false, message: error.message || 'Registration failed' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    applyTheme('dark'); // Back to default
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      if (response.success && response.data) {
        const { token, ...userData } = response.data;
        if (token) {
          localStorage.setItem('token', token);
        }
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        applyTheme(userData.themePreference || 'dark');
        return { success: true };
      }
      return { success: false, message: 'Failed to update profile' };
    } catch (error) {
      return { success: false, message: error.message || 'Update failed' };
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    setTheme: (theme) => {
      if (user) {
        updateProfile({ themePreference: theme });
      } else {
        applyTheme(theme);
      }
    }
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
