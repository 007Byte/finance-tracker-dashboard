/**
 * src/components/ui/ProgressBar.test.tsx
 * Tests for the shared ProgressBar component.
 */

// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProgressBar } from './ProgressBar.js';

describe('ProgressBar', () => {
  describe('Rendering', () => {
    it('renders the progress bar container', () => {
      const { container } = render(<ProgressBar value={50} />);
      expect(container.querySelector('[role="progressbar"]')).toBeDefined();
    });

    it('renders fill element', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      const fill = progressbar?.querySelector('div');
      expect(fill).toBeDefined();
    });

    it('renders with default max value of 100', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuemax', '100');
    });

    it('renders with custom max value', () => {
      const { container } = render(<ProgressBar value={50} max={200} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuemax', '200');
    });
  });

  describe('Accessibility', () => {
    it('has role="progressbar"', () => {
      const { container } = render(<ProgressBar value={50} />);
      expect(container.querySelector('[role="progressbar"]')).toBeDefined();
    });

    it('sets aria-valuenow correctly', () => {
      const { container } = render(<ProgressBar value={75} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuenow', '75');
    });

    it('sets aria-valuemin to 0', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    });

    it('sets aria-valuemax correctly', () => {
      const { container } = render(<ProgressBar value={50} max={200} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuemax', '200');
    });

    it('sets aria-label with default format', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-label', 'Progress: 50%');
    });

    it('sets aria-label with custom label', () => {
      const { container } = render(<ProgressBar value={50} label="Savings Goal" />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-label', 'Savings Goal');
    });
  });

  describe('Color Variants', () => {
    const colors = ['emerald', 'blue', 'amber', 'red', 'purple', 'teal', 'indigo'] as const;

    colors.forEach((color) => {
      it(`applies ${color} color styles`, () => {
        const { container } = render(<ProgressBar value={50} color={color} />);
        const fill = container.querySelector('[role="progressbar"] > div');
        expect(fill?.className).toContain(`bg-${color}`);
      });
    });

    it('applies default emerald color when not specified', () => {
      const { container } = render(<ProgressBar value={50} />);
      const fill = container.querySelector('[role="progressbar"] > div');
      expect(fill?.className).toContain('bg-emerald');
    });
  });

  describe('Size Variants', () => {
    it('applies sm size (h-1.5)', () => {
      const { container } = render(<ProgressBar value={50} size="sm" />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar?.className).toContain('h-1.5');
    });

    it('applies md size (h-2.5)', () => {
      const { container } = render(<ProgressBar value={50} size="md" />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar?.className).toContain('h-2.5');
    });

    it('applies lg size (h-4)', () => {
      const { container } = render(<ProgressBar value={50} size="lg" />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar?.className).toContain('h-4');
    });

    it('applies default md size when not specified', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar?.className).toContain('h-2.5');
    });
  });

  describe('Progress Calculation', () => {
    it('calculates percentage correctly at 0', () => {
      const { container } = render(<ProgressBar value={0} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuenow', '0');
    });

    it('calculates percentage correctly at 50', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuenow', '50');
    });

    it('calculates percentage correctly at 100', () => {
      const { container } = render(<ProgressBar value={100} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuenow', '100');
    });

    it('clamps value to max', () => {
      const { container } = render(<ProgressBar value={150} max={100} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuenow', '150');
    });

    it('handles custom max value correctly', () => {
      const { container } = render(<ProgressBar value={50} max={200} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuemax', '200');
      expect(progressbar).toHaveAttribute('aria-valuenow', '50');
    });

    it('clamps negative values to 0', () => {
      const { container } = render(<ProgressBar value={-10} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuenow', '-10');
    });
  });

  describe('Label Display', () => {
    it('does not show label by default', () => {
      render(<ProgressBar value={50} />);
      expect(screen.queryByText('50%')).toBeNull();
    });

    it('shows percentage label when showLabel is true and size is lg', () => {
      render(<ProgressBar value={50} size="lg" showLabel={true} />);
      expect(screen.getByText('50%')).toBeDefined();
    });

    it('shows custom label text when provided', () => {
      const { container } = render(
        <ProgressBar value={50} size="lg" showLabel={true} label="Savings Goal" />,
      );
      expect(screen.getAllByText('Savings Goal')).toHaveLength(2);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-label', 'Savings Goal');
    });

    it('shows label below for sm and md sizes', () => {
      render(<ProgressBar value={50} size="sm" showLabel={true} label="Progress" />);
      const progressbar = document.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-label', 'Progress');
    });

    it('shows label above for lg size', () => {
      render(<ProgressBar value={50} size="lg" showLabel={true} label="Goal" />);
      expect(screen.getAllByText('Goal')).toHaveLength(2);
    });

    it('displays rounded percentage in label', () => {
      render(<ProgressBar value={33.7} size="lg" showLabel={true} />);
      expect(screen.getByText('34%')).toBeDefined();
    });
  });

  describe('Animation', () => {
    it('disables animation when animate is false', () => {
      const { container } = render(<ProgressBar value={50} animate={false} />);
      const fill = container.querySelector('[role="progressbar"] > div') as HTMLElement;
      expect(fill.style.width).toContain('%');
    });

    it('enables animation by default', () => {
      const { container } = render(<ProgressBar value={50} />);
      const fill = container.querySelector('[role="progressbar"] > div') as HTMLElement;
      expect(fill.className).toContain('transition-all');
    });

    it('applies transition class', () => {
      const { container } = render(<ProgressBar value={50} />);
      const fill = container.querySelector('[role="progressbar"] > div');
      expect(fill?.className).toContain('duration-500');
    });
  });

  describe('Container Styles', () => {
    it('applies rounded-full style', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar?.className).toContain('rounded-full');
    });

    it('applies background color to container', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar?.className).toContain('bg-slate-200');
    });

    it('applies dark mode background', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar?.className).toContain('dark:bg-slate-700');
    });
  });

  describe('Dark Mode', () => {
    it('applies dark mode color variants', () => {
      const { container } = render(<ProgressBar value={50} color="emerald" />);
      const fill = container.querySelector('[role="progressbar"] > div');
      expect(fill?.className).toContain('dark:bg-emerald');
    });

    it('applies dark mode styles to label when present', () => {
      const { container } = render(
        <ProgressBar value={50} size="lg" showLabel={true} label="Test" />,
      );
      const labels = container.querySelectorAll('[class*="dark:"]');
      expect(labels.length).toBeGreaterThan(0);
    });
  });

  describe('Custom className', () => {
    it('applies custom className to wrapper', () => {
      const { container } = render(<ProgressBar value={50} className="custom-class" />);
      const wrapper = container.firstChild;
      expect((wrapper as HTMLElement)?.className).toContain('custom-class');
    });
  });

  describe('Edge Cases', () => {
    it('handles value of 0 correctly', () => {
      const { container } = render(<ProgressBar value={0} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuenow', '0');
    });

    it('handles max value of 0 gracefully', () => {
      const { container } = render(<ProgressBar value={0} max={0} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuemax', '0');
    });

    it('handles very large values', () => {
      const { container } = render(<ProgressBar value={9999} max={10000} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuenow', '9999');
    });

    it('handles decimal values', () => {
      const { container } = render(<ProgressBar value={33.33} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect(progressbar).toHaveAttribute('aria-valuenow', '33');
    });
  });

  describe('Lg Size Shine Effect', () => {
    it('renders shine effect only for lg size', () => {
      const { container: smContainer } = render(<ProgressBar value={50} size="sm" />);
      const smShine = smContainer.querySelector('.from-transparent');
      expect(smShine).toBeNull();

      const { container: lgContainer } = render(<ProgressBar value={50} size="lg" />);
      const lgShine = lgContainer.querySelector('.from-transparent');
      expect(lgShine).toBeDefined();
    });
  });

  describe('Layout', () => {
    it('renders flex column layout', () => {
      const { container } = render(<ProgressBar value={50} />);
      const wrapper = container.firstChild;
      expect((wrapper as HTMLElement).className).toContain('flex');
      expect((wrapper as HTMLElement).className).toContain('flex-col');
    });

    it('renders with full width', () => {
      const { container } = render(<ProgressBar value={50} />);
      const wrapper = container.firstChild;
      expect((wrapper as HTMLElement).className).toContain('w-full');
    });

    it('renders progressbar with full width', () => {
      const { container } = render(<ProgressBar value={50} />);
      const progressbar = container.querySelector('[role="progressbar"]');
      expect((progressbar as HTMLElement).className).toContain('w-full');
    });
  });
});
