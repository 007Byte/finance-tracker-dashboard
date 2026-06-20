/**
 * src/components/wealthscore/ScoreHistory.tsx
 * Recharts AreaChart showing Wealth Score trend with tier bands and milestone annotations.
 */

import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer,
} from 'recharts';
import { Card, cn } from '../ui/Card.js';
import type { ScoreDataPoint } from '../../hooks/useScoreHistory.js';
import { getTierForScore } from '../../utils/wealthScore.js';

interface ScoreHistoryProps {
  history: ScoreDataPoint[];
  currentScore: number;
  className?: string;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: ScoreDataPoint }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const score = payload[0].value as number;
  const tier = getTierForScore(score);
  const dataPoint = payload[0].payload as ScoreDataPoint;

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-3 min-w-[140px]">
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{formatDate(label)}</p>
      <p className="text-xl font-bold" style={{ color: tier.color }}>{score}</p>
      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{tier.emoji} {tier.label}</p>
      {dataPoint.event && (
        <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1.5 leading-tight border-t border-slate-100 dark:border-slate-700 pt-1.5">
          🎯 {dataPoint.event}
        </p>
      )}
    </div>
  );
}

// Tier band colors (reference areas)
const TIER_BANDS = [
  { y1: 0,   y2: 200, color: '#DC2626', label: 'Starter' },
  { y1: 200, y2: 400, color: '#D97706', label: 'Builder' },
  { y1: 400, y2: 550, color: '#64748B', label: 'Investor' },
  { y1: 550, y2: 700, color: '#B45309', label: 'Wealth Creator' },
  { y1: 700, y2: 800, color: '#7C3AED', label: 'Elite' },
  { y1: 800, y2: 850, color: '#0F172A', label: 'Legacy' },
];

export function ScoreHistory({ history, currentScore, className }: ScoreHistoryProps) {
  const currentTier = getTierForScore(currentScore);

  // Always snap the last data point to the live-computed score so the chart
  // endpoint stays in sync even when static seed data drifts out of date.
  const normalizedHistory: ScoreDataPoint[] = history.length > 0
    ? [
        ...history.slice(0, -1),
        { ...history[history.length - 1], score: currentScore },
      ]
    : history;

  const minScore = Math.max(0, Math.min(...normalizedHistory.map((h) => h.score)) - 30);
  const yDomain: [number, number] = [minScore, 850];

  const hasMilestones = normalizedHistory.some((h) => h.event);

  return (
    <Card className={cn('p-0 overflow-hidden flex flex-col h-full', className)}>
      <div className="p-5 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Score History</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              12-month journey · Currently{' '}
              <span className="font-semibold" style={{ color: currentTier.color }}>
                {currentTier.emoji} {currentTier.label}
              </span>
            </p>
          </div>
          {hasMilestones && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>🎯</span>
              <span>Milestones shown</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col min-h-0">
        <ResponsiveContainer width="100%" height="100%" minHeight={200}>
          <AreaChart data={normalizedHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={currentTier.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={currentTier.color} stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />

            {/* Tier boundary reference lines */}
            {[200, 400, 550, 700, 800].map((tierLine) => (
              <ReferenceLine
                key={tierLine}
                y={tierLine}
                stroke={TIER_BANDS.find((b) => b.y1 === tierLine)?.color ?? '#94A3B8'}
                strokeDasharray="4 4"
                strokeWidth={1}
                strokeOpacity={0.4}
              />
            ))}

            {/* Milestone reference lines */}
            {normalizedHistory.filter((h) => h.event).map((h) => (
              <ReferenceLine
                key={h.date}
                x={h.date}
                stroke="#059669"
                strokeDasharray="3 3"
                strokeWidth={1.5}
                strokeOpacity={0.6}
              />
            ))}

            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fontSize: 11, fill: 'currentColor' }}
              className="text-slate-400 dark:text-slate-500"
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={yDomain}
              tick={{ fontSize: 11, fill: 'currentColor' }}
              className="text-slate-400 dark:text-slate-500"
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />

            <Area
              type="monotone"
              dataKey="score"
              stroke={currentTier.color}
              strokeWidth={2.5}
              fill="url(#scoreGradient)"
              dot={(props) => {
                const { cx, cy, payload } = props;
                if (payload.event) {
                  return (
                    <circle
                      key={`dot-${payload.date}`}
                      cx={cx}
                      cy={cy}
                      r={5}
                      fill={currentTier.color}
                      stroke="white"
                      strokeWidth={2}
                    />
                  );
                }
                return <circle key={`dot-${payload.date}`} cx={cx} cy={cy} r={2.5} fill={currentTier.color} />;
              }}
              activeDot={{ r: 6, stroke: currentTier.color, strokeWidth: 2, fill: 'white' }}
            />
          </AreaChart>
        </ResponsiveContainer>

        {/* Tier legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
          {TIER_BANDS.map((band) => (
            <div key={band.label} className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <div className="w-3 h-0.5 rounded" style={{ backgroundColor: band.color, opacity: 0.6 }} />
              <span>{band.label} ({band.y1}+)</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
