/**
 * useAuth — central authentication hook.
 * Reads/writes the JWT token and user object from localStorage.
 * All auth state is derived from this single source of truth.
 */
import { useState, useCallback } from 'react';
import type { User, AuthLoginResponse } from '@/types';

interface AuthState {
  token: string | null;
  user: User | null;
}

function readStoredAuth(): AuthState {
  try {
    const token = localStorage.getItem('token');
    const raw = localStorage.getItem('user');
    const user: User | null = raw ? (JSON.parse(raw) as User) : null;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>(readStoredAuth);

  const login = useCallback((response: AuthLoginResponse) => {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    setAuth({ token: response.token, user: response.user });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth({ token: null, user: null });
  }, []);

  return {
    token: auth.token,
    user: auth.user,
    isAuthenticated: !!auth.token,
    isAdmin: auth.user?.role === 'Admin',
    login,
    logout,
  };
}
