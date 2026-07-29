/**
 * Input — text field primitive.
 * Label — Radix-based accessible label.
 *
 * Always pair Input with a Label for WCAG AA compliance.
 * Error state renders a danger-colored border + message below.
 */
import React from 'react';
import * as RadixLabel from '@radix-ui/react-label';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

// ─── Label ────────────────────────────────────────────────────────────────────

interface LabelProps extends React.ComponentPropsWithoutRef<typeof RadixLabel.Root> {
  required?: boolean;
}

export const Label: React.FC<LabelProps> = ({ required, className, children, ...props }) => (
  <RadixLabel.Root
    className={cn(
      'block text-caption font-semibold text-soc-muted mb-2 select-none',
      className
    )}
    {...props}
  >
    {children}
    {required && (
      <span className="text-soc-danger ml-1" aria-hidden="true">*</span>
    )}
  </RadixLabel.Root>
);

// ─── Input ────────────────────────────────────────────────────────────────────

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ error, leftElement, rightElement, className, disabled, ...props }, ref) => (
    <div className="relative w-full">
      {/* Left decorative element (e.g. icon) */}
      {leftElement && (
        <div
          className="absolute left-3 top-1/2 -translate-y-1/2 text-soc-muted pointer-events-none"
          aria-hidden="true"
        >
          {leftElement}
        </div>
      )}

      <input
        ref={ref}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? `${props.id}-error` : undefined}
        className={cn(
          // Base
          'w-full bg-soc-surface text-white text-body',
          'border rounded-lg outline-none',
          'transition-colors duration-200 ease-default',
          'placeholder:text-soc-subtle',
          // Normal state
          error
            ? 'border-soc-danger focus:border-soc-danger focus:ring-2 focus:ring-soc-danger/20'
            : 'border-soc-border focus:border-soc-primary focus:ring-2 focus:ring-soc-primary/20',
          // Sizing (8px grid)
          leftElement  ? 'pl-10' : 'pl-4',
          rightElement ? 'pr-10' : 'pr-4',
          'py-2.5 h-10',
          // Disabled
          disabled && 'opacity-50 cursor-not-allowed',
          className
        )}
        {...props}
      />

      {/* Right decorative element */}
      {rightElement && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-soc-muted pointer-events-none">
          {rightElement}
        </div>
      )}

      {/* Error message */}
      {error && (
        <p
          id={`${props.id}-error`}
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 text-xs text-soc-danger"
        >
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
);
Input.displayName = 'Input';

// ─── Textarea ─────────────────────────────────────────────────────────────────

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ error, className, disabled, ...props }, ref) => (
    <div className="relative w-full">
      <textarea
        ref={ref}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? `${props.id}-error` : undefined}
        className={cn(
          'w-full bg-soc-surface text-white text-body',
          'border rounded-lg outline-none resize-none',
          'transition-colors duration-200 ease-default',
          'placeholder:text-soc-subtle p-4',
          error
            ? 'border-soc-danger focus:border-soc-danger focus:ring-2 focus:ring-soc-danger/20'
            : 'border-soc-border focus:border-soc-primary focus:ring-2 focus:ring-soc-primary/20',
          disabled && 'opacity-50 cursor-not-allowed',
          className
        )}
        {...props}
      />
      {error && (
        <p
          id={`${props.id}-error`}
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 text-xs text-soc-danger"
        >
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
);
Textarea.displayName = 'Textarea';

// ─── Field wrapper (Label + Input together) ────────────────────────────────────

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  hint?: string;
}

export const Field: React.FC<FieldProps> = ({ id, label, required, error, hint, children }) => (
  <div className="w-full">
    <Label htmlFor={id} required={required}>
      {label}
    </Label>
    {children}
    {hint && !error && (
      <p className="mt-1.5 text-xs text-soc-subtle">{hint}</p>
    )}
  </div>
);
