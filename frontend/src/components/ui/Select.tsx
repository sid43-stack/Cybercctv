/**
 * Select — Radix UI Select with CyberCCTV design tokens applied.
 * Fully keyboard-navigable and screen-reader accessible.
 * Never uses default Radix styling.
 */
import React from 'react';
import * as RadixSelect from '@radix-ui/react-select';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  'aria-label'?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Select: React.FC<SelectProps> = ({
  id,
  value,
  onValueChange,
  options,
  placeholder = 'Select an option',
  disabled,
  error,
  className,
  'aria-label': ariaLabel,
}) => (
  <RadixSelect.Root value={value} onValueChange={onValueChange} disabled={disabled}>
    {/* Trigger */}
    <RadixSelect.Trigger
      id={id}
      aria-label={ariaLabel}
      aria-invalid={!!error}
      className={cn(
        'w-full flex items-center justify-between gap-2',
        'bg-soc-surface text-white text-body',
        'border rounded-lg px-4 py-2.5 h-10',
        'outline-none transition-colors duration-200 ease-default',
        'data-[placeholder]:text-soc-subtle',
        error
          ? 'border-soc-danger focus:ring-2 focus:ring-soc-danger/20'
          : 'border-soc-border focus:border-soc-primary focus:ring-2 focus:ring-soc-primary/20',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      <RadixSelect.Value placeholder={placeholder} />
      <RadixSelect.Icon>
        <ChevronDown size={16} className="text-soc-muted flex-shrink-0" aria-hidden="true" />
      </RadixSelect.Icon>
    </RadixSelect.Trigger>

    {/* Dropdown content */}
    <RadixSelect.Portal>
      <RadixSelect.Content
        position="popper"
        sideOffset={4}
        className={cn(
          'z-50 min-w-[var(--radix-select-trigger-width)]',
          'bg-soc-card border border-soc-border rounded-xl shadow-card-md',
          'animate-in fade-in-0 zoom-in-95',
          'data-[side=bottom]:slide-in-from-top-2',
          'data-[side=top]:slide-in-from-bottom-2'
        )}
      >
        <RadixSelect.ScrollUpButton className="flex items-center justify-center h-6 text-soc-muted cursor-default">
          <ChevronDown size={14} className="rotate-180" />
        </RadixSelect.ScrollUpButton>

        <RadixSelect.Viewport className="p-1">
          {options.map((option) => (
            <RadixSelect.Item
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className={cn(
                'relative flex items-center justify-between px-3 py-2.5 rounded-lg',
                'text-body text-white cursor-pointer select-none outline-none',
                'transition-colors duration-200 ease-default',
                'data-[highlighted]:bg-soc-border/40',
                'data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed',
                'data-[state=checked]:text-soc-primary data-[state=checked]:font-semibold'
              )}
            >
              <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
              <RadixSelect.ItemIndicator>
                <Check size={14} className="text-soc-primary" aria-hidden="true" />
              </RadixSelect.ItemIndicator>
            </RadixSelect.Item>
          ))}
        </RadixSelect.Viewport>

        <RadixSelect.ScrollDownButton className="flex items-center justify-center h-6 text-soc-muted cursor-default">
          <ChevronDown size={14} />
        </RadixSelect.ScrollDownButton>
      </RadixSelect.Content>
    </RadixSelect.Portal>

    {error && (
      <p role="alert" className="mt-1.5 text-xs text-soc-danger">
        {error}
      </p>
    )}
  </RadixSelect.Root>
);
