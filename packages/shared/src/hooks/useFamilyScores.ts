/**
 * packages/shared/src/hooks/useFamilyScores.ts
 *
 * Live-computes wealth scores for ALL profiles in the household.
 * This prevents the FamilyScore panel from showing stale static values
 * from profile.wealth_score and instead uses the same calculateWealthScore
 * engine that drives the individual Wealth Score screen.
 *
 * Returns a `liveScores` map: Record<profileId, number>
 * so any component can look up any profile's current score.
 */

import { useMemo } from 'react';
import { calculateWealthScore } from '../utils/wealthScore.js';
import type { Profile, IncomePillar, Account, TaxVehicle } from '../types/index.js';

interface FamilyScoresOptions {
  profiles:     Profile[];
  allPillars:   IncomePillar[];
  allAccounts:  Account[];
  allTaxVehicles: TaxVehicle[];
  /** Per-profile monthly financials — keyed by profile ID */
  profileFinancials: Record<string, { monthlyExpenses: number; monthlyInvestments: number }>;
}

/**
 * Computes live wealth scores for every profile in the household.
 * Memoized — only recomputes when pillars or accounts change.
 */
export function useFamilyScores({
  profiles,
  allPillars,
  allAccounts,
  allTaxVehicles,
  profileFinancials,
}: FamilyScoresOptions): Record<string, number> {
  return useMemo(() => {
    const scores: Record<string, number> = {};

    for (const profile of profiles) {
      const pid = profile.id;

      // Slice data down to this profile's records
      const pillars     = allPillars.filter((p) => p.profile_id === pid);
      const accounts    = allAccounts.filter((a) => a.profile_id === pid);
      const taxVehicles = allTaxVehicles.filter((tv) => tv.profile_id === pid);
      const financials  = profileFinancials[pid] ?? { monthlyExpenses: 0, monthlyInvestments: 0 };

      // Derive ScoreInputs (mirrors useWealthScore logic)
      const monthlyIncome        = pillars.reduce((s, p) => s + p.monthly_amount, 0);
      const passiveIncomeAmount  = pillars.filter((p) => p.is_passive).reduce((s, p) => s + p.monthly_amount, 0);
      const liquidSavings        = accounts.filter((a) => a.is_asset && (a.type === 'checking' || a.type === 'savings')).reduce((s, a) => s + a.balance, 0);
      const totalDebt            = accounts.filter((a) => !a.is_asset).reduce((s, a) => s + Math.abs(a.balance), 0);
      const monthlyDebtPayments  = totalDebt > 0 ? Math.round(totalDebt * 0.015) : 0;
      const totalLimit           = taxVehicles.reduce((s, tv) => s + tv.annual_contribution_limit, 0);
      const totalContributed     = taxVehicles.reduce((s, tv) => s + tv.ytd_contribution, 0);
      const taxVehicleUtilization = totalLimit > 0 ? totalContributed / totalLimit : 0;
      const cryptoValueUsd       = accounts.filter((a) => a.type === 'crypto').reduce((s, a) => s + a.balance, 0);
      const totalNetWorth        = accounts.reduce((s, a) => s + a.balance, 0);

      const result = calculateWealthScore(
        {
          monthlyIncome,
          monthlyExpenses:      financials.monthlyExpenses,
          liquidSavings,
          totalDebt,
          monthlyDebtPayments,
          monthlyInvestments:   financials.monthlyInvestments,
          incomePillarCount:    pillars.length,
          hasPassiveIncome:     passiveIncomeAmount > 0,
          passiveIncomeAmount,
          taxVehicleUtilization,
        },
        cryptoValueUsd,
        totalNetWorth,
      );

      scores[pid] = result.total;
    }

    return scores;
  }, [profiles, allPillars, allAccounts, allTaxVehicles, profileFinancials]);
}
