/**
 * Badge — displays severity levels and status labels.
 *
 * severity prop maps to SEVERITY_CONFIG tokens from constants.
 * Renders a colour-coded pill with optional dot indicator.
 */
import React from 'react';
import { cn } from '@/lib/utils';
import { SEVERITY_CONFIG } from '@/constants';
import type { SeverityLevel, AlertStatus } from '@/types';
import { STATUS_CONFIG } from '@/constants';

// ─── Severity Badge ───────────────────────────────────────────────────────────

interface SeverityBadgeProps {
  severity: SeverityLevel;
  showDot?: boolean;
  className?: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({
  severity,
  showDot = true,
  className,
}) => {
  const config = SEVERITY_CONFIG[severity];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1',
        'text-xs font-semibold uppercase tracking-wide rounded-lg border',
        config.badgeBg,
        config.badgeText,
        config.badgeBorder,
        className
      )}
    >
      {showDot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', config.dot)}
          aria-hidden="true"
        />
      )}
      {severity}
    </span>
  );
};

// ─── Status Badge ─────────────────────────────────────────────────────────────

interface StatusBadgeProps {
  status: AlertStatus;
  showDot?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  showDot = true,
  className,
}) => {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-caption font-semibold',
        config.textClass,
        className
      )}
    >
      {showDot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', config.dot)}
          aria-hidden="true"
        />
      )}
      {status}
    </span>
  );
};
