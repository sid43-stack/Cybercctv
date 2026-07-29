/**
 * PrivateRoute — redirects unauthenticated users to /login.
 * RoleRoute   — redirects users without the required role to /dashboard.
 */
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthContext } from '@/contexts/AuthContext';

// ─── PrivateRoute ─────────────────────────────────────────────────────────────

export const PrivateRoute: React.FC = () => {
  const { isAuthenticated } = useAuthContext();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

// ─── RoleRoute ────────────────────────────────────────────────────────────────

interface RoleRouteProps {
  requiredRole: 'Admin' | 'User';
}

export const RoleRoute: React.FC<RoleRouteProps> = ({ requiredRole }) => {
  const { user, isAuthenticated } = useAuthContext();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole === 'Admin' && user?.role !== 'Admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
