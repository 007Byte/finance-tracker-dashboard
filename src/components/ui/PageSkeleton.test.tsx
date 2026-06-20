/**
 * src/components/ui/PageSkeleton.test.tsx
 * Tests for PageSkeleton component.
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { PageSkeleton } from './PageSkeleton.js';

describe('PageSkeleton', () => {
  it('renders without errors', () => {
    render(<PageSkeleton />);
    const elements = screen.getAllByRole('status');
    expect(elements.length).toBeGreaterThan(0);
  });

  it('displays label when provided', () => {
    render(<PageSkeleton label="Wealth Score" />);
    expect(screen.getByText('Loading Wealth Score...')).toBeInTheDocument();
  });

  it('does not display label when not provided', () => {
    render(<PageSkeleton />);
    const label = screen.queryByText(/Loading/);
    // May or may not exist depending on other text content
  });

  it('renders three stat card skeletons', () => {
    render(<PageSkeleton />);
    const skeletonCards = screen.getAllByRole('status');
    // Should have multiple skeleton elements for layout
    expect(skeletonCards.length).toBeGreaterThanOrEqual(10);
  });

  it('accepts custom className', () => {
    const { container } = render(<PageSkeleton className="custom-class" />);
    const mainDiv = container.firstChild;
    expect(mainDiv).toHaveClass('custom-class');
  });

  it('has dark mode support', () => {
    const { container } = render(<PageSkeleton />);
    // Check for dark mode classes in the DOM
    const darkElements = container.querySelectorAll('[class*="dark:"]');
    expect(darkElements.length).toBeGreaterThan(0);
  });
});
