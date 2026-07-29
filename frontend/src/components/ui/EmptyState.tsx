/**
 * EmptyState — displayed when a data section has no content.
 *
 * Variants:
 *   generic  — fallback for unspecified types
 *   alerts   — no active alerts
 *   logs     — no log files uploaded
 *   reports  — no generated reports
 *   rules    — no detection rules
 *   search   — no search results
 *
 * Uses inline SVG illustrations — no external image dependencies.
 */
import React from 'react';
import { cn } from '@/lib/utils';

type EmptyVariant = 'generic' | 'alerts' | 'logs' | 'reports' | 'rules' | 'search';

interface EmptyStateProps {
  variant?: EmptyVariant;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

// ─── Inline SVG illustrations ─────────────────────────────────────────────────

const illustrations: Record<EmptyVariant, React.ReactNode> = {
  alerts: (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="38" stroke="#334155" strokeWidth="2" />
      <path d="M40 22v22M40 52v4" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="40" cy="62" r="2" fill="#2563EB" />
      <path d="M26 34l-8 14a2 2 0 001.7 3h40.6a2 2 0 001.7-3L54 34a2 2 0 00-1.7-1H27.7A2 2 0 0026 34z" stroke="#334155" strokeWidth="1.5" />
    </svg>
  ),
  logs: (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <rect x="14" y="20" width="52" height="40" rx="6" stroke="#334155" strokeWidth="2" />
      <path d="M26 34h28M26 42h18M26 50h22" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
      <path d="M52 12l12 12H52V12z" fill="#2563EB" opacity=".7" />
      <path d="M52 12v12h12" stroke="#2563EB" strokeWidth="1.5" />
    </svg>
  ),
  reports: (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <rect x="16" y="12" width="48" height="56" rx="6" stroke="#334155" strokeWidth="2" />
      <path d="M26 30h28M26 40h20M26 50h16" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
      <circle cx="57" cy="57" r="10" fill="#1E293B" stroke="#2563EB" strokeWidth="2" />
      <path d="M53 57l3 3 5-5" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  rules: (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <rect x="12" y="16" width="56" height="48" rx="8" stroke="#334155" strokeWidth="2" />
      <path d="M22 28h10M22 36h36M22 44h24M22 52h30" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
      <circle cx="58" cy="26" r="8" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
      <path d="M55 26h6M58 23v6" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  search: (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="36" cy="36" r="20" stroke="#334155" strokeWidth="2" />
      <path d="M50 50l14 14" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M29 36h14M36 29v14" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" opacity=".4" />
    </svg>
  ),
  generic: (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="28" stroke="#334155" strokeWidth="2" />
      <path d="M40 26v18M40 52v4" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
};

// ─── Default copy per variant ──────────────────────────────────────────────────

const defaultCopy: Record<EmptyVariant, { title: string; description: string }> = {
  alerts:  { title: 'No alerts found',     description: 'All clear. No threats have been detected matching your current filters.' },
  logs:    { title: 'No logs uploaded',    description: 'Upload a log file to begin threat detection and analysis.' },
  reports: { title: 'No reports yet',      description: 'Generate your first incident report from the Alerts page.' },
  rules:   { title: 'No detection rules',  description: 'Add your first custom detection rule to start monitoring for specific patterns.' },
  search:  { title: 'No results found',    description: 'Try adjusting your search query or clearing active filters.' },
  generic: { title: 'Nothing here yet',    description: 'This section is empty. Check back later.' },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const EmptyState: React.FC<EmptyStateProps> = ({
  variant = 'generic',
  title,
  description,
  action,
  className,
}) => {
  const copy = defaultCopy[variant];

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-8 text-center',
        className
      )}
      role="status"
      aria-live="polite"
    >
      {/* Illustration */}
      <div className="mb-6 opacity-70">{illustrations[variant]}</div>

      {/* Title */}
      <h3 className="text-h3 text-white font-semibold mb-2">
        {title ?? copy.title}
      </h3>

      {/* Description */}
      <p className="text-body text-soc-muted max-w-sm leading-relaxed mb-6">
        {description ?? copy.description}
      </p>

      {/* CTA action */}
      {action && <div>{action}</div>}
    </div>
  );
};
