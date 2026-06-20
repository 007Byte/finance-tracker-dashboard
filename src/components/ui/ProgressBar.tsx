/**
 * src/components/ui/ProgressBar.tsx
 * Shared ProgressBar component for tracking progress across WealthUp.
 *
 * Features:
 * - WCAG accessibility (role="progressbar", aria-valuenow, aria-valuemin, aria-valuemax)
 * - 3 sizes: sm (h-1.5), md (h-2.5), lg (h-4)
 * - 7 color variants matching WealthUp color system
 * - Optional percentage label
 * - Smooth animation on mount and value changes
 * - Dark mode support
 */

import { type ReactNode, useEffect, useRef } from 'react';
import { cn } from './Card.js';

type ProgressColor = 'emerald' | 'blue' | 'amber' | 'red' | 'purple' | 'teal' | 'indigo';
type ProgressSize = 'sm' | 'md' | 'lg';

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: ProgressColor;
  size?: ProgressSize;
  showLabel?: boolean;
  label?: string;
  animate?: boolean;
  className?: string;
}

const colorStyles: Record<ProgressColor, string> = {
  emerald: 'bg-emerald-600 dark:bg-emerald-500',
  blue: 'bg-blue-600 dark:bg-blue-500',
  amber: 'bg-amber-600 dark:bg-amber-500',
  red: 'bg-red-600 dark:bg-red-500',
  purple: 'bg-purple-600 dark:bg-purple-500',
  teal: 'bg-teal-600 dark:bg-teal-500',
  indigo: 'bg-indigo-600 dark:bg-indigo-500',
};

const sizeStyles: Record<ProgressSize, { container: string; height: string }> = {
  sm: {
    container: 'h-1.5 rounded-full',
    height: 'h-1.5',
  },
  md: {
    container: 'h-2.5 rounded-full',
    height: 'h-2.5',
  },
  lg: {
    container: 'h-4 rounded-full',
    height: 'h-4',
  },
};

export function ProgressBar({
  value,
  max = 100,
  color = 'emerald',
  size = 'md',
  showLabel = false,
  label,
  animate = true,
  className,
}: ProgressBarProps) {
  const fillRef = useRef<HTMLDivElement>(null);
  const percentage = Math.min(Math.max(value / max, 0), 1) * 100;

  // Animate on mount and value changes
  useEffect(() => {
    if (!animate || !fillRef.current) return;

    // Trigger animation by setting initial width to 0, then to target
    fillRef.current.style.width = '0%';
    const timer = requestAnimationFrame(() => {
      if (fillRef.current) {
        fillRef.current.style.width = `${percentage}%`;
      }
    });

    return () => cancelAnimationFrame(timer);
  }, [percentage, animate]);

  const sizeConfig = sizeStyles[size];
  const displayLabel = label || `${Math.round(percentage)}%`;

  return (
    <div className={cn('flex flex-col gap-2 w-full', className)}>
      {showLabel && size === 'lg' && (
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {displayLabel}
          </span>
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || `Progress: ${Math.round(percentage)}%`}
        className={cn(
          'relative w-full overflow-hidden bg-slate-200 dark:bg-slate-700 transition-colors',
          sizeConfig.container,
        )}
      >
        <div
          ref={fillRef}
          className={cn(
            'h-full transition-all duration-500 ease-out will-change-[width]',
            colorStyles[color],
            sizeConfig.height,
          )}
          style={{
            width: animate ? '0%' : `${percentage}%`,
          }}
        >
          {/* Optional inner shine effect for lg size */}
          {size === 'lg' && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          )}
        </div>
      </div>

      {showLabel && size !== 'lg' && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {displayLabel}
          </span>
        </div>
      )}
    </div>
  );
}
