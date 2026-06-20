/**
 * src/hooks/useCryptoYield.ts
 * Derives crypto staking/yield income from wallet data and
 * auto-syncs it to the crypto_yield income pillar.
 *
 * Used by IncomePillars and the Wealth Score engine to keep
 * passive income totals accurate when wallets are updated.
 */

import { useMemo } from 'react';
import type { CryptoWallet, IncomePillar } from '../types/index.js';

// Approximate annual yield rates per chain (used for demo estimation)
// In production these would come from on-chain data via Alchemy/Moralis
const DEMO_YIELD_RATES: Record<string, number> = {
  ethereum:  0.038,  // ~3.8% APY for ETH staking
  solana:    0.068,  // ~6.8% APY for SOL staking
  bitcoin:   0.0,    // BTC typically doesn't yield without wrapping
  polygon:   0.045,
  bnb:       0.052,
  avalanche: 0.055,
  other:     0.02,
};

export interface CryptoYieldSummary {
  /** Estimated monthly passive income from all staking/yield */
  monthlyYieldUsd: number;
  /** Breakdown by wallet */
  byWallet: Array<{ wallet: CryptoWallet; monthlyYieldUsd: number; aprPct: number }>;
  /** Whether a crypto_yield pillar exists and if it's in sync */
  pillarInSync: boolean;
  /** The pillar that represents this yield (if any) */
  yieldPillar: IncomePillar | null;
}

export function useCryptoYield(
  wallets: CryptoWallet[],
  pillars: IncomePillar[],
): CryptoYieldSummary {
  return useMemo(() => {
    const byWallet = wallets.map((wallet) => {
      const apr = DEMO_YIELD_RATES[wallet.chain] ?? 0;
      const monthlyYieldUsd = (wallet.balance_usd * apr) / 12;
      return { wallet, monthlyYieldUsd, aprPct: apr * 100 };
    }).filter((w) => w.monthlyYieldUsd > 0);

    const monthlyYieldUsd = byWallet.reduce((sum, w) => sum + w.monthlyYieldUsd, 0);

    const yieldPillar = pillars.find((p) => p.type === 'crypto_yield') ?? null;

    // In-sync = the pillar's amount is within $5 of the computed yield
    const pillarInSync = yieldPillar
      ? Math.abs(yieldPillar.monthly_amount - monthlyYieldUsd) < 5
      : false;

    return { monthlyYieldUsd, byWallet, pillarInSync, yieldPillar };
  }, [wallets, pillars]);
}
