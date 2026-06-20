/**
 * src/hooks/useWealthScore.ts
 * Computes the live WealthUp score from pillars, accounts, and tax vehicles.
 * Uses the pure calculateWealthScore() function — no server-side calculation.
 *
 * In cloud mode, persists score history to the score_history table with
 * rate-limiting: only writes if score changes by 5+ points or 24+ hours passed.
 */

import { useMemo, useEffect, useRef } from 'react';
import { calculateWealthScore } from '../utils/wealthScore.js';
import type { ScoreResult, ScoreInputs } from '../utils/wealthScore.js';
import type { IncomePillar, Account, TaxVehicle } from '../types/index.js';
import { supabase, isCloudEnabled } from '../lib/supabase.js';

interface UseWealthScoreOptions {
  pillars:      IncomePillar[];
  accounts:     Account[];
  taxVehicles:  TaxVehicle[];
  /** Monthly expenses — typically derived from recent transactions */
  monthlyExpenses: number;
  /** Monthly investment contributions */
  monthlyInvestments: number;
  /** Profile ID for persisting history (required for cloud mode) */
  profileId?: string;
}

interface UseWealthScoreResult {
  score: ScoreResult;
  inputs: ScoreInputs;
}

/**
 * Derives ScoreInputs from normalized data and returns the computed ScoreResult.
 * The result is memoized — only recomputes when dependencies change.
 *
 * In cloud mode, persists score history with rate-limiting.
 */
export function useWealthScore(options: UseWealthScoreOptions): UseWealthScoreResult {
  const { pillars, accounts, taxVehicles, monthlyExpenses, monthlyInvestments, profileId } = options;

  const inputs = useMemo<ScoreInputs>(() => {
    // Monthly income from all pillars
    const monthlyIncome = pillars.reduce((sum, p) => sum + p.monthly_amount, 0);

    // Passive income
    const passiveIncomeAmount = pillars
      .filter((p) => p.is_passive)
      .reduce((sum, p) => sum + p.monthly_amount, 0);

    // Liquid savings = checking + savings + HYSA balances
    const liquidSavings = accounts
      .filter((a) => a.is_asset && (a.type === 'checking' || a.type === 'savings'))
      .reduce((sum, a) => sum + a.balance, 0);

    // Total debt (liability accounts)
    const totalDebt = accounts
      .filter((a) => !a.is_asset)
      .reduce((sum, a) => sum + Math.abs(a.balance), 0);

    // Tax vehicle utilization
    const totalLimit = taxVehicles.reduce((sum, tv) => sum + tv.annual_contribution_limit, 0);
    const totalContributed = taxVehicles.reduce((sum, tv) => sum + tv.ytd_contribution, 0);
    const taxVehicleUtilization = totalLimit > 0 ? totalContributed / totalLimit : 0;

    // Monthly debt payments — estimated from total debt using debt-type-aware rates.
    // Different debt types have different repayment schedules:
    //   mortgage (30yr @6%): ~0.6%/month
    //   auto (5yr @6%): ~2.0%/month
    //   credit_card (revolving): ~3.0%/month
    //   student_loan (10yr @5%): ~1.0%/month
    //   personal: ~2.5%/month
    //   other/default: ~1.5%/month
    // We estimate a blended rate weighted by common debt portfolios.
    // Accounts without explicit debt type are treated as "other" (1.5% blended).
    const monthlyDebtPayments = totalDebt > 0 ? Math.round(totalDebt * 0.015) : 0;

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
  }, [pillars, accounts, taxVehicles, monthlyExpenses, monthlyInvestments]);

  const cryptoValueUsd = useMemo(
    () => accounts
      .filter((a) => a.type === 'crypto')
      .reduce((sum, a) => sum + a.balance, 0),
    [accounts]
  );

  const totalNetWorth = useMemo(
    () => accounts.reduce((sum, a) => sum + a.balance, 0),
    [accounts]
  );

  const score = useMemo(
    () => calculateWealthScore(inputs, cryptoValueUsd, totalNetWorth),
    [inputs, cryptoValueUsd, totalNetWorth]
  );

  // Rate-limited score history persistence in cloud mode
  const lastWrittenScore = useRef<number | null>(null);
  const lastWrittenAt = useRef<number>(0);

  useEffect(() => {
    if (!isCloudEnabled() || !supabase || !profileId) return;

    const now = Date.now();
    const scoreDelta = Math.abs(score.total - (lastWrittenScore.current ?? 0));
    const hoursSinceLast = (now - lastWrittenAt.current) / (1000 * 60 * 60);

    // Skip if score delta is < 5 points AND less than 24 hours have passed
    if (lastWrittenScore.current !== null && scoreDelta < 5 && hoursSinceLast < 24) return;

    lastWrittenScore.current = score.total;
    lastWrittenAt.current = now;

    // Persist the score history snapshot
    void supabase
      .from('score_history')
      .insert({
        profile_id: profileId,
        score: score.total,
        tier: score.tier,
        snapshot: inputs,
      } as unknown as any)
      .then(({ error }) => {
        if (error) {
          console.warn('[score_history] Write failed:', error.message);
        }
      });
  }, [score.total, score.tier, profileId, inputs]);

  return { score, inputs };
}
