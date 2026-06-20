/**
 * src/components/tax/TaxEfficiencyScore.tsx
 * Visual breakdown of the Tax Efficiency sub-score (10% of Wealth Score).
 * Score formula:
 *   (vehicles actively contributed to / available) × 40
 *   + (average utilization % across all vehicles) × 40
 *   + (has entity structure if self-employed) × 20
 */

import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Info } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import type { TaxVehicle } from '../../types/index.js';

interface TaxEfficiencyScoreProps {
  vehicles: TaxVehicle[];
  isSelfEmployed?: boolean;
  hasEntityStructure?: boolean;
  className?: string;
}

interface ScoreComponent {
  label: string;
  score: number;
  maxScore: number;
  detail: string;
  tip: string | null;
}

function calcEfficiencyScore(
  vehicles: TaxVehicle[],
  isSelfEmployed: boolean,
  hasEntityStructure: boolean,
): { total: number; components: ScoreComponent[] } {
  const withLimit = vehicles.filter((v) => v.annual_contribution_limit > 0);

  // Component 1: Active vehicles (contributing at all)
  const activeCount   = withLimit.filter((v) => v.ytd_contribution > 0).length;
  const availableCount = Math.max(withLimit.length, 1);
  const activeRatio   = activeCount / availableCount;
  const activeScore   = Math.round(activeRatio * 40);

  // Component 2: Average utilization
  const avgUtilization = withLimit.length > 0
    ? withLimit.reduce((s, v) => s + Math.min(1, v.ytd_contribution / v.annual_contribution_limit), 0) / withLimit.length
    : 0;
  const utilizationScore = Math.round(avgUtilization * 40);

  // Component 3: Entity structure (self-employed only)
  // Non-self-employed users don't have applicable entity structures, so they get 0 points (not applicable)
  const entityScore = isSelfEmployed ? (hasEntityStructure ? 20 : 0) : 0;

  // Normalize: if not self-employed, scale the activeScore + utilizationScore to 0–100 range
  // (they only earn points from 80 max, so multiply by 100/80 = 1.25)
  const normalizedTotal = isSelfEmployed
    ? activeScore + utilizationScore + entityScore
    : (activeScore + utilizationScore) * (100 / 80);

  const total = Math.min(100, normalizedTotal);

  return {
    total,
    components: [
      {
        label: 'Active Vehicles',
        score: activeScore,
        maxScore: 40,
        detail: `${activeCount} of ${availableCount} vehicles receiving contributions`,
        tip: activeScore < 40 ? `Add contributions to your inactive vehicles to improve this score.` : null,
      },
      {
        label: 'Contribution Rate',
        score: utilizationScore,
        maxScore: 40,
        detail: `${Math.round(avgUtilization * 100)}% average utilization of annual limits`,
        tip: utilizationScore < 32 ? `Increase contributions toward your annual limits.` : null,
      },
      {
        label: isSelfEmployed ? 'Entity Structure' : 'Entity Structure',
        score: entityScore,
        maxScore: isSelfEmployed ? 20 : 0,
        detail: isSelfEmployed
          ? (hasEntityStructure ? 'Entity structure in place' : 'No entity structure yet')
          : 'N/A (applies to business owners only)',
        tip: isSelfEmployed && !hasEntityStructure
          ? 'Consider forming an LLC or S-Corp to unlock significant tax savings.'
          : null,
      },
    ],
  };
}

function getRating(score: number): { label: string; color: string } {
  if (score >= 80) return { label: 'Excellent', color: 'text-emerald-600 dark:text-emerald-400' };
  if (score >= 60) return { label: 'Good',      color: 'text-blue-600 dark:text-blue-400'    };
  if (score >= 40) return { label: 'Fair',       color: 'text-amber-600 dark:text-amber-400'  };
  return                   { label: 'Needs Work', color: 'text-red-600 dark:text-red-400'     };
}

export function TaxEfficiencyScore({ vehicles, isSelfEmployed = false, hasEntityStructure = false, className }: TaxEfficiencyScoreProps) {
  const { total, components } = calcEfficiencyScore(vehicles, isSelfEmployed, hasEntityStructure);
  const rating = getRating(total);

  // Weighted contribution to overall Wealth Score (10% weight, max 850)
  const weightedContribution = Math.round(total * 0.10 * 8.5);

  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Tax Efficiency Score</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Contributes 10% to your Wealth Score</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{total}<span className="text-sm font-normal text-slate-400">/100</span></p>
          <p className={cn('text-xs font-semibold', rating.color)}>{rating.label}</p>
        </div>
      </div>

      {/* Score bar */}
      <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-4">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500"
          initial={{ width: '0%' }}
          animate={{ width: `${total}%` }}
          transition={{ duration: 1.0, ease: 'easeOut' }}
        />
      </div>

      {/* Weighted Wealth Score contribution */}
      <div className="flex items-center gap-2 mb-4 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
        <TrendingUp className="w-4 h-4 text-emerald-600" />
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Adding <span className="font-bold text-emerald-600 dark:text-emerald-400">+{weightedContribution} pts</span> to your Wealth Score
        </p>
      </div>

      {/* Component breakdown */}
      <div className="space-y-3">
        {components.map((comp) => (
          <div key={comp.label}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{comp.label}</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white">{comp.score}/{comp.maxScore}</span>
            </div>
            <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-amber-500"
                initial={{ width: '0%' }}
                animate={{ width: `${(comp.score / comp.maxScore) * 100}%` }}
                transition={{ duration: 0.8, delay: 0.2 }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{comp.detail}</p>
            {comp.tip && (
              <div className="flex items-start gap-1.5 mt-1">
                <Info className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-600 dark:text-amber-400">{comp.tip}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
