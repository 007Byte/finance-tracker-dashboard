/**
 * src/components/ui/EmptyState.test.tsx
 * Tests for the shared EmptyState component.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from './EmptyState.js';

describe('EmptyState', () => {
  it('renders title', () => {
    render(<EmptyState title="No items" />);
    expect(screen.getByText('No items')).toBeDefined();
  });

  it('renders description when provided', () => {
    render(<EmptyState title="Empty" description="Add something to get started" />);
    expect(screen.getByText('Add something to get started')).toBeDefined();
  });

  it('renders icon when provided', () => {
    render(
      <EmptyState
        title="Nothing here"
        icon={<span data-testid="empty-icon">📭</span>}
      />,
    );
    expect(screen.getByTestId('empty-icon')).toBeDefined();
  });

  it('renders action slot', () => {
    render(
      <EmptyState
        title="No data"
        action={<button>Add item</button>}
      />,
    );
    expect(screen.getByText('Add item')).toBeDefined();
  });

  it('has role=status for accessibility', () => {
    render(<EmptyState title="Empty" />);
    expect(screen.getByRole('status')).toBeDefined();
  });

  it('does not render description when not provided', () => {
    const { container } = render(<EmptyState title="Nothing" />);
    const paragraphs = container.querySelectorAll('p');
    expect(paragraphs.length).toBe(0);
  });
});
