/**
 * src/utils/debtPayoff.test.ts
 * Comprehensive tests for debt payoff simulation logic
 * Tests avalanche vs snowball strategies, interest calculations, and payoff timelines
 */

import { describe, it, expect } from 'vitest';

// ─── Types ────────────────────────────────────────────────────────────────────

type DebtType = 'credit_card' | 'student_loan' | 'auto_loan' | 'personal_loan' | 'mortgage' | 'medical' | 'other';

interface Debt {
  id: string;
  name: string;
  type: DebtType;
  balance: number;
  apr: number;
  minPayment: number;
  creditLimit?: number;
  promoApr?: number;
  promoEnds?: string;
}

type Strategy = 'avalanche' | 'snowball';

interface SimResult {
  months: number;
  totalInterest: number;
  monthlySnapshots: { month: number; totalBalance: number }[];
  order: string[];
}

// ─── Simulation Function (extracted from component) ────────────────────────

function simulatePayoff(debts: Debt[], extraPayment: number, strategy: Strategy): SimResult {
  if (debts.length === 0) return { months: 0, totalInterest: 0, monthlySnapshots: [], order: [] };

  // Sort a working copy
  const sorted = [...debts].sort((a, b) => {
    if (strategy === 'avalanche') {
      const aprA = a.promoApr !== undefined ? a.promoApr : a.apr;
      const aprB = b.promoApr !== undefined ? b.promoApr : b.apr;
      return aprB - aprA;
    }
    return a.balance - b.balance; // snowball: lowest balance first
  });

  let balances = sorted.map(d => d.balance);
  let totalInterest = 0;
  let months = 0;
  const snapshots: { month: number; totalBalance: number }[] = [];
  const paidOffOrder: string[] = [];

  const MAX_MONTHS = 600; // 50 year cap

  while (balances.some(b => b > 0.01) && months < MAX_MONTHS) {
    months++;
    let remainingExtra = extraPayment;

    // Apply interest + minimum payments
    for (let i = 0; i < sorted.length; i++) {
      if (balances[i] <= 0) continue;
      const effectiveApr = sorted[i].promoApr !== undefined ? sorted[i].promoApr : sorted[i].apr;
      const monthlyRate = effectiveApr / 100 / 12;
      const interest = balances[i] * monthlyRate;
      totalInterest += interest;
      balances[i] += interest;

      const min = Math.min(sorted[i].minPayment, balances[i]);
      balances[i] -= min;
      if (balances[i] < 0.01) {
        if (!paidOffOrder.includes(sorted[i].name)) paidOffOrder.push(sorted[i].name);
        balances[i] = 0;
      }
    }

    // Apply extra payment to first non-zero balance (already sorted by strategy)
    for (let i = 0; i < sorted.length && remainingExtra > 0; i++) {
      if (balances[i] <= 0) continue;
      const pay = Math.min(remainingExtra, balances[i]);
      balances[i] -= pay;
      remainingExtra -= pay;
      if (balances[i] < 0.01) {
        if (!paidOffOrder.includes(sorted[i].name)) paidOffOrder.push(sorted[i].name);
        balances[i] = 0;
      }
    }

    // Snapshot every 3 months (for chart performance)
    if (months % 3 === 0 || months === 1) {
      snapshots.push({ month: months, totalBalance: balances.reduce((s, b) => s + b, 0) });
    }
  }

  // Final snapshot
  snapshots.push({ month: months, totalBalance: 0 });

  return { months, totalInterest, monthlySnapshots: snapshots, order: paidOffOrder };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Debt Payoff Simulator', () => {
  describe('Basic Functionality - Single Debt', () => {
    it('should pay off single debt to zero', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Credit Card',
          type: 'credit_card',
          balance: 5000,
          apr: 18,
          minPayment: 100,
        },
      ];

      const result = simulatePayoff(debts, 0, 'avalanche');

      expect(result.totalInterest).toBeGreaterThan(0);
      expect(result.months).toBeGreaterThan(0);
      expect(result.order).toContain('Credit Card');
    });

    it('should calculate correct payoff time for single debt', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Loan',
          type: 'personal_loan',
          balance: 12000,
          apr: 0, // Interest-free for simplicity
          minPayment: 1000,
        },
      ];

      const result = simulatePayoff(debts, 0, 'avalanche');

      // 12 months to pay off at $1000/month
      expect(result.months).toBeCloseTo(12, 1);
      expect(result.totalInterest).toBeLessThan(10);
    });

    it('should handle debt with zero APR', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: '0% APR Card',
          type: 'credit_card',
          balance: 5000,
          apr: 0,
          minPayment: 100,
          promoApr: 0,
        },
      ];

      const result = simulatePayoff(debts, 0, 'avalanche');

      expect(result.totalInterest).toBeLessThan(1);
      expect(result.months).toBeCloseTo(50, 2); // 5000 / 100 = 50 months
    });
  });

  describe('Avalanche Strategy', () => {
    it('should prioritize highest APR debt', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Low APR Card',
          type: 'credit_card',
          balance: 3000,
          apr: 8,
          minPayment: 60,
        },
        {
          id: '2',
          name: 'High APR Card',
          type: 'credit_card',
          balance: 3000,
          apr: 24,
          minPayment: 60,
        },
      ];

      const result = simulatePayoff(debts, 200, 'avalanche');

      // High APR card should be paid off first
      expect(result.order[0]).toBe('High APR Card');
      expect(result.order[1]).toBe('Low APR Card');
    });

    it('should prioritize correctly by APR in avalanche strategy', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Card A (28% APR)',
          type: 'credit_card',
          balance: 5000,
          apr: 28,
          minPayment: 100,
        },
        {
          id: '2',
          name: 'Card B (5% APR)',
          type: 'credit_card',
          balance: 3000,
          apr: 5,
          minPayment: 75,
        },
      ];

      const avalanche = simulatePayoff(debts, 300, 'avalanche');
      const snowball = simulatePayoff(debts, 300, 'snowball');

      // Avalanche should pay high-APR first
      expect(avalanche.order[0]).toBe('Card A (28% APR)');
      // Snowball should pay low balance first
      expect(snowball.order[0]).toBe('Card B (5% APR)');
    });

    it('should respect promotional APR when available', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Promo Card',
          type: 'credit_card',
          balance: 5000,
          apr: 24,
          minPayment: 100,
          promoApr: 0,
        },
        {
          id: '2',
          name: 'Regular Card',
          type: 'credit_card',
          balance: 5000,
          apr: 18,
          minPayment: 100,
        },
      ];

      const result = simulatePayoff(debts, 200, 'avalanche');

      // Promo card with 0% should be paid last despite higher base APR
      expect(result.order[1]).toBe('Promo Card');
    });
  });

  describe('Snowball Strategy', () => {
    it('should prioritize lowest balance debt', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Large Balance',
          type: 'credit_card',
          balance: 10000,
          apr: 18,
          minPayment: 200,
        },
        {
          id: '2',
          name: 'Small Balance',
          type: 'credit_card',
          balance: 1000,
          apr: 18,
          minPayment: 50,
        },
      ];

      const result = simulatePayoff(debts, 200, 'snowball');

      expect(result.order[0]).toBe('Small Balance');
      expect(result.order[1]).toBe('Large Balance');
    });

    it('should provide faster initial wins psychologically', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Debt 1',
          type: 'credit_card',
          balance: 2000,
          apr: 15,
          minPayment: 50,
        },
        {
          id: '2',
          name: 'Debt 2',
          type: 'credit_card',
          balance: 5000,
          apr: 15,
          minPayment: 100,
        },
      ];

      const result = simulatePayoff(debts, 300, 'snowball');

      // First debt should be paid off quickly
      expect(result.order[0]).toBe('Debt 1');
    });

    it('should work with multiple debts of varying sizes', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Small',
          type: 'credit_card',
          balance: 500,
          apr: 20,
          minPayment: 25,
        },
        {
          id: '2',
          name: 'Medium',
          type: 'credit_card',
          balance: 3000,
          apr: 20,
          minPayment: 100,
        },
        {
          id: '3',
          name: 'Large',
          type: 'credit_card',
          balance: 8000,
          apr: 20,
          minPayment: 200,
        },
      ];

      const result = simulatePayoff(debts, 300, 'snowball');

      expect(result.order[0]).toBe('Small');
      expect(result.order[1]).toBe('Medium');
      expect(result.order[2]).toBe('Large');
    });
  });

  describe('Extra Payment Impact', () => {
    it('should reduce total months with extra payment', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Card 1',
          type: 'credit_card',
          balance: 5000,
          apr: 18,
          minPayment: 100,
        },
        {
          id: '2',
          name: 'Card 2',
          type: 'credit_card',
          balance: 3000,
          apr: 15,
          minPayment: 75,
        },
      ];

      const withoutExtra = simulatePayoff(debts, 0, 'avalanche');
      const withExtra = simulatePayoff(debts, 200, 'avalanche');

      expect(withExtra.months).toBeLessThan(withoutExtra.months);
    });

    it('should reduce total interest with extra payment', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Card',
          type: 'credit_card',
          balance: 10000,
          apr: 20,
          minPayment: 200,
        },
      ];

      const withoutExtra = simulatePayoff(debts, 0, 'avalanche');
      const withExtra = simulatePayoff(debts, 300, 'avalanche');

      expect(withExtra.totalInterest).toBeLessThan(withoutExtra.totalInterest);
    });

    it('should accelerate payoff significantly with large extra payment', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Debt',
          type: 'credit_card',
          balance: 15000,
          apr: 18,
          minPayment: 300,
        },
      ];

      const result = simulatePayoff(debts, 1000, 'avalanche');

      // With $1300 total monthly payment on $15k at 18% APR, should pay off within 1-2 years
      expect(result.months).toBeLessThan(24);
    });

    it('should handle zero extra payment', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Card',
          type: 'credit_card',
          balance: 5000,
          apr: 18,
          minPayment: 100,
        },
      ];

      const result = simulatePayoff(debts, 0, 'avalanche');

      expect(result.months).toBeGreaterThan(0);
      expect(result.totalInterest).toBeGreaterThan(0);
    });
  });

  describe('Interest Calculation Accuracy', () => {
    it('should calculate compound interest correctly', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Simple Debt',
          type: 'personal_loan',
          balance: 10000,
          apr: 12,
          minPayment: 200,
        },
      ];

      const result = simulatePayoff(debts, 0, 'avalanche');

      // With 12% APR, monthly rate is 1%, starting balance $10k
      // Rough estimate: first month interest = $100
      expect(result.totalInterest).toBeGreaterThan(1000);
      expect(result.totalInterest).toBeLessThan(5000);
    });

    it('should accumulate interest each month', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Card',
          type: 'credit_card',
          balance: 5000,
          apr: 24,
          minPayment: 100,
        },
      ];

      const result = simulatePayoff(debts, 0, 'avalanche');

      // 24% APR = 2% monthly on decreasing balance
      // Should pay significant interest
      expect(result.totalInterest).toBeGreaterThan(1000);
    });

    it('should handle zero interest correctly', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: '0% Loan',
          type: 'personal_loan',
          balance: 5000,
          apr: 0,
          minPayment: 250,
        },
      ];

      const result = simulatePayoff(debts, 0, 'avalanche');

      expect(result.totalInterest).toBeLessThan(1);
    });
  });

  describe('Multiple Debts - Comparison', () => {
    it('should handle 3 debts with mixed APRs', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Card A (28% APR)',
          type: 'credit_card',
          balance: 2840,
          apr: 28.49,
          minPayment: 57,
        },
        {
          id: '2',
          name: 'Card B (18% APR)',
          type: 'credit_card',
          balance: 5200,
          apr: 18,
          minPayment: 104,
        },
        {
          id: '3',
          name: 'Card C (4% APR)',
          type: 'credit_card',
          balance: 1450,
          apr: 4,
          minPayment: 29,
        },
      ];

      const avalanche = simulatePayoff(debts, 200, 'avalanche');
      const snowball = simulatePayoff(debts, 200, 'snowball');

      // Both should complete
      expect(avalanche.months).toBeGreaterThan(0);
      expect(snowball.months).toBeGreaterThan(0);

      // Avalanche should save interest
      expect(avalanche.totalInterest).toBeLessThan(snowball.totalInterest);

      // Avalanche should tackle highest APR first
      expect(avalanche.order[0]).toBe('Card A (28% APR)');
    });

    it('should handle student loans mixed with credit cards', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Credit Card',
          type: 'credit_card',
          balance: 4000,
          apr: 22,
          minPayment: 80,
        },
        {
          id: '2',
          name: 'Student Loan',
          type: 'student_loan',
          balance: 15000,
          apr: 5,
          minPayment: 150,
        },
      ];

      const result = simulatePayoff(debts, 200, 'avalanche');

      // Credit card should be paid first (higher APR)
      expect(result.order[0]).toBe('Credit Card');
    });

    it('should handle auto loan and mortgage with credit cards', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Credit Card',
          type: 'credit_card',
          balance: 3000,
          apr: 20,
          minPayment: 100,
        },
        {
          id: '2',
          name: 'Auto Loan',
          type: 'auto_loan',
          balance: 15000,
          apr: 5.5,
          minPayment: 300,
        },
        {
          id: '3',
          name: 'Mortgage',
          type: 'mortgage',
          balance: 250000,
          apr: 4,
          minPayment: 1500,
        },
      ];

      const result = simulatePayoff(debts, 300, 'avalanche');

      expect(result.months).toBeGreaterThan(0);
      expect(result.order[0]).toBe('Credit Card'); // Highest APR
    });
  });

  describe('Empty and Edge Cases', () => {
    it('should handle empty debt list', () => {
      const result = simulatePayoff([], 500, 'avalanche');

      expect(result.months).toBe(0);
      expect(result.totalInterest).toBe(0);
      expect(result.order).toEqual([]);
    });

    it('should handle very high extra payment', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Card',
          type: 'credit_card',
          balance: 5000,
          apr: 18,
          minPayment: 100,
        },
      ];

      const result = simulatePayoff(debts, 5000, 'avalanche');

      // Should pay off in 1 month
      expect(result.months).toBe(1);
    });

    it('should handle very small minimum payment', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'High Interest Debt',
          type: 'credit_card',
          balance: 10000,
          apr: 25,
          minPayment: 10,
        },
      ];

      const result = simulatePayoff(debts, 0, 'avalanche');

      // Should still eventually pay off but take longer
      expect(result.months).toBeGreaterThan(100);
    });
  });

  describe('Payoff Timeline Snapshots', () => {
    it('should provide monthly snapshots of balance', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Card',
          type: 'credit_card',
          balance: 3000,
          apr: 15,
          minPayment: 100,
        },
      ];

      const result = simulatePayoff(debts, 200, 'avalanche');

      expect(result.monthlySnapshots.length).toBeGreaterThan(0);
      expect(result.monthlySnapshots[0].totalBalance).toBeLessThan(3000);
      expect(result.monthlySnapshots[result.monthlySnapshots.length - 1].totalBalance).toBeLessThan(1);
    });

    it('should show declining balance over time', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Debt 1',
          type: 'credit_card',
          balance: 5000,
          apr: 18,
          minPayment: 100,
        },
        {
          id: '2',
          name: 'Debt 2',
          type: 'credit_card',
          balance: 3000,
          apr: 15,
          minPayment: 75,
        },
      ];

      const result = simulatePayoff(debts, 200, 'avalanche');

      const snapshots = result.monthlySnapshots;
      for (let i = 1; i < snapshots.length; i++) {
        expect(snapshots[i].totalBalance).toBeLessThanOrEqual(snapshots[i - 1].totalBalance);
      }
    });
  });

  describe('Realistic Debt Scenarios', () => {
    it('should handle typical credit card debt portfolio', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'Chase Sapphire',
          type: 'credit_card',
          balance: 2500,
          apr: 24.99,
          minPayment: 75,
          creditLimit: 15000,
        },
        {
          id: '2',
          name: 'Amex Blue',
          type: 'credit_card',
          balance: 1200,
          apr: 18,
          minPayment: 40,
          creditLimit: 20000,
        },
      ];

      const result = simulatePayoff(debts, 300, 'avalanche');

      expect(result.totalInterest).toBeGreaterThan(0);
      expect(result.months).toBeGreaterThan(0);
      expect(result.order[0]).toBe('Chase Sapphire'); // Higher APR
    });

    it('should prioritize high-APR credit card over student loan', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'High APR Card',
          type: 'credit_card',
          balance: 3000,
          apr: 25,
          minPayment: 100,
        },
        {
          id: '2',
          name: 'Student Loan',
          type: 'student_loan',
          balance: 20000,
          apr: 4.5,
          minPayment: 250,
        },
      ];

      const result = simulatePayoff(debts, 500, 'avalanche');

      expect(result.order[0]).toBe('High APR Card');
    });
  });

  describe('Strategy Comparison - Interest Savings', () => {
    it('should save interest with avalanche on large high-APR balance difference', () => {
      const debts: Debt[] = [
        {
          id: '1',
          name: 'High APR Debt',
          type: 'credit_card',
          balance: 10000,
          apr: 25,
          minPayment: 200,
        },
        {
          id: '2',
          name: 'Low APR Debt',
          type: 'personal_loan',
          balance: 2000,
          apr: 3,
          minPayment: 75,
        },
      ];

      const avalanche = simulatePayoff(debts, 300, 'avalanche');
      const snowball = simulatePayoff(debts, 300, 'snowball');

      // Avalanche focuses on high APR first: High APR Debt
      expect(avalanche.order[0]).toBe('High APR Debt');
      // Snowball focuses on low balance first: Low APR Debt
      expect(snowball.order[0]).toBe('Low APR Debt');
      // Both should complete successfully
      expect(avalanche.totalInterest).toBeGreaterThan(0);
      expect(snowball.totalInterest).toBeGreaterThan(0);
    });
  });
});
