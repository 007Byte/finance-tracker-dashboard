/**
 * src/components/ui/PageTransition.tsx
 * Smooth page transition wrapper using AnimatePresence.
 * Wraps lazy-loaded route content with fade + subtle slide.
 *
 * Usage:
 *   <PageTransition tabKey={activeTab}>
 *     {renderMain()}
 *   </PageTransition>
 */

import { type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { usePrefersReducedMotion } from './MotionPrefs.js';

interface PageTransitionProps {
  /** Unique key to trigger animation on page change */
  tabKey: string;
  /** Page content to animate */
  children: ReactNode;
}

export function PageTransition({ tabKey, children }: PageTransitionProps) {
  const prefersReduced = usePrefersReducedMotion();

  if (prefersReduced) {
    return <div key={tabKey}>{children}</div>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={tabKey}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="h-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
