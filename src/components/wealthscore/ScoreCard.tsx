/**
 * src/components/wealthscore/ScoreCard.tsx
 * WealthUp dark-space design — hexagonal radar SVG with animated center score.
 * Replaces the arc-gauge with the hex polygon radar from the final mockup.
 *
 * Hex layout (flat-top, 6 axes clockwise from upper-left):
 *   UL(-120°) = Debt · UR(-60°) = Savings · R(0°) = Investment
 *   LR(60°)   = Tax  · LL(120°) = Emergency · L(180°) = Income
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Share2, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '../ui/Card.js';
import { useAuth } from '../../auth/useAuth.js';
import { getLevelForXp, LEVELS } from '../../types/index.js';
import type { ScoreResult } from '../../utils/wealthScore.js';

interface ScoreCardProps {
  key?: React.Key | null;
  result: ScoreResult;
  previousScore?: number;
  className?: string;
}

// ── Hex geometry (flat-top, center 120,120, R=90) ─────────────────
const CX = 120;
const CY = 120;
const R_MAX = 90;

type Axis = { angle: number; key: keyof ScoreResult['breakdown']; label: string };

const AXES: Axis[] = [
  { angle: -120, key: 'debt',       label: 'Debt'       },
  { angle:  -60, key: 'savings',    label: 'Savings'    },
  { angle:    0, key: 'investment', label: 'Investment' },
  { angle:   60, key: 'tax',        label: 'Tax'        },
  { angle:  120, key: 'emergency',  label: 'Emergency'  },
  { angle:  180, key: 'income',     label: 'Income'     },
];

/** Convert polar (angle in deg, r) to SVG x,y */
function polar(angleDeg: number, r: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

/** Build SVG polygon points string from array of {x,y} */
function pts(points: { x: number; y: number }[]): string {
  return points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
}

/** Grid polygon at a given radius fraction (0-1) */
function gridPoly(fraction: number): string {
  return pts(AXES.map((a) => polar(a.angle, R_MAX * fraction)));
}

// Pre-computed static grid rings
const GRID_RINGS = [1, 0.75, 0.5, 0.25];

// Edge segment colors matching the mockup
const EDGE_COLORS: string[] = [
  '#D4AF37',           // UL→UR  (top edge): gold
  'rgba(220,230,255,.75)', // UR→R
  'rgba(180,210,255,.65)', // R→LR
  '#60a5fa',           // LR→LL  (bottom-left, through low tax score): blue
  '#34d399',           // LL→L: teal/green
  '#10b981',           // L→UL: green
];

// ── Component ─────────────────────────────────────────────────────
export function ScoreCard({ result, previousScore, className }: ScoreCardProps) {
  const { total, tier, tierLabel, tierColor, tierEmoji, tierProgress, pointsToNextTier, nextTierLabel, breakdown } = result;

  // Animated count-up
  const [displayScore, setDisplayScore] = useState(0);
  const rafRef = useRef<number>(0);
  useEffect(() => {
    const start = Date.now();
    const duration = 1400;
    const animate = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(total * eased));
      if (t < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [total]);

  // XP / level
  const { user } = useAuth();
  const levelInfo = user ? getLevelForXp(user.xp) : null;
  const nextLevel  = levelInfo ? LEVELS[levelInfo.level] : null;
  const xpProgress =
    levelInfo && nextLevel
      ? Math.round(((user!.xp - levelInfo.min_xp) / (nextLevel.min_xp - levelInfo.min_xp)) * 100)
      : 100;

  // Trend
  const scoreDelta = previousScore !== undefined ? total - previousScore : null;
  const TrendIcon  = scoreDelta === null ? null : scoreDelta > 0 ? TrendingUp : scoreDelta < 0 ? TrendingDown : Minus;

  // Data polygon: map each axis's sub-score (0-100) → point at r = score/100 * R_MAX
  const dataPoints = AXES.map((a) => polar(a.angle, (breakdown[a.key].score / 100) * R_MAX));

  // Label positions slightly outside the outer grid ring
  const labelRadius = R_MAX + 18;

  // Top edge midpoint for the "peak glow" dot
  const p0 = dataPoints[0]; // UL (debt)
  const p1 = dataPoints[1]; // UR (savings)
  const peakMidX = (p0.x + p1.x) / 2;
  const peakMidY = (p0.y + p1.y) / 2;

  // Find the lowest-score axis index for the blue glow node
  const lowestIdx = AXES.reduce(
    (minI, a, i) => (breakdown[a.key].score < breakdown[AXES[minI].key].score ? i : minI),
    0,
  );

  return (
    <div className={cn('flex flex-col items-center', className)}>
      {/* ── Hex Radar ──────────────────────────────── */}
      <div
        className="relative w-full rounded-2xl flex flex-col items-center"
        style={{
          background: 'rgba(8,12,24,.75)',
          border: '1px solid rgba(212,175,55,.2)',
          padding: '18px 14px 14px',
        }}
        role="img"
        aria-label={`Wealth Score radar: ${total} out of 850, ${tierLabel} tier`}
      >
        {/* WEALTH SCORE eyebrow */}
        <p
          style={{
            fontSize: '9.5px', fontWeight: 700, letterSpacing: '.14em',
            textTransform: 'uppercase', color: 'rgba(255,255,255,.28)',
            marginBottom: 8,
          }}
        >
          Wealth Score
        </p>

        {/* Trend badge */}
        {TrendIcon && scoreDelta !== null && scoreDelta !== 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2 }}
            className="absolute top-4 right-4 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold"
            style={{
              background: scoreDelta > 0 ? 'rgba(16,185,129,.15)' : 'rgba(239,68,68,.15)',
              color: scoreDelta > 0 ? '#10b981' : '#ef4444',
            }}
          >
            <TrendIcon className="w-3 h-3" />
            {scoreDelta > 0 ? '+' : ''}{scoreDelta}
          </motion.div>
        )}

        {/* SVG hex radar */}
        <svg
          viewBox="0 0 240 240"
          width="240"
          height="240"
          style={{ display: 'block', margin: '0 auto -4px', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="wu-score-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%"   stopColor="#FFE680" />
              <stop offset="100%" stopColor="#D4AF37" />
            </linearGradient>
          </defs>

          {/* ── Grid rings ── */}
          {GRID_RINGS.map((f, i) => (
            <polygon
              key={i}
              points={gridPoly(f)}
              fill="none"
              stroke={i === 0 ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.05)'}
              strokeWidth="1"
            />
          ))}

          {/* ── Axis spokes ── */}
          {AXES.map((a) => {
            const tip = polar(a.angle, R_MAX);
            return (
              <line
                key={a.key}
                x1={CX} y1={CY}
                x2={tip.x} y2={tip.y}
                stroke="rgba(255,255,255,.07)"
                strokeWidth="1"
              />
            );
          })}

          {/* ── Data polygon fill ── */}
          <polygon
            points={pts(dataPoints)}
            fill="rgba(212,175,55,.07)"
            stroke="none"
          />

          {/* ── Glow halos under edge lines ── */}
          {dataPoints.map((pt, i) => {
            const next = dataPoints[(i + 1) % dataPoints.length];
            return (
              <line
                key={`glow-${i}`}
                x1={pt.x} y1={pt.y}
                x2={next.x} y2={next.y}
                stroke={EDGE_COLORS[i]}
                strokeWidth="9"
                strokeLinecap="round"
                opacity="0.12"
              />
            );
          })}

          {/* ── Colored edge lines ── */}
          {dataPoints.map((pt, i) => {
            const next = dataPoints[(i + 1) % dataPoints.length];
            return (
              <line
                key={`edge-${i}`}
                x1={pt.x} y1={pt.y}
                x2={next.x} y2={next.y}
                stroke={EDGE_COLORS[i]}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            );
          })}

          {/* ── Node dots ── */}
          {dataPoints.map((pt, i) => {
            const isLowest = i === lowestIdx;
            return isLowest ? (
              <g key={`node-${i}`}>
                <circle cx={pt.x} cy={pt.y} r="9"   fill="rgba(59,130,246,.18)" />
                <circle cx={pt.x} cy={pt.y} r="5"   fill="#93c5fd" />
                <circle cx={pt.x} cy={pt.y} r="2.5" fill="white" />
              </g>
            ) : (
              <circle
                key={`node-${i}`}
                cx={pt.x} cy={pt.y} r="3.5"
                fill={EDGE_COLORS[i]}
                opacity="0.85"
              />
            );
          })}

          {/* ── Top-edge peak glow dot ── */}
          <circle cx={peakMidX} cy={peakMidY} r="10"  fill="rgba(255,160,0,.14)" />
          <circle cx={peakMidX} cy={peakMidY} r="5.5" fill="#FF9500" opacity="0.9" />
          <circle cx={peakMidX} cy={peakMidY} r="2.5" fill="#FFE000" />

          {/* ── Axis value labels ── */}
          {AXES.map((a) => {
            const lp = polar(a.angle, labelRadius);
            const isLowest = AXES.indexOf(a) === lowestIdx;
            return (
              <text
                key={`lbl-${a.key}`}
                x={lp.x}
                y={lp.y + 4}
                textAnchor="middle"
                fill={isLowest ? 'rgba(147,197,253,.85)' : 'rgba(255,255,255,.6)'}
                fontSize="12"
                fontWeight="600"
                fontFamily="-apple-system,system-ui,sans-serif"
              >
                {breakdown[a.key].score}
              </text>
            );
          })}

          {/* ── Center score ── */}
          <text
            x={CX} y={CY + 5}
            textAnchor="middle"
            fill="url(#wu-score-grad)"
            fontSize="46"
            fontWeight="900"
            fontFamily="-apple-system,BlinkMacSystemFont,system-ui,sans-serif"
            style={{ filter: 'drop-shadow(0 0 10px rgba(212,175,55,.6))' }}
          >
            {displayScore}
          </text>
          <text
            x={CX} y={CY + 24}
            textAnchor="middle"
            fill="#D4AF37"
            fontSize="10"
            fontWeight="800"
            letterSpacing="3"
            fontFamily="system-ui,sans-serif"
          >
            {tierLabel.toUpperCase()}
          </text>
        </svg>

        {/* ── Level / XP pill ── */}
        {levelInfo && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex items-center gap-2 rounded-full cursor-pointer"
            style={{
              background: 'rgba(255,255,255,.06)',
              border: '1px solid rgba(255,255,255,.1)',
              padding: '6px 14px',
              fontSize: '11.5px',
              fontWeight: 600,
              color: 'rgba(255,255,255,.65)',
              marginTop: 8,
              whiteSpace: 'nowrap',
            }}
          >
            <span>{tierEmoji}</span>
            <span>Level {levelInfo.level}: {levelInfo.name}</span>
            {nextLevel && (
              <span style={{ color: '#D4AF37', fontWeight: 700 }}>
                {user!.xp.toLocaleString()} / {nextLevel.min_xp.toLocaleString()} XP
              </span>
            )}
          </motion.div>
        )}

        {/* ── Progress to next tier ── */}
        {pointsToNextTier > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
            className="w-full mt-3 px-2"
          >
            <div className="flex justify-between mb-1" style={{ fontSize: '10px', color: 'rgba(255,255,255,.3)' }}>
              <span>{tierLabel}</span>
              <span>{pointsToNextTier} pts to <span style={{ color: tierColor, fontWeight: 600 }}>{nextTierLabel}</span></span>
            </div>
            <div style={{ height: 4, background: 'rgba(255,255,255,.07)', borderRadius: 2, overflow: 'hidden' }}>
              <motion.div
                style={{ height: '100%', borderRadius: 2, backgroundColor: tierColor }}
                initial={{ width: '0%' }}
                animate={{ width: `${Math.round(tierProgress * 100)}%` }}
                transition={{ duration: 1.2, delay: 0.8 }}
              />
            </div>
          </motion.div>
        )}

        {/* Diamond: maxed */}
        {tier === 'diamond' && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
            style={{ marginTop: 8, fontSize: '12px', fontWeight: 600, color: '#D4AF37' }}
          >
            👑 Legacy Status — Maximum Score Achieved
          </motion.p>
        )}

        {/* Share button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
          onClick={() => {/* Phase 7: Share Wealth Card */}}
          aria-label="Share your Wealth Score"
          className="flex items-center gap-2 rounded-xl transition-colors mt-3"
          style={{
            padding: '6px 14px',
            fontSize: '12px',
            fontWeight: 500,
            color: 'rgba(255,255,255,.35)',
            border: '1px solid rgba(255,255,255,.08)',
            background: 'transparent',
          }}
        >
          <Share2 className="w-3.5 h-3.5" />
          Share Score
        </motion.button>
      </div>
    </div>
  );
}
