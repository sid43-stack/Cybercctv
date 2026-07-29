/**
 * AlertCard — compact card for displaying a single alert in list views.
 * Shows threat name, severity badge, status, source, and timestamp.
 * Clickable to navigate to alert detail.
 */
import React from 'react';
import { ShieldAlert, Clock, Globe, ChevronRight } from 'lucide-react';
import type { Alert } from '@/types';
import { SeverityBadge, StatusBadge } from './Badge';
import { cn } from '@/lib/utils';
import { formatTimestamp, truncate } from '@/lib/utils';

interface AlertCardProps {
  alert: Alert;
  onClick?: () => void;
  compact?: boolean;
  className?: string;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  onClick,
  compact = false,
  className,
}) => (
  <div
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onClick={onClick}
    onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
    className={cn(
      'bg-soc-card border border-soc-border rounded-xl',
      'transition-all duration-200 ease-default',
      onClick && 'cursor-pointer hover:border-soc-primary/40 hover:bg-soc-elevated',
      compact ? 'p-4' : 'p-5',
      className
    )}
    aria-label={`Alert: ${alert.threat_name}, ${alert.severity} severity`}
  >
    {/* Top row */}
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        {/* Icon */}
        <div className="w-9 h-9 rounded-lg bg-soc-danger/10 flex items-center justify-center flex-shrink-0 mt-0.5">
          <ShieldAlert size={18} className="text-soc-danger" aria-hidden="true" />
        </div>
        {/* Title */}
        <div className="min-w-0">
          <p className="text-body font-semibold text-white leading-tight truncate">
            {alert.threat_name}
          </p>
          {!compact && (
            <p className="text-caption text-soc-muted mt-1 leading-snug line-clamp-2">
              {truncate(alert.raw_log, 120)}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <SeverityBadge severity={alert.severity} />
        {onClick && (
          <ChevronRight size={16} className="text-soc-muted" aria-hidden="true" />
        )}
      </div>
    </div>

    {/* Bottom row */}
    {!compact && (
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-soc-border/60 gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {/* Source */}
          <span className="flex items-center gap-1.5 text-xs text-soc-muted truncate">
            <Globe size={12} aria-hidden="true" />
            {alert.source || 'Unknown source'}
          </span>
          {/* Timestamp */}
          <span className="flex items-center gap-1.5 text-xs text-soc-muted whitespace-nowrap">
            <Clock size={12} aria-hidden="true" />
            {formatTimestamp(alert.detected_at)}
          </span>
        </div>
        <StatusBadge status={alert.status} />
      </div>
    )}

    {/* Compact mode: just timestamp + status */}
    {compact && (
      <div className="flex items-center justify-between mt-3 gap-2">
        <span className="text-xs text-soc-muted">
          {formatTimestamp(alert.detected_at)}
        </span>
        <StatusBadge status={alert.status} />
      </div>
    )}
  </div>
);
