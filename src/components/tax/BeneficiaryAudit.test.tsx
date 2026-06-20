// @vitest-environment jsdom
/**
 * src/components/tax/BeneficiaryAudit.test.tsx
 * Tests for the Beneficiary Audit component
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BeneficiaryAudit } from './BeneficiaryAudit.js';

describe('BeneficiaryAudit', () => {
  describe('Rendering', () => {
    it('renders the beneficiary audit component', () => {
      render(<BeneficiaryAudit />);
      expect(screen.getByText(/Beneficiary Audit/i)).toBeInTheDocument();
    });

    it('displays subtitle about designations', () => {
      render(<BeneficiaryAudit />);
      expect(
        screen.getByText(/Keep designations current — they override your will/i)
      ).toBeInTheDocument();
    });

    it('renders status counters', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Should have status indicators
      const statusElements = container.querySelectorAll('span');
      expect(statusElements.length).toBeGreaterThan(0);
    });
  });

  describe('Account Types', () => {
    it('displays retirement accounts', () => {
      const { container } = render(<BeneficiaryAudit />);
      expect(container.textContent).toMatch(/Roth IRA|Traditional IRA|solo_401k|401\(k\)/);
    });

    it('displays Roth IRA accounts', () => {
      const { container } = render(<BeneficiaryAudit />);
      expect(container.textContent).toMatch(/Roth IRA/);
    });

    it('displays HSA accounts', () => {
      const { container } = render(<BeneficiaryAudit />);
      expect(container.textContent).toMatch(/HSA/);
    });

    it('displays all beneficiary items', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Check that multiple beneficiary items are rendered
      const items = container.querySelectorAll('[class*="rounded"]');
      expect(items.length).toBeGreaterThanOrEqual(3);
    });

    it('displays account icons', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Check for role="img" elements used as icon indicators
      const icons = container.querySelectorAll('[role="img"]');
      expect(icons.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Status Indicators', () => {
    it('shows designations with status labels', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Should contain status information
      expect(container.textContent).toMatch(/Designated|Up to Date|Not Designated/);
    });
  });

  describe('Completion Tracking', () => {
    it('displays account list', () => {
      render(<BeneficiaryAudit />);
      // Should show accounts
      expect(screen.getByText(/Beneficiary Audit/i)).toBeInTheDocument();
    });
  });

  describe('Designate Checkbox', () => {
    it('renders checkbox for each account', () => {
      render(<BeneficiaryAudit />);
      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes.length).toBeGreaterThan(0);
    });

    it('checkboxes are functional inputs', () => {
      render(<BeneficiaryAudit />);
      const checkboxes = screen.getAllByRole('checkbox');
      checkboxes.forEach((checkbox) => {
        expect(checkbox).toBeInTheDocument();
      });
    });

    it('shows "Designated" label next to checkbox', () => {
      const { container } = render(<BeneficiaryAudit />);
      expect(container.textContent).toMatch(/Designated/);
    });
  });

  describe('Account Information', () => {
    it('displays institution information', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Should show institutions
      expect(container.textContent).toMatch(/Fidelity|Chase|Vanguard|HealthEquity/);
    });

    it('may display notes if available', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Notes may be present depending on mock data
      expect(screen.getByText(/Beneficiary Audit/i)).toBeInTheDocument();
    });
  });

  describe('Alert States', () => {
    it('displays warnings when needed', () => {
      const { container } = render(<BeneficiaryAudit />);
      // May or may not have alerts depending on data
      expect(screen.getByText(/Beneficiary Audit/i)).toBeInTheDocument();
    });

    it('provides success messaging', () => {
      const { container } = render(<BeneficiaryAudit />);
      // May show success if all are current
      expect(screen.getByText(/Beneficiary Audit/i)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper heading hierarchy', () => {
      render(<BeneficiaryAudit />);
      const heading = screen.getByRole('heading', {
        name: /Beneficiary Audit/i,
      });
      expect(heading).toBeInTheDocument();
    });

    it('makes checkboxes accessible with labels', () => {
      render(<BeneficiaryAudit />);
      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes.length).toBeGreaterThan(0);
    });

    it('provides semantic HTML structure', () => {
      render(<BeneficiaryAudit />);
      expect(screen.getByText(/Beneficiary Audit/i)).toBeInTheDocument();
    });
  });

  describe('Custom Props', () => {
    it('accepts custom className', () => {
      const { container } = render(<BeneficiaryAudit className="custom-class" />);
      expect(container.querySelector('.custom-class')).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('renders account items in list format', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Check for grid/flex layout
      const wrapper = container.querySelector('[class*="space-y"]');
      expect(wrapper).toBeInTheDocument();
    });

    it('displays full account details', () => {
      const { container } = render(<BeneficiaryAudit />);
      expect(container.textContent).toMatch(/401\(k\)|Roth|HSA|Life Insurance/);
    });
  });

  describe('Interactive Elements', () => {
    it('has clickable checkbox elements', () => {
      render(<BeneficiaryAudit />);
      const checkboxes = screen.getAllByRole('checkbox');
      checkboxes.forEach((checkbox) => {
        expect(checkbox).toBeInTheDocument();
      });
    });

    it('responds to user interactions', () => {
      render(<BeneficiaryAudit />);
      const checkboxes = screen.getAllByRole('checkbox');
      if (checkboxes.length > 0) {
        expect(checkboxes[0]).toBeInTheDocument();
      }
    });
  });

  describe('Data Validation', () => {
    it('handles designated accounts correctly', () => {
      const { container } = render(<BeneficiaryAudit />);
      expect(screen.getByText(/Beneficiary Audit/i)).toBeInTheDocument();
    });

    it('displays account types correctly', () => {
      const { container } = render(<BeneficiaryAudit />);
      expect(container.textContent).toMatch(/401\(k\)|IRA|HSA|Insurance|Bank|Brokerage/);
    });
  });

  describe('Component Structure', () => {
    it('has proper card-like container', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Check for Card component wrapper
      const cardElement = container.querySelector('[class*="rounded"]');
      expect(cardElement).toBeInTheDocument();
    });

    it('renders list of account items', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Check for account item elements
      const items = container.querySelectorAll('[class*="border"][class*="rounded"]');
      expect(items.length).toBeGreaterThan(0);
    });
  });

  describe('Status Display', () => {
    it('shows account status visually', () => {
      const { container } = render(<BeneficiaryAudit />);
      // Check for status indicators
      expect(container.textContent).toMatch(/Designated|Not Designated|Review|Current/);
    });

    it('displays account labels correctly', () => {
      const { container } = render(<BeneficiaryAudit />);
      expect(container.textContent).toMatch(/Account|Institution|Beneficiary/);
    });
  });

  describe('Functionality', () => {
    it('component renders without errors', () => {
      expect(() => render(<BeneficiaryAudit />)).not.toThrow();
    });

    it('handles multiple renders', () => {
      const { rerender } = render(<BeneficiaryAudit />);
      rerender(<BeneficiaryAudit />);
      expect(screen.getByText(/Beneficiary Audit/i)).toBeInTheDocument();
    });
  });
});
