/**
 * src/utils/matchScore.test.ts
 * Unit tests for the investment match scoring engine.
 */

import { describe, it, expect } from 'vitest';
import { calculateMatchScore, rankInvestments } from './matchScore.js';
import type { TierInvestment, MatchProfileInput } from '../types/index.js';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

function makeProfile(overrides: Partial<MatchProfileInput> = {}): MatchProfileInput {
  return {
    tier: 'builder',
    existingPillars: ['employment'],
    liquidSavings: 10000,
    monthlyIncome: 5000,
    debtToIncome: 0.15,
    hasCrypto: false,
    taxVehicleUtilization: 0.3,
    isBusinessOwner: false,
    wealthScore: 300,
    ...overrides,
  };
}

function makeInvestment(overrides: Partial<TierInvestment> = {}): TierInvestment {
  return {
    id: 'test-1',
    tier: 'builder',
    rank: 1,
    title: 'Test Index Fund',
    description: 'A diversified index fund',
    whyThisTier: 'Good for builders',
    avgReturn: '8-10%',
    riskLevel: 'medium',
    category: 'market',
    minCapital: 1000,
    timeHorizon: 'long',
    isPassiveIncome: true,
    communityAdoptionCount: 0,
    communityAvgScoreImpact: 0,
    disclaimer: 'For educational purposes only.',
    ...overrides,
  };
}

// ─── Score Range ──────────────────────────────────────────────────────────────

describe('calculateMatchScore', () => {
  it('returns a score between 0 and 100', () => {
    const score = calculateMatchScore(makeInvestment(), makeProfile());
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  // ─── Tier Match (+30) ──────────────────────────────────────────────────────

  it('gives +30 when investment tier matches user tier', () => {
    const matched = calculateMatchScore(
      makeInvestment({ tier: 'builder' }),
      makeProfile({ tier: 'builder' }),
    );
    const unmatched = calculateMatchScore(
      makeInvestment({ tier: 'gold' }),
      makeProfile({ tier: 'builder' }),
    );
    expect(matched).toBeGreaterThan(unmatched);
  });

  // ─── Capital Check (+15) ──────────────────────────────────────────────────

  it('gives +15 when user has enough capital', () => {
    const withCapital = calculateMatchScore(
      makeInvestment({ minCapital: 5000 }),
      makeProfile({ liquidSavings: 10000 }),
    );
    const noCapital = calculateMatchScore(
      makeInvestment({ minCapital: 50000 }),
      makeProfile({ liquidSavings: 10000 }),
    );
    expect(withCapital).toBeGreaterThan(noCapital);
  });

  it('gives +15 when minCapital is null', () => {
    const score = calculateMatchScore(
      makeInvestment({ minCapital: null }),
      makeProfile({ liquidSavings: 0 }),
    );
    // At minimum should include the capital bonus
    expect(score).toBeGreaterThanOrEqual(15);
  });

  // ─── Risk Penalty (-15) ───────────────────────────────────────────────────

  it('penalizes when risk exceeds tolerance', () => {
    const safeInv = calculateMatchScore(
      makeInvestment({ riskLevel: 'low' }),
      makeProfile({ debtToIncome: 0.50, wealthScore: 50 }),
    );
    const riskyInv = calculateMatchScore(
      makeInvestment({ riskLevel: 'very_high' }),
      makeProfile({ debtToIncome: 0.50, wealthScore: 50 }),
    );
    expect(safeInv).toBeGreaterThan(riskyInv);
  });

  // ─── New Pillar Bonus (+20) ───────────────────────────────────────────────

  it('gives bonus for investment that adds a new pillar type', () => {
    // User only has employment, real_estate investment would be new
    const newPillar = calculateMatchScore(
      makeInvestment({ category: 'real_estate' }),
      makeProfile({ existingPillars: ['employment'] }),
    );
    // User already has rental → real_estate is not new
    const existingPillar = calculateMatchScore(
      makeInvestment({ category: 'real_estate' }),
      makeProfile({ existingPillars: ['employment', 'rental'] }),
    );
    expect(newPillar).toBeGreaterThan(existingPillar);
  });

  // ─── Clamping ─────────────────────────────────────────────────────────────

  it('never returns below 0', () => {
    // Stack penalties: wrong tier, existing overlap, risk exceeds tolerance, no capital
    const score = calculateMatchScore(
      makeInvestment({ tier: 'platinum_diamond' as any, riskLevel: 'very_high', minCapital: 1000000, category: 'market' }),
      makeProfile({ tier: 'starter', existingPillars: ['dividends'], liquidSavings: 0, debtToIncome: 0.60, wealthScore: 50 }),
    );
    expect(score).toBeGreaterThanOrEqual(0);
  });
});

// ─── rankInvestments ─────────────────────────────────────────────────────────

describe('rankInvestments', () => {
  it('sorts investments by matchScore descending', () => {
    const investments = [
      makeInvestment({ id: 'a', tier: 'gold', rank: 1 }),      // wrong tier
      makeInvestment({ id: 'b', tier: 'builder', rank: 2 }),    // right tier
      makeInvestment({ id: 'c', tier: 'starter', rank: 3 }),    // wrong tier
    ];
    const ranked = rankInvestments(investments, makeProfile({ tier: 'builder' }));
    expect(ranked[0].id).toBe('b');
    expect(ranked[0].matchScore).toBeGreaterThanOrEqual(ranked[1].matchScore);
  });

  it('includes isSaved flag from savedIds', () => {
    const investments = [makeInvestment({ id: 'saved-1' }), makeInvestment({ id: 'not-saved' })];
    const ranked = rankInvestments(investments, makeProfile(), new Set(['saved-1']));
    const saved = ranked.find(r => r.id === 'saved-1');
    const notSaved = ranked.find(r => r.id === 'not-saved');
    expect(saved?.isSaved).toBe(true);
    expect(notSaved?.isSaved).toBe(false);
  });

  it('returns empty array for empty input', () => {
    const ranked = rankInvestments([], makeProfile());
    expect(ranked).toEqual([]);
  });
});
