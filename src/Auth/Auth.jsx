import { useContext } from 'react';
import { AuthContext } from './AuthProvider';

// Custom hook to access the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');

  const { user, token, login, logout, loading } = context;

  return {
    user,
    isAuthenticated: Boolean(token), 
    login,
    logout,
    loading,
  };
};
