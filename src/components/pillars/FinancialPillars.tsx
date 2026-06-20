/**
 * src/components/pillars/FinancialPillars.tsx
 *
 * Financial Pillars — Income Stream Stability Visualizer
 *
 * Concept: A living Greek temple where each income stream is a structural
 * pillar. With only one stream the roof tilts and cracks appear; every
 * additional stream straightens and reinforces the structure. Instantly shows
 * users WHY diversifying income creates financial resilience.
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, cn } from '../ui/Card.js';
import {
  Plus, Trash2, ShieldCheck, ShieldAlert, ShieldX,
  TrendingUp, Lock, Zap, ChevronRight, Info, X,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type PillarType =
  | 'employment' | 'freelance' | 'rental' | 'airbnb'
  | 'dividends'  | 'business'  | 'interest' | 'crypto'
  | 'royalties'  | 'pension'   | 'annuity'  | 'other';

interface Pillar {
  id: string;
  name: string;
  type: PillarType;
  monthlyAmount: number;
  isPassive: boolean;
}

// ─── Config ───────────────────────────────────────────────────────────────────

const PILLAR_META: Record<PillarType, { label: string; color: string; description: string }> = {
  employment: { label: 'Employment',     color: '#f59e0b', description: 'W-2 salary or full-time job income' },
  freelance:  { label: 'Freelance',      color: '#ec4899', description: 'Contract, consulting, or gig income' },
  rental:     { label: 'Rental Income',  color: '#0d9488', description: 'Long-term property rental income' },
  airbnb:     { label: 'Airbnb / STR',   color: '#ff5a5f', description: 'Short-term rental (Airbnb, VRBO, etc.)' },
  dividends:  { label: 'Dividends',      color: '#06b6d4', description: 'Stock, ETF, or fund distributions' },
  business:   { label: 'Business',       color: '#d97706', description: 'Business ownership or side business' },
  interest:   { label: 'Interest',       color: '#84cc16', description: 'HYSA, CDs, bonds, or savings interest' },
  crypto:     { label: 'Crypto Yield',   color: '#a855f7', description: 'DeFi staking, yield farming, or lending' },
  royalties:  { label: 'Royalties',      color: '#db2777', description: 'Books, courses, music, or IP income' },
  pension:    { label: 'Pension',        color: '#10b981', description: 'Employer or government pension' },
  annuity:    { label: 'Annuity',        color: '#8b5cf6', description: 'Structured annuity or benefit payments' },
  other:      { label: 'Other',          color: '#64748b', description: 'Any other income stream' },
};

// Stability levels
const STABILITY = [
  { min: 0, max: 0, level: 'No Structure',   short: 'None',      color: '#ef4444', bg: 'bg-red-500',    score: 0,   icon: ShieldX,     advice: 'You have no income streams tracked. Add your first to begin building your financial foundation.' },
  { min: 1, max: 1, level: 'Critically Fragile', short: 'Fragile', color: '#ef4444', bg: 'bg-red-500',  score: 12,  icon: ShieldX,     advice: 'A single income stream is your biggest financial risk. If it stops, everything stops. Add a second stream immediately — even $100/month makes a difference.' },
  { min: 2, max: 2, level: 'Developing',     short: 'Developing', color: '#f97316', bg: 'bg-orange-500', score: 30, icon: ShieldAlert, advice: 'Two streams provide a safety net, but you\'re still vulnerable. A third pillar would significantly strengthen your position.' },
  { min: 3, max: 3, level: 'Growing Stable', short: 'Stable',    color: '#eab308', bg: 'bg-yellow-500', score: 55,  icon: ShieldAlert, advice: 'Three streams is the minimum for meaningful resilience. You\'re on the right track — each addition multiplies your stability.' },
  { min: 4, max: 4, level: 'Strong',         short: 'Strong',    color: '#22c55e', bg: 'bg-green-500',  score: 75,  icon: ShieldCheck, advice: 'Four pillars — well diversified. Your structure can withstand the loss of one stream without collapse. Keep growing.' },
  { min: 5, max: 5, level: 'Resilient',      short: 'Resilient', color: '#10b981', bg: 'bg-emerald-500', score: 88, icon: ShieldCheck, advice: 'Five streams — you\'re in the top tier of financial resilience. Even two simultaneous disruptions won\'t knock you down.' },
  { min: 6, max: 99, level: 'Fortress',      short: 'Fortress',  color: '#059669', bg: 'bg-emerald-600', score: 100, icon: ShieldCheck, advice: 'Six or more income pillars — you have achieved true financial fortress status. This level of diversification is rare and powerful.' },
];

function getStability(count: number) {
  return STABILITY.find(s => count >= s.min && count <= s.max) ?? STABILITY[0];
}

// ─── Seeded pillars — diverse income streams across 8 types ──────────────────
const SEED_PILLARS: Pillar[] = [
  { id: '1', name: 'Tech Consulting LLC',         type: 'freelance',  monthlyAmount: 4800, isPassive: false },
  { id: '2', name: 'Rental Property (2 Units)',   type: 'rental',     monthlyAmount: 3400, isPassive: true  },
  { id: '3', name: 'Vanguard Dividend Portfolio', type: 'dividends',  monthlyAmount: 2100, isPassive: true  },
  { id: '4', name: 'Airbnb Vacation Property',    type: 'airbnb',     monthlyAmount: 1950, isPassive: true  },
  { id: '5', name: 'Software Developer (W-2)',    type: 'employment', monthlyAmount: 7200, isPassive: false },
  { id: '6', name: 'Online Courses & Ebooks',     type: 'royalties',  monthlyAmount: 920,  isPassive: true  },
  { id: '7', name: 'ETH & DeFi Staking',          type: 'crypto',     monthlyAmount: 540,  isPassive: true  },
  { id: '8', name: 'HYSA & Treasury Bond Income', type: 'interest',   monthlyAmount: 480,  isPassive: true  },
];

// ─── Temple SVG ───────────────────────────────────────────────────────────────

const W = 800;
const H = 420;
const MARGIN_X = 60;
const COLUMN_GAP = 12;
const FOUNDATION_Y = 360;
const FOUNDATION_H = 40;
const PLATFORM_Y = 330;
const PLATFORM_H = 30;
const COLUMN_TOP_Y = 108;
const COLUMN_BOTTOM_Y = 330;
const COLUMN_H = COLUMN_BOTTOM_Y - COLUMN_TOP_Y;
const ENTABLATURE_Y = 80;
const ENTABLATURE_H = 28;
const PEDIMENT_TIP_Y = 14;

function TempleVisualization({ pillars }: { pillars: Pillar[] }) {
  const count = pillars.length;
  const stability = getStability(count);

  // Compute tilt for low-pillar fragility
  const tiltDeg = count === 0 ? 0 : count === 1 ? 7 : count === 2 ? 3 : 0;
  const crackVisible = count <= 2;

  // Column geometry
  const usableWidth = W - MARGIN_X * 2;
  const colW = count > 0
    ? Math.min(90, (usableWidth - (count - 1) * COLUMN_GAP) / count)
    : 90;
  const totalColsWidth = count * colW + (count - 1) * COLUMN_GAP;
  const startX = (W - totalColsWidth) / 2;

  // Color-coded capitals (top of each column)
  const columns = pillars.map((p, i) => ({
    ...p,
    x: startX + i * (colW + COLUMN_GAP),
    color: PILLAR_META[p.type].color,
  }));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto max-h-[340px]"
      aria-label="Financial Pillars Temple Visualization"
    >
      <defs>
        {/* Stone texture gradient for foundation */}
        <linearGradient id="foundationGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        {/* Roof gradient */}
        <linearGradient id="roofGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        {/* Entablature gradient */}
        <linearGradient id="entGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e40af" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        {/* Crack filter */}
        <filter id="crackFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Column shadow */}
        <filter id="colShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="2" stdDeviation="3" floodColor="#00000030" />
        </filter>
        {/* Glow for strong */}
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* ── Foundation ── */}
      <rect
        x={0} y={FOUNDATION_Y} width={W} height={FOUNDATION_H}
        fill="url(#foundationGrad)" rx={4}
      />
      {/* Foundation inscription */}
      <text x={W / 2} y={FOUNDATION_Y + 26} textAnchor="middle"
        fill="#1e293b" fontSize={13} fontWeight="700" letterSpacing="1.5" fontFamily="system-ui">
        WILLINGNESS · ATTENTIVENESS · COMMITMENT
      </text>

      {/* ── Platform / Stylobate ── */}
      <rect
        x={MARGIN_X / 2} y={PLATFORM_Y} width={W - MARGIN_X} height={PLATFORM_H}
        fill="#dbeafe" rx={3}
      />
      <rect
        x={MARGIN_X / 2 + 4} y={PLATFORM_Y + 4} width={W - MARGIN_X - 8} height={PLATFORM_H - 8}
        fill="none" stroke="#93c5fd" strokeWidth={1} strokeDasharray="4 4" rx={2}
      />

      {/* ── Columns (animated in) ── */}
      {count === 0 && (
        <text x={W / 2} y={240} textAnchor="middle" fill="#94a3b8" fontSize={16} fontFamily="system-ui">
          Add income streams below to build your pillars
        </text>
      )}

      {columns.map((col, i) => {
        const cx = col.x + colW / 2;
        return (
          <motion.g
            key={col.id}
            initial={{ scaleY: 0, transformOrigin: `${cx}px ${COLUMN_BOTTOM_Y}px` }}
            animate={{ scaleY: 1, transformOrigin: `${cx}px ${COLUMN_BOTTOM_Y}px` }}
            transition={{ duration: 0.55, delay: i * 0.1, ease: 'easeOut' }}
          >
            {/* Column shaft */}
            <rect
              x={col.x} y={COLUMN_TOP_Y} width={colW} height={COLUMN_H}
              fill={col.color} rx={4}
              filter="url(#colShadow)"
              opacity={0.92}
            />
            {/* Fluting lines */}
            {[0.25, 0.5, 0.75].map(frac => (
              <line
                key={frac}
                x1={col.x + colW * frac} y1={COLUMN_TOP_Y + 12}
                x2={col.x + colW * frac} y2={COLUMN_BOTTOM_Y - 12}
                stroke="rgba(255,255,255,0.2)" strokeWidth={1}
              />
            ))}
            {/* Capital (top) */}
            <rect
              x={col.x - 4} y={COLUMN_TOP_Y} width={colW + 8} height={16}
              fill={col.color} rx={3}
              style={{ filter: 'brightness(1.2)' }}
            />
            {/* Base */}
            <rect
              x={col.x - 4} y={COLUMN_BOTTOM_Y - 14} width={colW + 8} height={14}
              fill={col.color} rx={3}
              style={{ filter: 'brightness(0.8)' }}
            />
            {/* Pillar text (rotated) */}
            <text
              x={cx} y={COLUMN_TOP_Y + COLUMN_H / 2}
              textAnchor="middle" dominantBaseline="middle"
              fill="white" fontSize={colW > 60 ? 12 : 9} fontWeight="600"
              fontFamily="system-ui"
              transform={`rotate(-90, ${cx}, ${COLUMN_TOP_Y + COLUMN_H / 2})`}
            >
              {col.name}
            </text>
            {/* Amount badge */}
            <text
              x={cx} y={COLUMN_BOTTOM_Y - 30}
              textAnchor="middle"
              fill="white" fontSize={colW > 60 ? 11 : 8} fontWeight="700"
              fontFamily="system-ui" opacity={0.9}
            >
              ${(col.monthlyAmount / 1000).toFixed(1)}k
            </text>
            {/* Passive dot */}
            {col.isPassive && (
              <circle cx={col.x + colW - 8} cy={COLUMN_TOP_Y + 22} r={5}
                fill="#34d399" stroke="white" strokeWidth={1.5} />
            )}
          </motion.g>
        );
      })}

      {/* ── Crack effect for fragile structures ── */}
      {crackVisible && count > 0 && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.4 }}
        >
          {/* Crack lines on platform */}
          <path
            d={`M ${W / 2 - 10} ${PLATFORM_Y + 5} l 6 8 l -4 6 l 8 10`}
            stroke="#ef4444" strokeWidth={2} fill="none" opacity={0.7}
            filter="url(#crackFilter)"
          />
          <path
            d={`M ${W / 2 + 20} ${PLATFORM_Y + 8} l -5 6 l 3 5 l -6 9`}
            stroke="#ef4444" strokeWidth={1.5} fill="none" opacity={0.5}
            filter="url(#crackFilter)"
          />
        </motion.g>
      )}

      {/* ── Entablature (architrave) — animated tilt ── */}
      <motion.g
        initial={{ opacity: 0, y: -20 }}
        animate={{
          opacity: count > 0 ? 1 : 0.3,
          y: 0,
          rotate: tiltDeg,
          transformOrigin: `${W / 2}px ${ENTABLATURE_Y + ENTABLATURE_H / 2}px`,
        }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      >
        <rect
          x={MARGIN_X / 2} y={ENTABLATURE_Y}
          width={W - MARGIN_X} height={ENTABLATURE_H}
          fill="url(#entGrad)" rx={4}
        />
        <text
          x={W / 2} y={ENTABLATURE_Y + 19} textAnchor="middle"
          fill="white" fontSize={12} fontWeight="700" letterSpacing="2" fontFamily="system-ui"
        >
          FINANCIAL SECURITY &amp; INDEPENDENCE
        </text>
      </motion.g>

      {/* ── Pediment (roof triangle) — tilts with instability ── */}
      <motion.g
        initial={{ opacity: 0, y: -30 }}
        animate={{
          opacity: count > 0 ? 1 : 0.2,
          y: 0,
          rotate: tiltDeg,
          transformOrigin: `${W / 2}px ${ENTABLATURE_Y}px`,
        }}
        transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
      >
        <path
          d={`M ${MARGIN_X / 2} ${ENTABLATURE_Y} L ${W / 2} ${PEDIMENT_TIP_Y} L ${W - MARGIN_X / 2} ${ENTABLATURE_Y} Z`}
          fill="url(#roofGrad)"
        />
        <text
          x={W / 2} y={ENTABLATURE_Y - 20} textAnchor="middle"
          fill="white" fontSize={11} fontWeight="600" letterSpacing="0.5" fontFamily="system-ui"
        >
          Confidence · Positive Outlook · Peace of Mind
        </text>
      </motion.g>

      {/* ── Stability warning banner (fragile) ── */}
      {count === 1 && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
        >
          <rect x={W / 2 - 130} y={190} width={260} height={32} rx={6}
            fill="#ef444420" stroke="#ef4444" strokeWidth={1.5} />
          <text x={W / 2} y={210} textAnchor="middle"
            fill="#ef4444" fontSize={12} fontWeight="700" fontFamily="system-ui">
            ⚠ Single Point of Failure — Add a 2nd Stream!
          </text>
        </motion.g>
      )}

      {/* ── Stability score badge ── */}
      {count > 0 && (
        <motion.g
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.4, ease: 'backOut' }}
        >
          <circle cx={W - 40} cy={40} r={28}
            fill={stability.color} opacity={0.15} />
          <circle cx={W - 40} cy={40} r={22}
            fill={stability.color} />
          <text x={W - 40} y={36} textAnchor="middle"
            fill="white" fontSize={12} fontWeight="800" fontFamily="system-ui">
            {stability.score}
          </text>
          <text x={W - 40} y={48} textAnchor="middle"
            fill="white" fontSize={7} fontWeight="600" fontFamily="system-ui">
            STABILITY
          </text>
        </motion.g>
      )}
    </svg>
  );
}

// ─── Add Pillar Form ──────────────────────────────────────────────────────────

interface AddFormProps {
  onAdd: (p: Pillar) => void;
  onClose: () => void;
}

function AddPillarForm({ onAdd, onClose }: AddFormProps) {
  const [name, setName]         = useState('');
  const [type, setType]         = useState<PillarType>('other');
  const [amount, setAmount]     = useState('');
  const [isPassive, setIsPassive] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!name.trim() || isNaN(amt) || amt <= 0) return;
    onAdd({
      id: Date.now().toString(),
      name: name.trim(),
      type,
      monthlyAmount: amt,
      isPassive,
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
    >
      <Card className="w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Income Stream</h3>
          <button onClick={onClose} aria-label="Close Add Income Stream panel" className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Stream Name</label>
            <input
              value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. Rental Property #1"
              required
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Income Type</label>
            <select
              value={type} onChange={e => setType(e.target.value as PillarType)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              {Object.entries(PILLAR_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <p className="text-xs text-slate-400 mt-1">{PILLAR_META[type].description}</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">Monthly Amount ($)</label>
            <input
              type="number" min={1} step={1}
              value={amount} onChange={e => setAmount(e.target.value)}
              placeholder="e.g. 500"
              required
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setIsPassive(v => !v)}
              className={cn(
                'w-10 h-6 rounded-full transition-colors relative flex-shrink-0',
                isPassive ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
              )}
            >
              <div className={cn('w-4 h-4 bg-white rounded-full absolute top-1 transition-all', isPassive ? 'left-5' : 'left-1')} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Passive Income</p>
              <p className="text-xs text-slate-400">Earns without active time exchange</p>
            </div>
          </label>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors shadow-sm shadow-emerald-200">
              Add Pillar
            </button>
          </div>
        </form>
      </Card>
    </motion.div>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export function FinancialPillars() {
  const [pillars, setPillars]   = useState<Pillar[]>(SEED_PILLARS);
  const [showAdd, setShowAdd]   = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const stability   = getStability(pillars.length);
  const StabIcon    = stability.icon;
  const totalMonthly = pillars.reduce((s, p) => s + p.monthlyAmount, 0);
  const passiveMonthly = pillars.filter(p => p.isPassive).reduce((s, p) => s + p.monthlyAmount, 0);

  const handleAdd = (p: Pillar) => setPillars(prev => [...prev, p]);
  const handleRemove = (id: string) => setPillars(prev => prev.filter(p => p.id !== id));

  // Suggested next streams (not already in use)
  const usedTypes = new Set(pillars.map(p => p.type));
  const suggestions = Object.entries(PILLAR_META)
    .filter(([k]) => !usedTypes.has(k as PillarType))
    .slice(0, 3);

  const fmt = (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Income Pillars</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            The more income streams you have, the stronger your financial structure — like pillars holding up a roof.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowInfo(v => !v)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Info className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm shadow-emerald-200"
          >
            <Plus className="w-4 h-4" /> Add Stream
          </button>
        </div>
      </div>

      {/* Info panel */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 p-4 text-sm text-blue-800 dark:text-blue-300 leading-relaxed">
              <strong>Why do income pillars matter?</strong> A building with one column is structurally fragile — one crack and it collapses. Your finances work the same way. A single income stream means one job loss, one benefit cut, or one market shift can devastate you. Each additional stream you add doesn't just add income — it <em>multiplies your resilience</em>. Even a small side income of $100–$200/month creates a second pillar and meaningfully reduces your vulnerability.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Temple + Stability panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Temple visualization */}
        <Card className="xl:col-span-2 p-4 overflow-hidden">
          <TempleVisualization pillars={pillars} />

          {/* Legend row */}
          {pillars.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2 justify-center">
              <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="w-3 h-3 rounded-full bg-emerald-400 border border-white dark:border-slate-800 inline-block" />
                Passive income
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 ml-2">
                <Lock className="w-3 h-3 text-emerald-500" />
                Earns without your time
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 ml-2">
                <Zap className="w-3 h-3 text-amber-500" />
                Active requires your time
              </span>
            </div>
          )}
        </Card>

        {/* Stability panel */}
        <div className="space-y-4">
          {/* Stability score card */}
          <Card className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <motion.div
                key={stability.level}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={cn('w-12 h-12 rounded-2xl flex items-center justify-center', stability.bg)}
              >
                <StabIcon className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Structural Stability</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{stability.level}</p>
              </div>
            </div>
            {/* Score bar */}
            <div className="mb-3">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Fragile</span>
                <span className="font-bold" style={{ color: stability.color }}>{stability.score} / 100</span>
                <span>Fortress</span>
              </div>
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: stability.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${stability.score}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </div>
            {/* Advice */}
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {stability.advice}
            </p>
          </Card>

          {/* Income summary */}
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Income Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">Total Monthly</span>
                <span className="font-bold text-slate-900 dark:text-white">{fmt(totalMonthly)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400"><Lock className="w-3 h-3 text-emerald-500" /> Passive</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{fmt(passiveMonthly)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400"><Zap className="w-3 h-3 text-amber-500" /> Active</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">{fmt(totalMonthly - passiveMonthly)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">Annual Total</span>
                <span className="font-bold text-slate-900 dark:text-white">{fmt(totalMonthly * 12)}</span>
              </div>
              {totalMonthly > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Passive Ratio</span>
                    <span>{Math.round((passiveMonthly / totalMonthly) * 100)}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                      style={{ width: `${(passiveMonthly / totalMonthly) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Suggestions */}
          {suggestions.length > 0 && pillars.length < 6 && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
                Suggested Next Pillars
              </h3>
              <div className="space-y-2">
                {suggestions.map(([k, v]) => (
                  <button
                    key={k}
                    onClick={() => {
                      setPillars(prev => [...prev, {
                        id: Date.now().toString() + k,
                        name: v.label,
                        type: k as PillarType,
                        monthlyAmount: 0,
                        isPassive: ['dividends', 'rental', 'interest', 'royalties', 'crypto'].includes(k),
                      }]);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: v.color }} />
                      <div className="text-left">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{v.label}</p>
                        <p className="text-xs text-slate-400">{v.description}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                  </button>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Pillar cards */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
          Your Income Streams — {pillars.length} pillar{pillars.length !== 1 ? 's' : ''}
        </h2>
        {pillars.length === 0 ? (
          <Card className="p-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-7 h-7 text-slate-400" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm">No income streams yet. Add your first pillar to start building your structure.</p>
            <button onClick={() => setShowAdd(true)} className="mt-4 px-5 py-2.5 bg-emerald-500 text-white text-sm font-semibold rounded-xl hover:bg-emerald-600 transition-colors">
              Add First Stream
            </button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AnimatePresence>
              {pillars.map((p, i) => {
                const meta = PILLAR_META[p.type];
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 16, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, y: -8 }}
                    transition={{ duration: 0.25, delay: i * 0.05 }}
                  >
                    <Card className="p-4 relative overflow-hidden group hover:shadow-md transition-shadow">
                      {/* Color accent strip */}
                      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-xl" style={{ backgroundColor: meta.color }} />
                      <div className="flex items-start justify-between mt-1">
                        <div>
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: meta.color }} />
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{meta.label}</span>
                          </div>
                          <p className="font-bold text-slate-900 dark:text-white text-sm leading-tight">{p.name}</p>
                        </div>
                        <button
                          onClick={() => handleRemove(p.id)}
                          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="mt-3">
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">
                          {p.monthlyAmount > 0 ? fmt(p.monthlyAmount) : <span className="text-slate-400 text-base">Set amount</span>}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">/ month</p>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <span className={cn(
                          'inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full',
                          p.isPassive
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                        )}>
                          {p.isPassive ? <Lock className="w-2.5 h-2.5" /> : <Zap className="w-2.5 h-2.5" />}
                          {p.isPassive ? 'Passive' : 'Active'}
                        </span>
                        <span className="text-xs text-slate-400">{fmt(p.monthlyAmount * 12)}/yr</span>
                      </div>
                      {/* Pillar rank number */}
                      <div className="absolute bottom-3 right-3 w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{i + 1}</span>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Add card */}
            <motion.button
              onClick={() => setShowAdd(true)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-6 flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-emerald-400 hover:text-emerald-500 dark:hover:border-emerald-500 transition-colors group min-h-[140px]"
            >
              <div className="w-10 h-10 rounded-xl border-2 border-current flex items-center justify-center group-hover:bg-emerald-50 dark:group-hover:bg-emerald-500/10 transition-colors">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold">Add Stream</span>
              <span className="text-xs opacity-60">Strengthen your structure</span>
            </motion.button>
          </div>
        )}
      </div>

      {/* Add modal */}
      <AnimatePresence>
        {showAdd && (
          <AddPillarForm onAdd={handleAdd} onClose={() => setShowAdd(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
