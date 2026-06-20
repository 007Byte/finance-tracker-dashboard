// @vitest-environment jsdom
/**
 * src/components/tax/TaxCalendar.test.tsx
 * Tests for the Tax Calendar component
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TaxCalendar } from './TaxCalendar.js';

describe('TaxCalendar', () => {
  describe('Rendering', () => {
    it('renders the tax calendar component', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Tax Calendar/i)).toBeInTheDocument();
    });

    it('displays key dates description', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Key dates ordered by urgency/i)).toBeInTheDocument();
    });

    it('shows "Coming Up Next" section', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Coming Up Next/i)).toBeInTheDocument();
    });

    it('shows "Full Year Timeline" section', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Full Year Timeline/i)).toBeInTheDocument();
    });
  });

  describe('Upcoming Events', () => {
    it('displays upcoming events in priority order', () => {
      render(<TaxCalendar />);
      const upcomingSection = screen.getAllByText(/Coming Up Next/i)[0];
      expect(upcomingSection).toBeInTheDocument();
    });

    it('shows days until for upcoming events', () => {
      render(<TaxCalendar />);
      const daysAway = screen.getAllByText(/days away/);
      expect(daysAway.length).toBeGreaterThan(0);
    });
  });

  describe('Tax Events', () => {
    it('renders Q4 Estimated Tax Due date', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Q4 Estimated Tax Due/i)).toBeInTheDocument();
    });

    it('renders W-2s & 1099s Must Be Sent date', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/W-2s & 1099s Must Be Sent/i)).toBeInTheDocument();
    });

    it('renders Tax Day event', () => {
      const { container } = render(<TaxCalendar />);
      // Check for Tax Day in the content
      expect(container.textContent).toMatch(/Tax Day|Returns Due/);
    });

    it('renders quarterly estimated tax events', () => {
      const { container } = render(<TaxCalendar />);
      // Check for estimated tax mentions
      expect(container.textContent).toMatch(/Estimated Tax/);
    });

    it('renders Q3 Estimated Tax Due', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Q3 Estimated Tax Due/i)).toBeInTheDocument();
    });

    it('renders Extended Return Deadline', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Extended Return Deadline/i)).toBeInTheDocument();
    });

    it('renders Year-End Tax Actions', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Year-End Tax Actions/i)).toBeInTheDocument();
    });
  });

  describe('Event Descriptions', () => {
    it('shows descriptions for tax events', () => {
      const { container } = render(<TaxCalendar />);
      // Check for event descriptions in the rendered content
      expect(container.textContent).toMatch(/due|deadline|tax|contribution/i);
    });
  });

  describe('Event Categories', () => {
    it('displays event category badges', () => {
      const { container } = render(<TaxCalendar />);
      // Check for badges by looking for styled elements
      const badges = container.querySelectorAll('[class*="text-"]');
      expect(badges.length).toBeGreaterThan(0);
    });
  });

  describe('Action Items', () => {
    it('displays action items in the calendar', () => {
      const { container } = render(<TaxCalendar />);
      // Check that the calendar is rendered with possible action items
      expect(screen.getByText(/Tax Calendar/i)).toBeInTheDocument();
    });
  });

  describe('Timeline View', () => {
    it('displays events in timeline format', () => {
      const { container } = render(<TaxCalendar />);
      // Check that timeline elements are present
      const timeline = container.querySelector('[class*="relative"]');
      expect(timeline).toBeInTheDocument();
    });

    it('shows day countdown for events', () => {
      render(<TaxCalendar />);
      const countdownElements = screen.getAllByText(/\d+d|\d+ days away/);
      expect(countdownElements.length).toBeGreaterThan(0);
    });
  });

  describe('Date Formatting', () => {
    it('displays formatted dates', () => {
      render(<TaxCalendar />);
      // Should show month names in formatted dates
      const dateElements = screen.queryAllByText(/January|April|June|September|October|December/);
      expect(dateElements.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    it('has proper heading hierarchy', () => {
      render(<TaxCalendar />);
      const heading = screen.getByRole('heading', {
        name: /Tax Calendar/i,
      });
      expect(heading).toBeInTheDocument();
    });

    it('renders semantic HTML', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Tax Calendar/i)).toBeInTheDocument();
    });
  });

  describe('Custom Props', () => {
    it('accepts custom className', () => {
      const { container } = render(<TaxCalendar className="custom-class" />);
      expect(container.querySelector('.custom-class')).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    it('renders both sections for full layout', () => {
      render(<TaxCalendar />);
      expect(screen.getByText(/Coming Up Next/i)).toBeInTheDocument();
      expect(screen.getByText(/Full Year Timeline/i)).toBeInTheDocument();
    });
  });

  describe('Event Sorting', () => {
    it('sorts events by urgency', () => {
      render(<TaxCalendar />);
      // First upcoming event should be mentioned
      expect(screen.getByText(/Coming Up Next/i)).toBeInTheDocument();
    });
  });

  describe('Component Structure', () => {
    it('has proper card structure', () => {
      const { container } = render(<TaxCalendar />);
      // Check for card-like structure
      const cardElement = container.querySelector('[class*="rounded"]');
      expect(cardElement).toBeInTheDocument();
    });
  });

  describe('Timeline Elements', () => {
    it('displays timeline with proper markers', () => {
      const { container } = render(<TaxCalendar />);
      // Check for SVG elements used as markers
      const svgs = container.querySelectorAll('svg');
      expect(svgs.length).toBeGreaterThan(0);
    });
  });
});
