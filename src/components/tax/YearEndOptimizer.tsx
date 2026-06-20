/**
 * src/components/tax/YearEndOptimizer.tsx
 * Year-end tax optimization checklist.
 * Shown prominently in November–December; accessible year-round as a planning tool.
 */

import React, { useState } from 'react';
import { CheckCircle2, Circle, AlertTriangle, TrendingDown } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { getIrsLimits, CURRENT_TAX_YEAR } from '../../config/irsLimits';
import type { TaxVehicle } from '../../types/index.js';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  category: string;
}

const getChecklist = (): ChecklistItem[] => {
  const limits = getIrsLimits(CURRENT_TAX_YEAR);
  const k401Total = limits.k401_employee + limits.k401_catchup_50plus;
  const iraTotal = limits.ira_traditional + limits.ira_catchup_50plus;
  const hsaIndTotal = limits.hsa_individual + limits.hsa_catchup_55plus;
  const hsaFamTotal = limits.hsa_family + limits.hsa_catchup_55plus;

  return [
    { id: 'max-401k',    title: 'Max out 401(k) contributions',            description: `Contribute up to $${limits.k401_employee.toLocaleString()} ($${k401Total.toLocaleString()} if 50+) to reduce taxable income.`,          impact: 'high',   category: 'Retirement' },
    { id: 'max-ira',     title: 'Max out IRA contributions',               description: `Roth or Traditional IRA: up to $${limits.ira_traditional.toLocaleString()} ($${iraTotal.toLocaleString()} if 50+). Deadline is Tax Day.`,  impact: 'high',   category: 'Retirement' },
    { id: 'max-hsa',     title: 'Max out HSA contributions',               description: `HSA funds roll over forever. $${limits.hsa_individual.toLocaleString()} individual / $${limits.hsa_family.toLocaleString()} family.`,              impact: 'high',   category: 'Healthcare' },
    { id: 'tax-loss',    title: 'Review portfolio for tax-loss harvesting', description: 'Sell underperforming positions to offset capital gains. Watch the 30-day wash sale rule.', impact: 'high', category: 'Investing' },
    { id: 'charity',     title: 'Make charitable contributions',           description: 'Qualified cash donations are deductible if you itemize. Consider a Donor-Advised Fund.', impact: 'medium', category: 'Deductions' },
    { id: 'est-tax',     title: 'Review estimated tax payments',           description: 'Ensure Q4 payment covers any remaining balance to avoid underpayment penalty.', impact: 'medium', category: 'Taxes' },
    { id: 'roth-conv',   title: 'Consider a Roth conversion',              description: 'If income is lower than usual this year, converting traditional IRA funds to Roth locks in lower tax rates.', impact: 'medium', category: 'Retirement' },
    { id: 'rv-benes',    title: 'Review beneficiary designations',         description: 'Update after any major life event: marriage, divorce, birth, death.',           impact: 'medium', category: 'Estate' },
    { id: 'fsa-spend',   title: 'Spend down FSA balance',                  description: 'Flexible Spending Accounts often have use-it-or-lose-it rules. Check your balance.', impact: 'medium', category: 'Healthcare' },
    { id: 'bus-expense', title: 'Accelerate or defer business expenses',   description: 'If self-employed, consider timing deductible expenses to optimize tax year.',  impact: 'low',    category: 'Business' },
  ];
};

const IMPACT_STYLES = {
  high:   { dot: 'bg-red-500',    badge: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'    },
  medium: { dot: 'bg-amber-500',  badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
  low:    { dot: 'bg-blue-400',   badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
};

interface YearEndOptimizerProps {
  vehicles?: TaxVehicle[];
  className?: string;
}

export function YearEndOptimizer({ vehicles = [], className }: YearEndOptimizerProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const currentMonth          = new Date().getMonth() + 1; // 1-12
  const isYearEnd             = currentMonth >= 11;
  const checklist             = getChecklist();

  const toggleItem = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Auto-check items where vehicles are already maxed
  const maxedTypes = new Set(
    vehicles
      .filter((v) => v.ytd_contribution >= v.annual_contribution_limit && v.annual_contribution_limit > 0)
      .map((v) => v.type)
  );
  const autoCompleted = new Set([
    ...(maxedTypes.has('401k') || maxedTypes.has('solo_401k') ? ['max-401k'] : []),
    ...(maxedTypes.has('roth_ira') || maxedTypes.has('traditional_ira') ? ['max-ira'] : []),
    ...(maxedTypes.has('hsa') ? ['max-hsa'] : []),
  ]);

  const effectiveChecked = new Set([...checked, ...autoCompleted]);
  const completedCount   = effectiveChecked.size;
  const totalCount       = checklist.length;
  const pct              = Math.round((completedCount / totalCount) * 100);

  return (
    <Card className={cn('p-0 overflow-hidden', className)}>
      <div className={cn('p-5 border-b border-slate-100 dark:border-slate-800', isYearEnd && 'bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20')}>
        <div className="flex items-center gap-2 mb-1">
          <TrendingDown className="w-5 h-5 text-amber-600" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Year-End Tax Optimizer</h3>
          {isYearEnd && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500 text-white font-semibold animate-pulse">Active Now</span>
          )}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {isYearEnd ? '⚡ Year-end is approaching — these actions expire December 31!' : 'Plan ahead for maximum year-end tax savings'}
        </p>

        {/* Progress */}
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-600 dark:text-slate-300 font-medium">{completedCount} of {totalCount} completed</span>
            <span className="text-slate-500 dark:text-slate-400">{pct}%</span>
          </div>
          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {!isYearEnd && (
        <div className="flex items-start gap-2 mx-5 mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700 dark:text-blue-300">
            Most of these actions are available year-round for planning. The deadline-sensitive ones (loss harvesting, FSA spending) apply in November–December.
          </p>
        </div>
      )}

      <div className="p-5 space-y-3">
        <div className="text-xs text-slate-500 dark:text-slate-400 italic">
          Limits shown for {CURRENT_TAX_YEAR} per IRS. Always verify current limits at IRS.gov before making contribution decisions.
        </div>
        {checklist.map((item) => {
          const done   = effectiveChecked.has(item.id);
          const auto   = autoCompleted.has(item.id);
          const impact = IMPACT_STYLES[item.impact];

          return (
            <div
              key={item.id}
              onClick={() => !auto && toggleItem(item.id)}
              className={cn(
                'flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all',
                done
                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10 opacity-75'
                  : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50',
                auto && 'cursor-default'
              )}
            >
              <div className="flex-shrink-0 mt-0.5">
                {done
                  ? <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
                  : <Circle className="w-4.5 h-4.5 text-slate-300 dark:text-slate-600" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className={cn('text-sm font-medium', done ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white')}>{item.title}</p>
                  <span className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium', impact.badge)}>{item.impact} impact</span>
                  {auto && <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">✓ Already maxed</span>}
                </div>
                {!done && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{item.description}</p>}
              </div>
              <div className={cn('w-2 h-2 rounded-full flex-shrink-0 mt-1.5', impact.dot)} />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
