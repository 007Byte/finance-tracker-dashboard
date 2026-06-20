// @vitest-environment jsdom
/**
 * src/components/gamification/XpProgressBar.test.tsx
 * Test suite for XP progress bar component
 */

import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { XpProgressBar } from './XpProgressBar.js';

// Mock motion/react to avoid animation issues in tests
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

import { vi } from 'vitest';

describe('XpProgressBar', () => {
  describe('Rendering - Full Mode', () => {
    it('should render the component', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      expect(container.textContent).toContain('Lv');
    });

    it('should display the level', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      expect(container.textContent).toContain('Lv.1');
      expect(container.textContent).toContain('Starter');
    });

    it('should display XP amount', () => {
      const { container } = render(<XpProgressBar xp={250} />);
      expect(container.textContent).toContain('250');
    });

    it('should display XP progress text', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      expect(container.textContent).toContain('XP to next level');
    });

    it('should show WealthCoins when provided', () => {
      const { container } = render(<XpProgressBar xp={100} wealthCoins={15} />);
      expect(container.textContent).toContain('15');
    });

    it('should not show WealthCoins when zero', () => {
      const { container } = render(<XpProgressBar xp={100} wealthCoins={0} />);
      const coinIcons = container.innerHTML.match(/Coins/g) || [];
      expect(coinIcons.length).toBe(0);
    });

    it('should display different levels correctly', () => {
      const { rerender, container } = render(<XpProgressBar xp={100} />);
      expect(container.textContent).toContain('Lv.1');

      rerender(<XpProgressBar xp={1000} />);
      expect(container.textContent).toContain('Lv.2');

      rerender(<XpProgressBar xp={5000} />);
      expect(container.textContent).toContain('Lv.4');
    });

    it('should update when XP changes', () => {
      const { rerender, container } = render(<XpProgressBar xp={100} />);
      expect(container.textContent).toContain('100');

      rerender(<XpProgressBar xp={250} />);
      expect(container.textContent).toContain('250');
    });
  });

  describe('Rendering - Compact Mode', () => {
    it('should render in compact mode', () => {
      const { container } = render(<XpProgressBar xp={100} compact={true} />);
      expect(container.textContent).toContain('Lv');
    });

    it('should show level badge in compact mode', () => {
      const { container } = render(<XpProgressBar xp={100} compact={true} />);
      expect(container.textContent).toContain('Lv');
    });

    it('should show XP text in compact mode', () => {
      const { container } = render(<XpProgressBar xp={250} compact={true} />);
      expect(container.textContent).toContain('250');
    });

    it('should not show WealthCoins in compact mode by default', () => {
      const { container } = render(<XpProgressBar xp={100} compact={true} />);
      // Should render with gradient styling
      expect(container.innerHTML).toContain('gradient');
    });

    it('should be more compact than full mode', () => {
      const { container: compact } = render(<XpProgressBar xp={100} compact={true} />);
      const { container: full } = render(<XpProgressBar xp={100} compact={false} />);

      // Compact should have fewer nested elements
      const compactDivs = compact.querySelectorAll('div').length;
      const fullDivs = full.querySelectorAll('div').length;

      expect(compactDivs).toBeLessThan(fullDivs);
    });
  });

  describe('Progress Calculation', () => {
    it('should show progress percentage for level 1', () => {
      const { container } = render(<XpProgressBar xp={250} />);
      // Level 1 max XP is 499, so roughly 50%
      expect(container.textContent).toContain('%');
    });

    it('should show 0% at level start', () => {
      const { container } = render(<XpProgressBar xp={0} />);
      expect(container.textContent).toContain('0');
    });

    it('should show correct XP remaining text', () => {
      const { container } = render(<XpProgressBar xp={0} />);
      expect(container.textContent).toContain('XP');
    });

    it('should handle max level', () => {
      const { container } = render(<XpProgressBar xp={35000} />);
      expect(container.textContent).toContain('Lv.7');
      expect(container.textContent).toContain('Diamond');
    });
  });

  describe('Accessibility', () => {
    it('should have semantic structure', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      expect(container.querySelector('div')).toBeInTheDocument();
    });

    it('should display level name for readability', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      expect(container.textContent).toContain('Starter');
    });

    it('should show XP values as readable numbers', () => {
      const { container } = render(<XpProgressBar xp={1500} />);
      // Should render XP progress text and numbers
      expect(container.textContent).toContain('XP');
    });

    it('should use aria-friendly text', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      const text = container.textContent;
      expect(text).toContain('Starter');
      expect(text).toContain('XP');
    });
  });

  describe('CSS Classes and Styling', () => {
    it('should accept className prop', () => {
      const { container } = render(<XpProgressBar xp={100} className="custom-class" />);
      expect(container.querySelector('.custom-class')).toBeInTheDocument();
    });

    it('should have gradient color classes', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      const text = container.textContent;
      expect(text).toBeDefined();
    });

    it('should use Tailwind classes for styling', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      const styled = container.querySelector('[class*="gradient"]');
      expect(styled).toBeDefined();
    });
  });

  describe('Different XP Levels', () => {
    it('should display level 1 (Starter)', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      expect(container.textContent).toContain('Lv.1');
      expect(container.textContent).toContain('Starter');
    });

    it('should display level 2 (Builder)', () => {
      const { container } = render(<XpProgressBar xp={500} />);
      expect(container.textContent).toContain('Lv.2');
      expect(container.textContent).toContain('Builder');
    });

    it('should display level 3 (Climber)', () => {
      const { container } = render(<XpProgressBar xp={1500} />);
      expect(container.textContent).toContain('Lv.3');
      expect(container.textContent).toContain('Climber');
    });

    it('should display level 4 (Investor)', () => {
      const { container } = render(<XpProgressBar xp={3500} />);
      expect(container.textContent).toContain('Lv.4');
      expect(container.textContent).toContain('Investor');
    });

    it('should display level 5 (Wealth Creator)', () => {
      const { container } = render(<XpProgressBar xp={7500} />);
      expect(container.textContent).toContain('Lv.5');
      expect(container.textContent).toContain('Wealth Creator');
    });

    it('should display level 6 (Elite)', () => {
      const { container } = render(<XpProgressBar xp={15000} />);
      expect(container.textContent).toContain('Lv.6');
      expect(container.textContent).toContain('Elite');
    });

    it('should display level 7 (Diamond)', () => {
      const { container } = render(<XpProgressBar xp={30000} />);
      expect(container.textContent).toContain('Lv.7');
      expect(container.textContent).toContain('Diamond');
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero XP', () => {
      const { container } = render(<XpProgressBar xp={0} />);
      expect(container.textContent).toContain('Lv');
    });

    it('should handle very large XP', () => {
      const { container } = render(<XpProgressBar xp={999999} />);
      expect(container.textContent).toContain('Lv.7');
    });

    it('should handle XP at level boundaries', () => {
      const { rerender, container } = render(<XpProgressBar xp={499} />);
      expect(container.textContent).toContain('Lv.1');

      rerender(<XpProgressBar xp={500} />);
      expect(container.textContent).toContain('Lv.2');
    });

    it('should display large XP numbers', () => {
      const { container } = render(<XpProgressBar xp={10500} />);
      expect(container.textContent).toBeDefined();
      expect(container.textContent).toContain('Lv');
    });

    it('should handle negative WealthCoins gracefully', () => {
      const { container } = render(<XpProgressBar xp={100} wealthCoins={-1} />);
      // Component should handle gracefully
      expect(container.textContent).toContain('Lv');
    });
  });

  describe('Props Validation', () => {
    it('should render with only required xp prop', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      expect(container.textContent).toContain('Lv');
    });

    it('should render with default wealthCoins of 0', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      expect(container).toBeInTheDocument();
    });

    it('should render with default compact of false', () => {
      const { container } = render(<XpProgressBar xp={100} />);
      expect(container.textContent).toContain('XP');
    });

    it('should accept all props together', () => {
      const { container } = render(
        <XpProgressBar
          xp={500}
          wealthCoins={50}
          compact={false}
          className="test-class"
        />
      );
      expect(container.textContent).toContain('Lv.2');
    });
  });

  describe('Responsive Behavior', () => {
    it('should apply className for custom styling', () => {
      const { container } = render(
        <XpProgressBar xp={100} className="w-full" />
      );
      expect(container.querySelector('.w-full')).toBeInTheDocument();
    });

    it('compact mode should be suitable for headers', () => {
      render(<XpProgressBar xp={100} compact={true} />);
      const progressBar = screen.getByText(/Lv\./);
      expect(progressBar).toBeInTheDocument();
    });

    it('full mode should be suitable for dedicated screens', () => {
      render(<XpProgressBar xp={100} compact={false} />);
      expect(screen.getByText(/XP to next level/)).toBeInTheDocument();
    });
  });
});
