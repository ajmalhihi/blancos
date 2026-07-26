import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [tokens, setTokens] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('blancos_user');
    const savedTokens = localStorage.getItem('blancos_tokens');

    if (savedUser && savedTokens) {
      try {
        setUser(JSON.parse(savedUser));
        setTokens(JSON.parse(savedTokens));
      } catch (e) {
        console.error('Failed to load user session', e);
        localStorage.removeItem('blancos_user');
        localStorage.removeItem('blancos_tokens');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/auth/login/', { email, password });
    const { user: userData, tokens: tokenData } = response.data;
    setUser(userData);
    setTokens(tokenData);
    localStorage.setItem('blancos_user', JSON.stringify(userData));
    localStorage.setItem('blancos_tokens', JSON.stringify(tokenData));
    return userData;
  };

  const register = async (email, name, password) => {
    const response = await api.post('/auth/register/', { email, name, password });
    const { user: userData, tokens: tokenData } = response.data;
    setUser(userData);
    setTokens(tokenData);
    localStorage.setItem('blancos_user', JSON.stringify(userData));
    localStorage.setItem('blancos_tokens', JSON.stringify(tokenData));
    return userData;
  };

  const logout = () => {
    setUser(null);
    setTokens(null);
    localStorage.removeItem('blancos_user');
    localStorage.removeItem('blancos_tokens');
  };

  const updateProfile = async (profileData) => {
    const response = await api.put('/auth/profile/', profileData);
    const updatedUser = response.data;
    setUser(updatedUser);
    localStorage.setItem('blancos_user', JSON.stringify(updatedUser));
    return updatedUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        loading,
        login,
        register,
        logout,
        updateProfile,
        isAdmin: user?.role === 'ADMIN',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
