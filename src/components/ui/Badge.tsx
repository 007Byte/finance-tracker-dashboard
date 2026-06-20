/**
 * src/components/ui/Badge.tsx
 * Shared Badge/pill component for statuses, labels, and tags.
 */

import { type ReactNode } from 'react';
import { cn } from './Card.js';

type BadgeVariant = 'emerald' | 'red' | 'amber' | 'blue' | 'purple' | 'slate' | 'pink' | 'teal' | 'indigo';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  red:     'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  amber:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  blue:    'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  purple:  'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  slate:   'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400',
  pink:    'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  teal:    'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  indigo:  'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function Badge({ variant = 'slate', size = 'sm', icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full whitespace-nowrap',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
