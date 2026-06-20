/**
 * src/components/ui/MotionPrefs.tsx
 * Utilities for respecting prefers-reduced-motion.
 *
 * Usage:
 *   import { reducedMotion, safeTransition } from './ui/MotionPrefs';
 *
 *   <motion.div {...safeTransition({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } })}>
 *
 * Or use the hook:
 *   const prefersReduced = usePrefersReducedMotion();
 */

import { useState, useEffect } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * React hook that returns true if the user prefers reduced motion.
 */
export function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  });

  useEffect(() => {
    const mql = window.matchMedia(REDUCED_MOTION_QUERY);
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  return prefersReduced;
}

/**
 * Motion variants that resolve to no-op when the user prefers reduced motion.
 * Use as a spread on motion components.
 *
 * @example
 *   <motion.div {...safeTransition({
 *     initial: { opacity: 0, y: 20 },
 *     animate: { opacity: 1, y: 0 },
 *     transition: { duration: 0.3 }
 *   })}>
 */
export function safeTransition(config: {
  initial?: Record<string, unknown>;
  animate?: Record<string, unknown>;
  exit?: Record<string, unknown>;
  transition?: Record<string, unknown>;
}): {
  initial: Record<string, unknown> | false;
  animate: Record<string, unknown> | undefined;
  exit: Record<string, unknown> | undefined;
  transition: Record<string, unknown> | undefined;
} {
  if (typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches) {
    return {
      initial: false,
      animate: config.animate,
      exit: undefined,
      transition: { duration: 0 },
    };
  }
  return {
    initial: config.initial ?? false,
    animate: config.animate,
    exit: config.exit,
    transition: config.transition,
  };
}

/**
 * Constant for Framer Motion's transition prop when reduced motion is preferred.
 * Pass to the `transition` prop of any motion component.
 */
export const reducedMotionTransition = { duration: 0, delay: 0 };
