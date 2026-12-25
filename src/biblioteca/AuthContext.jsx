import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('perseus_user');
    if (stored) { try { setUser(JSON.parse(stored)); setIsAuthenticated(true); } catch {} }
    setIsLoadingAuth(false);
    setAuthChecked(true);
  }, []);

  const login = (userData, token) => { setUser(userData); setIsAuthenticated(true); localStorage.setItem('perseus_user', JSON.stringify(userData)); if (token) localStorage.setItem('perseus_token', token); };
  const logout = () => { setUser(null); setIsAuthenticated(false); localStorage.removeItem('perseus_user'); localStorage.removeItem('perseus_token'); };
  const navigateToLogin = () => { window.location.href = '/login'; };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoadingAuth, authChecked, authError, login, logout, navigateToLogin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }