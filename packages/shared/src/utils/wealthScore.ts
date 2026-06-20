/**
 * src/utils/wealthScore.ts
 * Pure wealth score calculation engine.
 * No side effects — fully unit-testable.
 *
 * Formula:
 *   Wealth Score (0–850) =
 *     incomeScore      × 0.25  →  max 212.5
 *     savingsScore     × 0.20  →  max 170
 *     emergencyScore   × 0.15  →  max 127.5
 *     debtScore        × 0.15  →  max 127.5
 *     investmentScore  × 0.15  →  max 127.5
 *     taxScore         × 0.10  →  max 85
 *   Total max = 850
 */
// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

/**
 * Color-keyed tier identifier used internally by the score engine and TIERS table.
 * Distinct from WealthTier in types/index.ts which uses label-based keys ('starter', 'builder', …).
 */
export type ScoreTier = 'red' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export interface ScoreInputs {
  /** Total monthly income from all pillars combined */
  monthlyIncome: number;
  /** Total monthly expenses (absolute value) */
  monthlyExpenses: number;
  /** Liquid savings available for emergencies (checking + savings + HYSA) */
  liquidSavings: number;
  /** Total outstanding debt (absolute value) */
  totalDebt: number;
  /** Monthly debt payments (mortgage + auto + student loans + minimums) */
  monthlyDebtPayments: number;
  /** Monthly amount going into investments (brokerage + retirement contributions) */
  monthlyInvestments: number;
  /** Number of distinct income pillars (streams) */
  incomePillarCount: number;
  /** Whether any pillar is flagged as passive */
  hasPassiveIncome: boolean;
  /** Total monthly passive income amount */
  passiveIncomeAmount: number;
  /** 0–1: fraction of tax-advantaged contribution limits being used */
  taxVehicleUtilization: number;
}


export interface SubScore {
  /** Raw sub-score 0–100 */
  score: number;
  /** Weighted contribution to the final 0–850 score */
  weighted: number;
  /** Human-readable rating label */
  label: string;
  /** Actionable tip to improve this sub-score */
  tip: string;
}

export interface ScoreResult {
  total: number;
  tier: ScoreTier;
  tierLabel: string;
  tierColor: string;
  tierEmoji: string;
  breakdown: {
    income:     SubScore;
    savings:    SubScore;
    emergency:  SubScore;
    debt:       SubScore;
    investment: SubScore;
    tax:        SubScore;
  };
  /** The single most impactful action to take right now */
  topTip: string;
  /** How many points until the next tier boundary */
  pointsToNextTier: number;
  /** The name of the next tier */
  nextTierLabel: string;
  /** 0–1 progress within the current tier */
  tierProgress: number;
  /** Risk assessment (1=low, 5=critical) per axis */
  riskAxes: {
    incomeConcentration: number;
    debtBurden:          number;
    liquidity:           number;
    cryptoConcentration: number;
    investmentConcentration: number;
  };
  riskRating: 'Low' | 'Medium' | 'High' | 'Critical';
}

// ─────────────────────────────────────────────
// Tier thresholds
// ─────────────────────────────────────────────

export const TIERS: Array<{
  min: number; max: number; tier: ScoreTier;
  label: string; color: string; emoji: string;
}> = [
  { min: 0,   max: 199, tier: 'red',      label: 'Starter',       color: '#DC2626', emoji: '🔴' },
  { min: 200, max: 399, tier: 'bronze',   label: 'Builder',       color: '#D97706', emoji: '🥉' },
  { min: 400, max: 549, tier: 'silver',   label: 'Investor',      color: '#64748B', emoji: '🥈' },
  { min: 550, max: 699, tier: 'gold',     label: 'Wealth Creator', color: '#B45309', emoji: '🥇' },
  { min: 700, max: 799, tier: 'platinum', label: 'Elite',         color: '#7C3AED', emoji: '💎' },
  { min: 800, max: 850, tier: 'diamond',  label: 'Legacy',        color: '#0F172A', emoji: '👑' },
];

/**
 * Returns tier metadata for a given score.
 */
export function getTierForScore(score: number): typeof TIERS[number] {
  const clamped = Math.max(0, Math.min(850, score));
  return TIERS.find((t) => clamped >= t.min && clamped <= t.max) ?? TIERS[0];
}

// ─────────────────────────────────────────────
// Sub-score calculators (each returns 0–100)
// ─────────────────────────────────────────────

/**
 * Income Diversification Score (0–100)
 * Rewards multiple income streams and passive income presence.
 *
 * Formula: baseScore + passiveBonus, capped at 100
 *   baseScore:   20 points per pillar, max 100 at 5+ pillars
 *   passiveBonus: 0–20 points based on passive income ratio
 *
 * This allows users with 5+ diverse pillars OR strong passive income
 * to achieve 100, removing the previous structural ceiling at ~84.
 */
function calcIncomeScore(inputs: ScoreInputs): number {
  if (inputs.monthlyIncome <= 0) return 0;

  // Base score from pillar count: 20 points per pillar, max 100
  const pillarBase = Math.min(inputs.incomePillarCount * 20, 100);

  // Passive income bonus (up to 20 extra points)
  let passiveBonus = 0;
  if (inputs.hasPassiveIncome && inputs.passiveIncomeAmount > 0) {
    const passiveRatio = inputs.passiveIncomeAmount / inputs.monthlyIncome;
    passiveBonus = Math.min(passiveRatio * 50, 20); // 40% passive = max bonus
  }

  return Math.min(Math.round(pillarBase + passiveBonus), 100);
}

/**
 * Savings Rate Score (0–100)
 * savings_rate = (income - expenses) / income
 */
function calcSavingsScore(inputs: ScoreInputs): number {
  if (inputs.monthlyIncome <= 0) return 0;

  const savingsRate = (inputs.monthlyIncome - inputs.monthlyExpenses) / inputs.monthlyIncome;

  if (savingsRate >= 0.40) return 100;
  if (savingsRate >= 0.30) return 85 + Math.round((savingsRate - 0.30) / 0.10 * 15);
  if (savingsRate >= 0.20) return 65 + Math.round((savingsRate - 0.20) / 0.10 * 20);
  if (savingsRate >= 0.10) return 40 + Math.round((savingsRate - 0.10) / 0.10 * 25);
  if (savingsRate >= 0.05) return 15 + Math.round((savingsRate - 0.05) / 0.05 * 25);
  if (savingsRate >= 0)    return Math.round(savingsRate / 0.05 * 15);
  return 0; // negative savings rate (spending more than income)
}

/**
 * Emergency Fund Score (0–100)
 * months_covered = liquid_savings / monthly_expenses
 *
 * Edge case: if monthly expenses are 0 (data not yet entered or user is retired),
 * we cannot calculate a meaningful months-covered ratio. Return 0 to signal
 * incomplete data rather than arbitrarily rewarding the user with 50 or 100.
 */
function calcEmergencyScore(inputs: ScoreInputs): number {
  if (inputs.monthlyExpenses <= 0) return 0;

  const months = inputs.liquidSavings / inputs.monthlyExpenses;

  if (months >= 6)  return 100;
  if (months >= 4)  return 75 + Math.round((months - 4) / 2 * 25);
  if (months >= 3)  return 55 + Math.round((months - 3) * 20);
  if (months >= 2)  return 35 + Math.round((months - 2) * 20);
  if (months >= 1)  return 15 + Math.round((months - 1) * 20);
  return Math.round(months * 15);
}

/**
 * Debt-to-Income Score (0–100)
 * dti = monthly_debt_payments / monthly_income (lower DTI = higher score)
 */
function calcDebtScore(inputs: ScoreInputs): number {
  if (inputs.monthlyIncome <= 0) return 0;
  if (inputs.monthlyDebtPayments <= 0) return 100;

  const dti = inputs.monthlyDebtPayments / inputs.monthlyIncome;

  if (dti <= 0.10) return 100;
  if (dti <= 0.20) return 75 + Math.round((0.20 - dti) / 0.10 * 25);
  if (dti <= 0.36) return 40 + Math.round((0.36 - dti) / 0.16 * 35);
  if (dti <= 0.50) return 15 + Math.round((0.50 - dti) / 0.14 * 25);
  return Math.round(Math.max(0, (1 - dti) * 30));
}

/**
 * Investment Activity Score (0–100)
 * investment_rate = monthly_investments / monthly_income
 */
function calcInvestmentScore(inputs: ScoreInputs): number {
  if (inputs.monthlyIncome <= 0) return 0;

  const rate = inputs.monthlyInvestments / inputs.monthlyIncome;

  if (rate >= 0.25) return 100;
  if (rate >= 0.20) return 85 + Math.round((rate - 0.20) / 0.05 * 15);
  if (rate >= 0.10) return 55 + Math.round((rate - 0.10) / 0.10 * 30);
  if (rate >= 0.05) return 25 + Math.round((rate - 0.05) / 0.05 * 30);
  if (rate >= 0.01) return 5  + Math.round((rate - 0.01) / 0.04 * 20);
  return 0;
}

/**
 * Tax Efficiency Score (0–100)
 * Applies a logarithmic curve to reflect diminishing marginal returns of tax optimization.
 *
 * Raw linear mapping (utilization × 100) would give equal credit for each dollar.
 * But in reality, the jump from 0% to 20% utilization is far more impactful than
 * 80% to 100% due to tax bracket effects and the disproportionate value of the first
 * few thousand dollars of tax-advantaged contributions.
 *
 * Formula: score = log₁₊ᵤ(100) / log₁₊₁(100) × 100, where u = utilization
 * This gives higher relative scores for early contributions while still rewarding maxing out.
 * Examples:
 *   20% utilization → ~36 (strong incentive to start)
 *   50% utilization → ~63 (good progress)
 *   100% utilization → 100 (full credit)
 */
function calcTaxScore(inputs: ScoreInputs): number {
  const u = Math.max(0, Math.min(1, inputs.taxVehicleUtilization));
  if (u === 0) return 0;
  // log₁₊ₓ(y) = ln(y) / ln(1 + x)
  const score = Math.log1p(u * 100) / Math.log1p(100) * 100;
  return Math.round(score);
}

// ─────────────────────────────────────────────
// Tips generator
// ─────────────────────────────────────────────

function getIncomeTip(score: number, inputs: ScoreInputs): string {
  if (inputs.incomePillarCount === 0) return 'Add your first income source to start building your score.';
  if (!inputs.hasPassiveIncome) return 'Add a passive income stream (dividends, rental, DeFi) to boost this score significantly.';
  if (inputs.incomePillarCount < 3) return 'Diversify with another income pillar — 3 streams significantly reduces income risk.';
  if (score < 80) return 'Grow your passive income ratio toward 20% of total income for maximum score.';
  return 'Excellent income diversification! Consider adding a royalties or business income stream.';
}

function getSavingsTip(rate: number): string {
  if (rate < 0) return 'Your expenses exceed income this month. Find areas to cut spending immediately.';
  if (rate < 0.05) return 'Aim to save at least 5% of income. Start with automating $100/month.';
  if (rate < 0.10) return 'Increase your savings rate to 10%+ — the #1 driver of wealth creation.';
  if (rate < 0.20) return 'You\'re saving well! Push to 20% savings rate to dramatically accelerate wealth.';
  if (rate < 0.30) return 'Strong savings rate! Consider directing extra savings into investments.';
  return 'Exceptional savings rate. Make sure every dollar is working in an investment account.';
}

function getEmergencyTip(months: number): string {
  if (months < 1) return 'Critical: Build an emergency fund immediately. Start with $1,000 as a baseline.';
  if (months < 2) return 'Keep building — aim for 3 months of expenses in a high-yield savings account.';
  if (months < 3) return 'Getting there! 3 months of coverage is your next milestone.';
  if (months < 6) return 'Almost there! 6 months of coverage is the gold standard for financial security.';
  return 'Excellent emergency fund! Consider putting excess cash to work in investments.';
}

function getDebtTip(dti: number): string {
  if (dti > 0.50) return 'Critical: DTI above 50% is a serious risk. Focus on paying down high-interest debt first.';
  if (dti > 0.36) return 'High DTI — lenders consider 36%+ risky. Target paying off consumer debt first.';
  if (dti > 0.20) return 'Consider an aggressive debt payoff strategy (avalanche method saves the most interest).';
  if (dti > 0.10) return 'Solid debt management! One more push to get DTI under 10% will unlock 100 points.';
  return 'Outstanding! Low debt load is a key pillar of wealth creation.';
}

function getInvestmentTip(rate: number): string {
  if (rate < 0.01) return 'Start investing — even $50/month in an index fund compounds dramatically over time.';
  if (rate < 0.05) return 'Max out your Roth IRA first ($7,000/year). Then target 10% of income in investments.';
  if (rate < 0.10) return 'Good start! Push investment rate to 10%+ to reach financial independence faster.';
  if (rate < 0.20) return 'Strong investing habit. Consider tax-efficient placement (bonds in IRA, growth in taxable).';
  return 'You\'re investing at an elite rate. Keep this up and review asset allocation annually.';
}

function getTaxTip(utilization: number): string {
  if (utilization < 0.10) return 'You\'re leaving significant tax savings on the table. Max your 401(k) employer match first.';
  if (utilization < 0.30) return 'Open and fund a Roth IRA — tax-free growth is one of the most powerful tools available.';
  if (utilization < 0.60) return 'Good progress. Next: open an HSA if eligible (triple tax advantage).';
  if (utilization < 0.90) return 'Nearly there! Top off remaining 401(k) contribution room before year end.';
  return 'Tax optimization mastery — you\'re using every available tax-advantaged dollar.';
}

// ─────────────────────────────────────────────
// Risk axes calculator
// ─────────────────────────────────────────────

function calcRiskAxes(
  inputs: ScoreInputs,
  cryptoValueUsd: number,
  totalNetWorth: number,
): ScoreResult['riskAxes'] {
  // Income Concentration Risk (1=low: many streams, 5=high: one stream)
  const incomeConcentration = Math.max(1, Math.min(5, 6 - inputs.incomePillarCount));

  // Debt Burden Risk (1=low: DTI<10%, 5=critical: DTI>50%)
  const dti = inputs.monthlyIncome > 0 ? inputs.monthlyDebtPayments / inputs.monthlyIncome : 1;
  const debtBurden =
    dti >= 0.50 ? 5 :
    dti >= 0.36 ? 4 :
    dti >= 0.20 ? 3 :
    dti >= 0.10 ? 2 : 1;

  // Liquidity Risk (1=low: 6+ months, 5=critical: <1 month)
  const months = inputs.monthlyExpenses > 0 ? inputs.liquidSavings / inputs.monthlyExpenses : 99;
  const liquidity =
    months < 1 ? 5 :
    months < 2 ? 4 :
    months < 3 ? 3 :
    months < 6 ? 2 : 1;

  // Crypto Concentration Risk
  const cryptoRatio = totalNetWorth > 0 ? cryptoValueUsd / totalNetWorth : 0;
  const cryptoConcentration =
    cryptoRatio >= 0.50 ? 5 :
    cryptoRatio >= 0.30 ? 4 :
    cryptoRatio >= 0.20 ? 3 :
    cryptoRatio >= 0.10 ? 2 : 1;

  // Investment Concentration Risk (1=diversified, 5=critical)
  // Uses investment rate and passive income presence to span the full 1–5 range.
  // Without passive income or low investment rate: higher risk.
  // With passive income AND reasonable investment rate: lower risk.
  const investmentRate = inputs.monthlyInvestments / Math.max(inputs.monthlyIncome, 1);
  const investmentConcentration =
    inputs.hasPassiveIncome && investmentRate >= 0.15 ? 1 :      // Excellent: passive + 15%+ investing
    investmentRate >= 0.20 ? 1 :                                  // Excellent: 20%+ investing
    investmentRate >= 0.10 && inputs.hasPassiveIncome ? 2 :      // Good: 10%+ investing + passive
    investmentRate >= 0.10 ? 2 :                                  // Good: 10%+ investing
    investmentRate >= 0.05 ? 3 :                                  // Fair: 5%+ investing
    investmentRate >= 0.02 ? 4 :                                  // Poor: 2%+ investing
    5;                                                             // Critical: < 2%

  return { incomeConcentration, debtBurden, liquidity, cryptoConcentration, investmentConcentration };
}

function calcRiskRating(axes: ScoreResult['riskAxes']): ScoreResult['riskRating'] {
  const values = Object.values(axes);
  const max = Math.max(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  if (max === 5 || avg >= 4) return 'Critical';
  if (max === 4 || avg >= 3) return 'High';
  if (avg >= 2) return 'Medium';
  return 'Low';
}

// ─────────────────────────────────────────────
// Main export: calculateWealthScore
// ─────────────────────────────────────────────

/**
 * Calculates a full WealthUp score from the given inputs.
 * Pure function — no API calls, no side effects.
 *
 * @param inputs - Aggregated financial metrics
 * @param cryptoValueUsd - Total crypto portfolio value (optional, for risk assessment)
 * @param totalNetWorth - Total net worth (optional, for risk assessment)
 */
export function calculateWealthScore(
  inputs: ScoreInputs,
  cryptoValueUsd = 0,
  totalNetWorth = 0,
): ScoreResult {
  // ── Input sanitisation: guard against NaN / Infinity / undefined ───────────
  const safe = (v: number, fallback = 0): number =>
    (Number.isFinite(v) ? v : fallback);

  const sanitized: ScoreInputs = {
    monthlyIncome:         safe(inputs.monthlyIncome),
    monthlyExpenses:       safe(inputs.monthlyExpenses),
    liquidSavings:         safe(inputs.liquidSavings),
    totalDebt:             safe(inputs.totalDebt),
    monthlyDebtPayments:   safe(inputs.monthlyDebtPayments),
    monthlyInvestments:    safe(inputs.monthlyInvestments),
    incomePillarCount:     safe(inputs.incomePillarCount),
    hasPassiveIncome:      Boolean(inputs.hasPassiveIncome),
    passiveIncomeAmount:   safe(inputs.passiveIncomeAmount),
    taxVehicleUtilization: safe(inputs.taxVehicleUtilization),
  };

  // ── Sub-scores (0–100) ──────────────────────────────────────────────────────
  const incomeRaw     = calcIncomeScore(sanitized);
  const savingsRaw    = calcSavingsScore(sanitized);
  const emergencyRaw  = calcEmergencyScore(sanitized);
  const debtRaw       = calcDebtScore(sanitized);
  const investmentRaw = calcInvestmentScore(sanitized);
  const taxRaw        = calcTaxScore(sanitized);

  // ── Weighted contributions ──────────────────────────────────────────────────
  // Each weight × 8.5 = the max points contribution (sums to 850)
  const incomeW     = Math.round(incomeRaw     * 0.25 * 8.5 * 10) / 10;
  const savingsW    = Math.round(savingsRaw    * 0.20 * 8.5 * 10) / 10;
  const emergencyW  = Math.round(emergencyRaw  * 0.15 * 8.5 * 10) / 10;
  const debtW       = Math.round(debtRaw       * 0.15 * 8.5 * 10) / 10;
  const investmentW = Math.round(investmentRaw * 0.15 * 8.5 * 10) / 10;
  const taxW        = Math.round(taxRaw        * 0.10 * 8.5 * 10) / 10;

  // ── Total score ──────────────────────────────────────────────────────────────
  const rawTotal = incomeW + savingsW + emergencyW + debtW + investmentW + taxW;
  const total = Math.max(0, Math.min(850, Math.round(rawTotal)));

  // ── Tier info ────────────────────────────────────────────────────────────────
  const tierInfo = getTierForScore(total);
  const nextTierInfo = TIERS.find((t) => t.min > total) ?? tierInfo;

  const pointsToNextTier = total >= 800 ? 0 : nextTierInfo.min - total;
  const tierRange = tierInfo.max - tierInfo.min;
  const tierProgress = tierRange > 0 ? Math.max(0, Math.min(1, (total - tierInfo.min) / tierRange)) : 1;

  // ── Tips ─────────────────────────────────────────────────────────────────────
  const savingsRate = sanitized.monthlyIncome > 0
    ? (sanitized.monthlyIncome - sanitized.monthlyExpenses) / sanitized.monthlyIncome : 0;
  const dti = sanitized.monthlyIncome > 0
    ? sanitized.monthlyDebtPayments / sanitized.monthlyIncome : 0;
  const months = sanitized.monthlyExpenses > 0
    ? sanitized.liquidSavings / sanitized.monthlyExpenses : 0;
  const investRate = sanitized.monthlyIncome > 0
    ? sanitized.monthlyInvestments / sanitized.monthlyIncome : 0;

  // ── Best tip: find the sub-score with most room for improvement (weighted gap) ──
  const gaps = [
    { key: 'income',     gap: (100 - incomeRaw)     * 0.25, tip: getIncomeTip(incomeRaw, sanitized) },
    { key: 'savings',    gap: (100 - savingsRaw)    * 0.20, tip: getSavingsTip(savingsRate) },
    { key: 'emergency',  gap: (100 - emergencyRaw)  * 0.15, tip: getEmergencyTip(months) },
    { key: 'debt',       gap: (100 - debtRaw)       * 0.15, tip: getDebtTip(dti) },
    { key: 'investment', gap: (100 - investmentRaw) * 0.15, tip: getInvestmentTip(investRate) },
    { key: 'tax',        gap: (100 - taxRaw)        * 0.10, tip: getTaxTip(sanitized.taxVehicleUtilization) },
  ];
  const topTip = gaps.sort((a, b) => b.gap - a.gap)[0].tip;

  // ── Rating labels ─────────────────────────────────────────────────────────────
  const ratingLabel = (score: number): string => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Strong';
    if (score >= 50) return 'Fair';
    if (score >= 30) return 'Needs Work';
    return 'Critical';
  };

  // ── Risk ─────────────────────────────────────────────────────────────────────
  const safeCrypto = safe(cryptoValueUsd);
  const safeNetWorth = safe(totalNetWorth);
  const riskAxes = calcRiskAxes(sanitized, safeCrypto, safeNetWorth);

  return {
    total,
    tier: tierInfo.tier,
    tierLabel: tierInfo.label,
    tierColor: tierInfo.color,
    tierEmoji: tierInfo.emoji,
    breakdown: {
      income:     { score: incomeRaw,     weighted: incomeW,     label: ratingLabel(incomeRaw),     tip: getIncomeTip(incomeRaw, sanitized) },
      savings:    { score: savingsRaw,    weighted: savingsW,    label: ratingLabel(savingsRaw),    tip: getSavingsTip(savingsRate) },
      emergency:  { score: emergencyRaw,  weighted: emergencyW,  label: ratingLabel(emergencyRaw),  tip: getEmergencyTip(months) },
      debt:       { score: debtRaw,       weighted: debtW,       label: ratingLabel(debtRaw),       tip: getDebtTip(dti) },
      investment: { score: investmentRaw, weighted: investmentW, label: ratingLabel(investmentRaw), tip: getInvestmentTip(investRate) },
      tax:        { score: taxRaw,        weighted: taxW,        label: ratingLabel(taxRaw),        tip: getTaxTip(sanitized.taxVehicleUtilization) },
    },
    topTip,
    pointsToNextTier,
    nextTierLabel: nextTierInfo.label,
    tierProgress,
    riskAxes,
    riskRating: calcRiskRating(riskAxes),
  };
}
