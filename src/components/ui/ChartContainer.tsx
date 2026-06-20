/**
 * src/components/ui/ChartContainer.tsx
 * Wrapper for Recharts charts with fade-in animation and consistent styling.
 *
 * Usage:
 *   <ChartContainer title="Score History" subtitle="Last 12 months">
 *     <ResponsiveContainer><LineChart ... /></ResponsiveContainer>
 *   </ChartContainer>
 */

import { type ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from './Card.js';
import { usePrefersReducedMotion } from './MotionPrefs.js';

interface ChartContainerProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  /** Height in px for the chart area */
  height?: number;
  /** Optional action button in header */
  action?: ReactNode;
}

export function ChartContainer({
  title,
  subtitle,
  children,
  className,
  height = 300,
  action,
}: ChartContainerProps) {
  const prefersReduced = usePrefersReducedMotion();

  const Wrapper = prefersReduced ? 'div' : motion.div;
  const animProps = prefersReduced ? {} : {
    initial: { opacity: 0, scale: 0.98 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.4, ease: 'easeOut' },
  };

  return (
    <Wrapper
      {...(animProps as Record<string, unknown>)}
      className={cn(
        'rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 p-5',
        className,
      )}
    >
      {(title || action) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && (
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div style={{ height }} className="w-full">
        {children}
      </div>
    </Wrapper>
  );
}
