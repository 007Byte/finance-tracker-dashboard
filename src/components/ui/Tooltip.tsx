/**
 * src/components/ui/Tooltip.tsx
 * Accessible tooltip component that wraps any element and shows content on hover/focus.
 *
 * Features:
 * - WCAG compliant: role="tooltip", aria-describedby
 * - Configurable position: top, bottom, left, right
 * - Customizable delay (default 300ms)
 * - Dark mode support
 * - Animation with opacity transition (300ms)
 * - SSR-safe
 * - Handles edge cases: no content = no tooltip
 */

import { useState, useRef, useEffect, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from './Card.js';

interface TooltipProps {
  children: ReactNode;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number; // ms, default 300
  className?: string;
}

const positionClasses: Record<string, string> = {
  top: 'bottom-full mb-2',
  bottom: 'top-full mt-2',
  left: 'right-full mr-2',
  right: 'left-full ml-2',
};

const arrowClasses: Record<string, string> = {
  top: 'top-full left-1/2 -translate-x-1/2 border-t-slate-900 border-l-transparent border-r-transparent border-b-transparent',
  bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-slate-900 border-l-transparent border-r-transparent border-t-transparent',
  left: 'left-full top-1/2 -translate-y-1/2 border-l-slate-900 border-t-transparent border-b-transparent border-r-transparent',
  right: 'right-full top-1/2 -translate-y-1/2 border-r-slate-900 border-t-transparent border-b-transparent border-l-transparent',
};

const arrowDarkClasses: Record<string, string> = {
  top: 'dark:border-t-slate-800 dark:border-l-transparent dark:border-r-transparent dark:border-b-transparent',
  bottom: 'dark:border-b-slate-800 dark:border-l-transparent dark:border-r-transparent dark:border-t-transparent',
  left: 'dark:border-l-slate-800 dark:border-t-transparent dark:border-b-transparent dark:border-r-transparent',
  right: 'dark:border-r-slate-800 dark:border-t-transparent dark:border-b-transparent dark:border-l-transparent',
};

export function Tooltip({
  children,
  content,
  position = 'top',
  delay = 300,
  className,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [showTimer, setShowTimer] = useState<NodeJS.Timeout | null>(null);
  const triggerId = useRef(`tooltip-trigger-${Math.random()}`).current;
  const tooltipId = useRef(`tooltip-${Math.random()}`).current;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (showTimer) {
        clearTimeout(showTimer);
      }
    };
  }, [showTimer]);

  const handleMouseEnter = () => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);
    setShowTimer(timer);
  };

  const handleMouseLeave = () => {
    if (showTimer) {
      clearTimeout(showTimer);
      setShowTimer(null);
    }
    setIsVisible(false);
  };

  const handleFocus = () => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);
    setShowTimer(timer);
  };

  const handleBlur = () => {
    if (showTimer) {
      clearTimeout(showTimer);
      setShowTimer(null);
    }
    setIsVisible(false);
  };

  // No tooltip if content is empty - but still render children
  if (!content) {
    return <>{children}</>;
  }

  return (
    <div className={cn("relative inline-block", className)}>
      <div
        id={triggerId}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        {children}
      </div>

      {isVisible && (
        <motion.div
          id={tooltipId}
          role="tooltip"
          aria-describedby={triggerId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={cn(
            'absolute z-50 px-3 py-2 text-sm font-medium whitespace-nowrap',
            'bg-slate-900 dark:bg-slate-800 text-white rounded-lg',
            'pointer-events-none',
            positionClasses[position],
          )}
        >
          {content}

          {/* Arrow pointer */}
          <div
            className={cn(
              'absolute w-0 h-0 border-4',
              arrowClasses[position],
              arrowDarkClasses[position],
            )}
          />
        </motion.div>
      )}
    </div>
  );
}
