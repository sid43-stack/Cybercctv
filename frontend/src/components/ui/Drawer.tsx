/**
 * Drawer — slide-in side panel built on Radix Dialog.
 * Slides from the right. Used for detail views, edit forms.
 * Does NOT use blur — opaque overlay only.
 */
import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Drawer       = Dialog.Root;
export const DrawerTrigger = Dialog.Trigger;

interface DrawerContentProps extends React.ComponentPropsWithoutRef<typeof Dialog.Content> {
  width?: 'sm' | 'md' | 'lg';
  title?: string;
  description?: string;
}

const widthClasses = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };

export const DrawerContent = React.forwardRef<
  React.ElementRef<typeof Dialog.Content>,
  DrawerContentProps
>(({ width = 'md', title, description, className, children, ...props }, ref) => (
  <Dialog.Portal>
    {/* Scrim */}
    <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />

    {/* Panel */}
    <Dialog.Content
      ref={ref}
      className={cn(
        'fixed z-50 top-0 right-0 h-full w-full flex flex-col',
        'bg-soc-card border-l border-soc-border shadow-card-md',
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
        'duration-200 ease-default focus:outline-none',
        widthClasses[width],
        className
      )}
      {...props}
    >
      {/* Header */}
      {(title || description) && (
        <div className="flex items-start justify-between p-6 border-b border-soc-border flex-shrink-0">
          <div className="pr-4">
            {title && (
              <Dialog.Title className="text-h3 text-white font-semibold">{title}</Dialog.Title>
            )}
            {description && (
              <Dialog.Description className="text-caption text-soc-muted mt-1">
                {description}
              </Dialog.Description>
            )}
          </div>
          <Dialog.Close className="text-soc-muted hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soc-primary/50 rounded-md" aria-label="Close panel">
            <X size={20} aria-hidden="true" />
          </Dialog.Close>
        </div>
      )}

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto p-6">{children}</div>
    </Dialog.Content>
  </Dialog.Portal>
));
DrawerContent.displayName = 'DrawerContent';

// ─── Footer ───────────────────────────────────────────────────────────────────
interface DrawerFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const DrawerFooter: React.FC<DrawerFooterProps> = ({ className, children, ...props }) => (
  <div
    className={cn(
      'flex items-center justify-end gap-3 px-6 py-4 border-t border-soc-border flex-shrink-0',
      className
    )}
    {...props}
  >
    {children}
  </div>
);
