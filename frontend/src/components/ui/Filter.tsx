/**
 * Filter — filter chips and dropdown filter builder.
 *
 * FilterChip: A single removable active filter tag.
 * FilterBar:  Row of filter chips with a "Clear all" button.
 */
import React from 'react';
import { X, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Filter Chip ──────────────────────────────────────────────────────────────

interface FilterChipProps {
  label: string;
  value: string;
  onRemove: () => void;
  className?: string;
}

export const FilterChip: React.FC<FilterChipProps> = ({
  label,
  value,
  onRemove,
  className,
}) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5',
      'bg-soc-primary/10 border border-soc-primary/25 rounded-lg',
      'text-xs font-medium text-soc-primary',
      className
    )}
  >
    <span className="text-soc-muted">{label}:</span>
    <span className="text-white">{value}</span>
    <button
      type="button"
      onClick={onRemove}
      className="ml-0.5 text-soc-primary/70 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-soc-primary/50 rounded"
      aria-label={`Remove filter: ${label} ${value}`}
    >
      <X size={12} aria-hidden="true" />
    </button>
  </span>
);

// ─── Filter Bar ───────────────────────────────────────────────────────────────

export interface ActiveFilter {
  key: string;
  label: string;
  value: string;
}

interface FilterBarProps {
  filters: ActiveFilter[];
  onRemove: (key: string) => void;
  onClearAll: () => void;
  className?: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onRemove,
  onClearAll,
  className,
}) => {
  if (filters.length === 0) return null;

  return (
    <div
      className={cn('flex items-center gap-2 flex-wrap', className)}
      role="status"
      aria-label={`${filters.length} active filters`}
    >
      <SlidersHorizontal size={14} className="text-soc-muted flex-shrink-0" aria-hidden="true" />
      {filters.map((f) => (
        <FilterChip
          key={f.key}
          label={f.label}
          value={f.value}
          onRemove={() => onRemove(f.key)}
        />
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-xs text-soc-muted hover:text-white transition-colors duration-200 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-soc-primary/50 rounded ml-1"
        aria-label="Clear all filters"
      >
        Clear all
      </button>
    </div>
  );
};
