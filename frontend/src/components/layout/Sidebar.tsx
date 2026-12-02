/**
 * Sidebar — collapsible navigation panel.
 *
 * Open state: 260px with labels visible.
 * Closed state: 80px — icons only, labels shown via Tooltip on hover.
 *
 * Collapse toggle is rendered at the bottom of the sidebar.
 * Active route is highlighted with primary color left border + subtle bg.
 */
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, ShieldCheck } from 'lucide-react';
import { NAV_ITEMS } from '@/constants';
import { Tooltip, TooltipProvider } from '@/components/ui/Tooltip';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const location = useLocation();

  return (
    <TooltipProvider>
      <aside
        className={cn(
          // Structure
          'fixed top-0 left-0 h-screen z-30 flex flex-col',
          'bg-soc-card border-r border-soc-border',
          'transition-all duration-200 ease-default overflow-hidden',
          // Width
          collapsed ? 'w-[72px]' : 'w-[72px] md:w-sidebar-open'
        )}
        aria-label="Main navigation"
      >
        {/* ── Brand ──────────────────────────────────────────────────────── */}
        <div
          className={cn(
            'flex items-center gap-3 px-4 h-16 border-b border-soc-border flex-shrink-0',
            (collapsed || 'max-md:justify-center max-md:px-0')
          )}
        >
          {/* Logo mark */}
          <div className="w-9 h-9 rounded-lg bg-soc-primary flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={20} className="text-white" aria-hidden="true" />
          </div>
          {/* Brand name — hidden when collapsed */}
          {!collapsed && (
            <div className="min-w-0 max-md:hidden">
              <p className="text-body font-bold text-white leading-tight tracking-tight">
                CyberCCTV
              </p>
              <p className="text-xs text-soc-muted leading-tight">SOC Platform</p>
            </div>
          )}
        </div>

        {/* ── Navigation ──────────────────────────────────────────────────── */}
        <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5" aria-label="Sidebar navigation">
          {(['Monitoring', 'Operations', 'System'] as const).map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group);
            return (
              <div key={group}>
                {!collapsed && (
                  <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-soc-subtle max-md:hidden">
                    {group}
                  </p>
                )}
                <ul className="space-y-1" role="list">
                  {items.map(({ to, label, icon: Icon }) => {
                    const isActive = location.pathname.startsWith(to);

                    const linkContent = (
                      <NavLink
                        to={to}
                        className={cn(
                          'flex items-center rounded-lg gap-3 font-medium',
                          'transition-all duration-200 ease-default outline-none',
                          'focus-visible:ring-2 focus-visible:ring-soc-primary/50',
                          collapsed ? 'justify-center w-12 h-11 mx-auto' : 'px-3 py-2 max-md:justify-center max-md:w-12 max-md:h-11 max-md:mx-auto',
                          isActive
                            ? cn('bg-soc-primary/10 text-soc-primary border-l-2 border-soc-primary max-md:pl-0', collapsed ? 'pl-0' : 'md:pl-[calc(0.75rem-2px)]')
                            : 'text-soc-muted hover:bg-soc-border/25 hover:text-white border-l-2 border-transparent'
                        )}
                        aria-current={isActive ? 'page' : undefined}
                        aria-label={label}
                      >
                        <Icon
                          size={19}
                          className="flex-shrink-0"
                          aria-hidden="true"
                        />
                        {!collapsed && (
                          <span className="truncate text-caption max-md:hidden">{label}</span>
                        )}
                      </NavLink>
                    );

                    return (
                      <li key={to} role="listitem">
                        {collapsed ? (
                          <Tooltip content={label} side="right">
                            {linkContent}
                          </Tooltip>
                        ) : (
                          linkContent
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* ── Collapse toggle ──────────────────────────────────────────────── */}
        <div className="border-t border-soc-border p-2 flex-shrink-0">
          <button
            onClick={onToggle}
            className={cn(
              'flex items-center gap-3 w-full rounded-lg px-3 py-2.5',
              'text-soc-muted hover:text-white hover:bg-soc-border/20',
              'transition-all duration-200 ease-default',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soc-primary/50',
            (collapsed || 'max-md:justify-center')
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose size={18} aria-hidden="true" />
                <span className="text-caption font-medium max-md:hidden">Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </TooltipProvider>
  );
};
