import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types/index.js';
import { apiClient } from '../api/client.js';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { username: string; email: string; password: string; role?: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('streamly_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('streamly_token');
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('streamly_token');
      if (storedToken) {
        try {
          const res = await apiClient.getMe();
          setUser(res.user);
          localStorage.setItem('streamly_user', JSON.stringify(res.user));
        } catch (err) {
          console.warn('[AuthContext] Session invalid or expired');
          logout();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    const res = await apiClient.login(credentials);
    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('streamly_token', res.token);
    localStorage.setItem('streamly_user', JSON.stringify(res.user));
  };

  const register = async (data: { username: string; email: string; password: string; role?: string }) => {
    const res = await apiClient.register(data);
    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('streamly_token', res.token);
    localStorage.setItem('streamly_user', JSON.stringify(res.user));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('streamly_token');
    localStorage.removeItem('streamly_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
