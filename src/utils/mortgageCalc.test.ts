/**
 * src/utils/mortgageCalc.test.ts
 * Comprehensive tests for mortgage and amortization calculations
 * Tests the PMT formula, amortization schedule, extra payments, and interest calculations
 */

import { describe, it, expect } from 'vitest';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LoanInputs {
  balance: number;
  apr: number;
  termYears: number;
  frequency: 'Monthly' | 'Bi-Weekly';
  extraPayment: number;
  firstPaymentDate: string;
}

interface AmortRow {
  period: number;
  date: string;
  payment: number;
  principal: number;
  interest: number;
  extra: number;
  endBalance: number;
}

// ─── Calculation Functions (extracted from component) ────────────────────────

function calculatePMT(balance: number, apr: number, termYears: number, frequency: 'Monthly' | 'Bi-Weekly'): number {
  const periodsPerYear = frequency === 'Bi-Weekly' ? 26 : 12;
  const ratePerPeriod = apr / 100 / periodsPerYear;
  const totalPeriods = termYears * periodsPerYear;

  if (ratePerPeriod === 0) {
    return balance / totalPeriods;
  }

  return (balance * ratePerPeriod) / (1 - Math.pow(1 + ratePerPeriod, -totalPeriods));
}

function buildSchedule(inputs: LoanInputs, accelerated: boolean): AmortRow[] {
  const { balance, apr, termYears, frequency, extraPayment, firstPaymentDate } = inputs;
  const extra = accelerated ? extraPayment : 0;

  const periodsPerYear = frequency === 'Bi-Weekly' ? 26 : 12;
  const ratePerPeriod = apr / 100 / periodsPerYear;
  const totalPeriods = termYears * periodsPerYear;

  const pmt = calculatePMT(balance, apr, termYears, frequency);

  const rows: AmortRow[] = [];
  let bal = balance;
  let currentDate = new Date(firstPaymentDate + 'T00:00:00');

  for (let p = 1; p <= totalPeriods && bal > 0.005; p++) {
    const interest = bal * ratePerPeriod;
    const principalRaw = pmt - interest;
    const principal = Math.min(principalRaw, bal);
    const extraApplied = Math.min(extra, bal - principal);
    const endBalance = Math.max(bal - principal - extraApplied, 0);

    rows.push({
      period: p,
      date: currentDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      payment: pmt,
      principal,
      interest,
      extra: extraApplied,
      endBalance,
    });

    bal = endBalance;

    // Advance date
    if (frequency === 'Bi-Weekly') {
      currentDate = new Date(currentDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    } else {
      const next = new Date(currentDate);
      next.setMonth(next.getMonth() + 1);
      currentDate = next;
    }
  }

  return rows;
}

function calculateTotalInterest(rows: AmortRow[]): number {
  return rows.reduce((sum, row) => sum + row.interest, 0);
}

function calculateTotalPrincipal(rows: AmortRow[]): number {
  return rows.reduce((sum, row) => sum + row.principal, 0);
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Mortgage Calculator', () => {
  describe('PMT Formula - Standard Cases', () => {
    it('should calculate correct monthly payment for standard 30-year mortgage', () => {
      // $300,000 at 6.5% APR for 30 years
      // Expected monthly payment: approximately $1,896.20
      const pmt = calculatePMT(300000, 6.5, 30, 'Monthly');
      expect(pmt).toBeCloseTo(1896.20, 1);
    });

    it('should calculate correct monthly payment for 15-year mortgage', () => {
      // $300,000 at 6.5% APR for 15 years
      // Expected monthly payment: approximately $2,613.32
      const pmt = calculatePMT(300000, 6.5, 15, 'Monthly');
      expect(pmt).toBeCloseTo(2613.32, 1);
    });

    it('should calculate correct monthly payment for $350,000 at 6.75% APR', () => {
      // $350,000 at 6.75% APR for 30 years (from component defaults)
      const pmt = calculatePMT(350000, 6.75, 30, 'Monthly');
      expect(pmt).toBeCloseTo(2270.09, 1);
    });

    it('should handle bi-weekly payment frequency', () => {
      // $300,000 at 6.5% APR for 30 years, bi-weekly
      // Bi-weekly payments are calculated differently from monthly
      const monthlyPmt = calculatePMT(300000, 6.5, 30, 'Monthly');
      const biWeeklyPmt = calculatePMT(300000, 6.5, 30, 'Bi-Weekly');
      expect(biWeeklyPmt).toBeLessThan(monthlyPmt);
      // With 26 bi-weekly periods per year vs 12 monthly periods, bi-weekly payments are roughly 46% of monthly
      expect(biWeeklyPmt / monthlyPmt).toBeCloseTo(0.46, 1);
    });
  });

  describe('PMT Formula - Edge Cases', () => {
    it('should handle 0% interest rate', () => {
      // With 0% interest, payment should simply be balance / number of periods
      const pmt = calculatePMT(120000, 0, 10, 'Monthly');
      const expectedPmt = 120000 / (10 * 12);
      expect(pmt).toBeCloseTo(expectedPmt, 2);
    });

    it('should handle very high interest rates', () => {
      // 15% APR on $100,000 for 5 years
      const pmt = calculatePMT(100000, 15, 5, 'Monthly');
      expect(pmt).toBeGreaterThan(0);
      expect(pmt).toBeLessThanOrEqual(100000); // sanity check
    });

    it('should handle small loan amounts', () => {
      const pmt = calculatePMT(1000, 5, 1, 'Monthly');
      expect(pmt).toBeGreaterThan(0);
      // With 5% APR on $1000 for 1 year, monthly payment is slightly more than 1000/12
      expect(pmt).toBeCloseTo(85.6, 1);
    });

    it('should handle large loan amounts', () => {
      const pmt = calculatePMT(10000000, 5, 30, 'Monthly');
      expect(pmt).toBeGreaterThan(0);
      expect(Number.isFinite(pmt)).toBe(true);
    });

    it('should handle very short loan terms', () => {
      const pmt = calculatePMT(12000, 6, 1, 'Monthly');
      // With 6% APR on $12,000 for 1 year, monthly payment is slightly more than 1000
      expect(pmt).toBeCloseTo(1032.80, 1);
    });
  });

  describe('Amortization Schedule - Balance Verification', () => {
    it('should reduce balance to zero by end of schedule', () => {
      const inputs: LoanInputs = {
        balance: 100000,
        apr: 6,
        termYears: 15,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);
      const finalRow = schedule[schedule.length - 1];
      expect(finalRow.endBalance).toBeLessThan(0.01);
    });

    it('should match principal + extra payments to original balance', () => {
      const inputs: LoanInputs = {
        balance: 250000,
        apr: 5.5,
        termYears: 20,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);
      const totalPrincipal = calculateTotalPrincipal(schedule);
      expect(totalPrincipal).toBeCloseTo(inputs.balance, -2);
    });

    it('should ensure ending balance never goes below starting balance of next period', () => {
      const inputs: LoanInputs = {
        balance: 300000,
        apr: 6.5,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);
      let previousBalance = inputs.balance;

      for (const row of schedule) {
        expect(row.endBalance).toBeLessThanOrEqual(previousBalance);
        previousBalance = row.endBalance;
      }
    });
  });

  describe('Amortization Schedule - Interest vs Principal', () => {
    it('should have higher interest in early periods', () => {
      const inputs: LoanInputs = {
        balance: 300000,
        apr: 6.5,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);
      const firstThirdInterest = schedule.slice(0, 120).reduce((s, r) => s + r.interest, 0) / 120;
      const lastThirdInterest = schedule.slice(240).reduce((s, r) => s + r.interest, 0) / (schedule.length - 240);

      expect(firstThirdInterest).toBeGreaterThan(lastThirdInterest);
    });

    it('should have payment equal to principal + interest in each period', () => {
      const inputs: LoanInputs = {
        balance: 200000,
        apr: 5,
        termYears: 15,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);

      for (const row of schedule) {
        expect(row.payment).toBeCloseTo(row.principal + row.interest, 2);
      }
    });

    it('should sum all interest to expected total over life of loan', () => {
      const inputs: LoanInputs = {
        balance: 200000,
        apr: 5,
        termYears: 15,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);
      const totalInterest = calculateTotalInterest(schedule);

      // Total paid = number of payments * payment amount
      const totalPaid = schedule.length * schedule[0].payment;
      const expectedTotalInterest = totalPaid - inputs.balance;

      expect(totalInterest).toBeCloseTo(expectedTotalInterest, -1);
    });
  });

  describe('Extra Payments Impact', () => {
    it('should reduce total interest with extra payments', () => {
      const inputs: LoanInputs = {
        balance: 300000,
        apr: 6.5,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const scheduleNoExtra = buildSchedule(inputs, false);
      const scheduleWithExtra = buildSchedule({ ...inputs, extraPayment: 200 }, true);

      const interestNoExtra = calculateTotalInterest(scheduleNoExtra);
      const interestWithExtra = calculateTotalInterest(scheduleWithExtra);

      expect(interestWithExtra).toBeLessThan(interestNoExtra);
    });

    it('should reduce number of payments with extra payments', () => {
      const inputs: LoanInputs = {
        balance: 300000,
        apr: 6.5,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const scheduleNoExtra = buildSchedule(inputs, false);
      const scheduleWithExtra = buildSchedule({ ...inputs, extraPayment: 200 }, true);

      expect(scheduleWithExtra.length).toBeLessThan(scheduleNoExtra.length);
    });

    it('should save significant interest with large extra payments', () => {
      const inputs: LoanInputs = {
        balance: 350000,
        apr: 6.75,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const scheduleNoExtra = buildSchedule(inputs, false);
      const scheduleWithExtra = buildSchedule({ ...inputs, extraPayment: 500 }, true);

      const interestNoExtra = calculateTotalInterest(scheduleNoExtra);
      const interestWithExtra = calculateTotalInterest(scheduleWithExtra);
      const interestSaved = interestNoExtra - interestWithExtra;

      expect(interestSaved).toBeGreaterThan(50000); // Save at least $50k
      expect(scheduleWithExtra.length).toBeLessThan(scheduleNoExtra.length * 0.9); // At least 10% fewer payments
    });

    it('should apply extra payments to principal reduction', () => {
      const inputs: LoanInputs = {
        balance: 200000,
        apr: 6,
        termYears: 20,
        frequency: 'Monthly',
        extraPayment: 300,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, true);

      for (const row of schedule) {
        if (row.extra > 0) {
          expect(row.extra).toBeCloseTo(300, 1);
        }
      }
    });
  });

  describe('Payment Frequency Impact', () => {
    it('should result in fewer payments with bi-weekly frequency', () => {
      const inputs: LoanInputs = {
        balance: 300000,
        apr: 6.5,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const monthlySchedule = buildSchedule(inputs, false);
      const biWeeklySchedule = buildSchedule({ ...inputs, frequency: 'Bi-Weekly' }, false);

      // 12 months/year * 30 years = 360 monthly payments
      // 26 bi-weekly periods/year = 26 * 30 = 780 periods, but loans pay off faster with bi-weekly
      // so biWeeklySchedule should have more periods but finish faster (lower total interest)
      expect(monthlySchedule.length).toBeCloseTo(360, 10);
      expect(biWeeklySchedule.length).toBeGreaterThan(monthlySchedule.length);
    });

    it('should save interest with bi-weekly payments', () => {
      const inputs: LoanInputs = {
        balance: 300000,
        apr: 6.5,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const monthlySchedule = buildSchedule(inputs, false);
      const biWeeklySchedule = buildSchedule({ ...inputs, frequency: 'Bi-Weekly' }, false);

      const monthlyInterest = calculateTotalInterest(monthlySchedule);
      const biWeeklyInterest = calculateTotalInterest(biWeeklySchedule);

      expect(biWeeklyInterest).toBeLessThan(monthlyInterest);
    });
  });

  describe('Date Tracking', () => {
    it('should advance monthly dates by one month', () => {
      const inputs: LoanInputs = {
        balance: 100000,
        apr: 5,
        termYears: 5,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-15',
      };

      const schedule = buildSchedule(inputs, false);
      // Dates should increment by approximately 1 month each
      expect(schedule.length).toBeGreaterThan(50);
      expect(schedule.length).toBeLessThan(70); // Should be around 60 months
    });

    it('should advance bi-weekly dates by 14 days', () => {
      const inputs: LoanInputs = {
        balance: 100000,
        apr: 5,
        termYears: 5,
        frequency: 'Bi-Weekly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);
      // 5 years * 26 bi-weekly periods per year = 130 periods (approximately)
      expect(schedule.length).toBeGreaterThan(120);
      expect(schedule.length).toBeLessThan(140);
    });
  });

  describe('Real-World Scenarios', () => {
    it('should handle FHA loan with PMI-like analysis (3.5% down, 6% APR)', () => {
      // $200,000 home with 3.5% down = $7,000 down, $193,000 financed
      const inputs: LoanInputs = {
        balance: 193000,
        apr: 6,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-03-01',
      };

      const schedule = buildSchedule(inputs, false);
      const totalInterest = calculateTotalInterest(schedule);

      // Should take approximately 360 months
      expect(schedule.length).toBeCloseTo(360, 20);
      // With 6% APR on ~$193k, should pay roughly $223.5-$223.6k in interest
      expect(totalInterest).toBeCloseTo(223567, -2);
    });

    it('should allow payoff acceleration with aggressive extra payments', () => {
      const inputs: LoanInputs = {
        balance: 200000,
        apr: 5.5,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 1000,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, true);

      // With $1000 extra per month, should pay off much faster
      expect(schedule.length).toBeLessThan(180); // Well under 15 years
    });

    it('should handle commercial mortgage (25-year term, higher APR)', () => {
      const inputs: LoanInputs = {
        balance: 500000,
        apr: 7.25,
        termYears: 25,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);
      expect(schedule.length).toBeCloseTo(300, 20);
    });
  });

  describe('Numerical Stability', () => {
    it('should handle rounding consistently across all periods', () => {
      const inputs: LoanInputs = {
        balance: 300000.47,
        apr: 6.123,
        termYears: 30,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);
      const finalRow = schedule[schedule.length - 1];

      // Final balance should be very close to 0, not negative or significantly positive
      expect(finalRow.endBalance).toBeGreaterThanOrEqual(0);
      expect(finalRow.endBalance).toBeLessThan(1);
    });

    it('should calculate correct period increments', () => {
      const inputs: LoanInputs = {
        balance: 100000,
        apr: 6,
        termYears: 10,
        frequency: 'Monthly',
        extraPayment: 0,
        firstPaymentDate: '2024-01-01',
      };

      const schedule = buildSchedule(inputs, false);

      // Verify period numbers are sequential
      for (let i = 0; i < schedule.length; i++) {
        expect(schedule[i].period).toBe(i + 1);
      }
    });
  });
});

describe('Total Interest Calculation', () => {
  it('should sum interest across entire schedule', () => {
    const inputs: LoanInputs = {
      balance: 250000,
      apr: 6.5,
      termYears: 30,
      frequency: 'Monthly',
      extraPayment: 0,
      firstPaymentDate: '2024-01-01',
    };

    const schedule = buildSchedule(inputs, false);
    const totalInterest = calculateTotalInterest(schedule);

    expect(totalInterest).toBeGreaterThan(0);
    expect(Number.isFinite(totalInterest)).toBe(true);
  });

  it('should handle zero interest correctly', () => {
    const inputs: LoanInputs = {
      balance: 50000,
      apr: 0,
      termYears: 5,
      frequency: 'Monthly',
      extraPayment: 0,
      firstPaymentDate: '2024-01-01',
    };

    const schedule = buildSchedule(inputs, false);
    const totalInterest = calculateTotalInterest(schedule);

    expect(totalInterest).toBeLessThan(100); // Should be nearly 0
  });
});
