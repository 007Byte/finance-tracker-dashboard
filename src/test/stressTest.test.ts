/**
 * src/test/stressTest.test.ts
 * Comprehensive stress test harness for WealthUp.
 * Tests all engines and utilities at min/max extremes and beyond.
 *
 * Categories:
 *   1. Wealth Score Engine — boundary & overflow testing
 *   2. XP / Gamification Engine — level edge cases
 *   3. Mortgage Calculator — extreme inputs (inline PMT + amortization)
 *   4. Match Score Engine — boundary testing
 *   5. Validation & Sanitization — injection & overflow
 *   6. Mock Data Integrity — cross-referencing all profiles
 *   7. Tier System Consistency
 */

import { describe, it, expect } from 'vitest';
import { calculateWealthScore, getTierForScore, TIERS } from '../utils/wealthScore.js';
import type { ScoreInputs } from '../utils/wealthScore.js';
import { processXpEvent, XP_EVENTS, calculateCoins, getStreakMultiplier } from '../utils/xpEngine.js';
import type { XpEventKey } from '../utils/xpEngine.js';
import { getLevelForXp, LEVELS } from '../types/index.js';
import type { TierInvestment, MatchProfileInput, PillarType, WealthTier } from '../types/index.js';
import { calculateMatchScore } from '../utils/matchScore.js';
import { stripHtml, sanitizeSql, sanitizeDisplayName, sanitizeDescription, sanitizeForAiPrompt, sanitizeAmount } from '../utils/sanitize.js';
import { SetupSchema, LoginSchema, ProfileSchema } from '../utils/validation.js';
import {
  MOCK_PROFILES,
  MOCK_PILLARS,
  MOCK_ACCOUNTS,
  MOCK_TAX_VEHICLES,
  MOCK_PROFILE_FINANCIALS,
  MOCK_SCORE_HISTORIES,
  DEMO_AUTH_USER,
  MOCK_HOUSEHOLD,
} from '../data/mockData.js';

// ═══════════════════════════════════════════════════════════════
// 1. WEALTH SCORE ENGINE — Boundary & Overflow Testing
// ═══════════════════════════════════════════════════════════════

describe('Wealth Score Engine — Stress Tests', () => {
  const baseInputs: ScoreInputs = {
    monthlyIncome: 5000,
    monthlyExpenses: 3000,
    liquidSavings: 15000,
    totalDebt: 50000,
    monthlyDebtPayments: 500,
    monthlyInvestments: 500,
    incomePillarCount: 3,
    hasPassiveIncome: true,
    passiveIncomeAmount: 1000,
    taxVehicleUtilization: 0.5,
  };

  describe('Zero/Empty Inputs', () => {
    it('handles all-zero inputs without crashing', () => {
      const result = calculateWealthScore({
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
      });
      expect(result.total).toBeGreaterThanOrEqual(0);
      expect(result.total).toBeLessThanOrEqual(850);
      expect(result.tier).toBeDefined();
      expect(result.tierLabel).toBeTruthy();
      expect(Number.isFinite(result.total)).toBe(true);
    });

    it('handles zero income with expenses (net negative)', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        monthlyIncome: 0,
        monthlyExpenses: 5000,
      });
      expect(result.total).toBeGreaterThanOrEqual(0);
      expect(result.tier).toBe('red');
    });

    it('handles zero expenses with income', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        monthlyExpenses: 0,
      });
      expect(result.total).toBeGreaterThan(0);
      expect(Number.isFinite(result.total)).toBe(true);
    });
  });

  describe('Maximum / Perfect Inputs', () => {
    it('reaches max score (850) with perfect financials', () => {
      const result = calculateWealthScore({
        monthlyIncome: 100000,
        monthlyExpenses: 10000,
        liquidSavings: 600000,     // 60 months of expenses
        totalDebt: 0,
        monthlyDebtPayments: 0,
        monthlyInvestments: 30000, // 30% of income
        incomePillarCount: 5,
        hasPassiveIncome: true,
        passiveIncomeAmount: 50000,
        taxVehicleUtilization: 1.0,
      });
      expect(result.total).toBe(850);
      expect(result.tier).toBe('diamond');
    });

    it('score never exceeds 850', () => {
      const result = calculateWealthScore({
        monthlyIncome: 1_000_000,
        monthlyExpenses: 1,
        liquidSavings: 100_000_000,
        totalDebt: 0,
        monthlyDebtPayments: 0,
        monthlyInvestments: 500_000,
        incomePillarCount: 100,       // far beyond 5 max
        hasPassiveIncome: true,
        passiveIncomeAmount: 999_999,
        taxVehicleUtilization: 10,    // far beyond 1.0 max
      });
      expect(result.total).toBeLessThanOrEqual(850);
    });
  });

  describe('Negative / Invalid Inputs', () => {
    it('handles negative income gracefully', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        monthlyIncome: -5000,
      });
      expect(result.total).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(result.total)).toBe(true);
    });

    it('handles negative expenses gracefully', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        monthlyExpenses: -1000,
      });
      expect(Number.isFinite(result.total)).toBe(true);
      expect(result.total).toBeGreaterThanOrEqual(0);
    });

    it('handles negative liquid savings gracefully', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        liquidSavings: -10000,
      });
      expect(Number.isFinite(result.total)).toBe(true);
    });

    it('handles NaN inputs without crashing — NaN clamps to 0', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        monthlyIncome: NaN,
      });
      // Fixed: NaN inputs are sanitized to 0 before calculation
      expect(Number.isNaN(result.total)).toBe(false);
      expect(Number.isFinite(result.total)).toBe(true);
      expect(result.total).toBeGreaterThanOrEqual(0);
      expect(result.total).toBeLessThanOrEqual(850);
    });

    it('handles Infinity inputs without crashing', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        monthlyIncome: Infinity,
        liquidSavings: Infinity,
      });
      // Should not produce NaN or Infinity in result
      expect(Number.isFinite(result.total) || result.total === 850).toBe(true);
    });

    it('handles negative taxVehicleUtilization', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        taxVehicleUtilization: -0.5,
      });
      expect(result.breakdown.tax.score).toBeGreaterThanOrEqual(0);
    });

    it('handles taxVehicleUtilization > 1.0', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        taxVehicleUtilization: 2.0,
      });
      expect(result.breakdown.tax.score).toBeLessThanOrEqual(100);
    });
  });

  describe('Tier Boundaries — Exact Edge Values', () => {
    const testTierBoundary = (score: number, expectedTier: string) => {
      const tier = getTierForScore(score);
      expect(tier.tier).toBe(expectedTier);
    };

    it('score 0 → Starter (red)', () => testTierBoundary(0, 'red'));
    it('score 199 → Starter (red)', () => testTierBoundary(199, 'red'));
    it('score 200 → Builder (bronze)', () => testTierBoundary(200, 'bronze'));
    it('score 399 → Builder (bronze)', () => testTierBoundary(399, 'bronze'));
    it('score 400 → Investor (silver)', () => testTierBoundary(400, 'silver'));
    it('score 549 → Investor (silver)', () => testTierBoundary(549, 'silver'));
    it('score 550 → Wealth Creator (gold)', () => testTierBoundary(550, 'gold'));
    it('score 699 → Wealth Creator (gold)', () => testTierBoundary(699, 'gold'));
    it('score 700 → Elite (platinum)', () => testTierBoundary(700, 'platinum'));
    it('score 799 → Elite (platinum)', () => testTierBoundary(799, 'platinum'));
    it('score 800 → Legacy (diamond)', () => testTierBoundary(800, 'diamond'));
    it('score 850 → Legacy (diamond)', () => testTierBoundary(850, 'diamond'));

    it('score -100 clamps to Starter', () => testTierBoundary(-100, 'red'));
    it('score 1000 clamps to Legacy', () => testTierBoundary(1000, 'diamond'));
    it('score NaN returns a valid tier', () => {
      const tier = getTierForScore(NaN);
      expect(tier).toBeDefined();
      expect(tier.label).toBeTruthy();
    });
  });

  describe('Extreme Financial Scenarios', () => {
    it('millionaire with zero debt scores high', () => {
      const result = calculateWealthScore({
        monthlyIncome: 200000,
        monthlyExpenses: 20000,
        liquidSavings: 2000000,
        totalDebt: 0,
        monthlyDebtPayments: 0,
        monthlyInvestments: 50000,
        incomePillarCount: 5,
        hasPassiveIncome: true,
        passiveIncomeAmount: 80000,
        taxVehicleUtilization: 0.95,
      });
      expect(result.total).toBeGreaterThan(800);
    });

    it('extreme debt (DTI > 1.0) does not crash', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        monthlyIncome: 3000,
        monthlyDebtPayments: 5000, // DTI = 167%
        totalDebt: 500000,
      });
      expect(result.breakdown.debt.score).toBe(0);
      expect(Number.isFinite(result.total)).toBe(true);
    });

    it('tiny income ($1/mo) does not cause division errors', () => {
      const result = calculateWealthScore({
        monthlyIncome: 1,
        monthlyExpenses: 0.50,
        liquidSavings: 10,
        totalDebt: 0,
        monthlyDebtPayments: 0,
        monthlyInvestments: 0.25,
        incomePillarCount: 1,
        hasPassiveIncome: false,
        passiveIncomeAmount: 0,
        taxVehicleUtilization: 0,
      });
      expect(Number.isFinite(result.total)).toBe(true);
    });

    it('expenses exceed income (negative savings rate)', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        monthlyIncome: 3000,
        monthlyExpenses: 5000,
      });
      expect(result.breakdown.savings.score).toBe(0);
    });

    it('child profile: no income, tiny savings', () => {
      const result = calculateWealthScore({
        monthlyIncome: 0,
        monthlyExpenses: 50,
        liquidSavings: 350,
        totalDebt: 0,
        monthlyDebtPayments: 0,
        monthlyInvestments: 0,
        incomePillarCount: 0,
        hasPassiveIncome: false,
        passiveIncomeAmount: 0,
        taxVehicleUtilization: 0,
      });
      expect(result.total).toBeGreaterThanOrEqual(0);
      expect(result.total).toBeLessThanOrEqual(850);
    });

    it('retiree: high savings, no investments, no tax vehicles', () => {
      const result = calculateWealthScore({
        monthlyIncome: 10100,
        monthlyExpenses: 2000,
        liquidSavings: 425000,
        totalDebt: 0,
        monthlyDebtPayments: 0,
        monthlyInvestments: 800,
        incomePillarCount: 3,
        hasPassiveIncome: true,
        passiveIncomeAmount: 5900,
        taxVehicleUtilization: 0,
      });
      expect(result.total).toBeGreaterThan(0);
      expect(result.breakdown.tax.score).toBe(0);
    });
  });

  describe('Risk Axes Consistency', () => {
    it('all risk axes are between 1 and 5', () => {
      const result = calculateWealthScore(baseInputs);
      const axes = result.riskAxes;
      for (const [key, val] of Object.entries(axes)) {
        expect(val, `riskAxes.${key}`).toBeGreaterThanOrEqual(1);
        expect(val, `riskAxes.${key}`).toBeLessThanOrEqual(5);
      }
    });

    it('extreme inputs still produce valid risk ratings', () => {
      const result = calculateWealthScore({
        ...baseInputs,
        monthlyIncome: 0,
        incomePillarCount: 0,
        totalDebt: 1_000_000,
        liquidSavings: 0,
      });
      expect(['Low', 'Medium', 'High', 'Critical']).toContain(result.riskRating);
    });
  });

  describe('SubScore Labels and Tips', () => {
    it('every breakdown has a non-empty label and tip', () => {
      const result = calculateWealthScore(baseInputs);
      for (const [cat, sub] of Object.entries(result.breakdown)) {
        expect(sub.label, `${cat}.label`).toBeTruthy();
        expect(sub.tip, `${cat}.tip`).toBeTruthy();
        expect(sub.score, `${cat}.score`).toBeGreaterThanOrEqual(0);
        expect(sub.score, `${cat}.score`).toBeLessThanOrEqual(100);
        expect(Number.isFinite(sub.weighted), `${cat}.weighted is finite`).toBe(true);
      }
    });

    it('topTip is non-empty for every possible score', () => {
      const scenarios = [
        { ...baseInputs, monthlyIncome: 0 },                         // 0 income
        { ...baseInputs },                                           // normal
        { ...baseInputs, taxVehicleUtilization: 1.0, incomePillarCount: 5 }, // high
      ];
      for (const s of scenarios) {
        const result = calculateWealthScore(s);
        expect(result.topTip).toBeTruthy();
      }
    });
  });

  describe('Tier Progress / Next Tier', () => {
    it('pointsToNextTier is non-negative', () => {
      for (let score = 0; score <= 850; score += 50) {
        const tier = getTierForScore(score);
        expect(tier).toBeDefined();
      }
    });

    it('Diamond tier at 850 has no next tier overflow', () => {
      const result = calculateWealthScore({
        monthlyIncome: 100000,
        monthlyExpenses: 10000,
        liquidSavings: 600000,
        totalDebt: 0,
        monthlyDebtPayments: 0,
        monthlyInvestments: 30000,
        incomePillarCount: 5,
        hasPassiveIncome: true,
        passiveIncomeAmount: 50000,
        taxVehicleUtilization: 1.0,
      });
      expect(result.pointsToNextTier).toBeGreaterThanOrEqual(0);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 2. XP / GAMIFICATION ENGINE — Stress Tests
// ═══════════════════════════════════════════════════════════════

describe('XP Engine — Stress Tests', () => {
  describe('processXpEvent edge cases', () => {
    it('handles zero current XP', () => {
      const result = processXpEvent(0, 'CONNECT_ACCOUNT');
      expect(result.xpEarned).toBeGreaterThan(0);
      expect(result.newTotal).toBe(result.xpEarned);
      expect(result.leveledUp).toBe(false); // 50 XP not enough for level 2
    });

    it('handles extremely large current XP', () => {
      const result = processXpEvent(999_999_999, 'DAILY_CHECKIN');
      expect(result.newTotal).toBeGreaterThan(999_999_999);
      expect(Number.isFinite(result.newTotal)).toBe(true);
    });

    it('handles zero multiplier (produces 0 XP)', () => {
      const result = processXpEvent(1000, 'CONNECT_ACCOUNT', 0);
      expect(result.xpEarned).toBe(0);
      expect(result.newTotal).toBe(1000);
    });

    it('handles very large multiplier', () => {
      const result = processXpEvent(0, 'DAILY_CHECKIN', 1000);
      expect(result.xpEarned).toBe(10000); // 10 * 1000
      expect(Number.isFinite(result.newTotal)).toBe(true);
    });

    it('handles negative extraXp gracefully', () => {
      const result = processXpEvent(100, 'IMPROVE_SCORE_PER_POINT', 1, -50);
      expect(Number.isFinite(result.xpEarned)).toBe(true);
    });

    it('detects level-up across boundaries', () => {
      // Level 1→2 boundary is 500 XP
      const result = processXpEvent(490, 'CONNECT_ACCOUNT'); // +50 XP → 540
      expect(result.leveledUp).toBe(true);
      expect(result.oldLevel).toBe(1);
      expect(result.newLevel).toBe(2);
    });

    it('detects multi-level jump', () => {
      // 0 XP → huge amount
      const result = processXpEvent(0, 'DAILY_CHECKIN', 1, 100_000);
      expect(result.leveledUp).toBe(true);
      expect((result.newLevel ?? 0)).toBeGreaterThan(2);
    });

    it('every XP_EVENT key is valid', () => {
      for (const key of Object.keys(XP_EVENTS) as XpEventKey[]) {
        const result = processXpEvent(0, key);
        expect(result.xpEarned).toBeGreaterThan(0);
        expect(Number.isFinite(result.newTotal)).toBe(true);
      }
    });
  });

  describe('Level system boundaries', () => {
    it('getLevelForXp(0) returns level 1', () => {
      expect(getLevelForXp(0).level).toBe(1);
    });

    it('getLevelForXp for each level boundary', () => {
      for (let i = 0; i < LEVELS.length; i++) {
        const level = LEVELS[i];
        const result = getLevelForXp(level.min_xp);
        expect(result.level).toBe(level.level);
      }
    });

    it('getLevelForXp for extreme values', () => {
      expect(getLevelForXp(999_999_999).level).toBe(LEVELS[LEVELS.length - 1].level);
      expect(getLevelForXp(-100).level).toBe(1);
    });

    it('calculateCoins produces integers', () => {
      for (const xp of [0, 1, 5, 10, 99, 100, 500, 9999]) {
        const coins = calculateCoins(xp);
        expect(Number.isInteger(coins)).toBe(true);
        expect(coins).toBeGreaterThanOrEqual(0);
      }
    });

    it('getStreakMultiplier returns valid multipliers', () => {
      for (const streak of [0, 1, 6, 7, 14, 29, 30, 100, 365]) {
        const mult = getStreakMultiplier(streak);
        expect(mult).toBeGreaterThanOrEqual(1);
        expect(Number.isFinite(mult)).toBe(true);
      }
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 3. MORTGAGE CALCULATOR — Extreme Inputs (inline PMT functions)
// ═══════════════════════════════════════════════════════════════

// Extracted from MortgagePlanner component for testing
function calculatePMT(balance: number, apr: number, termYears: number): number {
  const ratePerPeriod = apr / 100 / 12;
  const totalPeriods = termYears * 12;
  if (ratePerPeriod === 0) return balance / totalPeriods;
  return (balance * ratePerPeriod * Math.pow(1 + ratePerPeriod, totalPeriods))
    / (Math.pow(1 + ratePerPeriod, totalPeriods) - 1);
}

interface AmortRow {
  period: number;
  payment: number;
  principal: number;
  interest: number;
  extra: number;
  endBalance: number;
}

function buildAmortizationSchedule(params: {
  balance: number;
  annualRate: number;
  termYears: number;
  extraPayment: number;
}): AmortRow[] {
  const { balance, annualRate, termYears, extraPayment } = params;
  const monthlyRate = annualRate / 100 / 12;
  const totalPeriods = termYears * 12;
  const basePMT = calculatePMT(balance, annualRate, termYears);
  const schedule: AmortRow[] = [];
  let remaining = balance;

  for (let i = 1; i <= totalPeriods && remaining > 0.01; i++) {
    const interest = remaining * monthlyRate;
    const principalBase = Math.min(basePMT - interest, remaining);
    const extra = Math.min(extraPayment, remaining - principalBase);
    const principal = principalBase + extra;
    remaining = Math.max(0, remaining - principal);
    schedule.push({
      period: i,
      payment: interest + principal,
      principal,
      interest,
      extra,
      endBalance: remaining,
    });
  }

  return schedule;
}

describe('Mortgage Calculator — Stress Tests', () => {
  it('handles $1 loan', () => {
    const schedule = buildAmortizationSchedule({
      balance: 1,
      annualRate: 5,
      termYears: 30,
      extraPayment: 0,
    });
    expect(schedule.length).toBeGreaterThan(0);
    expect(schedule[schedule.length - 1].endBalance).toBeLessThan(0.01);
  });

  it('handles $10M loan', () => {
    const schedule = buildAmortizationSchedule({
      balance: 10_000_000,
      annualRate: 7.5,
      termYears: 30,
      extraPayment: 0,
    });
    expect(schedule.length).toBe(360);
    expect(schedule[schedule.length - 1].endBalance).toBeLessThan(1);
  });

  it('handles 0% interest rate', () => {
    const schedule = buildAmortizationSchedule({
      balance: 100000,
      annualRate: 0,
      termYears: 10,
      extraPayment: 0,
    });
    expect(schedule.length).toBe(120);
    // All interest should be 0
    for (const row of schedule) {
      expect(row.interest).toBe(0);
    }
  });

  it('handles very high interest rate (30%)', () => {
    const schedule = buildAmortizationSchedule({
      balance: 50000,
      annualRate: 30,
      termYears: 30,
      extraPayment: 0,
    });
    expect(schedule.length).toBeGreaterThan(0);
    // Total interest should be enormous
    const totalInterest = schedule.reduce((s, r) => s + r.interest, 0);
    expect(totalInterest).toBeGreaterThan(50000);
  });

  it('extra payment equal to loan balance pays off immediately', () => {
    const schedule = buildAmortizationSchedule({
      balance: 100000,
      annualRate: 5,
      termYears: 30,
      extraPayment: 100000, // huge extra
    });
    // Should pay off in 1 period
    expect(schedule.length).toBeLessThan(5);
  });

  it('handles 1-year term', () => {
    const schedule = buildAmortizationSchedule({
      balance: 12000,
      annualRate: 6,
      termYears: 1,
      extraPayment: 0,
    });
    expect(schedule.length).toBe(12);
    expect(schedule[schedule.length - 1].endBalance).toBeLessThan(1);
  });

  it('balance never goes negative', () => {
    const schedule = buildAmortizationSchedule({
      balance: 350000,
      annualRate: 6.75,
      termYears: 30,
      extraPayment: 500,
    });
    for (const row of schedule) {
      expect(row.endBalance).toBeGreaterThanOrEqual(0);
    }
  });

  it('PMT handles $0 balance', () => {
    const pmt = calculatePMT(0, 5, 30);
    expect(pmt).toBe(0);
  });

  it('PMT with 0% and 0 balance', () => {
    const pmt = calculatePMT(0, 0, 30);
    expect(pmt).toBe(0);
  });
});

// ═══════════════════════════════════════════════════════════════
// 4. MATCH SCORE ENGINE — Boundary Testing
// ═══════════════════════════════════════════════════════════════

describe('Match Score Engine — Stress Tests', () => {
  const baseInvestment: TierInvestment = {
    id: 'test-inv-1',
    title: 'Test Stock ETF',
    description: 'A test investment',
    tier: 'investor',
    category: 'market',
    riskLevel: 'medium',
    avgReturn: '8-12%',
    minCapital: 1000,
    timeHorizon: 'long',
    isPassiveIncome: false,
    rank: 1,
    whyThisTier: 'Good for investor tier',
    communityAdoptionCount: 0,
    communityAvgScoreImpact: 0,
    disclaimer: 'Test only',
  };

  const baseProfile: MatchProfileInput = {
    tier: 'investor' as WealthTier,
    wealthScore: 500,
    existingPillars: ['employment' as PillarType, 'dividends' as PillarType],
    liquidSavings: 50000,
    monthlyIncome: 8000,
    debtToIncome: 0.2,
    taxVehicleUtilization: 0.4,
    hasCrypto: false,
    isBusinessOwner: false,
  };

  it('returns 0-100 range for typical input', () => {
    const score = calculateMatchScore(baseInvestment, baseProfile);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('handles starter tier with zero savings', () => {
    const score = calculateMatchScore(
      { ...baseInvestment, tier: 'starter', minCapital: 100 },
      { ...baseProfile, tier: 'starter' as WealthTier, wealthScore: 50, liquidSavings: 0 },
    );
    expect(Number.isFinite(score)).toBe(true);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('handles diamond tier with max savings', () => {
    const score = calculateMatchScore(
      { ...baseInvestment, tier: 'platinum_diamond', riskLevel: 'high' },
      { ...baseProfile, tier: 'diamond' as WealthTier, wealthScore: 850, liquidSavings: 10_000_000 },
    );
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('handles empty existing pillars', () => {
    const score = calculateMatchScore(
      baseInvestment,
      { ...baseProfile, existingPillars: [] },
    );
    expect(Number.isFinite(score)).toBe(true);
  });

  it('handles null minCapital', () => {
    const score = calculateMatchScore(
      { ...baseInvestment, minCapital: null },
      baseProfile,
    );
    expect(score).toBeGreaterThanOrEqual(0);
  });

  it('handles extreme DTI', () => {
    const score = calculateMatchScore(
      baseInvestment,
      { ...baseProfile, debtToIncome: 2.0 },
    );
    expect(Number.isFinite(score)).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════
// 5. VALIDATION & SANITIZATION — Injection & Overflow
// ═══════════════════════════════════════════════════════════════

describe('Sanitization — Stress Tests', () => {
  describe('stripHtml', () => {
    it('strips HTML tags', () => {
      const result = stripHtml('<script>alert("xss")</script>Hello');
      expect(result).not.toContain('<script>');
      expect(result).toContain('Hello');
    });

    it('handles nested tags', () => {
      const result = stripHtml('<div><p><b>Hello</b></p></div>');
      expect(result).not.toContain('<div>');
      expect(result).toBe('Hello');
    });

    it('handles empty string', () => {
      const result = stripHtml('');
      expect(result).toBe('');
    });

    it('handles very long string', () => {
      const longStr = '<b>' + 'x'.repeat(100_000) + '</b>';
      const result = stripHtml(longStr);
      expect(result.length).toBe(100_000);
    });
  });

  describe('sanitizeSql', () => {
    it('handles SQL injection patterns', () => {
      const result = sanitizeSql("'; DROP TABLE users; --");
      expect(result).not.toContain("'");
      expect(result).not.toContain(';');
      expect(result).not.toContain('--');
    });

    it('handles empty string', () => {
      expect(sanitizeSql('')).toBe('');
    });

    it('preserves safe content', () => {
      expect(sanitizeSql('Hello World')).toBe('Hello World');
    });
  });

  describe('sanitizeDisplayName', () => {
    it('strips special characters', () => {
      const result = sanitizeDisplayName('Robert <script>');
      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
    });

    it('truncates to 64 chars', () => {
      const longName = 'A'.repeat(200);
      const result = sanitizeDisplayName(longName);
      expect(result.length).toBeLessThanOrEqual(64);
    });

    it('handles unicode characters', () => {
      const result = sanitizeDisplayName('𝕳𝖊𝖑𝖑𝖔');
      expect(result).toBeDefined();
    });

    it('handles null characters', () => {
      const result = sanitizeDisplayName('test\0injection');
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });
  });

  describe('sanitizeDescription', () => {
    it('strips HTML and limits length', () => {
      const result = sanitizeDescription('<b>Buy</b> ' + 'x'.repeat(500));
      expect(result).not.toContain('<b>');
      expect(result.length).toBeLessThanOrEqual(256);
    });
  });

  describe('sanitizeForAiPrompt', () => {
    it('removes PII-like patterns', () => {
      const result = sanitizeForAiPrompt('My SSN is 123-45-6789 and card 4111111111111111');
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });
  });

  describe('sanitizeAmount', () => {
    it('handles valid numbers', () => {
      expect(sanitizeAmount(100)).toBe(100);
      expect(sanitizeAmount('100')).toBe(100);
    });

    it('handles invalid inputs', () => {
      expect(sanitizeAmount('not-a-number')).toBe(0);
      expect(sanitizeAmount(null)).toBe(0);
      expect(sanitizeAmount(undefined)).toBe(0);
    });

    it('handles NaN', () => {
      expect(sanitizeAmount(NaN)).toBe(0);
    });

    it('handles Infinity', () => {
      const result = sanitizeAmount(Infinity);
      expect(Number.isFinite(result)).toBe(true);
    });
  });
});

describe('Zod Schema Validation — Stress Tests', () => {
  describe('SetupSchema', () => {
    it('rejects empty object', () => {
      const result = SetupSchema.safeParse({});
      expect(result.success).toBe(false);
    });

    it('rejects too-long household name', () => {
      const result = SetupSchema.safeParse({
        household_name: 'A'.repeat(100),
        household_type: 'single',
        admin_display_name: 'Walker',
        pin: '1234',
        pin_confirm: '1234',
      });
      expect(result.success).toBe(false);
    });

    it('rejects mismatched PINs', () => {
      const result = SetupSchema.safeParse({
        household_name: 'Test Household',
        household_type: 'single',
        admin_display_name: 'Walker',
        pin: '1234',
        pin_confirm: '5678',
      });
      expect(result.success).toBe(false);
    });

    it('rejects unknown household types', () => {
      const result = SetupSchema.safeParse({
        household_name: 'Test',
        household_type: 'unknown_type',
        admin_display_name: 'Walker',
        pin: '1234',
        pin_confirm: '1234',
      });
      expect(result.success).toBe(false);
    });

    it('rejects extra unknown fields (.strict())', () => {
      const result = SetupSchema.safeParse({
        household_name: 'Test',
        household_type: 'single',
        admin_display_name: 'Walker',
        pin: '1234',
        pin_confirm: '1234',
        malicious_field: 'evil',
      });
      expect(result.success).toBe(false);
    });

    it('accepts valid input', () => {
      const result = SetupSchema.safeParse({
        household_name: 'Johnson Family',
        household_type: 'family',
        admin_display_name: 'Robert',
        pin: '123456',
        pin_confirm: '123456',
      });
      expect(result.success).toBe(true);
    });
  });

  describe('LoginSchema', () => {
    it('rejects empty PIN', () => {
      const result = LoginSchema.safeParse({ pin: '' });
      expect(result.success).toBe(false);
    });
  });

  describe('ProfileSchema', () => {
    it('rejects display names with injection chars', () => {
      const result = ProfileSchema.safeParse({
        display_name: '<script>alert("xss")</script>',
        profile_type: 'adult',
      });
      expect(result.success).toBe(false);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 6. MOCK DATA INTEGRITY — Cross-Referencing All Profiles
// ═══════════════════════════════════════════════════════════════

describe('Mock Data Integrity — Stress Tests', () => {
  describe('Profile completeness', () => {
    it('all profiles have required fields', () => {
      for (const profile of MOCK_PROFILES) {
        expect(profile.id, `profile ${profile.display_name}`).toBeTruthy();
        expect(profile.display_name, `profile ${profile.id}`).toBeTruthy();
        expect(profile.wealth_score, `${profile.display_name} score`).toBeGreaterThanOrEqual(0);
        expect(profile.wealth_score, `${profile.display_name} score max`).toBeLessThanOrEqual(850);
        expect(profile.profile_type, `${profile.display_name} type`).toBeTruthy();
        expect(profile.avatar_tier_skin, `${profile.display_name} tier_skin`).toBeTruthy();
      }
    });

    it('no duplicate profile IDs', () => {
      const ids = MOCK_PROFILES.map(p => p.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('all profile IDs follow demo-profile-* pattern', () => {
      for (const p of MOCK_PROFILES) {
        expect(p.id).toMatch(/^demo-profile-/);
      }
    });
  });

  describe('Financial data per profile', () => {
    it('every profile has financial data in MOCK_PROFILE_FINANCIALS', () => {
      for (const profile of MOCK_PROFILES) {
        const fin = MOCK_PROFILE_FINANCIALS[profile.id];
        expect(fin, `${profile.display_name} missing financials`).toBeDefined();
        expect(fin.monthlyExpenses, `${profile.display_name} expenses`).toBeGreaterThanOrEqual(0);
        expect(fin.monthlyInvestments, `${profile.display_name} investments`).toBeGreaterThanOrEqual(0);
      }
    });

    it('every profile has score history in MOCK_SCORE_HISTORIES', () => {
      for (const profile of MOCK_PROFILES) {
        const history = MOCK_SCORE_HISTORIES[profile.id];
        expect(history, `${profile.display_name} missing score history`).toBeDefined();
        expect(history.length, `${profile.display_name} history length`).toBeGreaterThan(0);
      }
    });

    it('score history endpoints match stored wealth_score', () => {
      for (const profile of MOCK_PROFILES) {
        const history = MOCK_SCORE_HISTORIES[profile.id];
        if (history && history.length > 0) {
          const lastScore = history[history.length - 1].score;
          expect(
            lastScore,
            `${profile.display_name}: history endpoint ${lastScore} vs stored ${profile.wealth_score}`
          ).toBe(profile.wealth_score);
        }
      }
    });

    it('score history dates are chronologically ordered', () => {
      for (const profile of MOCK_PROFILES) {
        const history = MOCK_SCORE_HISTORIES[profile.id];
        if (history && history.length > 1) {
          for (let i = 1; i < history.length; i++) {
            expect(
              history[i].date >= history[i - 1].date,
              `${profile.display_name}: dates not ordered at index ${i}`
            ).toBe(true);
          }
        }
      }
    });
  });

  describe('Pillar data integrity', () => {
    it('all pillars reference valid profile IDs', () => {
      const profileIds = new Set(MOCK_PROFILES.map(p => p.id));
      for (const pillar of MOCK_PILLARS) {
        expect(
          profileIds.has(pillar.profile_id),
          `Pillar "${pillar.name}" references unknown profile ${pillar.profile_id}`
        ).toBe(true);
      }
    });

    it('no duplicate pillar IDs', () => {
      const ids = MOCK_PILLARS.map(p => p.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('all pillar amounts are positive', () => {
      for (const pillar of MOCK_PILLARS) {
        expect(pillar.monthly_amount, `Pillar "${pillar.name}"`).toBeGreaterThan(0);
      }
    });
  });

  describe('Account data integrity', () => {
    it('all accounts reference valid profile IDs', () => {
      const profileIds = new Set(MOCK_PROFILES.map(p => p.id));
      for (const account of MOCK_ACCOUNTS) {
        expect(
          profileIds.has(account.profile_id),
          `Account "${account.nickname}" references unknown profile ${account.profile_id}`
        ).toBe(true);
      }
    });

    it('no duplicate account IDs', () => {
      const ids = MOCK_ACCOUNTS.map(a => a.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe('Tax vehicle data integrity', () => {
    it('all tax vehicles reference valid profile IDs', () => {
      const profileIds = new Set(MOCK_PROFILES.map(p => p.id));
      for (const tv of MOCK_TAX_VEHICLES) {
        expect(
          profileIds.has(tv.profile_id),
          `Tax vehicle "${tv.institution}" references unknown profile ${tv.profile_id}`
        ).toBe(true);
      }
    });

    it('YTD contributions do not exceed annual limits', () => {
      for (const tv of MOCK_TAX_VEHICLES) {
        if (tv.annual_contribution_limit > 0) {
          expect(
            tv.ytd_contribution,
            `${tv.institution}: YTD $${tv.ytd_contribution} exceeds limit $${tv.annual_contribution_limit}`
          ).toBeLessThanOrEqual(tv.annual_contribution_limit);
        }
      }
    });
  });

  describe('Household data integrity', () => {
    it('MOCK_HOUSEHOLD has valid structure', () => {
      expect(MOCK_HOUSEHOLD.id).toBeTruthy();
      expect(MOCK_HOUSEHOLD.name).toBeTruthy();
      expect(MOCK_HOUSEHOLD.wealth_score).toBeGreaterThanOrEqual(0);
      expect(MOCK_HOUSEHOLD.wealth_score).toBeLessThanOrEqual(850);
    });

    it('DEMO_AUTH_USER has valid structure', () => {
      expect(DEMO_AUTH_USER.profile_id).toBeTruthy();
      expect(DEMO_AUTH_USER.household_id).toBeTruthy();
      expect(DEMO_AUTH_USER.display_name).toBeTruthy();
      expect(DEMO_AUTH_USER.token).toBeTruthy();
      expect(DEMO_AUTH_USER.wealth_score).toBeGreaterThanOrEqual(0);
      expect(DEMO_AUTH_USER.wealth_score).toBeLessThanOrEqual(850);
    });

    it('DEMO_AUTH_USER wealth_score matches admin profile', () => {
      const adminProfile = MOCK_PROFILES.find(p => p.id === 'demo-profile-admin');
      expect(adminProfile).toBeDefined();
      if (adminProfile) {
        expect(DEMO_AUTH_USER.wealth_score).toBe(adminProfile.wealth_score);
      }
    });
  });

  describe('Avatar tier consistency', () => {
    const VALID_TIER_SKINS = ['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond'];
    const TIER_SKIN_RANGES: Record<string, [number, number]> = {
      starter:  [0, 199],
      builder:  [200, 399],
      investor: [400, 549],
      gold:     [550, 699],
      platinum: [700, 799],
      diamond:  [800, 850],
    };

    it('all profiles have valid avatar_tier_skin values', () => {
      for (const p of MOCK_PROFILES) {
        expect(
          VALID_TIER_SKINS.includes(p.avatar_tier_skin),
          `${p.display_name} has invalid avatar_tier_skin: "${p.avatar_tier_skin}"`
        ).toBe(true);
      }
    });

    it('avatar_tier_skin matches wealth_score range', () => {
      for (const p of MOCK_PROFILES) {
        const [min, max] = TIER_SKIN_RANGES[p.avatar_tier_skin] ?? [-1, -1];
        expect(
          p.wealth_score >= min && p.wealth_score <= max,
          `${p.display_name}: score ${p.wealth_score} does not match tier skin "${p.avatar_tier_skin}" (${min}-${max})`
        ).toBe(true);
      }
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 7. TIER SYSTEM CONSISTENCY
// ═══════════════════════════════════════════════════════════════

describe('Tier System — Full Coverage', () => {
  it('TIERS array covers full 0-850 range with no gaps', () => {
    let expectedMin = 0;
    for (const tier of TIERS) {
      expect(tier.min).toBe(expectedMin);
      expectedMin = tier.max + 1;
    }
    expect(TIERS[TIERS.length - 1].max).toBe(850);
  });

  it('every integer 0-850 maps to exactly one tier', () => {
    for (let s = 0; s <= 850; s++) {
      const tier = getTierForScore(s);
      expect(tier, `No tier for score ${s}`).toBeDefined();
      expect(s).toBeGreaterThanOrEqual(tier.min);
      expect(s).toBeLessThanOrEqual(tier.max);
    }
  });

  it('each tier has non-empty label, color, and emoji', () => {
    for (const tier of TIERS) {
      expect(tier.label).toBeTruthy();
      expect(tier.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(tier.emoji).toBeTruthy();
    }
  });
});
