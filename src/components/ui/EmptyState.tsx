/**
 * src/components/ui/EmptyState.tsx
 * Shared empty-state placeholder for lists, tables, and dashboards.
 *
 * UX writing pattern: title = what's missing, description = why + how to fix.
 *
 * Usage:
 *   <EmptyState
 *     icon={<Inbox className="w-12 h-12" />}
 *     title="No transactions yet"
 *     description="Your spending history will appear here once you add transactions or connect an account."
 *     action={<Button onClick={connect}>Connect Account</Button>}
 *   />
 */

import { type ReactNode } from 'react';
import { cn } from './Card.js';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-16 px-6',
        className,
      )}
      role="status"
    >
      {icon && (
        <div className="text-slate-300 dark:text-slate-600 mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}
