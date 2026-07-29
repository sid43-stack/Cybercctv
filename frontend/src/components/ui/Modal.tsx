/**
 * Modal — Radix UI Dialog with CyberCCTV tokens.
 *
 * Provides a composable modal system:
 *   <Modal>         — Root provider
 *   <ModalTrigger>  — Element that opens the modal
 *   <ModalContent>  — The panel rendered in the overlay
 *   <ModalHeader>   — Title + optional description
 *   <ModalFooter>   — Action button row
 *
 * Overlay uses a dark scrim without blur to avoid glassmorphism.
 */
import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Root & Trigger (thin wrappers) ──────────────────────────────────────────

export const Modal = Dialog.Root;
export const ModalTrigger = Dialog.Trigger;

// ─── Content ─────────────────────────────────────────────────────────────────

interface ModalContentProps extends React.ComponentPropsWithoutRef<typeof Dialog.Content> {
  size?: 'sm' | 'md' | 'lg';
  hideCloseButton?: boolean;
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export const ModalContent = React.forwardRef<
  React.ElementRef<typeof Dialog.Content>,
  ModalContentProps
>(({ size = 'md', hideCloseButton = false, className, children, ...props }, ref) => (
  <Dialog.Portal>
    {/* Overlay — opaque dark scrim, no blur */}
    <Dialog.Overlay className="fixed inset-0 z-40 bg-black/70 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />

    {/* Panel */}
    <Dialog.Content
      ref={ref}
      className={cn(
        'fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
        'w-full bg-soc-card border border-soc-border rounded-xl shadow-card-md',
        'p-6 focus:outline-none',
        // Entry animation
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
        'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
        'data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2',
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}

      {!hideCloseButton && (
        <Dialog.Close className="absolute top-4 right-4 text-soc-muted hover:text-white transition-colors duration-200 rounded-md focus-visible:ring-2 focus-visible:ring-soc-primary/50" aria-label="Close modal">
          <X size={18} aria-hidden="true" />
        </Dialog.Close>
      )}
    </Dialog.Content>
  </Dialog.Portal>
));
ModalContent.displayName = 'ModalContent';

// ─── Header ───────────────────────────────────────────────────────────────────

interface ModalHeaderProps {
  title: string;
  description?: string;
}

export const ModalHeader: React.FC<ModalHeaderProps> = ({ title, description }) => (
  <div className="mb-6 pr-8">
    <Dialog.Title className="text-h3 text-white font-semibold">{title}</Dialog.Title>
    {description && (
      <Dialog.Description className="text-caption text-soc-muted mt-1.5">
        {description}
      </Dialog.Description>
    )}
  </div>
);

// ─── Footer ───────────────────────────────────────────────────────────────────

interface ModalFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const ModalFooter: React.FC<ModalFooterProps> = ({ className, children, ...props }) => (
  <div
    className={cn(
      'flex items-center justify-end gap-3 mt-8 pt-6 border-t border-soc-border',
      className
    )}
    {...props}
  >
    {children}
  </div>
);
