/**
 * src/hooks/useFocusOnChange.ts
 * Moves focus to the main content area when a dependency changes.
 * Essential for accessibility: screen readers need to know when page content changes.
 *
 * Usage:
 *   useFocusOnChange(activeTab, '#main-content');
 */

import { useEffect, useRef } from 'react';

export function useFocusOnChange(dependency: string, selector: string = '#main-content'): void {
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Don't steal focus on initial mount
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Small delay to allow the new content to render
    const timer = setTimeout(() => {
      const el = document.querySelector<HTMLElement>(selector);
      if (el) {
        el.focus({ preventScroll: false });
        // Also scroll to top of the content area
        el.scrollTop = 0;
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [dependency, selector]);
}
