import React, { createContext, useContext, useState, useEffect } from 'react';
import * as authApi from '@/api/auth';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        await authApi.refresh();
        const me = await authApi.me();
        setUser(me);
        localStorage.setItem('user', JSON.stringify(me));
      } catch (e) {
        void e;
      }
      setLoading(false);
    };
    init();
  }, []);

  const login = async (email, password, requiredRole = null) => {
    const data = await authApi.login({ email, password });
    if (requiredRole && data.user.role !== requiredRole) {
      throw new Error(`Access denied. This sign-in is only for ${requiredRole}s.`);
    }
    setUser(data.user);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data.user;
  };

  const signup = async ({ firstName, lastName, email, password, name }, requiredRole = 'user') => {
    const payload = name ? { name, email, password } : { firstName, lastName, email, password }
    const data = await authApi.signup(payload);
    if (requiredRole && data.user.role !== requiredRole) {
      throw new Error('Invalid role');
    }
    setUser(data.user);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    localStorage.removeItem('user');
  };

  const isAuthenticated = () => {
    return !!user;
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const isUser = () => {
    return user?.role === 'user';
  };

  const value = {
    user,
    login,
    signup,
    logout,
    isAuthenticated,
    isAdmin,
    isUser,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
