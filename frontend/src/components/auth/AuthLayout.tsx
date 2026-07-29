/**
 * AuthLayout — shared wrapper for Login, Register, Forgot Password pages.
 * Centers the form card on the dark background with the brand logo above.
 */
import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => (
  <div className="min-h-screen bg-soc-bg flex items-center justify-center px-4">
    <div className="w-full max-w-md">
      {/* Brand */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-soc-primary flex items-center justify-center mb-4">
          <ShieldCheck size={28} className="text-white" aria-hidden="true" />
        </div>
        <h1 className="text-h2 font-bold text-white">CyberCCTV</h1>
        <p className="text-caption text-soc-muted mt-1">Security Operations Center</p>
      </div>

      {/* Form card */}
      <div className="bg-soc-card border border-soc-border rounded-2xl p-8 shadow-card-md">
        {children}
      </div>

      {/* Footer */}
      <p className="text-center text-xs text-soc-subtle mt-6">
        © {new Date().getFullYear()} CyberCCTV — Enterprise Security Platform
      </p>
    </div>
  </div>
);
