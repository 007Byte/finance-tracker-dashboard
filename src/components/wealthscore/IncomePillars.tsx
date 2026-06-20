/**
 * src/components/wealthscore/IncomePillars.tsx
 * WealthUp dark-space design — proportional bar breakdown list.
 * Each income stream shows as a labeled row with a thin color bar
 * proportional to its share of total income.
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Zap, TrendingUp } from 'lucide-react';
import { cn } from '../ui/Card.js';
import type { IncomePillar } from '../../types/index.js';

interface IncomePillarsProps {
  pillars: IncomePillar[];
  monthlyExpenses: number;
  onAddPillar: () => void;
  onDeletePillar: (id: string) => void;
  className?: string;
}

const PILLAR_COLORS: Record<string, string> = {
  employment:   '#3b82f6',   // blue
  freelance:    '#8b5cf6',   // purple
  rental:       '#0d9488',   // teal
  dividends:    '#10b981',   // emerald
  interest:     '#34d399',   // green
  royalties:    '#db2777',   // pink
  crypto_yield: '#a78bfa',   // violet
  business:     '#f59e0b',   // amber
  pension:      '#64748b',   // slate
  other:        '#94a3b8',   // slate-light
};

const PILLAR_LABELS: Record<string, string> = {
  employment:   'W-2 Income',
  freelance:    'Freelance',
  rental:       'Rental',
  dividends:    'Dividends',
  interest:     'Interest',
  royalties:    'Royalties',
  crypto_yield: 'Crypto Yield',
  business:     'Business',
  pension:      'Pension',
  other:        'Other',
};

function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}k`;
  return `$${amount.toFixed(0)}`;
}

// Stream count milestones
const MILESTONES = [
  { streams: 1, label: '1 Stream', color: '#64748b' },
  { streams: 3, label: '3 Streams', color: '#3b82f6' },
  { streams: 5, label: '5 Streams', color: '#10b981' },
  { streams: 7, label: '7 Streams', color: '#D4AF37' },
];

export function IncomePillars({ pillars, monthlyExpenses, onAddPillar, onDeletePillar, className }: IncomePillarsProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const totalIncome = pillars.reduce((sum, p) => sum + p.monthly_amount, 0);
  const passiveIncome = pillars.filter((p) => p.is_passive).reduce((sum, p) => sum + p.monthly_amount, 0);
  const activeIncome = totalIncome - passiveIncome;
  const freedomPct = monthlyExpenses > 0 ? Math.min(100, Math.round((passiveIncome / monthlyExpenses) * 100)) : 0;

  // Sort pillars by amount descending
  const sorted = [...pillars].sort((a, b) => b.monthly_amount - a.monthly_amount);

  // Next milestone
  const nextMilestone = MILESTONES.find((m) => m.streams > pillars.length) ?? null;

  return (
    <div
      className={cn('flex flex-col rounded-2xl', className)}
      style={{
        background: 'rgba(8,12,24,.75)',
        border: '1px solid rgba(255,255,255,.08)',
        overflow: 'hidden',
      }}
    >
      {/* ── Header ── */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '1px solid rgba(255,255,255,.06)' }}
      >
        <div>
          <p
            style={{
              fontSize: '9.5px', fontWeight: 700, letterSpacing: '.14em',
              textTransform: 'uppercase', color: 'rgba(255,255,255,.28)',
              marginBottom: 2,
            }}
          >
            Cash Flow
          </p>
          <p style={{ fontSize: '20px', fontWeight: 800, color: 'rgba(255,255,255,.9)', lineHeight: 1 }}>
            {formatCurrency(totalIncome)}
            <span style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,.35)', marginLeft: 3 }}>/mo</span>
          </p>
        </div>
        <button
          onClick={onAddPillar}
          aria-label="Add income stream"
          className="flex items-center gap-1.5 rounded-xl transition-colors"
          style={{
            padding: '6px 12px',
            fontSize: '11.5px',
            fontWeight: 600,
            background: 'rgba(16,185,129,.15)',
            color: '#10b981',
            border: '1px solid rgba(16,185,129,.25)',
          }}
        >
          <Plus style={{ width: 12, height: 12 }} />
          Add
        </button>
      </div>

      {/* ── Streams list ── */}
      {pillars.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
          <div
            className="flex items-center justify-center rounded-2xl mb-3"
            style={{ width: 48, height: 48, background: 'rgba(255,255,255,.05)' }}
          >
            <TrendingUp style={{ width: 22, height: 22, color: 'rgba(255,255,255,.3)' }} />
          </div>
          <p style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,.7)', marginBottom: 4 }}>
            No income streams yet
          </p>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,.3)', marginBottom: 14, lineHeight: 1.5 }}>
            Add your income sources to start tracking your Cash Flow.
          </p>
          <button
            onClick={onAddPillar}
            style={{
              padding: '7px 18px', fontSize: '12px', fontWeight: 600,
              background: 'rgba(16,185,129,.15)', color: '#10b981',
              border: '1px solid rgba(16,185,129,.25)', borderRadius: 10,
            }}
          >
            Add First Stream
          </button>
        </div>
      ) : (
        <div className="px-4 py-3 flex flex-col gap-2.5" role="list" aria-label="Income streams">
          {sorted.map((pillar, i) => {
            const color  = PILLAR_COLORS[pillar.type] ?? '#94a3b8';
            const pct    = totalIncome > 0 ? (pillar.monthly_amount / totalIncome) * 100 : 0;
            const isHov  = hoveredId === pillar.id;

            return (
              <div
                key={pillar.id}
                role="listitem"
                onMouseEnter={() => setHoveredId(pillar.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* Row: label · pct · amount */}
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5" style={{ minWidth: 0 }}>
                    <div
                      style={{
                        width: 7, height: 7, borderRadius: '50%',
                        backgroundColor: color, flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontSize: '12px', fontWeight: 500,
                        color: 'rgba(255,255,255,.7)',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}
                    >
                      {PILLAR_LABELS[pillar.type] || pillar.name}
                    </span>
                    <span style={{ fontSize: '10px', color: 'rgba(255,255,255,.25)', flexShrink: 0 }}>
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                  <button
                    style={{ fontSize: '13px', fontWeight: 700, color, flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer', padding: '0 0 0 8px' }}
                    aria-label={`${pillar.name}: ${formatCurrency(pillar.monthly_amount)}/mo — click to remove`}
                    onClick={() => {
                      if (confirm(`Remove "${pillar.name}" from your income streams?`)) {
                        onDeletePillar(pillar.id);
                      }
                    }}
                  >
                    {formatCurrency(pillar.monthly_amount)}
                    <span style={{ fontSize: '10px', fontWeight: 400, color: 'rgba(255,255,255,.25)' }}>/mo</span>
                  </button>
                </div>

                {/* Proportional bar */}
                <div
                  style={{
                    height: 3, background: 'rgba(255,255,255,.05)',
                    borderRadius: 2, overflow: 'hidden',
                  }}
                >
                  <motion.div
                    style={{
                      height: '100%', borderRadius: 2,
                      backgroundColor: color,
                      opacity: isHov ? 1 : 0.7,
                    }}
                    initial={{ width: '0%' }}
                    animate={{ width: `${Math.max(2, pct)}%` }}
                    transition={{ duration: 0.65, delay: i * 0.06, ease: 'easeOut' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Footer ── */}
      <div
        className="px-4 py-3 flex items-center justify-between flex-wrap gap-2"
        style={{ borderTop: '1px solid rgba(255,255,255,.06)', marginTop: 'auto' }}
      >
        {/* Passive / Active split */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Zap style={{ width: 10, height: 10, color: '#10b981' }} />
            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,.35)' }}>Passive</span>
            <span style={{ fontSize: '10px', fontWeight: 600, color: '#10b981' }}>{formatCurrency(passiveIncome)}</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp style={{ width: 10, height: 10, color: '#3b82f6' }} />
            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,.35)' }}>Active</span>
            <span style={{ fontSize: '10px', fontWeight: 600, color: '#3b82f6' }}>{formatCurrency(activeIncome)}</span>
          </div>
          {monthlyExpenses > 0 && (
            <span
              style={{
                fontSize: '9.5px', fontWeight: 600,
                color: freedomPct >= 100 ? '#10b981' : 'rgba(255,255,255,.3)',
                paddingLeft: 4,
              }}
            >
              {freedomPct}% free
            </span>
          )}
        </div>

        {/* Stream milestone tags */}
        <div className="flex items-center gap-1">
          {MILESTONES.map((m) => {
            const reached = pillars.length >= m.streams;
            return (
              <span
                key={m.streams}
                style={{
                  fontSize: '9px', fontWeight: 700, padding: '2px 6px', borderRadius: 10,
                  background: reached ? `${m.color}22` : 'rgba(255,255,255,.04)',
                  color: reached ? m.color : 'rgba(255,255,255,.2)',
                  border: `1px solid ${reached ? m.color + '44' : 'rgba(255,255,255,.07)'}`,
                  transition: 'all 0.3s',
                }}
              >
                {m.label}
              </span>
            );
          })}
          {nextMilestone && (
            <span style={{ fontSize: '9px', color: 'rgba(255,255,255,.2)', paddingLeft: 2 }}>
              → {nextMilestone.streams - pillars.length} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
