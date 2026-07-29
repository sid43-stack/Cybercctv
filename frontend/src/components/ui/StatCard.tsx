/**
 * StatCard — dashboard KPI metric tile.
 *
 * Displays a single metric with icon, value, label,
 * optional trend indicator, and optional status badge.
 *
 * Used only on the Dashboard page.
 */
import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type TrendDirection = 'up' | 'down' | 'neutral';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconColor?: string;       // Tailwind text color class
  iconBg?: string;          // Tailwind bg color class
  trend?: {
    direction: TrendDirection;
    label: string;           // e.g. "+12 from yesterday"
  };
  accent?: 'primary' | 'success' | 'warning' | 'danger';
  className?: string;
}

const accentMap: Record<NonNullable<StatCardProps['accent']>, { iconBg: string; iconColor: string; topBorder: string }> = {
  primary: { iconBg: 'bg-soc-primary/15', iconColor: 'text-soc-primary', topBorder: 'border-t-soc-primary' },
  success: { iconBg: 'bg-soc-success/15', iconColor: 'text-soc-success', topBorder: 'border-t-soc-success' },
  warning: { iconBg: 'bg-soc-warning/15', iconColor: 'text-soc-warning', topBorder: 'border-t-soc-warning' },
  danger:  { iconBg: 'bg-soc-danger/15',  iconColor: 'text-soc-danger',  topBorder: 'border-t-soc-danger'  },
};

const trendConfig: Record<TrendDirection, { icon: LucideIcon; color: string }> = {
  up:      { icon: TrendingUp,   color: 'text-soc-success' },
  down:    { icon: TrendingDown, color: 'text-soc-danger'  },
  neutral: { icon: Minus,        color: 'text-soc-muted'   },
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon: Icon,
  iconColor,
  iconBg,
  trend,
  accent,
  className,
}) => {
  const accentStyle = accent ? accentMap[accent] : null;
  const resolvedIconBg    = iconBg    ?? accentStyle?.iconBg    ?? 'bg-soc-border/40';
  const resolvedIconColor = iconColor ?? accentStyle?.iconColor ?? 'text-soc-muted';

  const TrendIcon = trend ? trendConfig[trend.direction].icon : null;
  const trendColor = trend ? trendConfig[trend.direction].color : '';

  return (
    <div
      className={cn(
        'bg-soc-card border border-soc-border rounded-xl p-6',
        'shadow-card transition-all duration-200 ease-default',
        'hover:brightness-[1.04]',
        // Accent top border (subtle, not flashy)
        accentStyle && 'border-t-2',
        accentStyle?.topBorder,
        className
      )}
    >
      {/* Top row: icon + trend */}
      <div className="flex items-start justify-between mb-4">
        {/* Icon */}
        <div
          className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', resolvedIconBg)}
          aria-hidden="true"
        >
          <Icon size={20} className={resolvedIconColor} />
        </div>

        {/* Trend badge */}
        {trend && TrendIcon && (
          <span
            className={cn(
              'inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg',
              trendColor,
              trend.direction === 'up'   ? 'bg-soc-success/10' :
              trend.direction === 'down' ? 'bg-soc-danger/10'  : 'bg-soc-border/30'
            )}
          >
            <TrendIcon size={12} aria-hidden="true" />
            {trend.label}
          </span>
        )}
      </div>

      {/* Value */}
      <p className="text-3xl font-bold text-white tracking-tight leading-none mb-1.5">
        {value}
      </p>

      {/* Label */}
      <p className="text-caption text-soc-muted font-medium">{label}</p>
    </div>
  );
};
