import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const savedAuth = await AsyncStorage.getItem('gla_auth_session');
      if (savedAuth === 'true') {
        setIsAuthenticated(true);
      }
    } catch (e) {
      console.warn('AsyncStorage check error (using fallback):', e);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const u = (username || '').trim();
      const p = (password || '').trim();
      if (u === 'maakabhosdaaag' && p === 'maakabhosdaaag') {
        try {
          await AsyncStorage.setItem('gla_auth_session', 'true');
        } catch (e) {
          console.warn('AsyncStorage write warning:', e);
        }
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, error: 'Invalid username or password' };
    } catch (err) {
      return { success: false, error: err.message || 'Login failed' };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('gla_auth_session');
    } catch (e) {
      console.warn('AsyncStorage remove warning:', e);
    }
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
