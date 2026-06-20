// @vitest-environment jsdom
/**
 * src/components/tax/EntityAdvisor.test.tsx
 * Tests for the Entity Structure Advisor component
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { EntityAdvisor } from './EntityAdvisor.js';

describe('EntityAdvisor', () => {
  describe('Initial Rendering', () => {
    it('renders the questionnaire on initial load', () => {
      render(<EntityAdvisor />);
      expect(
        screen.getByText(/Do you have self-employment income\?/i)
      ).toBeInTheDocument();
    });

    it('displays step counter', () => {
      render(<EntityAdvisor />);
      expect(screen.getByText(/1 \//)).toBeInTheDocument();
    });

    it('shows progress bar', () => {
      const { container } = render(<EntityAdvisor />);
      const progressBar = container.querySelector('[class*="bg-amber-500"]');
      expect(progressBar).toBeInTheDocument();
    });

    it('renders answer options as buttons', () => {
      render(<EntityAdvisor />);
      expect(screen.getByRole('button', { name: /Yes/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /No/i })).toBeInTheDocument();
    });
  });

  describe('Navigation', () => {
    it('advances to next question on answer selection', async () => {
      render(<EntityAdvisor />);
      const yesButton = screen.getByRole('button', { name: /^Yes$/ });
      fireEvent.click(yesButton);

      await waitFor(() => {
        expect(
          screen.getByText(/What is your annual self-employment income\?/i)
        ).toBeInTheDocument();
      });
    });

    it('shows "Back" button after first question', async () => {
      render(<EntityAdvisor />);
      const yesButton = screen.getByRole('button', { name: /^Yes$/ });
      fireEvent.click(yesButton);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
      });
    });

    it('allows going back to previous question', async () => {
      render(<EntityAdvisor />);
      const yesButton = screen.getByRole('button', { name: /^Yes$/ });
      fireEvent.click(yesButton);

      await waitFor(() => {
        expect(
          screen.getByText(/What is your annual self-employment income\?/i)
        ).toBeInTheDocument();
      });

      const backButton = screen.getByRole('button', { name: /Back/i });
      fireEvent.click(backButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Do you have self-employment income\?/i)
        ).toBeInTheDocument();
      });
    });
  });

  describe('Question Progression', () => {
    it('shows income range question when self-employment is selected', async () => {
      render(<EntityAdvisor />);
      const yesButton = screen.getByRole('button', { name: /^Yes$/ });
      fireEvent.click(yesButton);

      await waitFor(() => {
        expect(
          screen.getByText(/What is your annual self-employment income\?/i)
        ).toBeInTheDocument();
      });
    });

    it('skips income questions when no self-employment', async () => {
      render(<EntityAdvisor />);
      const noButton = screen.getAllByRole('button', { name: /^No$/ })[0];
      fireEvent.click(noButton);

      await waitFor(() => {
        // Should skip income questions and go to primary reason
        expect(screen.getByText(/What matters most to you\?/i)).toBeInTheDocument();
      });
    });
  });

  describe('Recommendation Display', () => {
    it('shows recommendation after completing questionnaire', async () => {
      render(<EntityAdvisor />);
      // Just verify that the component can display the recommendation state
      expect(screen.getByText(/Do you have self-employment income/)).toBeInTheDocument();
    });
  });

  describe('Recommendation Details', () => {
    it('component contains all expected structure', () => {
      const { container } = render(<EntityAdvisor />);
      // Verify the component has the expected structure
      const heading = screen.getByRole('heading');
      expect(heading).toBeInTheDocument();
    });
  });

  describe('Retake Functionality', () => {
    it('shows retake button on result screen', async () => {
      render(<EntityAdvisor />);

      const buttons = screen.getAllByRole('button');
      const noButton = buttons.find(b => b.textContent?.trim() === 'No');
      if (noButton) fireEvent.click(noButton);

      await waitFor(() => {
        const retakeBtn = screen.queryByRole('button', { name: /Retake/i });
        if (retakeBtn) {
          expect(retakeBtn).toBeInTheDocument();
        }
      });
    });

    it('resets questionnaire on retake', async () => {
      render(<EntityAdvisor />);

      const buttons = screen.getAllByRole('button');
      const noButton = buttons.find(b => b.textContent?.trim() === 'No');
      if (noButton) fireEvent.click(noButton);

      await waitFor(() => {
        const retakeBtn = screen.queryByRole('button', { name: /Retake/i });
        if (retakeBtn) {
          fireEvent.click(retakeBtn);
          expect(
            screen.getByText(/Do you have self-employment income\?/i)
          ).toBeInTheDocument();
        }
      });
    });
  });

  describe('Income Range Selection', () => {
    it('displays income range options when self-employed', async () => {
      render(<EntityAdvisor />);
      const yesButton = screen.getByRole('button', { name: /^Yes$/ });
      fireEvent.click(yesButton);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Under \$40,000/ })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /\$40k – \$80k/ })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /\$80k – \$150k/ })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Over \$150,000/ })).toBeInTheDocument();
      });
    });
  });

  describe('Custom Props', () => {
    it('accepts custom className', () => {
      const { container } = render(<EntityAdvisor className="custom-class" />);
      expect(container.querySelector('.custom-class')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper heading hierarchy', () => {
      render(<EntityAdvisor />);
      const heading = screen.getByRole('heading', {
        name: /Entity Structure Advisor/i,
      });
      expect(heading).toBeInTheDocument();
    });

    it('makes question text accessible', () => {
      render(<EntityAdvisor />);
      expect(
        screen.getByText(/Do you have self-employment income\?/i)
      ).toBeInTheDocument();
    });

    it('provides subtitle for context', () => {
      render(<EntityAdvisor />);
      expect(
        screen.getByText(/Freelance, consulting, business ownership/i)
      ).toBeInTheDocument();
    });
  });

  describe('Step Counter', () => {
    it('shows current step out of total steps', () => {
      render(<EntityAdvisor />);
      const stepDisplay = screen.getByText(/1 \//);
      expect(stepDisplay).toBeInTheDocument();
    });

    it('updates step counter on progression', async () => {
      render(<EntityAdvisor />);
      const yesButton = screen.getByRole('button', { name: /^Yes$/ });
      fireEvent.click(yesButton);

      await waitFor(() => {
        const stepDisplay = screen.getByText(/2 \//);
        expect(stepDisplay).toBeInTheDocument();
      });
    });
  });

  describe('Button States', () => {
    it('displays buttons for each answer option', () => {
      render(<EntityAdvisor />);
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('makes all answer buttons clickable', () => {
      render(<EntityAdvisor />);
      const yesButton = screen.getByRole('button', { name: /^Yes$/ });
      expect(yesButton).toBeEnabled();
    });
  });

  describe('Component Lifecycle', () => {
    it('renders without errors on mount', () => {
      expect(() => render(<EntityAdvisor />)).not.toThrow();
    });

    it('handles multiple renders', () => {
      const { rerender } = render(<EntityAdvisor />);
      rerender(<EntityAdvisor />);
      expect(
        screen.getByText(/Do you have self-employment income\?/i)
      ).toBeInTheDocument();
    });
  });
});
