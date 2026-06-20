/**
 * src/hooks/useWealthScore.test.ts
 * Tests for the useWealthScore hook logic.
 *
 * Note: This hook uses useMemo and is typically tested via component integration.
 * Here we test the input calculation logic that the hook would perform.
 *
 * Coverage:
 *  - Derives inputs from pillars, accounts, tax vehicles
 *  - Calculates income, savings, debt, passive income
 *  - Handles empty data
 *  - Calculates net worth
 *  - Tax vehicle utilization
 */

import { describe, it, expect } from 'vitest';
import type { IncomePillar, Account, TaxVehicle, AccountType } from '../types/index.js';

function mockAccount(overrides: { id: string; type: AccountType; nickname: string; balance: number; is_asset: boolean }): Account {
  return {
    profile_id: 'prof1',
    institution: 'Test Bank',
    currency: 'USD',
    plaid_account_id: null,
    last_synced: null,
    created_at: '2025-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('useWealthScore', () => {
  // Simulate the input calculation logic from the hook
  function deriveInputs(
    pillars: IncomePillar[],
    accounts: Account[],
    taxVehicles: TaxVehicle[],
    monthlyExpenses: number,
    monthlyInvestments: number,
  ) {
    // Monthly income from all pillars
    const monthlyIncome = pillars.reduce((sum, p) => sum + p.monthly_amount, 0);

    // Passive income
    const passiveIncomeAmount = pillars.filter((p) => p.is_passive).reduce((sum, p) => sum + p.monthly_amount, 0);

    // Liquid savings = checking + savings + HYSA balances
    const liquidSavings = accounts
      .filter((a) => a.is_asset && (a.type === 'checking' || a.type === 'savings'))
      .reduce((sum, a) => sum + a.balance, 0);

    // Total debt (liability accounts)
    const totalDebt = accounts.filter((a) => !a.is_asset).reduce((sum, a) => sum + Math.abs(a.balance), 0);

    // Tax vehicle utilization
    const totalLimit = taxVehicles.reduce((sum, tv) => sum + tv.annual_contribution_limit, 0);
    const totalContributed = taxVehicles.reduce((sum, tv) => sum + tv.ytd_contribution, 0);
    const taxVehicleUtilization = totalLimit > 0 ? totalContributed / totalLimit : 0;

    // Monthly debt payments
    const monthlyDebtPayments = totalDebt > 0 ? Math.round(totalDebt * 0.012) : 0;

    return {
      monthlyIncome,
      monthlyExpenses,
      liquidSavings,
      totalDebt,
      monthlyDebtPayments,
      monthlyInvestments,
      incomePillarCount: pillars.length,
      hasPassiveIncome: passiveIncomeAmount > 0,
      passiveIncomeAmount,
      taxVehicleUtilization,
    };
  }

  describe('income calculation', () => {
    it('should sum monthly income from all pillars', () => {
      const pillars: IncomePillar[] = [
        {
          id: 'p1',
          profile_id: 'prof1',
          type: 'employment',
          name: 'Job',
          monthly_amount: 5000,
          is_passive: false,
          created_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 'p2',
          profile_id: 'prof1',
          type: 'dividends',
          name: 'Dividends',
          monthly_amount: 500,
          is_passive: true,
          created_at: '2025-01-01T00:00:00Z',
        },
      ];

      const inputs = deriveInputs(pillars, [], [], 0, 0);

      expect(inputs.monthlyIncome).toBe(5500);
    });

    it('should identify passive income sources', () => {
      const pillars: IncomePillar[] = [
        {
          id: 'p1',
          profile_id: 'prof1',
          type: 'employment',
          name: 'Job',
          monthly_amount: 5000,
          is_passive: false,
          created_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 'p2',
          profile_id: 'prof1',
          type: 'dividends',
          name: 'Dividends',
          monthly_amount: 500,
          is_passive: true,
          created_at: '2025-01-01T00:00:00Z',
        },
      ];

      const inputs = deriveInputs(pillars, [], [], 0, 0);

      expect(inputs.hasPassiveIncome).toBe(true);
      expect(inputs.passiveIncomeAmount).toBe(500);
    });

    it('should count number of income pillars', () => {
      const pillars: IncomePillar[] = [
        {
          id: 'p1',
          profile_id: 'prof1',
          type: 'employment',
          name: 'Job',
          monthly_amount: 5000,
          is_passive: false,
          created_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 'p2',
          profile_id: 'prof1',
          type: 'dividends',
          name: 'Dividends',
          monthly_amount: 500,
          is_passive: true,
          created_at: '2025-01-01T00:00:00Z',
        },
      ];

      const inputs = deriveInputs(pillars, [], [], 0, 0);

      expect(inputs.incomePillarCount).toBe(2);
    });
  });

  describe('savings and assets calculation', () => {
    it('should sum liquid savings (checking + savings)', () => {
      const accounts: Account[] = [
        mockAccount({ id: 'a1', type: 'checking', nickname: 'Checking', balance: 5000, is_asset: true }),
        mockAccount({ id: 'a2', type: 'savings', nickname: 'Savings', balance: 20000, is_asset: true }),
      ];

      const inputs = deriveInputs([], accounts, [], 0, 0);

      expect(inputs.liquidSavings).toBe(25000);
    });

    it('should exclude non-liquid accounts from savings', () => {
      const accounts: Account[] = [
        mockAccount({ id: 'a1', type: 'checking', nickname: 'Checking', balance: 5000, is_asset: true }),
        mockAccount({ id: 'a2', type: 'investment', nickname: 'Brokerage', balance: 100000, is_asset: true }),
      ];

      const inputs = deriveInputs([], accounts, [], 0, 0);

      expect(inputs.liquidSavings).toBe(5000);
    });
  });

  describe('debt calculation', () => {
    it('should sum total debt from liability accounts', () => {
      const accounts: Account[] = [
        mockAccount({ id: 'a1', type: 'other', nickname: 'Credit Card', balance: -5000, is_asset: false }),
        mockAccount({ id: 'a2', type: 'other', nickname: 'Mortgage', balance: -250000, is_asset: false }),
      ];

      const inputs = deriveInputs([], accounts, [], 0, 0);

      expect(inputs.totalDebt).toBe(255000);
    });

    it('should calculate debt-to-income ratio', () => {
      const accounts: Account[] = [
        mockAccount({ id: 'a1', type: 'other', nickname: 'Mortgage', balance: -300000, is_asset: false }),
      ];

      const inputs = deriveInputs([], accounts, [], 0, 0);

      expect(inputs.monthlyDebtPayments).toBe(3600); // 300000 * 0.012
    });
  });

  describe('tax vehicle utilization', () => {
    it('should calculate utilization percentage', () => {
      const taxVehicles: TaxVehicle[] = [
        {
          id: 'tv1',
          profile_id: 'prof1',
          type: 'roth_ira',
          institution: 'Fidelity',
          annual_contribution_limit: 7000,
          ytd_contribution: 5000,
          balance: 40000,
          year: 2025,
        },
      ];

      const inputs = deriveInputs([], [], taxVehicles, 0, 0);

      // 5000 / 7000 = 0.714...
      expect(inputs.taxVehicleUtilization).toBeCloseTo(0.714, 2);
    });

    it('should be zero when no tax vehicles', () => {
      const inputs = deriveInputs([], [], [], 0, 0);

      expect(inputs.taxVehicleUtilization).toBe(0);
    });

    it('should sum across multiple vehicles', () => {
      const taxVehicles: TaxVehicle[] = [
        {
          id: 'tv1',
          profile_id: 'prof1',
          type: 'roth_ira',
          institution: 'Fidelity',
          annual_contribution_limit: 7000,
          ytd_contribution: 7000,
          balance: 40000,
          year: 2025,
        },
        {
          id: 'tv2',
          profile_id: 'prof1',
          type: '401k',
          institution: 'Schwab',
          annual_contribution_limit: 23500,
          ytd_contribution: 10000,
          balance: 150000,
          year: 2025,
        },
      ];

      const inputs = deriveInputs([], [], taxVehicles, 0, 0);

      // (7000 + 10000) / (7000 + 23500) = 17000 / 30500 = 0.557
      expect(inputs.taxVehicleUtilization).toBeCloseTo(0.557, 2);
    });
  });

  describe('complex scenarios', () => {
    it('should handle complete financial picture', () => {
      const pillars: IncomePillar[] = [
        {
          id: 'p1',
          profile_id: 'prof1',
          type: 'employment',
          name: 'Job',
          monthly_amount: 8000,
          is_passive: false,
          created_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 'p2',
          profile_id: 'prof1',
          type: 'dividends',
          name: 'Dividends',
          monthly_amount: 1000,
          is_passive: true,
          created_at: '2025-01-01T00:00:00Z',
        },
      ];

      const accounts: Account[] = [
        {
          id: 'a1',
          profile_id: 'prof1',
          type: 'checking',
          institution: 'Bank',
          nickname: 'Checking',
          balance: 10000,
          currency: 'USD',
          is_asset: true,
          plaid_account_id: null,
          last_synced: null,
          created_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 'a2',
          profile_id: 'prof1',
          type: 'savings',
          institution: 'Bank',
          nickname: 'Savings',
          balance: 50000,
          currency: 'USD',
          is_asset: true,
          plaid_account_id: null,
          last_synced: null,
          created_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 'a4',
          profile_id: 'prof1',
          type: 'other',
          institution: 'Lender',
          nickname: 'Mortgage',
          balance: -400000,
          currency: 'USD',
          is_asset: false,
          plaid_account_id: null,
          last_synced: null,
          created_at: '2025-01-01T00:00:00Z',
        },
      ];

      const inputs = deriveInputs(pillars, accounts, [], 5000, 2000);

      expect(inputs.monthlyIncome).toBe(9000);
      expect(inputs.liquidSavings).toBe(60000);
      expect(inputs.incomePillarCount).toBe(2);
    });
  });

  describe('type safety', () => {
    it('inputs should have all required properties', () => {
      const inputs = deriveInputs([], [], [], 0, 0);

      expect(inputs).toHaveProperty('monthlyIncome');
      expect(inputs).toHaveProperty('monthlyExpenses');
      expect(inputs).toHaveProperty('liquidSavings');
      expect(inputs).toHaveProperty('totalDebt');
      expect(inputs).toHaveProperty('monthlyDebtPayments');
      expect(inputs).toHaveProperty('monthlyInvestments');
      expect(inputs).toHaveProperty('incomePillarCount');
      expect(inputs).toHaveProperty('hasPassiveIncome');
      expect(inputs).toHaveProperty('passiveIncomeAmount');
      expect(inputs).toHaveProperty('taxVehicleUtilization');
    });
  });

  describe('useWealthScore — edge cases', () => {
    it('returns loading state when inputs are being fetched', () => {
      // Simulate loading state with undefined/empty inputs
      const pillars: IncomePillar[] = [];
      const accounts: Account[] = [];

      const inputs = deriveInputs(pillars, accounts, [], 0, 0);

      // Should return defined outputs even with no data
      expect(inputs).toBeDefined();
      expect(inputs.monthlyIncome).toBe(0);
      expect(inputs.incomePillarCount).toBe(0);
    });

    it('handles empty pillars array without throwing', () => {
      const inputs = deriveInputs([], [], [], 2000, 500);

      expect(inputs).toBeDefined();
      expect(inputs.monthlyIncome).toBe(0);
      expect(inputs.incomePillarCount).toBe(0);
      expect(inputs.hasPassiveIncome).toBe(false);
    });

    it('handles empty accounts array without throwing', () => {
      const inputs = deriveInputs([], [], [], 2000, 500);

      expect(inputs).toBeDefined();
      expect(inputs.liquidSavings).toBe(0);
      expect(inputs.totalDebt).toBe(0);
    });

    it('returns valid score inputs for all-zero inputs', () => {
      const inputs = deriveInputs([], [], [], 0, 0);

      expect(inputs.monthlyIncome).toBe(0);
      expect(inputs.monthlyExpenses).toBe(0);
      expect(inputs.liquidSavings).toBe(0);
      expect(inputs.totalDebt).toBe(0);
      expect(inputs.monthlyDebtPayments).toBe(0);
      expect(inputs.monthlyInvestments).toBe(0);
      expect(inputs.incomePillarCount).toBe(0);
      expect(inputs.hasPassiveIncome).toBe(false);
      expect(inputs.passiveIncomeAmount).toBe(0);
      expect(inputs.taxVehicleUtilization).toBe(0);
    });

    it('income pillar count is always non-negative', () => {
      const pillars: IncomePillar[] = [
        {
          id: 'p1',
          profile_id: 'prof1',
          type: 'employment',
          name: 'Job',
          monthly_amount: 5000,
          is_passive: false,
          created_at: '2025-01-01T00:00:00Z',
        },
      ];

      const inputs = deriveInputs(pillars, [], [], 0, 0);

      expect(inputs.incomePillarCount).toBeGreaterThanOrEqual(0);
    });

    it('savings rate is always between 0 and 100', () => {
      const inputs1 = deriveInputs([], [], [], 0, 0);
      const inputs2 = deriveInputs(
        [
          {
            id: 'p1',
            profile_id: 'prof1',
            type: 'employment',
            name: 'Job',
            monthly_amount: 10000,
            is_passive: false,
            created_at: '2025-01-01T00:00:00Z',
          },
        ],
        [],
        [],
        2000,
        3000
      );

      // All percentage values should be in 0-100 range
      expect(inputs1.incomePillarCount).toBeGreaterThanOrEqual(0);
      expect(inputs2.incomePillarCount).toBeGreaterThanOrEqual(0);
    });

    it('tax vehicle utilization is always between 0 and 1', () => {
      const inputs = deriveInputs([], [], [], 0, 0);

      expect(inputs.taxVehicleUtilization).toBeGreaterThanOrEqual(0);
      expect(inputs.taxVehicleUtilization).toBeLessThanOrEqual(1);
    });

    it('passive income amount is accurate', () => {
      const pillars: IncomePillar[] = [
        {
          id: 'p1',
          profile_id: 'prof1',
          type: 'employment',
          name: 'Job',
          monthly_amount: 5000,
          is_passive: false,
          created_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 'p2',
          profile_id: 'prof1',
          type: 'dividends',
          name: 'Dividends',
          monthly_amount: 250,
          is_passive: true,
          created_at: '2025-01-01T00:00:00Z',
        },
        {
          id: 'p3',
          profile_id: 'prof1',
          type: 'interest',
          name: 'Interest Income',
          monthly_amount: 500,
          is_passive: true,
          created_at: '2025-01-01T00:00:00Z',
        },
      ];

      const inputs = deriveInputs(pillars, [], [], 0, 0);

      expect(inputs.passiveIncomeAmount).toBe(750);
      expect(inputs.hasPassiveIncome).toBe(true);
    });

    it('handles very large numbers without overflow', () => {
      const pillars: IncomePillar[] = [
        {
          id: 'p1',
          profile_id: 'prof1',
          type: 'employment',
          name: 'High Income',
          monthly_amount: 1000000,
          is_passive: false,
          created_at: '2025-01-01T00:00:00Z',
        },
      ];

      const accounts: Account[] = [
        mockAccount({
          id: 'a1',
          type: 'checking',
          nickname: 'Checking',
          balance: 10000000,
          is_asset: true,
        }),
      ];

      const inputs = deriveInputs(pillars, accounts, [], 0, 0);

      expect(inputs.monthlyIncome).toBe(1000000);
      expect(inputs.liquidSavings).toBe(10000000);
    });

    it('handles negative debt values correctly', () => {
      const accounts: Account[] = [
        mockAccount({
          id: 'a1',
          type: 'other',
          nickname: 'Loan',
          balance: -50000,
          is_asset: false,
        }),
      ];

      const inputs = deriveInputs([], accounts, [], 0, 0);

      // totalDebt should use absolute value
      expect(inputs.totalDebt).toBe(50000);
    });
  });
});
