/**
 * Toast — notification system.
 *
 * Usage:
 *   const { toast } = useToast();
 *   toast.success('Alert acknowledged.');
 *   toast.error('Failed to load data.');
 *
 * Renders toasts at bottom-right.
 * Each toast auto-dismisses after 4 seconds.
 */
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface ToastAPI {
  success: (message: string, duration?: number) => void;
  error:   (message: string, duration?: number) => void;
  warning: (message: string, duration?: number) => void;
  info:    (message: string, duration?: number) => void;
  dismiss: (id: string) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const ToastContext = createContext<ToastAPI | null>(null);

export function useToast(): ToastAPI {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const add = useCallback((type: ToastType, message: string, duration = 4000) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-4), { id, type, message, duration }]);
    setTimeout(() => dismiss(id), duration);
  }, [dismiss]);

  const api: ToastAPI = useMemo(() => ({
    success: (msg, d) => add('success', msg, d),
    error:   (msg, d) => add('error',   msg, d),
    warning: (msg, d) => add('warning', msg, d),
    info:    (msg, d) => add('info',    msg, d),
    dismiss,
  }), [add, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
};

// ─── Toast Item ───────────────────────────────────────────────────────────────

const toastConfig: Record<ToastType, { icon: React.ReactNode; bar: string; bg: string }> = {
  success: {
    icon: <CheckCircle2 size={18} className="text-soc-success flex-shrink-0" />,
    bar:  'bg-soc-success',
    bg:   'border-soc-success/30',
  },
  error: {
    icon: <XCircle size={18} className="text-soc-danger flex-shrink-0" />,
    bar:  'bg-soc-danger',
    bg:   'border-soc-danger/30',
  },
  warning: {
    icon: <AlertTriangle size={18} className="text-soc-warning flex-shrink-0" />,
    bar:  'bg-soc-warning',
    bg:   'border-soc-warning/30',
  },
  info: {
    icon: <Info size={18} className="text-soc-primary flex-shrink-0" />,
    bar:  'bg-soc-primary',
    bg:   'border-soc-primary/30',
  },
};

interface ToastItemProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

const SingleToast: React.FC<ToastItemProps> = ({ toast, onDismiss }) => {
  const config = toastConfig[toast.type];
  const progressRef = useRef<HTMLDivElement>(null);
  const duration = toast.duration ?? 4000;

  useEffect(() => {
    const el = progressRef.current;
    if (!el) return;
    el.style.transition = `width ${duration}ms linear`;
    requestAnimationFrame(() => { el.style.width = '0%'; });
  }, [duration]);

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'relative flex items-start gap-3 w-80',
        'bg-soc-card border rounded-xl shadow-card-md overflow-hidden',
        'animate-in slide-in-from-right-4 fade-in-0',
        config.bg
      )}
    >
      {/* Progress bar */}
      <div
        ref={progressRef}
        style={{ width: '100%' }}
        className={cn('absolute bottom-0 left-0 h-0.5 rounded-full', config.bar)}
      />

      <div className="flex items-start gap-3 p-4 flex-1 min-w-0">
        {config.icon}
        <p className="text-caption text-white flex-1 leading-snug">{toast.message}</p>
      </div>

      <button
        onClick={() => onDismiss(toast.id)}
        className="p-2 mt-1 mr-1 text-soc-muted hover:text-white transition-colors duration-200 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-soc-primary/50"
        aria-label="Dismiss notification"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
};

// ─── Container ────────────────────────────────────────────────────────────────

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => (
  <div
    className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 items-end"
    aria-label="Notifications"
  >
    {toasts.map((t) => (
      <SingleToast key={t.id} toast={t} onDismiss={onDismiss} />
    ))}
  </div>
);
