/**
 * src/components/ui/Skeleton.tsx
 * Loading skeleton placeholders for async content.
 *
 * Usage:
 *   <Skeleton className="h-8 w-48" />
 *   <Skeleton variant="circle" className="w-12 h-12" />
 *   <SkeletonCard />  — full card placeholder
 */

import { cn } from './Card.js';

interface SkeletonProps {
  variant?: 'rect' | 'circle' | 'text';
  className?: string;
}

export function Skeleton({ variant = 'rect', className }: SkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(
        'animate-pulse bg-slate-200 dark:bg-slate-800',
        variant === 'circle' && 'rounded-full',
        variant === 'rect' && 'rounded-xl',
        variant === 'text' && 'rounded h-4',
        className,
      )}
    />
  );
}

/** A full-card skeleton placeholder (matches Card component layout). */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Loading card"
      className={cn(
        'rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 space-y-4',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" className="w-10 h-10" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton variant="text" className="w-1/2" />
        </div>
      </div>
      <Skeleton className="h-24 w-full" />
      <div className="flex gap-3">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  );
}
