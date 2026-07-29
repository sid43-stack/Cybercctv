/**
 * LoadingSpinner — full-page and inline loading indicators.
 *
 * Spinner:      Inline SVG spinner, configurable size/color.
 * PageSpinner:  Full-viewport centered loader with optional label.
 */
import React from 'react';
import { cn } from '@/lib/utils';

// ─── Inline Spinner ───────────────────────────────────────────────────────────

type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
  label?: string;
}

const sizeMap: Record<SpinnerSize, number> = { sm: 16, md: 24, lg: 32, xl: 48 };

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  className,
  label = 'Loading…',
}) => {
  const px = sizeMap[size];

  return (
    <span role="status" aria-label={label} className={cn('inline-flex', className)}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 24 24"
        fill="none"
        className="animate-spin"
        aria-hidden="true"
      >
        {/* Track */}
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" className="text-soc-border" />
        {/* Arc */}
        <path
          d="M12 2a10 10 0 0110 10"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-soc-primary"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
};

// ─── Page Spinner ─────────────────────────────────────────────────────────────

interface PageSpinnerProps {
  label?: string;
}

export const PageSpinner: React.FC<PageSpinnerProps> = ({
  label = 'Loading data…',
}) => (
  <div
    className="flex flex-col items-center justify-center min-h-[400px] gap-4"
    role="status"
    aria-label={label}
  >
    <Spinner size="xl" />
    <p className="text-caption text-soc-muted">{label}</p>
  </div>
);
