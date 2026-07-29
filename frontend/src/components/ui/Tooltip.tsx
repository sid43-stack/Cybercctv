/**
 * Tooltip — Radix UI Tooltip with CyberCCTV tokens.
 * Used primarily for collapsed sidebar nav items.
 * Renders a clean dark tooltip panel — no animations that feel cheap.
 */
import React from 'react';
import * as RadixTooltip from '@radix-ui/react-tooltip';
import { cn } from '@/lib/utils';

// Provider must wrap the app (placed in App.tsx)
export const TooltipProvider = RadixTooltip.Provider;

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  sideOffset?: number;
  delayDuration?: number;
  disabled?: boolean;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  side = 'right',
  sideOffset = 8,
  delayDuration = 300,
  disabled = false,
}) => {
  if (disabled) return <>{children}</>;

  return (
    <RadixTooltip.Root delayDuration={delayDuration}>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={sideOffset}
          className={cn(
            'z-50 px-3 py-1.5 rounded-lg',
            'bg-soc-elevated border border-soc-border shadow-card',
            'text-caption font-medium text-white',
            'select-none',
            // Entry animation
            'animate-in fade-in-0 zoom-in-95',
            'data-[side=right]:slide-in-from-left-1',
            'data-[side=left]:slide-in-from-right-1',
            'data-[side=top]:slide-in-from-bottom-1',
            'data-[side=bottom]:slide-in-from-top-1'
          )}
        >
          {content}
          <RadixTooltip.Arrow className="fill-soc-elevated" />
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
};
