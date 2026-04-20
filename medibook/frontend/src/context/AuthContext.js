import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page reload
  useEffect(() => {
    const token = localStorage.getItem('medibook_token');
    if (token) {
      authAPI.getMe()
        .then(res => {
          setUser(res.data.user);
          setProfile(res.data.profile);
        })
        .catch(() => {
          localStorage.removeItem('medibook_token');
          localStorage.removeItem('medibook_user');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token, user: userData, profile: profileData } = res.data;

    localStorage.setItem('medibook_token', token);
    localStorage.setItem('medibook_user', JSON.stringify(userData));

    setUser(userData);
    setProfile(profileData || null);

    // Return the user so the calling page can redirect based on role
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('medibook_token');
    localStorage.removeItem('medibook_user');
    setUser(null);
    setProfile(null);
  };

  const updateUser    = (data) => setUser(prev    => ({ ...prev, ...data }));
  const updateProfile = (data) => setProfile(prev => ({ ...prev, ...data }));

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout, updateUser, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
