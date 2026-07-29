/**
 * Card — surface container for all dashboard panels.
 *
 * Variants:
 *   default  - standard card with border + soft shadow
 *   elevated - slightly brighter, used for active/selected states
 *   flat     - no shadow, used inside other cards
 */
import React from 'react';
import { cn } from '@/lib/utils';

type CardVariant = 'default' | 'elevated' | 'flat';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const variantClasses: Record<CardVariant, string> = {
  default:  'bg-soc-card border border-soc-border shadow-card',
  elevated: 'bg-soc-elevated border border-soc-border shadow-card-md',
  flat:     'bg-soc-card border border-soc-border',
};

const paddingClasses = {
  none: '',
  sm:   'p-4',
  md:   'p-6',
  lg:   'p-8',
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      padding = 'md',
      interactive = false,
      className,
      children,
      ...props
    },
    ref
  ) => (
    <div
      ref={ref}
      className={cn(
        'rounded-xl',
        variantClasses[variant],
        paddingClasses[padding],
        interactive && 'cursor-pointer transition-all duration-200 ease-default hover:brightness-110 hover:border-soc-primary/40',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);
Card.displayName = 'Card';

// ─── Card sub-components for semantic structure ───────────────────────────────

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  description,
  action,
  className,
  children,
  ...props
}) => (
  <div
    className={cn('flex items-start justify-between gap-4 mb-6', className)}
    {...props}
  >
    <div className="min-w-0">
      {title && (
        <h3 className="text-h3 text-white font-semibold leading-tight truncate">
          {title}
        </h3>
      )}
      {description && (
        <p className="text-caption text-soc-muted mt-1">{description}</p>
      )}
      {children}
    </div>
    {action && <div className="flex-shrink-0">{action}</div>}
  </div>
);

export const CardDivider: React.FC<React.HTMLAttributes<HTMLHRElement>> = ({
  className,
  ...props
}) => (
  <hr
    className={cn('border-soc-border -mx-6 my-4', className)}
    {...props}
  />
);
