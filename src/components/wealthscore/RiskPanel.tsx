/**
 * src/components/wealthscore/RiskPanel.tsx
 * Risk radar chart with 5 axes: income concentration, debt burden,
 * liquidity, crypto concentration, investment concentration.
 */

import React from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip,
} from 'recharts';
import { AlertTriangle, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import type { ScoreResult } from '../../utils/wealthScore.js';

interface RiskPanelProps {
  riskAxes: ScoreResult['riskAxes'];
  riskRating: ScoreResult['riskRating'];
  className?: string;
}

const RISK_META: Array<{ key: keyof ScoreResult['riskAxes']; label: string; fullLabel: string }> = [
  { key: 'incomeConcentration', label: 'Income',     fullLabel: 'Income Concentration Risk' },
  { key: 'debtBurden',          label: 'Debt',       fullLabel: 'Debt Burden Risk' },
  { key: 'liquidity',           label: 'Liquidity',  fullLabel: 'Liquidity Risk' },
  { key: 'cryptoConcentration', label: 'Crypto',     fullLabel: 'Crypto Concentration Risk' },
  { key: 'investmentConcentration', label: 'Investments', fullLabel: 'Investment Concentration Risk' },
];

const RISK_ACTIONS: Record<ScoreResult['riskRating'], string[]> = {
  Low: [
    'Maintain your current financial discipline',
    'Review risk profile annually or after major life events',
    'Consider increasing investment aggressiveness given low risk profile',
  ],
  Medium: [
    'Build emergency fund to 6+ months of expenses',
    'Diversify income with one additional passive stream',
    'Reduce highest-risk axis first for maximum impact',
  ],
  High: [
    'Immediate focus: reduce debt-to-income below 36%',
    'Build 3-month emergency fund before investing more',
    'Add diversified income stream to reduce concentration risk',
  ],
  Critical: [
    '🚨 Prioritize paying down high-interest debt immediately',
    '🚨 Build any emergency fund — even $1,000 — right now',
    '🚨 Do not take on new financial obligations until risks are reduced',
  ],
};

function riskColor(value: number): string {
  if (value <= 1) return '#059669'; // emerald
  if (value <= 2) return '#10B981'; // green
  if (value <= 3) return '#D97706'; // amber
  if (value <= 4) return '#F97316'; // orange
  return '#DC2626'; // red
}

function RatingBadge({ rating }: { rating: ScoreResult['riskRating'] }) {
  const config = {
    Low:      { icon: CheckCircle,  color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
    Medium:   { icon: AlertCircle,  color: 'text-amber-600 dark:text-amber-400',    bg: 'bg-amber-50 dark:bg-amber-900/30' },
    High:     { icon: AlertTriangle, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/30' },
    Critical: { icon: XCircle,      color: 'text-red-600 dark:text-red-400',        bg: 'bg-red-50 dark:bg-red-900/30' },
  }[rating];
  const Icon = config.icon;

  return (
    <span className={cn('flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold', config.color, config.bg)}>
      <Icon className="w-4 h-4" />
      {rating} Risk
    </span>
  );
}

export function RiskPanel({ riskAxes, riskRating, className }: RiskPanelProps) {
  const chartData = RISK_META.map(({ key, label }) => ({
    axis: label,
    value: riskAxes[key],
    fullLabel: RISK_META.find((m) => m.key === key)?.fullLabel ?? label,
  }));

  const avgRisk = (Object.values(riskAxes).reduce((a, b) => a + b, 0) / 5).toFixed(1);
  const radarColor = riskRating === 'Low' ? '#059669' : riskRating === 'Medium' ? '#D97706' : riskRating === 'High' ? '#F97316' : '#DC2626';

  return (
    <Card className={cn('p-0 overflow-hidden', className)}>
      <div className="p-5 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Risk Assessment</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">1 = Low risk · 5 = Critical risk</p>
          </div>
          <RatingBadge rating={riskRating} />
        </div>
      </div>

      <div className="px-5 pt-2">
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
            <PolarGrid stroke="currentColor" className="text-slate-200 dark:text-slate-700" />
            <PolarAngleAxis
              dataKey="axis"
              tick={{ fontSize: 11, fill: 'currentColor' }}
              className="text-slate-500 dark:text-slate-400"
            />
            <Radar
              name="Risk"
              dataKey="value"
              stroke={radarColor}
              fill={radarColor}
              fillOpacity={0.2}
              strokeWidth={2}
            />
            <Tooltip
              formatter={(value: number, name: string, props) => [
                `${value}/5 — ${value === 1 ? 'Low' : value === 2 ? 'Medium-Low' : value === 3 ? 'Medium' : value === 4 ? 'High' : 'Critical'}`,
                props.payload?.fullLabel ?? name,
              ]}
              contentStyle={{
                backgroundColor: 'var(--tooltip-bg, #fff)',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                fontSize: '12px',
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Axes breakdown */}
      <div className="px-5 pb-4 space-y-2">
        {RISK_META.map(({ key, fullLabel }) => {
          const value = riskAxes[key];
          const color = riskColor(value);
          return (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs text-slate-600 dark:text-slate-400 w-40 flex-shrink-0">{fullLabel}</span>
              <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${(value / 5) * 100}%`, backgroundColor: color }}
                />
              </div>
              <span className="text-xs font-bold w-4 text-right" style={{ color }}>{value}</span>
            </div>
          );
        })}
        <p className="text-xs text-slate-500 dark:text-slate-400 text-right pt-1">
          Average: {avgRisk} / 5
        </p>
      </div>

      {/* Risk reduction actions */}
      <div className="px-5 pb-5">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">
          Top Risk Reduction Actions
        </p>
        <div className="space-y-2">
          {RISK_ACTIONS[riskRating].map((action, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="mt-0.5 flex-shrink-0 font-bold text-slate-400">{i + 1}.</span>
              <span>{action}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
