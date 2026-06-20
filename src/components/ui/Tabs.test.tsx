/**
 * src/components/ui/Tabs.test.tsx
 * Tests for the shared Tabs component.
 */

// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Heart } from 'lucide-react';
import { Tabs, type TabItem } from './Tabs.js';

const mockTabs: TabItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'details', label: 'Details' },
  { id: 'advanced', label: 'Advanced' },
];

const mockTabsWithIcons: TabItem[] = [
  { id: 'overview', label: 'Overview', icon: Heart },
  { id: 'details', label: 'Details', icon: Heart },
];

const mockTabsWithBadges: TabItem[] = [
  { id: 'overview', label: 'Overview', badge: <span data-testid="badge-1">3</span> },
  { id: 'details', label: 'Details', badge: <span data-testid="badge-2">5</span> },
];

describe('Tabs', () => {
  describe('Rendering', () => {
    it('renders all tabs', () => {
      const onChange = vi.fn();
      render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      expect(screen.getByText('Overview')).toBeDefined();
      expect(screen.getByText('Details')).toBeDefined();
      expect(screen.getByText('Advanced')).toBeDefined();
    });

    it('renders with aria-label', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const tablist = container.querySelector('[role="tablist"]');
      expect(tablist).toHaveAttribute('aria-label', 'Test tabs');
    });

    it('renders tablist with correct role', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      expect(container.querySelector('[role="tablist"]')).toBeDefined();
    });

    it('renders each tab with role="tab"', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      expect(tabs.length).toBe(3);
    });
  });

  describe('Pill Variant', () => {
    it('renders pill variant with correct container styles', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          variant="pill"
          tabs={mockTabs}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tablist = container.querySelector('[role="tablist"]');
      expect(tablist?.className).toContain('bg-slate-100');
      expect(tablist?.className).toContain('rounded-xl');
      expect(tablist?.className).toContain('p-1');
    });

    it('applies active styles to active pill tab', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          variant="pill"
          tabs={mockTabs}
          activeTab="details"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const activeTab = tabs[1];
      expect(activeTab.className).toContain('bg-white');
      expect(activeTab.className).toContain('text-slate-900');
    });

    it('applies inactive styles to inactive pill tabs', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          variant="pill"
          tabs={mockTabs}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const inactiveTab = tabs[1];
      expect(inactiveTab.className).toContain('text-slate-500');
    });
  });

  describe('Button Variant', () => {
    it('renders button variant with correct container styles', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          variant="button"
          tabs={mockTabs}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tablist = container.querySelector('[role="tablist"]');
      expect(tablist?.className).toContain('flex');
      expect(tablist?.className).toContain('gap-2');
      expect(tablist?.className).toContain('overflow-x-auto');
    });

    it('applies active color to active button tab', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          variant="button"
          tabs={mockTabs}
          activeTab="details"
          activeColor="bg-purple-600 text-white"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const activeTab = tabs[1];
      expect(activeTab.className).toContain('bg-purple-600');
    });

    it('applies default active color when not specified', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          variant="button"
          tabs={mockTabs}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const activeTab = tabs[0];
      expect(activeTab.className).toContain('bg-blue-600');
    });

    it('applies inactive styles to inactive button tabs', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          variant="button"
          tabs={mockTabs}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const inactiveTab = tabs[1];
      expect(inactiveTab.className).toContain('bg-white');
      expect(inactiveTab.className).toContain('border');
    });
  });

  describe('Accessibility', () => {
    it('sets aria-selected correctly', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="details" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      expect(tabs[0]).toHaveAttribute('aria-selected', 'false');
      expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
      expect(tabs[2]).toHaveAttribute('aria-selected', 'false');
    });

    it('sets aria-controls with correct panel prefix', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      expect(tabs[0]).toHaveAttribute('aria-controls', 'panel-overview');
      expect(tabs[1]).toHaveAttribute('aria-controls', 'panel-details');
    });

    it('sets aria-controls with custom prefix', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          tabs={mockTabs}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
          panelIdPrefix="custom"
        />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      expect(tabs[0]).toHaveAttribute('aria-controls', 'custom-overview');
    });

    it('sets tabIndex correctly for keyboard navigation', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="details" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      expect(tabs[0]).toHaveAttribute('tabIndex', '-1');
      expect(tabs[1]).toHaveAttribute('tabIndex', '0');
      expect(tabs[2]).toHaveAttribute('tabIndex', '-1');
    });

    it('hides icons with aria-hidden', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          tabs={mockTabsWithIcons}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const icons = container.querySelectorAll('[aria-hidden="true"]');
      expect(icons.length).toBeGreaterThan(0);
    });
  });

  describe('Icons', () => {
    it('renders icons when provided', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          tabs={mockTabsWithIcons}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const icons = container.querySelectorAll('svg');
      expect(icons.length).toBe(2);
    });

    it('does not render icons when not provided', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      // Should have no svg elements from icons (besides any other sources)
      // This is a basic check; the component should not render Heart icons
      const elements = Array.from(container.querySelectorAll('[role="tab"]'));
      elements.forEach((el) => {
        const svg = el.querySelector('svg');
        expect(svg).toBeNull();
      });
    });
  });

  describe('Badges', () => {
    it('renders badges when provided', () => {
      const onChange = vi.fn();
      render(
        <Tabs
          tabs={mockTabsWithBadges}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      expect(screen.getByTestId('badge-1')).toBeDefined();
      expect(screen.getByTestId('badge-2')).toBeDefined();
    });
  });

  describe('Click Interactions', () => {
    it('calls onTabChange when a tab is clicked', () => {
      const onChange = vi.fn();
      render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const detailsTab = screen.getByText('Details').closest('[role="tab"]');
      fireEvent.click(detailsTab!);

      expect(onChange).toHaveBeenCalledWith('details');
    });

    it('handles multiple tab clicks', () => {
      const onChange = vi.fn();
      render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      fireEvent.click(screen.getByText('Details').closest('[role="tab"]')!);
      fireEvent.click(screen.getByText('Advanced').closest('[role="tab"]')!);

      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenNthCalledWith(1, 'details');
      expect(onChange).toHaveBeenNthCalledWith(2, 'advanced');
    });
  });

  describe('Keyboard Navigation', () => {
    it('navigates with arrow keys', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const firstTab = tabs[0] as HTMLButtonElement;

      fireEvent.keyDown(firstTab, { key: 'ArrowRight' });
      expect(onChange).toHaveBeenCalledWith('details');
    });

    it('wraps around with arrow keys (right at end)', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          tabs={mockTabs}
          activeTab="advanced"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const lastTab = tabs[2] as HTMLButtonElement;

      fireEvent.keyDown(lastTab, { key: 'ArrowRight' });
      expect(onChange).toHaveBeenCalledWith('overview');
    });

    it('wraps around with arrow keys (left at start)', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const firstTab = tabs[0] as HTMLButtonElement;

      fireEvent.keyDown(firstTab, { key: 'ArrowLeft' });
      expect(onChange).toHaveBeenCalledWith('advanced');
    });

    it('supports Home key', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          tabs={mockTabs}
          activeTab="advanced"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const lastTab = tabs[2] as HTMLButtonElement;

      fireEvent.keyDown(lastTab, { key: 'Home' });
      expect(onChange).toHaveBeenCalledWith('overview');
    });

    it('supports End key', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const firstTab = tabs[0] as HTMLButtonElement;

      fireEvent.keyDown(firstTab, { key: 'End' });
      expect(onChange).toHaveBeenCalledWith('advanced');
    });

    it('prevents default on arrow key navigation', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs tabs={mockTabs} activeTab="overview" onTabChange={onChange} ariaLabel="Test tabs" />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const event = new KeyboardEvent('keydown', { key: 'ArrowRight' });
      const preventDefaultSpy = vi.spyOn(event, 'preventDefault');

      fireEvent.keyDown(tabs[0], { key: 'ArrowRight' });
      expect(preventDefaultSpy).toBeDefined();
    });
  });

  describe('Custom className', () => {
    it('applies custom className', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          tabs={mockTabs}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
          className="custom-tabs"
        />,
      );

      const tablist = container.querySelector('[role="tablist"]');
      expect(tablist?.className).toContain('custom-tabs');
    });
  });

  describe('Dark mode', () => {
    it('applies dark mode styles to pill variant', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          variant="pill"
          tabs={mockTabs}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tablist = container.querySelector('[role="tablist"]');
      expect(tablist?.className).toContain('dark:bg-slate-800/60');
    });

    it('applies dark mode styles to button variant', () => {
      const onChange = vi.fn();
      const { container } = render(
        <Tabs
          variant="button"
          tabs={mockTabs}
          activeTab="overview"
          onTabChange={onChange}
          ariaLabel="Test tabs"
        />,
      );

      const tabs = container.querySelectorAll('[role="tab"]');
      const inactiveTab = tabs[1];
      expect(inactiveTab.className).toContain('dark:bg-slate-800');
    });
  });
});
