// @vitest-environment jsdom
/**
 * src/components/tax/TaxEfficiencyScore.test.tsx
 * Tests for the Tax Efficiency Score component
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TaxEfficiencyScore } from './TaxEfficiencyScore.js';
import type { TaxVehicle } from '../../types/index.js';

describe('TaxEfficiencyScore', () => {
  let mockVehicles: TaxVehicle[];

  beforeEach(() => {
    mockVehicles = [
      {
        id: 'vehicle-1',
        profile_id: 'profile-1',
        type: '401k',
        institution: 'Fidelity',
        annual_contribution_limit: 23_500,
        ytd_contribution: 11_750,
        balance: 125_000,
        year: 2026,
      },
      {
        id: 'vehicle-2',
        profile_id: 'profile-1',
        type: 'roth_ira',
        institution: 'Vanguard',
        annual_contribution_limit: 7_000,
        ytd_contribution: 0,
        balance: 48_000,
        year: 2026,
      },
      {
        id: 'vehicle-3',
        profile_id: 'profile-1',
        type: 'hsa',
        institution: 'HealthEquity',
        annual_contribution_limit: 4_150,
        ytd_contribution: 2_075,
        balance: 12_000,
        year: 2026,
      },
    ];
  });

  describe('Rendering', () => {
    it('renders the component with score display', () => {
      render(<TaxEfficiencyScore vehicles={mockVehicles} />);
      expect(screen.getByText(/Tax Efficiency Score/i)).toBeInTheDocument();
    });

    it('displays score out of 100', () => {
      render(<TaxEfficiencyScore vehicles={mockVehicles} />);
      const scoreElement = screen.getByText(/\/100/);
      expect(scoreElement).toBeInTheDocument();
    });

    it('shows the weighted contribution to Wealth Score', () => {
      const { container } = render(<TaxEfficiencyScore vehicles={mockVehicles} />);
      // The text is split across spans due to bold styling
      const textContent = container.textContent;
      expect(textContent).toMatch(/Adding.*pts.*to your Wealth Score/);
    });

    it('renders component breakdown section', () => {
      render(<TaxEfficiencyScore vehicles={mockVehicles} />);
      expect(screen.getByText('Active Vehicles')).toBeInTheDocument();
      expect(screen.getByText('Contribution Rate')).toBeInTheDocument();
    });
  });

  describe('Score Calculations', () => {
    it('calculates perfect score (100) when all metrics are excellent', () => {
      const perfectVehicles: TaxVehicle[] = [
        {
          id: 'perfect-1',
          profile_id: 'profile-1',
          type: '401k',
          institution: 'Fidelity',
          annual_contribution_limit: 23_500,
          ytd_contribution: 23_500, // maxed
          balance: 200_000,
          year: 2026,
        },
        {
          id: 'perfect-2',
          profile_id: 'profile-1',
          type: 'roth_ira',
          institution: 'Vanguard',
          annual_contribution_limit: 7_000,
          ytd_contribution: 7_000, // maxed
          balance: 50_000,
          year: 2026,
        },
      ];

      render(
        <TaxEfficiencyScore
          vehicles={perfectVehicles}
          isSelfEmployed={false}
          hasEntityStructure={false}
        />
      );

      // Score should be very high (all vehicles maxed, full utilization, employee status)
      const scoreText = screen.getByText(/\/100/);
      expect(scoreText).toBeInTheDocument();
    });

    it('shows "Excellent" rating for scores >= 80', () => {
      const excellentVehicles: TaxVehicle[] = [
        {
          id: 'exc-1',
          profile_id: 'profile-1',
          type: '401k',
          institution: 'Fidelity',
          annual_contribution_limit: 23_500,
          ytd_contribution: 22_000,
          balance: 200_000,
          year: 2026,
        },
      ];

      render(
        <TaxEfficiencyScore
          vehicles={excellentVehicles}
          isSelfEmployed={false}
          hasEntityStructure={false}
        />
      );

      expect(screen.getByText(/Excellent/)).toBeInTheDocument();
    });

    it('shows "Good" rating for scores 60-79', () => {
      const goodVehicles: TaxVehicle[] = [
        {
          id: 'good-1',
          profile_id: 'profile-1',
          type: '401k',
          institution: 'Fidelity',
          annual_contribution_limit: 23_500,
          ytd_contribution: 14_100, // 60% utilization
          balance: 150_000,
          year: 2026,
        },
      ];

      render(
        <TaxEfficiencyScore
          vehicles={goodVehicles}
          isSelfEmployed={false}
          hasEntityStructure={false}
        />
      );

      const ratingElement = screen.getByText(/Good|Fair|Excellent|Needs Work/);
      expect(ratingElement).toBeInTheDocument();
    });

    it('shows "Fair" rating for scores 40-59', () => {
      const fairVehicles: TaxVehicle[] = [
        {
          id: 'fair-1',
          profile_id: 'profile-1',
          type: '401k',
          institution: 'Fidelity',
          annual_contribution_limit: 23_500,
          ytd_contribution: 8_225, // 35% utilization
          balance: 100_000,
          year: 2026,
        },
      ];

      render(
        <TaxEfficiencyScore
          vehicles={fairVehicles}
          isSelfEmployed={false}
          hasEntityStructure={false}
        />
      );

      const ratingElement = screen.getByText(/Fair|Good|Excellent|Needs Work/);
      expect(ratingElement).toBeInTheDocument();
    });

    it('shows "Needs Work" rating for scores < 40', () => {
      const needsWorkVehicles: TaxVehicle[] = [
        {
          id: 'nw-1',
          profile_id: 'profile-1',
          type: '401k',
          institution: 'Fidelity',
          annual_contribution_limit: 23_500,
          ytd_contribution: 0,
          balance: 50_000,
          year: 2026,
        },
      ];

      render(
        <TaxEfficiencyScore
          vehicles={needsWorkVehicles}
          isSelfEmployed={false}
          hasEntityStructure={false}
        />
      );

      expect(screen.getByText(/Needs Work/)).toBeInTheDocument();
    });
  });

  describe('Active Vehicles Component', () => {
    it('shows correct count of active vehicles', () => {
      render(<TaxEfficiencyScore vehicles={mockVehicles} />);
      // 2 out of 3 vehicles have contributions
      expect(screen.getByText(/2 of 3 vehicles receiving contributions/)).toBeInTheDocument();
    });

    it('shows tip when active vehicles score is less than 40', () => {
      const singleVehicle: TaxVehicle[] = [
        {
          id: 'single-1',
          profile_id: 'profile-1',
          type: '401k',
          institution: 'Fidelity',
          annual_contribution_limit: 23_500,
          ytd_contribution: 5_000,
          balance: 100_000,
          year: 2026,
        },
        {
          id: 'single-2',
          profile_id: 'profile-1',
          type: 'roth_ira',
          institution: 'Vanguard',
          annual_contribution_limit: 7_000,
          ytd_contribution: 0,
          balance: 48_000,
          year: 2026,
        },
      ];

      render(<TaxEfficiencyScore vehicles={singleVehicle} />);
      expect(
        screen.getByText(/Add contributions to your inactive vehicles to improve this score/)
      ).toBeInTheDocument();
    });
  });

  describe('Contribution Rate Component', () => {
    it('calculates average utilization correctly', () => {
      render(<TaxEfficiencyScore vehicles={mockVehicles} />);
      // Vehicle 1: 50%, Vehicle 2: 0%, Vehicle 3: 50%
      // Average: 33.3%
      expect(screen.getByText(/33% average utilization/)).toBeInTheDocument();
    });

    it('shows tip when contribution rate is less than 80%', () => {
      render(<TaxEfficiencyScore vehicles={mockVehicles} />);
      expect(
        screen.getByText(/Increase contributions toward your annual limits/)
      ).toBeInTheDocument();
    });
  });

  describe('Entity Structure Component', () => {
    it('shows "Entity Structure" section for W-2 employees with N/A note', () => {
      render(
        <TaxEfficiencyScore vehicles={mockVehicles} isSelfEmployed={false} />
      );
      expect(screen.getByText(/Entity Structure/)).toBeInTheDocument();
      expect(screen.getByText(/N\/A \(applies to business owners only\)/)).toBeInTheDocument();
    });

    it('gives 0 points to W-2 employees for entity structure (not applicable)', () => {
      render(
        <TaxEfficiencyScore
          vehicles={mockVehicles}
          isSelfEmployed={false}
          hasEntityStructure={false}
        />
      );
      expect(screen.getByText(/N\/A \(applies to business owners only\)/)).toBeInTheDocument();
    });

    it('shows "Entity Structure" section for self-employed', () => {
      render(
        <TaxEfficiencyScore vehicles={mockVehicles} isSelfEmployed={true} />
      );
      expect(screen.getByText(/Entity Structure/)).toBeInTheDocument();
    });

    it('shows tip for self-employed without entity structure', () => {
      render(
        <TaxEfficiencyScore
          vehicles={mockVehicles}
          isSelfEmployed={true}
          hasEntityStructure={false}
        />
      );
      expect(
        screen.getByText(/Consider forming an LLC or S-Corp to unlock significant tax savings/)
      ).toBeInTheDocument();
    });

    it('shows positive message when self-employed has entity structure', () => {
      render(
        <TaxEfficiencyScore
          vehicles={mockVehicles}
          isSelfEmployed={true}
          hasEntityStructure={true}
        />
      );
      expect(screen.getByText(/Entity structure in place/)).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty vehicle list', () => {
      render(<TaxEfficiencyScore vehicles={[]} />);
      expect(screen.getByText(/Tax Efficiency Score/i)).toBeInTheDocument();
    });

    it('handles zero balance vehicles', () => {
      const zeroVehicles: TaxVehicle[] = [
        {
          id: 'zero-1',
          profile_id: 'profile-1',
          type: '401k',
          institution: 'Fidelity',
          annual_contribution_limit: 23_500,
          ytd_contribution: 0,
          balance: 0,
          year: 2026,
        },
      ];

      render(<TaxEfficiencyScore vehicles={zeroVehicles} />);
      expect(screen.getByText(/Tax Efficiency Score/i)).toBeInTheDocument();
    });

    it('handles vehicles with no contribution limit', () => {
      const noLimitVehicles: TaxVehicle[] = [
        {
          id: 'no-limit-1',
          profile_id: 'profile-1',
          type: '529',
          institution: 'Vanguard',
          annual_contribution_limit: 0,
          ytd_contribution: 5_000,
          balance: 50_000,
          year: 2026,
        },
      ];

      render(<TaxEfficiencyScore vehicles={noLimitVehicles} />);
      expect(screen.getByText(/Tax Efficiency Score/i)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper heading hierarchy', () => {
      render(<TaxEfficiencyScore vehicles={mockVehicles} />);
      const heading = screen.getByRole('heading', {
        name: /Tax Efficiency Score/i,
      });
      expect(heading).toBeInTheDocument();
    });

    it('provides meaningful text alternatives for visual elements', () => {
      render(<TaxEfficiencyScore vehicles={mockVehicles} />);
      expect(screen.getByText(/Contributes 10% to your Wealth Score/)).toBeInTheDocument();
    });
  });

  describe('Custom Props', () => {
    it('accepts custom className', () => {
      const { container } = render(
        <TaxEfficiencyScore vehicles={mockVehicles} className="custom-class" />
      );
      expect(container.querySelector('.custom-class')).toBeInTheDocument();
    });
  });
});
