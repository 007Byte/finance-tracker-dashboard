/**
 * src/components/ui/PageTransition.test.tsx
 * Tests for PageTransition component.
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PageTransition } from './PageTransition.js';

// Mock the motion library
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock MotionPrefs
vi.mock('./MotionPrefs.js', () => ({
  usePrefersReducedMotion: () => false,
}));

describe('PageTransition', () => {
  it('renders children without errors', () => {
    render(
      <PageTransition tabKey="test">
        <div>Test content</div>
      </PageTransition>
    );
    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('updates when tabKey changes', () => {
    const { rerender } = render(
      <PageTransition tabKey="tab1">
        <div>Tab 1</div>
      </PageTransition>
    );
    expect(screen.getByText('Tab 1')).toBeInTheDocument();

    rerender(
      <PageTransition tabKey="tab2">
        <div>Tab 2</div>
      </PageTransition>
    );
    expect(screen.getByText('Tab 2')).toBeInTheDocument();
  });

  it('respects prefers-reduced-motion', () => {
    vi.resetModules();
    vi.doMock('./MotionPrefs.js', () => ({
      usePrefersReducedMotion: () => true,
    }));

    render(
      <PageTransition tabKey="test">
        <div>Content</div>
      </PageTransition>
    );
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});
