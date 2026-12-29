import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSessions = useCallback(async () => {
    const userToken = localStorage.getItem('rv_user_token');
    const adminToken = localStorage.getItem('rv_admin_token');

    const tasks = [];
    if (userToken) {
      tasks.push(
        api
          .get('/auth/me', { headers: { Authorization: `Bearer ${userToken}` } })
          .then((res) => {
            if (res.data?.portal === 'USER' && res.data.user) setUser(res.data.user);
            else localStorage.removeItem('rv_user_token');
          })
          .catch(() => {
            localStorage.removeItem('rv_user_token');
            setUser(null);
          })
      );
    }
    if (adminToken) {
      tasks.push(
        api
          .get('/auth/me', { headers: { Authorization: `Bearer ${adminToken}` } })
          .then((res) => {
            if (res.data?.portal === 'ADMIN' && res.data.admin) setAdmin(res.data.admin);
            else localStorage.removeItem('rv_admin_token');
          })
          .catch(() => {
            localStorage.removeItem('rv_admin_token');
            setAdmin(null);
          })
      );
    }

    await Promise.all(tasks);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const loginUser = (token, userData) => {
    localStorage.setItem('rv_user_token', token);
    setUser(userData);
  };

  const logoutUser = () => {
    localStorage.removeItem('rv_user_token');
    setUser(null);
  };

  const loginAdmin = (token, adminData) => {
    localStorage.setItem('rv_admin_token', token);
    setAdmin(adminData);
  };

  const logoutAdmin = () => {
    localStorage.removeItem('rv_admin_token');
    setAdmin(null);
  };

  const refreshUser = (userData) => setUser(userData);

  return (
    <AuthContext.Provider
      value={{ user, admin, loading, loginUser, logoutUser, loginAdmin, logoutAdmin, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
