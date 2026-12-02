/**
 * Button — primary interactive element.
 *
 * Variants:
 *   primary   - emerald green filled (default action)
 *   secondary - outlined, transparent background
 *   ghost     - no border, subtle hover
 *   danger    - #EF4444 filled (destructive action)
 *
 * Sizes:
 *   sm | md (default) | lg
 */
import React from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize    = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-soc-primary text-white border border-transparent hover:brightness-110 focus-visible:ring-2 focus-visible:ring-soc-primary/50',
  secondary:
    'bg-transparent text-white border border-soc-border hover:bg-soc-border/30',
  ghost:
    'bg-transparent text-soc-muted border border-transparent hover:bg-soc-border/20 hover:text-white',
  danger:
    'bg-soc-danger text-white border border-transparent hover:brightness-110 focus-visible:ring-2 focus-visible:ring-soc-danger/50',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8  px-3  text-caption gap-1.5',
  md: 'h-10 px-4  text-body   gap-2',
  lg: 'h-12 px-6  text-body   gap-2',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          // Base
          'inline-flex items-center justify-center font-semibold rounded-lg',
          'transition-all duration-200 ease-default select-none',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          // Variant + size
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        aria-disabled={isDisabled}
        {...props}
      >
        {loading ? (
          <span
            className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
            aria-hidden="true"
          />
        ) : (
          leftIcon && <span aria-hidden="true">{leftIcon}</span>
        )}
        {children}
        {!loading && rightIcon && <span aria-hidden="true">{rightIcon}</span>}
      </button>
    );
  }
);
Button.displayName = 'Button';
