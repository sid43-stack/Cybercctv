/**
 * AuthContext — global auth state shared across the entire app.
 * Wraps useAuth hook in a React context so components don't need to
 * re-read localStorage independently.
 */
import React, { createContext, useContext } from 'react';
import { useAuth } from '@/hooks/useAuth';
import type { User, AuthLoginResponse } from '@/types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (response: AuthLoginResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useAuth();
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside <AuthProvider>');
  return ctx;
}
