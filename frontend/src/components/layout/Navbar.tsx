/**
 * Navbar — top application header.
 *
 * Contains:
 *   - Page title / breadcrumb (left)
 *   - Search field (center)
 *   - Notification bell with count badge (right)
 *   - User profile dropdown (right)
 */
import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Bell,
  Search,
  ChevronDown,
  LogOut,
  User,
  Settings,
} from 'lucide-react';
import { NAV_ITEMS } from '@/constants';
import { cn } from '@/lib/utils';

interface NavbarProps {
  sidebarCollapsed: boolean;
  user?: { name: string; email: string; role: string } | null;
  onLogout?: () => void;
  notificationCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  sidebarCollapsed,
  user,
  onLogout,
  notificationCount = 0,
}) => {
  const location = useLocation();
  const [searchValue, setSearchValue] = useState('');

  // Resolve current page title from nav items
  const currentNav = NAV_ITEMS.find((item) =>
    location.pathname.startsWith(item.to)
  );
  const pageTitle = currentNav?.label ?? 'CyberCCTV';

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-20 h-16',
        'flex items-center gap-4 px-6',
        'bg-soc-bg border-b border-soc-border',
        'transition-all duration-200 ease-default',
        sidebarCollapsed
          ? 'left-[80px]'
          : 'left-[260px]'
      )}
      role="banner"
    >
      {/* ── Page title ─────────────────────────────────────────────────── */}
      <h1 className="text-h3 text-white font-semibold leading-tight flex-shrink-0">
        {pageTitle}
      </h1>

      {/* ── Search ─────────────────────────────────────────────────────── */}
      <div className="flex-1 max-w-md mx-4">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-soc-muted pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            id="global-search"
            placeholder="Search alerts, logs, incidents…"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className={cn(
              'w-full bg-soc-card text-white text-caption',
              'border border-soc-border rounded-lg',
              'pl-9 pr-4 py-2 h-9',
              'placeholder:text-soc-subtle',
              'outline-none transition-colors duration-200 ease-default',
              'focus:border-soc-primary focus:ring-2 focus:ring-soc-primary/20'
            )}
            aria-label="Search the application"
          />
        </div>
      </div>

      {/* ── Right slot ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 flex-shrink-0 ml-auto">

        {/* Notification bell */}
        <button
          className={cn(
            'relative w-9 h-9 rounded-lg flex items-center justify-center',
            'text-soc-muted hover:text-white hover:bg-soc-card',
            'transition-all duration-200 ease-default',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soc-primary/50'
          )}
          aria-label={
            notificationCount > 0
              ? `${notificationCount} unread notifications`
              : 'Notifications'
          }
        >
          <Bell size={18} aria-hidden="true" />
          {notificationCount > 0 && (
            <span
              className="absolute top-1 right-1 w-4 h-4 rounded-full bg-soc-danger text-white text-[10px] font-bold flex items-center justify-center leading-none"
              aria-hidden="true"
            >
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </button>

        {/* Divider */}
        <div className="w-px h-5 bg-soc-border mx-1" aria-hidden="true" />

        {/* User profile dropdown */}
        {user && (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                className={cn(
                  'flex items-center gap-2.5 pl-1 pr-3 py-1.5 rounded-lg',
                  'hover:bg-soc-card transition-all duration-200 ease-default',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soc-primary/50'
                )}
                aria-label="User menu"
              >
                {/* Avatar */}
                <div className="w-7 h-7 rounded-full bg-soc-primary flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-white uppercase">
                    {user.name.charAt(0)}
                  </span>
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-caption font-semibold text-white leading-tight max-w-[120px] truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-soc-muted leading-tight">{user.role}</p>
                </div>
                <ChevronDown size={14} className="text-soc-muted" aria-hidden="true" />
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={6}
                className={cn(
                  'z-50 min-w-[200px]',
                  'bg-soc-card border border-soc-border rounded-xl shadow-card-md p-1',
                  'animate-in fade-in-0 zoom-in-95 slide-in-from-top-2'
                )}
              >
                {/* User info header */}
                <div className="px-3 py-2.5 border-b border-soc-border mb-1">
                  <p className="text-caption font-semibold text-white truncate">{user.name}</p>
                  <p className="text-xs text-soc-muted truncate">{user.email}</p>
                </div>

                {/* Menu items */}
                <DropdownMenu.Item
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-lg',
                    'text-caption text-soc-muted cursor-pointer outline-none',
                    'transition-colors duration-200 focus:bg-soc-border/30 focus:text-white',
                    'data-[highlighted]:bg-soc-border/30 data-[highlighted]:text-white'
                  )}
                >
                  <User size={15} aria-hidden="true" />
                  Profile
                </DropdownMenu.Item>

                <DropdownMenu.Item
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-lg',
                    'text-caption text-soc-muted cursor-pointer outline-none',
                    'transition-colors duration-200',
                    'data-[highlighted]:bg-soc-border/30 data-[highlighted]:text-white'
                  )}
                >
                  <Settings size={15} aria-hidden="true" />
                  Settings
                </DropdownMenu.Item>

                <DropdownMenu.Separator className="my-1 h-px bg-soc-border" />

                <DropdownMenu.Item
                  onSelect={onLogout}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-lg',
                    'text-caption text-soc-danger cursor-pointer outline-none',
                    'transition-colors duration-200',
                    'data-[highlighted]:bg-soc-danger/10'
                  )}
                >
                  <LogOut size={15} aria-hidden="true" />
                  Sign out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        )}
      </div>
    </header>
  );
};
