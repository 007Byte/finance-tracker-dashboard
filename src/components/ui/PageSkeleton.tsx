/**
 * src/components/ui/PageSkeleton.tsx
 * Rich page-level skeleton shown during lazy-load Suspense.
 * Mimics a typical WealthUp page layout with header, cards, and charts.
 *
 * Usage:
 *   <Suspense fallback={<PageSkeleton label={activeTab} />}>
 *     {content}
 *   </Suspense>
 */

import { Skeleton, SkeletonCard } from './Skeleton.js';
import { cn } from './Card.js';

interface PageSkeletonProps {
  /** Optional label shown below spinner */
  label?: string;
  /** Additional CSS classes */
  className?: string;
}

export function PageSkeleton({ label, className }: PageSkeletonProps) {
  return (
    <div className={cn('p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300', className)}>
      {/* Page header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton variant="text" className="w-72" />
        </div>
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>

      {/* Stat cards row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <Skeleton variant="text" className="w-24" />
              <Skeleton variant="circle" className="w-8 h-8" />
            </div>
            <Skeleton className="h-8 w-32" />
            <Skeleton variant="text" className="w-20" />
          </div>
        ))}
      </div>

      {/* Main content area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SkeletonCard className="h-72" />
        </div>
        <div>
          <SkeletonCard className="h-72" />
        </div>
      </div>

      {label && (
        <p className="text-center text-sm text-slate-400 dark:text-slate-500 pt-2">
          Loading {label}...
        </p>
      )}
    </div>
  );
}
