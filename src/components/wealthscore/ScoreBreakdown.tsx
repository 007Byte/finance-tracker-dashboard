/**
 * src/components/wealthscore/ScoreBreakdown.tsx
 * Six-category score breakdown panel with sub-score bars and improvement tips.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp, Shield, PiggyBank, CreditCard,
  BarChart2, Receipt, ChevronDown, Lightbulb,
} from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import type { ScoreResult } from '../../utils/wealthScore.js';

interface ScoreBreakdownProps {
  result: ScoreResult;
  className?: string;
}

const CATEGORIES = [
  {
    key: 'income' as const,
    label: 'Income Diversity',
    icon: TrendingUp,
    color: '#2563EB',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
    weight: '25%',
  },
  {
    key: 'savings' as const,
    label: 'Savings Rate',
    icon: PiggyBank,
    color: '#059669',
    bgColor: 'bg-emerald-50 dark:bg-emerald-900/20',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    weight: '20%',
  },
  {
    key: 'emergency' as const,
    label: 'Emergency Fund',
    icon: Shield,
    color: '#0D9488',
    bgColor: 'bg-teal-50 dark:bg-teal-900/20',
    iconColor: 'text-teal-600 dark:text-teal-400',
    weight: '15%',
  },
  {
    key: 'debt' as const,
    label: 'Debt-to-Income',
    icon: CreditCard,
    color: '#D97706',
    bgColor: 'bg-amber-50 dark:bg-amber-900/20',
    iconColor: 'text-amber-600 dark:text-amber-400',
    weight: '15%',
  },
  {
    key: 'investment' as const,
    label: 'Investment Rate',
    icon: BarChart2,
    color: '#7C3AED',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    iconColor: 'text-purple-600 dark:text-purple-400',
    weight: '15%',
  },
  {
    key: 'tax' as const,
    label: 'Tax Efficiency',
    icon: Receipt,
    color: '#DC2626',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    iconColor: 'text-red-600 dark:text-red-400',
    weight: '10%',
  },
];

function ratingColor(label: string): string {
  if (label === 'Excellent') return 'text-emerald-600 dark:text-emerald-400';
  if (label === 'Strong')    return 'text-blue-600 dark:text-blue-400';
  if (label === 'Fair')      return 'text-amber-600 dark:text-amber-400';
  if (label === 'Needs Work') return 'text-orange-600 dark:text-orange-400';
  return 'text-red-600 dark:text-red-400';
}

export function ScoreBreakdown({ result, className }: ScoreBreakdownProps) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  return (
    <Card className={cn('p-0 overflow-hidden', className)}>
      <div className="p-5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">Score Breakdown</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Tap any category to see your improvement tip</p>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {CATEGORIES.map((cat, i) => {
          const sub = result.breakdown[cat.key];
          const isExpanded = expandedKey === cat.key;
          const Icon = cat.icon;
          const maxWeighted = cat.key === 'income'     ? 212.5 :
                              cat.key === 'savings'    ? 170   :
                              cat.key === 'emergency'  ? 127.5 :
                              cat.key === 'debt'       ? 127.5 :
                              cat.key === 'investment' ? 127.5 : 85;

          return (
            <motion.div
              key={cat.key}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <button
                onClick={() => setExpandedKey(isExpanded ? null : cat.key)}
                className="w-full text-left px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                aria-expanded={isExpanded}
                aria-controls={`tip-${cat.key}`}
              >
                <div className="flex items-center gap-3">
                  {/* Icon */}
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', cat.bgColor)}>
                    <Icon className={cn('w-4 h-4', cat.iconColor)} aria-hidden="true" />
                  </div>

                  {/* Label + bar */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-slate-900 dark:text-white">{cat.label}</span>
                      <div className="flex items-center gap-2">
                        <span className={cn('text-xs font-semibold', ratingColor(sub.label))}>{sub.label}</span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 w-12 text-right">
                          +{sub.weighted.toFixed(1)}
                          <span className="text-slate-300 dark:text-slate-600">/{maxWeighted}</span>
                        </span>
                        <ChevronDown className={cn('w-3.5 h-3.5 text-slate-400 transition-transform', isExpanded && 'rotate-180')} />
                      </div>
                    </div>

                    {/* Sub-score bar */}
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden" role="progressbar" aria-valuenow={Math.round(sub.score)} aria-valuemin={0} aria-valuemax={100} aria-label={`${cat.label}: ${sub.label}, ${sub.weighted.toFixed(1)} of ${maxWeighted} points`}>
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: cat.color }}
                        initial={{ width: '0%' }}
                        animate={{ width: `${sub.score}%` }}
                        transition={{ duration: 0.9, delay: i * 0.07 + 0.3, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                </div>
              </button>

              {/* Expanded tip */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div id={`tip-${cat.key}`} className={cn('mx-5 mb-3 px-4 py-3 rounded-xl flex items-start gap-3', cat.bgColor)}>
                      <Lightbulb className={cn('w-4 h-4 mt-0.5 flex-shrink-0', cat.iconColor)} aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-0.5">
                          Weight: {cat.weight} of total score
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {sub.tip}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Top Tip Banner */}
      <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border-t border-emerald-100 dark:border-emerald-900/40">
        <div className="flex items-start gap-3">
          <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Lightbulb className="w-3.5 h-3.5 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 mb-0.5">
              Biggest Opportunity
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
              {result.topTip}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
