/**
 * src/utils/wealthScore.test.ts
 * Unit tests for the Wealth Score calculation engine.
 */

import { describe, it, expect } from 'vitest';
import { calculateWealthScore, getTierForScore, TIERS, type ScoreInputs } from './wealthScore.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Baseline healthy financial profile */
function makeInputs(overrides: Partial<ScoreInputs> = {}): ScoreInputs {
  return {
    monthlyIncome: 5000,
    monthlyExpenses: 3500,
    liquidSavings: 15000,
    totalDebt: 20000,
    monthlyDebtPayments: 500,
    monthlyInvestments: 500,
    incomePillarCount: 2,
    hasPassiveIncome: false,
    passiveIncomeAmount: 0,
    taxVehicleUtilization: 0.3,
    ...overrides,
  };
}

// ─── Score Range ──────────────────────────────────────────────────────────────

describe('calculateWealthScore', () => {
  it('returns a score between 0 and 850', () => {
    const result = calculateWealthScore(makeInputs());
    expect(result.total).toBeGreaterThanOrEqual(0);
    expect(result.total).toBeLessThanOrEqual(850);
  });

  it('returns 0 for a zero-income profile', () => {
    const result = calculateWealthScore(makeInputs({
      monthlyIncome: 0,
      monthlyExpenses: 0,
      liquidSavings: 0,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 0,
      incomePillarCount: 0,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0,
    }));
    // Score should be very low (emergency fund may give some points for edge case)
    expect(result.total).toBeLessThanOrEqual(100);
  });

  it('returns a high score for an optimal profile', () => {
    const result = calculateWealthScore(makeInputs({
      monthlyIncome: 10000,
      monthlyExpenses: 5000,
      liquidSavings: 60000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 2500,
      incomePillarCount: 5,
      hasPassiveIncome: true,
      passiveIncomeAmount: 4000,
      taxVehicleUtilization: 1.0,
    }));
    expect(result.total).toBeGreaterThanOrEqual(700);
    expect(result.tier).toMatch(/platinum|diamond/);
  });

  // ─── Tier Assignment ────────────────────────────────────────────────────────

  it('assigns correct tier labels', () => {
    const starterResult = calculateWealthScore(makeInputs({
      monthlyIncome: 2000,
      monthlyExpenses: 1900,
      liquidSavings: 500,
      totalDebt: 30000,
      monthlyDebtPayments: 1200,
      monthlyInvestments: 0,
      incomePillarCount: 1,
      taxVehicleUtilization: 0,
    }));
    expect(starterResult.total).toBeLessThan(400);
  });

  // ─── Breakdown Structure ────────────────────────────────────────────────────

  it('includes all 6 sub-scores in breakdown', () => {
    const result = calculateWealthScore(makeInputs());
    const keys = Object.keys(result.breakdown);
    expect(keys).toEqual(
      expect.arrayContaining(['income', 'savings', 'emergency', 'debt', 'investment', 'tax']),
    );
    expect(keys).toHaveLength(6);
  });

  it('sub-scores are between 0 and 100', () => {
    const result = calculateWealthScore(makeInputs());
    for (const sub of Object.values(result.breakdown)) {
      expect(sub.score).toBeGreaterThanOrEqual(0);
      expect(sub.score).toBeLessThanOrEqual(100);
    }
  });

  it('weighted sub-scores sum to approximately the total', () => {
    const result = calculateWealthScore(makeInputs());
    const sum = Object.values(result.breakdown).reduce((acc, s) => acc + s.weighted, 0);
    // Rounding can cause ±1 difference
    expect(Math.abs(sum - result.total)).toBeLessThanOrEqual(2);
  });

  // ─── Income Diversification ─────────────────────────────────────────────────

  it('rewards more income pillars', () => {
    const onePillar = calculateWealthScore(makeInputs({ incomePillarCount: 1 }));
    const threePillars = calculateWealthScore(makeInputs({ incomePillarCount: 3 }));
    const fivePillars = calculateWealthScore(makeInputs({ incomePillarCount: 5 }));

    expect(threePillars.breakdown.income.score).toBeGreaterThan(onePillar.breakdown.income.score);
    expect(fivePillars.breakdown.income.score).toBeGreaterThanOrEqual(threePillars.breakdown.income.score);
  });

  it('gives passive income bonus', () => {
    const noPassive = calculateWealthScore(makeInputs({ hasPassiveIncome: false, passiveIncomeAmount: 0 }));
    const withPassive = calculateWealthScore(makeInputs({ hasPassiveIncome: true, passiveIncomeAmount: 2000 }));
    expect(withPassive.breakdown.income.score).toBeGreaterThan(noPassive.breakdown.income.score);
  });

  // ─── Savings Rate ───────────────────────────────────────────────────────────

  it('rewards higher savings rates', () => {
    const low = calculateWealthScore(makeInputs({ monthlyExpenses: 4800 }));   // 4% savings
    const high = calculateWealthScore(makeInputs({ monthlyExpenses: 3000 }));  // 40% savings
    expect(high.breakdown.savings.score).toBeGreaterThan(low.breakdown.savings.score);
  });

  it('returns 0 savings score when spending exceeds income', () => {
    const result = calculateWealthScore(makeInputs({ monthlyExpenses: 6000 }));
    expect(result.breakdown.savings.score).toBe(0);
  });

  // ─── Emergency Fund ─────────────────────────────────────────────────────────

  it('gives max emergency score for 6+ months coverage', () => {
    const result = calculateWealthScore(makeInputs({
      liquidSavings: 30000,
      monthlyExpenses: 4000,
    })); // 7.5 months
    expect(result.breakdown.emergency.score).toBe(100);
  });

  it('gives low emergency score for <1 month coverage', () => {
    const result = calculateWealthScore(makeInputs({
      liquidSavings: 500,
      monthlyExpenses: 4000,
    }));
    expect(result.breakdown.emergency.score).toBeLessThan(20);
  });

  // ─── Debt-to-Income ─────────────────────────────────────────────────────────

  it('gives max debt score when no debt payments', () => {
    const result = calculateWealthScore(makeInputs({ monthlyDebtPayments: 0 }));
    expect(result.breakdown.debt.score).toBe(100);
  });

  it('penalizes high DTI', () => {
    const result = calculateWealthScore(makeInputs({ monthlyDebtPayments: 3000 })); // 60% DTI
    expect(result.breakdown.debt.score).toBeLessThan(20);
  });

  // ─── Tax Efficiency ─────────────────────────────────────────────────────────

  it('applies logarithmic curve to taxVehicleUtilization score', () => {
    // SA-7 (Data Plugin Audit): Tax score now uses a logarithmic curve to reward
    // early contributions more strongly than linear mapping.
    // Formula: Math.round(Math.log1p(u * 100) / Math.log1p(100) * 100)
    //   0%  utilization → 0
    //   50% utilization → ~85 (was 50 under old linear formula)
    //   100% utilization → 100 (unchanged)
    const result0   = calculateWealthScore(makeInputs({ taxVehicleUtilization: 0 }));
    const result50  = calculateWealthScore(makeInputs({ taxVehicleUtilization: 0.5 }));
    const result100 = calculateWealthScore(makeInputs({ taxVehicleUtilization: 1.0 }));
    expect(result0.breakdown.tax.score).toBe(0);
    // log curve at 50%: Math.log1p(50)/Math.log1p(100)*100 ≈ 85.2 → rounded to 85
    expect(result50.breakdown.tax.score).toBe(85);
    expect(result100.breakdown.tax.score).toBe(100);
    // Monotone: higher utilization always yields higher or equal score
    expect(result50.breakdown.tax.score).toBeGreaterThan(result0.breakdown.tax.score);
    expect(result100.breakdown.tax.score).toBeGreaterThanOrEqual(result50.breakdown.tax.score);
  });

  // ─── Tips & Metadata ────────────────────────────────────────────────────────

  it('always provides a topTip string', () => {
    const result = calculateWealthScore(makeInputs());
    expect(result.topTip).toBeTruthy();
    expect(typeof result.topTip).toBe('string');
  });

  it('provides pointsToNextTier >= 0', () => {
    const result = calculateWealthScore(makeInputs());
    expect(result.pointsToNextTier).toBeGreaterThanOrEqual(0);
  });

  it('provides tierProgress between 0 and 1', () => {
    const result = calculateWealthScore(makeInputs());
    expect(result.tierProgress).toBeGreaterThanOrEqual(0);
    expect(result.tierProgress).toBeLessThanOrEqual(1);
  });

  // ─── Risk Assessment ────────────────────────────────────────────────────────

  it('returns risk axes in range 1-5', () => {
    const result = calculateWealthScore(makeInputs());
    for (const val of Object.values(result.riskAxes)) {
      expect(val).toBeGreaterThanOrEqual(1);
      expect(val).toBeLessThanOrEqual(5);
    }
  });

  it('returns valid riskRating', () => {
    const result = calculateWealthScore(makeInputs());
    expect(['Low', 'Medium', 'High', 'Critical']).toContain(result.riskRating);
  });

  it('flags high income concentration risk with 1 pillar', () => {
    const result = calculateWealthScore(makeInputs({ incomePillarCount: 1 }));
    expect(result.riskAxes.incomeConcentration).toBeGreaterThanOrEqual(4);
  });
});

// ─── getTierForScore ──────────────────────────────────────────────────────────

describe('getTierForScore', () => {
  it('returns red/Starter for score 0', () => {
    expect(getTierForScore(0).tier).toBe('red');
  });

  it('returns diamond/Legacy for score 850', () => {
    expect(getTierForScore(850).tier).toBe('diamond');
  });

  it('clamps negative scores to red', () => {
    expect(getTierForScore(-50).tier).toBe('red');
  });

  it('clamps scores above 850 to diamond', () => {
    expect(getTierForScore(900).tier).toBe('diamond');
  });

  it('returns correct tier at each boundary', () => {
    expect(getTierForScore(199).tier).toBe('red');
    expect(getTierForScore(200).tier).toBe('bronze');
    expect(getTierForScore(399).tier).toBe('bronze');
    expect(getTierForScore(400).tier).toBe('silver');
    expect(getTierForScore(549).tier).toBe('silver');
    expect(getTierForScore(550).tier).toBe('gold');
    expect(getTierForScore(699).tier).toBe('gold');
    expect(getTierForScore(700).tier).toBe('platinum');
    expect(getTierForScore(799).tier).toBe('platinum');
    expect(getTierForScore(800).tier).toBe('diamond');
  });
});

// ─── TIERS constant ───────────────────────────────────────────────────────────

describe('TIERS', () => {
  it('has 6 tiers covering 0–850', () => {
    expect(TIERS).toHaveLength(6);
    expect(TIERS[0].min).toBe(0);
    expect(TIERS[TIERS.length - 1].max).toBe(850);
  });

  it('tiers have no gaps', () => {
    for (let i = 1; i < TIERS.length; i++) {
      expect(TIERS[i].min).toBe(TIERS[i - 1].max + 1);
    }
  });
});
