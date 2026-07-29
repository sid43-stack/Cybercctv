/**
 * SettingsPage — manages user profile details, theme settings,
 * and displays system diagnostics.
 */
import React from 'react';
import {
  Moon, Sun, Monitor, Shield, Database, Cpu, Server,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Card, Switch, Label, useToast,
} from '@/components/ui';
import { useAuthContext } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';

export const SettingsPage: React.FC = () => {
  const toast = useToast();
  const { user } = useAuthContext();
  const { theme, toggle, isDark } = useTheme();

  const handleToggleTheme = () => {
    toggle();
    toast.info(`Theme toggled to ${theme === 'dark' ? 'light' : 'dark'} mode.`);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <PageHeader
        title="Settings"
        description="Manage your profile settings, interface preferences, and view platform diagnostic data"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Profile Card */}
        <Card padding="md" className="md:col-span-2 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-soc-primary flex items-center justify-center text-white text-lg font-bold">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-body font-semibold text-white">{user?.name}</h3>
              <p className="text-caption text-soc-muted">{user?.role} Account</p>
            </div>
          </div>

          <hr className="border-soc-border" />

          <div className="space-y-4">
            <div>
              <Label htmlFor="set-email">Email Address</Label>
              <div
                id="set-email"
                className="bg-soc-surface border border-soc-border rounded-lg px-4 py-2.5 text-body text-soc-muted select-none"
              >
                {user?.email}
              </div>
            </div>

            <div>
              <Label htmlFor="set-role">Access Authorization Role</Label>
              <div
                id="set-role"
                className="bg-soc-surface border border-soc-border rounded-lg px-4 py-2.5 text-body text-soc-muted select-none"
              >
                {user?.role === 'Admin' ? 'System Administrator' : 'SOC Analyst'}
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Settings Sidebar */}
        <div className="space-y-6">
          {/* Appearance Settings */}
          <Card padding="md" className="space-y-4">
            <h4 className="text-caption font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Monitor size={14} className="text-soc-primary" />
              Interface Preferences
            </h4>
            
            <div className="flex items-center justify-between p-3 bg-soc-surface border border-soc-border rounded-xl">
              <div className="flex items-center gap-2">
                {isDark ? (
                  <Moon size={16} className="text-soc-primary" />
                ) : (
                  <Sun size={16} className="text-soc-warning" />
                )}
                <span className="text-caption font-medium text-white">Dark Mode</span>
              </div>
              <Switch
                checked={isDark}
                onCheckedChange={handleToggleTheme}
                aria-label="Dark Mode Toggle"
              />
            </div>
          </Card>

          {/* System Diagnostics */}
          <Card padding="md" className="space-y-3">
            <h4 className="text-caption font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Shield size={14} className="text-soc-primary" />
              Diagnostics
            </h4>

            <div className="space-y-2.5 pt-2 text-caption">
              <div className="flex justify-between items-center">
                <span className="text-soc-muted flex items-center gap-1.5">
                  <Database size={12} />
                  Database
                </span>
                <span className="text-soc-success font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-soc-success" />
                  SQLite Active
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-soc-muted flex items-center gap-1.5">
                  <Server size={12} />
                  Flask Backend
                </span>
                <span className="text-soc-success font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-soc-success" />
                  Online
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-soc-muted flex items-center gap-1.5">
                  <Cpu size={12} />
                  Detection Engine
                </span>
                <span className="text-soc-success font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-soc-success" />
                  Online
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
