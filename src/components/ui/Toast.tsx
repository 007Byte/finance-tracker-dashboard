/**
 * src/components/ui/Toast.tsx
 * Toast/Notification system for WealthUp.
 *
 * Features:
 * - React Context-based toast management
 * - Auto-dismiss after duration (default 4s)
 * - 4 types: success, error, warning, info
 * - Fixed bottom-right positioning
 * - Slide-in animation (CSS transitions)
 * - Max 5 visible toasts
 * - Dark mode support
 * - Accessible: role="alert" for error/warning, role="status" for success/info
 */

import {
  createContext,
  useContext,
  useCallback,
  useState,
  useEffect,
  type ReactNode,
  useMemo,
} from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from './Card.js';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number; // ms, defaults to 4000, 0 = persistent
}

interface ToastContextValue {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      const newToast: Toast = {
        ...toast,
        id,
        duration: toast.duration ?? 4000,
      };

      setToasts((prev) => {
        const updated = [newToast, ...prev];
        // Keep max 5 visible toasts (remove oldest if exceeds)
        return updated.slice(0, 5);
      });

      // Auto-dismiss if duration > 0
      if (newToast.duration! > 0) {
        const timer = setTimeout(() => {
          removeToast(id);
        }, newToast.duration);

        return () => clearTimeout(timer);
      }
    },
    [],
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      toasts,
      addToast,
      removeToast,
    }),
    [toasts, addToast, removeToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
}

function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none max-w-sm">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

interface ToastItemProps {
  toast: Toast;
  onDismiss: () => void;
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const [isExiting, setIsExiting] = useState(false);

  const typeConfig: Record<
    ToastType,
    {
      icon: typeof CheckCircle;
      borderClass: string;
      bgClass: string;
      role: 'alert' | 'status';
    }
  > = {
    success: {
      icon: CheckCircle,
      borderClass: 'border-emerald-400 dark:border-emerald-600',
      bgClass: 'bg-emerald-50 dark:bg-emerald-900/30',
      role: 'status',
    },
    error: {
      icon: XCircle,
      borderClass: 'border-red-400 dark:border-red-600',
      bgClass: 'bg-red-50 dark:bg-red-900/30',
      role: 'alert',
    },
    warning: {
      icon: AlertTriangle,
      borderClass: 'border-amber-400 dark:border-amber-600',
      bgClass: 'bg-amber-50 dark:bg-amber-900/30',
      role: 'alert',
    },
    info: {
      icon: Info,
      borderClass: 'border-blue-400 dark:border-blue-600',
      bgClass: 'bg-blue-50 dark:bg-blue-900/30',
      role: 'status',
    },
  };

  const config = typeConfig[toast.type];
  const Icon = config.icon;

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(onDismiss, 150); // match animation duration
  };

  return (
    <div
      role={config.role}
      className={cn(
        'pointer-events-auto flex gap-3 rounded-lg border p-4 shadow-md transition-all duration-150',
        config.borderClass,
        config.bgClass,
        isExiting ? 'opacity-0 translate-x-full' : 'opacity-100 translate-x-0',
      )}
    >
      <Icon
        className={cn(
          'w-5 h-5 flex-shrink-0 mt-0.5',
          toast.type === 'success' && 'text-emerald-600 dark:text-emerald-400',
          toast.type === 'error' && 'text-red-600 dark:text-red-400',
          toast.type === 'warning' && 'text-amber-600 dark:text-amber-400',
          toast.type === 'info' && 'text-blue-600 dark:text-blue-400',
        )}
      />
      <div className="flex-1">
        <p
          className={cn(
            'font-medium text-sm',
            toast.type === 'success' && 'text-emerald-900 dark:text-emerald-100',
            toast.type === 'error' && 'text-red-900 dark:text-red-100',
            toast.type === 'warning' && 'text-amber-900 dark:text-amber-100',
            toast.type === 'info' && 'text-blue-900 dark:text-blue-100',
          )}
        >
          {toast.title}
        </p>
        {toast.description && (
          <p
            className={cn(
              'text-xs mt-1',
              toast.type === 'success' && 'text-emerald-800 dark:text-emerald-200',
              toast.type === 'error' && 'text-red-800 dark:text-red-200',
              toast.type === 'warning' && 'text-amber-800 dark:text-amber-200',
              toast.type === 'info' && 'text-blue-800 dark:text-blue-200',
            )}
          >
            {toast.description}
          </p>
        )}
      </div>
      <button
        onClick={handleDismiss}
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-400 transition-colors p-1 -m-1"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
