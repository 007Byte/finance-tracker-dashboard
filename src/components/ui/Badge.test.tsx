/**
 * src/components/ui/Badge.test.tsx
 * Tests for the shared Badge component.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge.js';

describe('Badge', () => {
  it('renders children', () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeDefined();
  });

  it('defaults to slate variant', () => {
    render(<Badge>Default</Badge>);
    expect(screen.getByText('Default').className).toContain('bg-slate');
  });

  it('applies the correct variant class', () => {
    render(<Badge variant="emerald">Success</Badge>);
    expect(screen.getByText('Success').className).toContain('bg-emerald');
  });

  it('supports all 9 color variants', () => {
    const variants = ['emerald', 'red', 'amber', 'blue', 'purple', 'slate', 'pink', 'teal', 'indigo'] as const;
    for (const v of variants) {
      const { unmount } = render(<Badge variant={v}>{v}</Badge>);
      expect(screen.getByText(v)).toBeDefined();
      unmount();
    }
  });

  it('renders icon when provided', () => {
    render(<Badge icon={<span data-testid="badge-icon">●</span>}>With icon</Badge>);
    expect(screen.getByTestId('badge-icon')).toBeDefined();
  });

  it('applies size styles', () => {
    const { rerender } = render(<Badge size="sm">Small</Badge>);
    expect(screen.getByText('Small').className).toContain('px-2');

    rerender(<Badge size="md">Medium</Badge>);
    expect(screen.getByText('Medium').className).toContain('px-2.5');
  });

  it('accepts additional className', () => {
    render(<Badge className="custom-class">Styled</Badge>);
    expect(screen.getByText('Styled').className).toContain('custom-class');
  });
});
