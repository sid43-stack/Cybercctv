/**
 * Pagination — table/list pagination controls.
 * Renders: [Previous] [1] [2] ... [n] [Next]
 * Shows current page range and total count.
 */
import React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

function buildPageRange(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, 'ellipsis', total];
  if (current >= total - 3) return [1, 'ellipsis', total - 4, total - 3, total - 2, total - 1, total];
  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total];
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  className,
}) => {
  const start = Math.min((page - 1) * pageSize + 1, totalItems);
  const end   = Math.min(page * pageSize, totalItems);
  const pages = buildPageRange(page, totalPages);

  const btnBase = cn(
    'inline-flex items-center justify-center w-8 h-8 rounded-lg text-caption font-medium',
    'transition-all duration-200 ease-default select-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soc-primary/50'
  );

  return (
    <div
      className={cn('flex items-center justify-between gap-4 flex-wrap', className)}
      role="navigation"
      aria-label="Pagination"
    >
      {/* Count */}
      <p className="text-caption text-soc-muted flex-shrink-0">
        Showing{' '}
        <span className="font-semibold text-white">{start}–{end}</span>{' '}
        of{' '}
        <span className="font-semibold text-white">{totalItems}</span>{' '}
        results
      </p>

      {/* Controls */}
      <div className="flex items-center gap-1">
        {/* Previous */}
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className={cn(btnBase, 'text-soc-muted hover:text-white hover:bg-soc-border/30', 'disabled:opacity-40 disabled:cursor-not-allowed')}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>

        {/* Page numbers */}
        {pages.map((p, i) =>
          p === 'ellipsis' ? (
            <span key={`e-${i}`} className="w-8 h-8 flex items-center justify-center text-soc-muted">
              <MoreHorizontal size={14} aria-hidden="true" />
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              aria-label={`Page ${p}`}
              aria-current={p === page ? 'page' : undefined}
              className={cn(
                btnBase,
                p === page
                  ? 'bg-soc-primary text-white'
                  : 'text-soc-muted hover:text-white hover:bg-soc-border/30'
              )}
            >
              {p}
            </button>
          )
        )}

        {/* Next */}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className={cn(btnBase, 'text-soc-muted hover:text-white hover:bg-soc-border/30', 'disabled:opacity-40 disabled:cursor-not-allowed')}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
