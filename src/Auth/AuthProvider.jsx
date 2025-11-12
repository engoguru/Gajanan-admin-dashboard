import React, { createContext, useEffect, useState } from 'react';

// Create a context for authentication
export const AuthContext = createContext();

// Main context provider component
export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({ user: null, token: null });
  const [loading, setLoading] = useState(true);

  // On component mount, check for saved user/session in localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setAuth({
        token,
        user: JSON.parse(userData),
      });
    }
    setLoading(false); // Mark auth as resolved
  }, []);

  // Store token and user in both state and localStorage on login
  const login = ({ user, token }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setAuth({ user, token });
  };

  // Clear user session on logout
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth({ user: null, token: null });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
