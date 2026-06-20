/**
 * src/utils/matchScore.ts
 * Calculates a 0–100 personalised relevance score for each investment recommendation.
 *
 * Score breakdown:
 *   +30  Investment tier exactly matches user's tier
 *   +20  Category addresses user's weakest Wealth Score dimension
 *   +20  Would add a new income pillar the user doesn't already have
 *   +15  User has the minimum capital available
 *   -20  User already has this investment category (pillar overlap)
 *   -15  Risk level exceeds user's risk tolerance
 *
 * Scores are clamped to [0, 100].
 */

import type { TierInvestment, MatchProfileInput, MatchedInvestment } from '../types/index.js';
import type { WealthTier, PillarType } from '../types/index.js';

// ─── Tier mapping ──────────────────────────────────────────────────────────────
// Maps WealthTier to the investment InvestmentTier key used in seed data
const TIER_TO_INVESTMENT_TIER: Record<WealthTier, string> = {
  starter:  'starter',
  builder:  'builder',
  investor: 'investor',
  gold:     'gold',
  platinum: 'platinum_diamond',
  diamond:  'platinum_diamond',
};

// ─── Weak dimension → investment category mapping ──────────────────────────────
// Each Wealth Score dimension maps to the investment category that most improves it.
type WealthDimension =
  | 'income_diversification'
  | 'savings_rate'
  | 'emergency_fund'
  | 'debt_to_income'
  | 'investment_activity'
  | 'tax_efficiency';

const DIMENSION_CATEGORY_MAP: Record<WealthDimension, string[]> = {
  income_diversification: ['real_estate', 'business', 'alternative', 'crypto'],
  savings_rate:           ['savings', 'retirement'],
  emergency_fund:         ['savings'],
  debt_to_income:         ['savings'],          // paying down debt improves DTI
  investment_activity:    ['market', 'real_estate', 'alternative'],
  tax_efficiency:         ['tax', 'retirement'],
};

// Pre-compute Sets for O(1) lookup
const DIMENSION_CATEGORY_SETS: Record<WealthDimension, Set<string>> = Object.fromEntries(
  Object.entries(DIMENSION_CATEGORY_MAP).map(([k, v]) => [k, new Set(v)])
) as Record<WealthDimension, Set<string>>;

// ─── Pillar type → investment category mapping ─────────────────────────────────
// Identifies which investment categories CREATE new income pillars
const PILLAR_CATEGORY_MAP: Partial<Record<PillarType, string[]>> = {
  employment:   [],
  freelance:    ['business'],
  rental:       ['real_estate'],
  royalties:    ['alternative'],
  crypto_yield: ['crypto'],
  dividends:    ['market'],
  business:     ['business'],
  pension:      ['retirement'],
  interest:     ['savings'],
  other:        [],
};

// Investment categories that represent passive income pillars
const PASSIVE_PILLAR_CATEGORIES = new Set([
  'real_estate',
  'market',
  'business',
  'alternative',
  'crypto',
]);

/**
 * Pre-compute a Set of investment categories that the user's existing pillars already cover.
 * O(p) where p = number of existing pillars. Result used for O(1) lookups in scoring.
 */
function getCoveredCategories(existingPillars: PillarType[]): Set<string> {
  const covered = new Set<string>();
  for (const pillar of existingPillars) {
    const cats = PILLAR_CATEGORY_MAP[pillar];
    if (cats) {
      for (const cat of cats) {
        covered.add(cat);
      }
    }
  }
  return covered;
}

// ─── Risk tolerance mapping ────────────────────────────────────────────────────
type RiskLevelIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const RISK_ORDER: Record<string, RiskLevelIndex> = {
  none:       0,
  very_low:   1,
  low:        2,
  low_medium: 3,
  medium:     4,
  high:       5,
  very_high:  6,
};

// Maps user's DTI and wealth score to a rough max risk tolerance index
function getUserRiskTolerance(profile: MatchProfileInput): RiskLevelIndex {
  const { debtToIncome, wealthScore } = profile;

  if (debtToIncome > 0.45 || wealthScore < 100) return 2; // max low
  if (debtToIncome > 0.35 || wealthScore < 250) return 3; // max low_medium
  if (debtToIncome > 0.20 || wealthScore < 450) return 4; // max medium
  if (wealthScore < 650)                         return 5; // max high
  return 6;                                                // max very_high
}

// ─── Weakest dimension detector ────────────────────────────────────────────────
function getWeakestDimension(profile: MatchProfileInput): WealthDimension {
  const { existingPillars, liquidSavings, monthlyIncome, debtToIncome, taxVehicleUtilization, wealthScore } = profile;

  // Heuristic scoring of each dimension
  const scores: Record<WealthDimension, number> = {
    income_diversification: Math.min(100, existingPillars.length * 20),
    savings_rate:           Math.min(100, (liquidSavings / (monthlyIncome * 3)) * 100),
    emergency_fund:         liquidSavings >= monthlyIncome * 3 ? 100 : (liquidSavings / (monthlyIncome * 3)) * 100,
    debt_to_income:         Math.max(0, 100 - debtToIncome * 200),
    investment_activity:    Math.min(100, wealthScore * 0.2),
    tax_efficiency:         Math.min(100, taxVehicleUtilization * 100),
  };

  return (Object.entries(scores) as [WealthDimension, number][])
    .sort((a, b) => a[1] - b[1])[0][0];
}

// ─── Main export ───────────────────────────────────────────────────────────────

/**
 * Calculates a 0–100 match score for a single investment given the user's profile.
 */
export function calculateMatchScore(
  investment: TierInvestment,
  profile: MatchProfileInput,
  _coveredCategories?: Set<string>,
): number {
  let score = 0;

  // +30: Tier match
  const expectedInvTier = TIER_TO_INVESTMENT_TIER[profile.tier];
  if (investment.tier === expectedInvTier) {
    score += 30;
  }

  // +20: Addresses weakest Wealth Score dimension
  const weakDimension = getWeakestDimension(profile);
  const weakCategorySet = DIMENSION_CATEGORY_SETS[weakDimension];
  if (weakCategorySet?.has(investment.category)) {
    score += 20;
  }

  // +20: Would add a new income pillar the user doesn't already have
  const covered = _coveredCategories ?? getCoveredCategories(profile.existingPillars);
  if (PASSIVE_PILLAR_CATEGORIES.has(investment.category)) {
    if (!covered.has(investment.category)) {
      score += 20;
    }
  }

  // +15: User has the minimum capital
  if (investment.minCapital === null || profile.liquidSavings >= investment.minCapital) {
    score += 15;
  }

  // -20: User already has this investment type (pillar overlap)
  if (covered.has(investment.category)) {
    score -= 20;
  }

  // -15: Risk level exceeds user's risk tolerance
  const userMaxRisk = getUserRiskTolerance(profile);
  const investmentRisk = RISK_ORDER[investment.riskLevel] ?? 3;
  if (investmentRisk > userMaxRisk) {
    score -= 15;
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Applies match scores to a list of investments and returns them sorted by match score descending.
 * Pre-computes the covered categories Set once to avoid O(p) recalculation per investment.
 */
export function rankInvestments(
  investments: TierInvestment[],
  profile: MatchProfileInput,
  savedIds: Set<string> = new Set(),
): MatchedInvestment[] {
  const covered = getCoveredCategories(profile.existingPillars);
  return investments
    .map(inv => ({
      ...inv,
      matchScore: calculateMatchScore(inv, profile, covered),
      isSaved: savedIds.has(inv.id),
    }))
    .sort((a, b) => b.matchScore - a.matchScore || a.rank - b.rank);
}
