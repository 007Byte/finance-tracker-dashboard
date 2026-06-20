/**
 * src/components/ui/Skeleton.test.tsx
 * Tests for the Skeleton loading placeholder components.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skeleton, SkeletonCard } from './Skeleton.js';

describe('Skeleton', () => {
  it('renders with role=status and aria-label', () => {
    render(<Skeleton />);
    expect(screen.getByRole('status')).toBeDefined();
    expect(screen.getByLabelText('Loading')).toBeDefined();
  });

  it('applies animate-pulse class', () => {
    render(<Skeleton />);
    expect(screen.getByRole('status').className).toContain('animate-pulse');
  });

  it('applies rounded-full for circle variant', () => {
    render(<Skeleton variant="circle" />);
    expect(screen.getByRole('status').className).toContain('rounded-full');
  });

  it('applies rounded-xl for rect variant (default)', () => {
    render(<Skeleton />);
    expect(screen.getByRole('status').className).toContain('rounded-xl');
  });

  it('accepts custom className', () => {
    render(<Skeleton className="h-8 w-48" />);
    const el = screen.getByRole('status');
    expect(el.className).toContain('h-8');
    expect(el.className).toContain('w-48');
  });
});

describe('SkeletonCard', () => {
  it('renders with role=status', () => {
    render(<SkeletonCard />);
    const cards = screen.getAllByRole('status');
    // SkeletonCard itself + nested Skeleton children
    expect(cards.length).toBeGreaterThanOrEqual(1);
  });

  it('has loading card aria-label', () => {
    render(<SkeletonCard />);
    expect(screen.getByLabelText('Loading card')).toBeDefined();
  });
});
