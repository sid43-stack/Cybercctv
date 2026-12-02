/**
 * Application-wide constants.
 * All static configuration lives here — never hardcoded in components.
 */
import {
  LayoutDashboard,
  UploadCloud,
  ShieldAlert,
  Siren,
  FileText,
  FileCode2,
  Settings,
} from 'lucide-react';
import type { SeverityLevel, AlertStatus } from '@/types';
import type { LucideIcon } from 'lucide-react';

// ─── Navigation ───────────────────────────────────────────────────────────────

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  group: 'Monitoring' | 'Operations' | 'System';
}

/** Sidebar navigation grouped logically for clean SOC arrangement. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard',  label: 'Dashboard',        icon: LayoutDashboard, group: 'Monitoring' },
  { to: '/alerts',     label: 'Alerts',            icon: ShieldAlert,     group: 'Monitoring' },
  { to: '/incidents',  label: 'Incidents',         icon: Siren,           group: 'Monitoring' },
  { to: '/logs',       label: 'Upload Logs',       icon: UploadCloud,     group: 'Operations' },
  { to: '/rules',      label: 'Detection Rules',   icon: FileCode2,       group: 'Operations' },
  { to: '/reports',    label: 'Reports',           icon: FileText,        group: 'Operations' },
  { to: '/settings',   label: 'Settings',          icon: Settings,        group: 'System'     },
];

// ─── Severity ─────────────────────────────────────────────────────────────────

export interface SeverityConfig {
  label: SeverityLevel;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  dot: string;
}

/**
 * Maps each severity level to Tailwind classes using the design token palette.
 * These classes must exist in tailwind.config.js to avoid purging.
 */
export const SEVERITY_CONFIG: Record<SeverityLevel, SeverityConfig> = {
  Info: {
    label: 'Info',
    badgeBg: 'bg-soc-muted/10',
    badgeText: 'text-soc-muted',
    badgeBorder: 'border-soc-muted/25',
    dot: 'bg-soc-muted',
  },
  Low: {
    label: 'Low',
    badgeBg: 'bg-soc-success/10',
    badgeText: 'text-soc-success',
    badgeBorder: 'border-soc-success/25',
    dot: 'bg-soc-success',
  },
  Medium: {
    label: 'Medium',
    badgeBg: 'bg-soc-warning/10',
    badgeText: 'text-soc-warning',
    badgeBorder: 'border-soc-warning/25',
    dot: 'bg-soc-warning',
  },
  High: {
    label: 'High',
    badgeBg: 'bg-soc-orange/10',
    badgeText: 'text-soc-orange',
    badgeBorder: 'border-soc-orange/25',
    dot: 'bg-soc-orange',
  },
  Critical: {
    label: 'Critical',
    badgeBg: 'bg-soc-danger/10',
    badgeText: 'text-soc-danger',
    badgeBorder: 'border-soc-danger/25',
    dot: 'bg-soc-danger',
  },
};

// ─── Alert Status ─────────────────────────────────────────────────────────────

export interface StatusConfig {
  label: AlertStatus;
  textClass: string;
  dot: string;
}

export const STATUS_CONFIG: Record<AlertStatus, StatusConfig> = {
  New: {
    label: 'New',
    textClass: 'text-soc-danger',
    dot: 'bg-soc-danger',
  },
  Acknowledged: {
    label: 'Acknowledged',
    textClass: 'text-soc-warning',
    dot: 'bg-soc-warning',
  },
  Resolved: {
    label: 'Resolved',
    textClass: 'text-soc-success',
    dot: 'bg-soc-success',
  },
};

// ─── Chart Theme ──────────────────────────────────────────────────────────────

/** Shared Chart.js color palette for consistent enterprise chart styling. */
export const CHART_COLORS = {
  primary:  '#10B981',
  success:  '#22C55E',
  warning:  '#F59E0B',
  danger:   '#EF4444',
  orange:   '#F43F5E',
  muted:    '#9CA8A2',
  grid:     'rgba(156,168,162,0.14)',
  tooltip:  '#111614',
};

/** Severity donut chart color order. */
export const SEVERITY_CHART_COLORS: string[] = [
  '#94A3B8', // Info
  '#22C55E', // Low
  '#F59E0B', // Medium
  '#F43F5E', // High
  '#EF4444', // Critical
];
