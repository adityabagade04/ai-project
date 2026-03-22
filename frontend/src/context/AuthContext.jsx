import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ email: payload.sub, id: payload.user_id });
      } catch {
        logout();
      }
    }
  }, [token]);

  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/api/auth/login`, { email, password });
    const { access_token } = res.data;
    localStorage.setItem('token', access_token);
    setToken(access_token);
    const payload = JSON.parse(atob(access_token.split('.')[1]));
    setUser({ email: payload.sub, id: payload.user_id });
    return res.data;
  };

  const register = async (data) => {
    const { email, password, ...profile } = data;
    const res = await axios.post(`${API_URL}/api/auth/register`, { email, password, ...profile });
    const { access_token } = res.data;
    localStorage.setItem('token', access_token);
    setToken(access_token);
    const payload = JSON.parse(atob(access_token.split('.')[1]));
    setUser({ email: payload.sub, id: payload.user_id });
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
