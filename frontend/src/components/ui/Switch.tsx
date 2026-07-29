/**
 * Switch — Radix UI Switch with CyberCCTV tokens.
 * Used for toggling detection rules enabled/disabled.
 * Provides full keyboard support and ARIA attributes.
 */
import React from 'react';
import * as RadixSwitch from '@radix-ui/react-switch';
import { cn } from '@/lib/utils';

interface SwitchProps {
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  id,
  checked,
  onCheckedChange,
  disabled,
  label,
  description,
  className,
}) => (
  <div className={cn('flex items-center gap-3', className)}>
    <RadixSwitch.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      className={cn(
        // Track
        'relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent',
        'cursor-pointer transition-colors duration-200 ease-default',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soc-primary/50',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-soc-primary' : 'bg-soc-border'
      )}
      aria-label={label}
    >
      {/* Thumb */}
      <RadixSwitch.Thumb
        className={cn(
          'block h-4 w-4 rounded-full bg-white shadow-sm',
          'transition-transform duration-200 ease-default',
          'will-change-transform',
          checked ? 'translate-x-4' : 'translate-x-0'
        )}
      />
    </RadixSwitch.Root>

    {/* Label + description */}
    {(label || description) && (
      <div className="min-w-0">
        {label && (
          <label
            htmlFor={id}
            className="text-body text-white font-medium cursor-pointer select-none"
          >
            {label}
          </label>
        )}
        {description && (
          <p className="text-caption text-soc-muted mt-0.5">{description}</p>
        )}
      </div>
    )}
  </div>
);
