/**
 * App.tsx — root application router and layout.
 *
 * Layout:
 *   AuthProvider → ToastProvider → BrowserRouter
 *     ├─ /login              LoginPage
 *     ├─ /register           RegisterPage
 *     ├─ /forgot-password    ForgotPasswordPage
 *     └─ [PrivateRoute]
 *         ├─ /dashboard      DashboardPage
 *         ├─ /logs           UploadLogsPage
 *         ├─ /alerts         (Phase F placeholder)
 *         ├─ /incidents      (Phase F placeholder)
 *         ├─ /reports        (Phase F placeholder)
 *         ├─ /rules          (Phase F placeholder)
 *         ├─ /settings       (Phase F placeholder)
 *         └─ /gallery        ComponentGallery  (DEV ONLY)
 *
 * Main layout: fixed Sidebar + top Navbar + scrollable content area.
 */
import React, { lazy, Suspense, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { AuthProvider }   from '@/contexts/AuthContext';
import { ToastProvider }  from '@/components/ui/Toast';
import { TooltipProvider } from '@/components/ui/Tooltip';
import { PrivateRoute }   from '@/components/auth/ProtectedRoutes';
import { Sidebar }        from '@/components/layout/Sidebar';
import { Navbar }         from '@/components/layout/Navbar';
import { PageSpinner }    from '@/components/ui/LoadingSpinner';
import { useAuthContext } from '@/contexts/AuthContext';
import { cn }             from '@/lib/utils';

// ─── Lazy-loaded pages ────────────────────────────────────────────────────────

const LoginPage          = lazy(() => import('@/pages/LoginPage'));
const RegisterPage       = lazy(() => import('@/pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage'));
const DashboardPage      = lazy(() => import('@/pages/DashboardPage'));
const UploadLogsPage     = lazy(() => import('@/pages/UploadLogsPage'));
const AlertsPage         = lazy(() => import('@/pages/AlertsPage'));
const IncidentsPage      = lazy(() => import('@/pages/IncidentsPage'));
const ReportsPage        = lazy(() => import('@/pages/ReportsPage'));
const RulesPage          = lazy(() => import('@/pages/RulesPage'));
const SettingsPage       = lazy(() => import('@/pages/SettingsPage'));

// Dev-only gallery (excluded from production by the condition below)
const ComponentGallery   = import.meta.env.DEV
  ? lazy(() => import('@/gallery/ComponentGallery'))
  : null;

// ─── Authenticated shell (Sidebar + Navbar + Content) ────────────────────────

const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuthContext();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <TooltipProvider>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((p) => !p)} />
      <Navbar
        sidebarCollapsed={collapsed}
        user={user}
        onLogout={logout}
        notificationCount={0}
      />
      <main
        className={cn(
          'min-h-screen pt-16 transition-all duration-200 ease-default bg-soc-bg',
          collapsed ? 'pl-[72px]' : 'pl-[72px] md:pl-[260px]'
        )}
        id="main-content"
        role="main"
      >
        <Suspense fallback={<PageSpinner />}>
          {children}
        </Suspense>
      </main>
    </TooltipProvider>
  );
};

// ─── Router ───────────────────────────────────────────────────────────────────

const AppRoutes: React.FC = () => (
  <Routes>
    {/* Public auth routes */}
    <Route path="/login"           element={<Suspense fallback={<PageSpinner />}><LoginPage /></Suspense>} />
    <Route path="/register"        element={<Suspense fallback={<PageSpinner />}><RegisterPage /></Suspense>} />
    <Route path="/forgot-password" element={<Suspense fallback={<PageSpinner />}><ForgotPasswordPage /></Suspense>} />

    {/* Protected routes inside AppShell */}
    <Route element={<PrivateRoute />}>
      <Route
        path="/dashboard"
        element={<AppShell><DashboardPage /></AppShell>}
      />
      <Route
        path="/logs"
        element={<AppShell><UploadLogsPage /></AppShell>}
      />
      <Route path="/alerts"    element={<AppShell><AlertsPage /></AppShell>} />
      <Route path="/incidents" element={<AppShell><IncidentsPage /></AppShell>} />
      <Route path="/reports"   element={<AppShell><ReportsPage /></AppShell>} />
      <Route path="/rules"     element={<AppShell><RulesPage /></AppShell>} />
      <Route path="/settings"  element={<AppShell><SettingsPage /></AppShell>} />

      {/* Dev-only gallery */}
      {import.meta.env.DEV && ComponentGallery && (
        <Route
          path="/gallery"
          element={
            <Suspense fallback={<PageSpinner />}>
              <ComponentGallery />
            </Suspense>
          }
        />
      )}
    </Route>

    {/* Fallback */}
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

// ─── Root App ─────────────────────────────────────────────────────────────────

const App: React.FC = () => (
  <BrowserRouter>
    <AuthProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
