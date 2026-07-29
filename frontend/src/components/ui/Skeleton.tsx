/**
 * Skeleton — animated loading placeholders.
 *
 * Use during data fetching to avoid layout shift.
 * All variants use a subtle shimmer — not a pulse — for a premium feel.
 */
import React from 'react';
import { cn } from '@/lib/utils';

// ─── Base Skeleton ────────────────────────────────────────────────────────────

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string;
  height?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  className,
  style,
  ...props
}) => (
  <div
    role="status"
    aria-label="Loading…"
    className={cn(
      'rounded-lg bg-soc-border/40 relative overflow-hidden',
      className
    )}
    style={{ width, height, ...style }}
    {...props}
  >
    {/* Shimmer overlay */}
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
  </div>
);

// ─── Pre-composed Skeleton shapes ─────────────────────────────────────────────

/** A single line of text. */
export const SkeletonText: React.FC<{ width?: string; className?: string }> = ({
  width = '100%',
  className,
}) => <Skeleton width={width} className={cn('h-4 rounded', className)} />;

/** A block that mimics a Card. */
export const SkeletonCard: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('bg-soc-card border border-soc-border rounded-xl p-6', className)}>
    <div className="flex items-center gap-4 mb-6">
      <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <SkeletonText width="60%" />
        <SkeletonText width="40%" className="h-3" />
      </div>
    </div>
    <div className="space-y-3">
      <SkeletonText />
      <SkeletonText width="85%" />
      <SkeletonText width="70%" />
    </div>
  </div>
);

/** Mimics a table row. */
export const SkeletonRow: React.FC<{ cols?: number; className?: string }> = ({
  cols = 5,
  className,
}) => (
  <tr className={cn('border-b border-soc-border/50', className)}>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-4">
        <Skeleton className={cn('h-4 rounded', i === 0 ? 'w-16' : i === cols - 1 ? 'w-20' : 'w-full')} />
      </td>
    ))}
  </tr>
);

/** Mimics a StatCard KPI tile. */
export const SkeletonStatCard: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('bg-soc-card border border-soc-border rounded-xl p-6', className)}>
    <div className="flex items-start justify-between mb-4">
      <Skeleton className="w-10 h-10 rounded-lg" />
      <Skeleton className="w-16 h-5 rounded-full" />
    </div>
    <Skeleton className="h-8 w-24 rounded mb-2" />
    <SkeletonText width="60%" className="h-3" />
  </div>
);
