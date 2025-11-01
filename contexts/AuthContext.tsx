
import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  isPremium: boolean;
  login: () => void;
  logout: () => void;
  activatePremium: () => void;
  deleteAccount: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('isAuthenticated'));
  const [isPremium, setIsPremium] = useState(() => !!localStorage.getItem('isPremium'));

  const login = useCallback(() => {
    localStorage.setItem('isAuthenticated', 'true');
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('isPremium');
    // Potentially clear other user data here
    setIsAuthenticated(false);
    setIsPremium(false);
  }, []);

  const activatePremium = useCallback(() => {
    localStorage.setItem('isPremium', 'true');
    setIsPremium(true);
  }, []);

  const deleteAccount = useCallback(() => {
    // In a real app, this would make an API call.
    // For this simulation, we'll just log out and clear data.
    logout();
  }, [logout]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isPremium, login, logout, activatePremium, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};