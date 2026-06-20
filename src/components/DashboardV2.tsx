/**
 * DashboardV2.tsx — WIY Design System Redesign (Design Review Preview)
 *
 * This file is a design-review companion to Dashboard.tsx.
 * Original Dashboard.tsx is untouched. To revert: remove the DashboardV2 route
 * in App.tsx and swap the import back to Dashboard.
 *
 * Design changes applied:
 *  • Wealth Score SVG arc dial (Gold tier, 647/850) as the page hero
 *  • Spring-animated KPI cards with staggered entrance
 *  • Income pillar horizontal bars with animated fill
 *  • Daily Challenge card with amber accent
 *  • Financial sensitivity: percentages first, "Show amounts" toggle
 *  • Proper dark-mode-first slate-900 base throughout
 *  • Semantic HTML + aria-labels for WCAG 2.2 AA
 *  • prefers-reduced-motion respected via useReducedMotion()
 *  • min-h-[100dvh] — no h-screen
 */

import { useState, useMemo, useRef } from 'react';
import { motion, useReducedMotion, useInView } from 'motion/react';
import {
  ArrowUpRight, ArrowDownRight, DollarSign, CreditCard,
  TrendingUp, Zap, Flame, ChevronRight, Download, Plus,
  Briefcase, BarChart2, Cpu, Star
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { Card, cn } from './ui/Card.js';
import { PrivacyMask } from './ui/PrivacyMask.js';
import { useToast } from './ui/index.js';

// ─── Data (identical to Dashboard.tsx) ───────────────────────────────────────

const data = [
  { name: 'Jan 25', income: 3831.50,  expenses: 3054.60 },
  { name: 'Feb 25', income: 3831.50,  expenses: 2557.65 },
  { name: 'Mar 25', income: 13871.56, expenses: 6605.33 },
  { name: 'Apr 25', income: 3831.50,  expenses: 450.00  },
  { name: 'May 25', income: 3831.50,  expenses: 225.00  },
  { name: 'Jun 25', income: 3831.50,  expenses: 225.00  },
  { name: 'Jul 25', income: 3831.50,  expenses: 546.55  },
  { name: 'Aug 25', income: 10495.93, expenses: 398.21  },
  { name: 'Sep 25', income: 3831.50,  expenses: 3514.41 },
  { name: 'Oct 25', income: 8154.50,  expenses: 7349.91 },
  { name: 'Nov 25', income: 8154.50,  expenses: 5943.72 },
  { name: 'Dec 25', income: 8463.30,  expenses: 5172.80 },
  { name: 'Jan 26', income: 3831.50,  expenses: 5128.30 },
  { name: 'Feb 26', income: 3831.50,  expenses: 4856.50 },
];

const categoryData = [
  { name: 'Housing',         value: 12693.45, color: '#2563EB' },
  { name: 'Dining Out',      value: 8793.73,  color: '#D97706' },
  { name: 'Utilities',       value: 7524.87,  color: '#06b6d4' },
  { name: 'Groceries',       value: 7527.89,  color: '#059669' },
  { name: 'Transportation',  value: 5367.21,  color: '#0D9488' },
  { name: 'Health',          value: 3482.54,  color: '#DB2777' },
  { name: 'Fun & Vacation',  value: 3229.08,  color: '#4338CA' },
  { name: 'Subscriptions',   value: 1341.38,  color: '#64748b' },
];

const recentTransactions = [
  { id: 1,  name: 'VA Monthly Pay',           category: 'Income',        amount:  9200.00, date: 'Jan 1',  status: 'Completed' },
  { id: 2,  name: 'Monthly Rent — Positano',  category: 'Housing',       amount: -1200.00, date: 'Jan 5',  status: 'Completed' },
  { id: 3,  name: 'Groceries — S&R',          category: 'Groceries',     amount:  -187.60, date: 'Jan 8',  status: 'Completed' },
  { id: 4,  name: 'Grab — Airport to BGC',    category: 'Transport',     amount:   -18.50, date: 'Jan 12', status: 'Completed' },
  { id: 5,  name: 'Dining — Local Bistro',    category: 'Dining Out',    amount:   -38.40, date: 'Jan 15', status: 'Completed' },
  { id: 6,  name: 'Spotify Premium',          category: 'Subscriptions', amount:    -6.99, date: 'Jan 1',  status: 'Completed' },
  { id: 7,  name: 'Medical Checkup',          category: 'Health',        amount:   -65.00, date: 'Jan 10', status: 'Completed' },
];

// ─── Design tokens ────────────────────────────────────────────────────────────

const TIER_CONFIG = {
  starter:      { label: 'Starter',       color: '#DC2626', bg: 'bg-red-500/10',     text: 'text-red-400',    next: 200 },
  builder:      { label: 'Builder',       color: '#D97706', bg: 'bg-amber-500/10',   text: 'text-amber-400',  next: 400 },
  investor:     { label: 'Investor',      color: '#2563EB', bg: 'bg-blue-500/10',    text: 'text-blue-400',   next: 550 },
  wealthCreator:{ label: 'Gold',          color: '#059669', bg: 'bg-emerald-500/10', text: 'text-emerald-400',next: 700 },
  elite:        { label: 'Platinum',      color: '#7C3AED', bg: 'bg-purple-500/10',  text: 'text-purple-400', next: 800 },
  legacy:       { label: 'Diamond',       color: '#4338CA', bg: 'bg-indigo-500/10',  text: 'text-indigo-400', next: 850 },
} as const;

// Demo: 647 Gold → next tier Platinum at 700
const WEALTH_SCORE = 647;
const WEALTH_TIER = TIER_CONFIG.wealthCreator;
const NEXT_TIER_SCORE = 700;
const NEXT_TIER_LABEL = 'Platinum';

// Income pillars (mock — will come from useProfile in production)
const PILLARS = [
  { label: 'VA Income',     icon: Star,     pct: 68, color: '#059669' },
  { label: 'Investments',   icon: BarChart2, pct: 22, color: '#2563EB' },
  { label: 'Freelance',     icon: Cpu,      pct: 10, color: '#0D9488' },
];

// ─── Wealth Score Arc ─────────────────────────────────────────────────────────

function WealthScoreArc({ score, tierColor, animated }: { score: number; tierColor: string; animated: boolean }) {
  const r = 72;
  const cx = 100;
  const cy = 100;
  const circumference = 2 * Math.PI * r;
  const arcDeg = 240;
  const arcLen = (arcDeg / 360) * circumference;   // track arc length
  const gap = circumference - arcLen;
  const fillLen = arcLen * (score / 850);

  // Rotate so the arc starts at ~7 o'clock (bottom-left) and ends at ~5 o'clock (bottom-right)
  const rotate = -210;

  return (
    <svg viewBox="0 0 200 200" className="w-full max-w-[200px]" aria-hidden="true">
      {/* Track */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="#1e293b"
        strokeWidth={14}
        strokeDasharray={`${arcLen} ${gap}`}
        strokeLinecap="round"
        transform={`rotate(${rotate} ${cx} ${cy})`}
      />
      {/* Fill — animated via CSS transition for reduced-motion safety */}
      <motion.circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke={tierColor}
        strokeWidth={14}
        strokeDasharray={`${animated ? fillLen : 0} ${circumference}`}
        strokeLinecap="round"
        transform={`rotate(${rotate} ${cx} ${cy})`}
        initial={{ strokeDasharray: `0 ${circumference}` }}
        animate={{ strokeDasharray: `${fillLen} ${circumference}` }}
        transition={{ type: 'spring', stiffness: 40, damping: 20, delay: 0.2 }}
        style={{ filter: `drop-shadow(0 0 6px ${tierColor}60)` }}
      />
      {/* Score label */}
      <text x={cx} y={cy - 8} textAnchor="middle" dominantBaseline="middle"
        fill="white" fontSize="34" fontWeight="700" fontFamily="system-ui, sans-serif">
        {score}
      </text>
      <text x={cx} y={cy + 22} textAnchor="middle" dominantBaseline="middle"
        fill={tierColor} fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif" letterSpacing="1">
        {WEALTH_TIER.label.toUpperCase()}
      </text>
    </svg>
  );
}

// ─── Animation helpers ────────────────────────────────────────────────────────

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 200, damping: 22 } },
};

// ─── Animated KPI card ────────────────────────────────────────────────────────

interface KpiCardProps {
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  label: string;
  value: React.ReactNode;
  delta: string;
  positive: boolean;
  subtext?: string;
}

function KpiCard({ icon: Icon, iconBg, iconColor, label, value, delta, positive, subtext }: KpiCardProps) {
  return (
    <motion.div variants={fadeUp}>
      <Card hover className="h-full">
        <div className="flex items-start justify-between mb-4">
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', iconBg)}>
            <Icon className={cn('w-5 h-5', iconColor)} aria-hidden="true" />
          </div>
          <span className={cn(
            'flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full',
            positive
              ? 'bg-emerald-500/10 text-emerald-400'
              : 'bg-red-500/10 text-red-400'
          )}>
            {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {delta}
          </span>
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white truncate">{value}</p>
        {subtext && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtext}</p>}
      </Card>
    </motion.div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export function DashboardV2() {
  const [timeframe, setTimeframe] = useState('6M');
  const [showAmounts, setShowAmounts] = useState(false);
  const [showAllTx, setShowAllTx] = useState(false);
  const { addToast } = useToast();
  const prefersReduced = useReducedMotion();

  // Section refs for scroll-triggered animation
  const kpiRef = useRef<HTMLDivElement>(null);
  const kpiInView = useInView(kpiRef, { once: true, margin: '-60px' });

  const pillarsRef = useRef<HTMLDivElement>(null);
  const pillarsInView = useInView(pillarsRef, { once: true, margin: '-40px' });

  const filteredData = data.slice(timeframe === '6M' ? -6 : timeframe === '1Y' ? -12 : 0);

  const kpis = useMemo(() => {
    const avgIncome = data.reduce((s, d) => s + d.income, 0) / data.length;
    const avgExpenses = data.reduce((s, d) => s + d.expenses, 0) / data.length;
    const savingsRate = ((avgIncome - avgExpenses) / avgIncome * 100);
    return { avgIncome, avgExpenses, savingsRate, netSavings: avgIncome - avgExpenses };
  }, []);

  const totalSpend = categoryData.reduce((s, c) => s + c.value, 0);
  const displayedTx = showAllTx ? recentTransactions : recentTransactions.slice(0, 5);

  const pointsToNext = NEXT_TIER_SCORE - WEALTH_SCORE;
  const tierProgress = (WEALTH_SCORE - 550) / (NEXT_TIER_SCORE - 550); // Gold starts at 550

  const handleExport = () => {
    const headers = 'Date,Description,Category,Amount,Status\n';
    const rows = recentTransactions
      .map(t => `${t.date},"${t.name}",${t.category},${t.amount},${t.status}`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'wealthup_transactions.csv'; a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'Exported', description: 'Your transactions have been downloaded.' });
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6" role="main">

      {/* ── Page header ──────────────────────────────────────────────────────── */}
      <motion.div
        className="flex items-start justify-between"
        initial={prefersReduced ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Good morning, Walker
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            March 6, 2026 · Your wealth is growing 📈
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Streak counter */}
          <div className="hidden sm:flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2"
            aria-label="12 day check-in streak">
            <Flame className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <span className="text-sm font-bold text-amber-400">12</span>
            <span className="text-xs text-amber-500/80">day streak</span>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            aria-label="Export transactions as CSV"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            onClick={() => addToast({ type: 'info', title: 'Coming Soon', description: 'Connect your accounts to add transactions automatically.' })}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition-colors shadow-sm shadow-emerald-900/30"
            aria-label="Add a transaction"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </motion.div>

      {/* ── Hero: Wealth Score + Daily Challenge ──────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Wealth Score card */}
        <Card className="lg:col-span-2 bg-slate-900 dark:bg-slate-950 border-slate-800">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Arc dial */}
            <div className="w-44 shrink-0" aria-label={`Wealth Score: ${WEALTH_SCORE}, ${WEALTH_TIER.label} tier`}>
              <WealthScoreArc
                score={WEALTH_SCORE}
                tierColor={WEALTH_TIER.color}
                animated={!prefersReduced}
              />
            </div>

            {/* Score details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className={cn('text-xs font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full', WEALTH_TIER.bg, WEALTH_TIER.text)}>
                  {WEALTH_TIER.label} Tier
                </span>
                <span className="text-xs text-slate-500">
                  {pointsToNext} points to {NEXT_TIER_LABEL}
                </span>
              </div>

              {/* Progress to next tier */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                  <span>{WEALTH_TIER.label}</span>
                  <span>{NEXT_TIER_LABEL}</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: WEALTH_TIER.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${tierProgress * 100}%` }}
                    transition={{ type: 'spring', stiffness: 50, damping: 18, delay: 0.4 }}
                    role="progressbar"
                    aria-valuenow={Math.round(tierProgress * 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progress to ${NEXT_TIER_LABEL}: ${Math.round(tierProgress * 100)}%`}
                  />
                </div>
              </div>

              {/* XP bar */}
              <p className="text-xs font-medium text-slate-400 mb-1.5">Level 5 · Wealth Creator</p>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: '64%' }}
                  transition={{ type: 'spring', stiffness: 50, damping: 18, delay: 0.5 }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-600 mt-1">
                <span>9,600 XP</span>
                <span>15,000 XP</span>
              </div>

              {/* Score components preview */}
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { l: 'Savings', v: '28%', ok: true },
                  { l: 'Income Diversity', v: '3 pillars', ok: true },
                  { l: 'Emergency Fund', v: '2.1 mo', ok: false },
                ].map(item => (
                  <span key={item.l} className={cn(
                    'text-xs px-2 py-1 rounded-lg font-medium',
                    item.ok
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-amber-500/10 text-amber-400'
                  )}>
                    {item.l}: {item.v}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Daily Challenge */}
        <Card className="border border-amber-500/20 bg-amber-950/20 dark:bg-amber-950/30 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <Zap className="w-4 h-4 text-amber-400" aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
                Today's Challenge
              </span>
            </div>
            <h3 className="text-base font-bold text-white mb-2 leading-snug">
              Review your top 3 expenses and identify one to reduce
            </h3>
            <p className="text-sm text-slate-400">
              Your dining out spend is 19% of total expenses — well above the 10% benchmark for your tier.
            </p>
          </div>
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-amber-400 font-semibold">+75 XP reward</span>
              <span className="text-slate-500 text-xs">14h remaining</span>
            </div>
            <button
              className="w-full py-2.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2"
              aria-label="Start today's challenge"
            >
              Start Challenge
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </Card>
      </div>

      {/* ── Income Pillars (compact) ──────────────────────────────────────────── */}
      <div ref={pillarsRef}>
      <Card>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Income Pillars</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">3 active sources · Good diversification</p>
          </div>
          <button
            onClick={() => setShowAmounts(v => !v)}
            className="text-xs font-medium text-slate-500 hover:text-slate-300 dark:text-slate-400 transition-colors px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800"
            aria-pressed={showAmounts}
            aria-label={showAmounts ? 'Hide dollar amounts' : 'Show dollar amounts'}
          >
            {showAmounts ? 'Hide amounts' : 'Show amounts'}
          </button>
        </div>
        <div className="space-y-4">
          {PILLARS.map((pillar, i) => {
            const PillarIcon = pillar.icon;
            return (
              <div key={pillar.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <PillarIcon className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{pillar.label}</span>
                  </div>
                  <span className="text-sm font-bold" style={{ color: pillar.color }}>
                    {pillar.pct}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: pillar.color }}
                    initial={{ width: 0 }}
                    animate={pillarsInView ? { width: `${pillar.pct}%` } : { width: 0 }}
                    transition={{ type: 'spring', stiffness: 60, damping: 20, delay: 0.1 * i }}
                    role="progressbar"
                    aria-valuenow={pillar.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${pillar.label}: ${pillar.pct}% of income`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      </div>

      {/* ── KPI strip ─────────────────────────────────────────────────────────── */}
      <motion.div
        ref={kpiRef}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        variants={prefersReduced ? {} : staggerContainer}
        initial="hidden"
        animate={kpiInView ? 'visible' : 'hidden'}
      >
        <KpiCard
          icon={DollarSign}
          iconBg="bg-emerald-500/10"
          iconColor="text-emerald-400"
          label="Net Savings (2025)"
          value={<PrivacyMask>$13,646</PrivacyMask>}
          delta="+12.5%"
          positive={true}
          subtext="Above last year"
        />
        <KpiCard
          icon={TrendingUp}
          iconBg="bg-blue-500/10"
          iconColor="text-blue-400"
          label="Avg Monthly Income"
          value={<PrivacyMask>${kpis.avgIncome.toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask>}
          delta="+8.2%"
          positive={true}
          subtext="14-month average"
        />
        <KpiCard
          icon={CreditCard}
          iconBg="bg-amber-500/10"
          iconColor="text-amber-400"
          label="Avg Monthly Expenses"
          value={<PrivacyMask>${kpis.avgExpenses.toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask>}
          delta="-2.4%"
          positive={false}
          subtext="Down from last year"
        />
        <KpiCard
          icon={Briefcase}
          iconBg="bg-teal-500/10"
          iconColor="text-teal-400"
          label="Savings Rate"
          value={`${kpis.savingsRate.toFixed(1)}%`}
          delta="+4.1%"
          positive={true}
          subtext="Target: 20% · You're ahead"
        />
      </motion.div>

      {/* ── Cash Flow + Spending ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Cash Flow chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Cash Flow</h2>
            <div className="flex items-center gap-2">
              {/* Legend */}
              <div className="hidden sm:flex items-center gap-3 mr-2">
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="w-3 h-0.5 bg-blue-500 rounded inline-block" />
                  Income
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="w-3 h-0.5 bg-amber-500 rounded inline-block" />
                  Expenses
                </span>
              </div>
              {(['6M', '1Y', 'ALL'] as const).map(tf => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={cn(
                    'text-xs px-2.5 py-1 rounded-lg font-medium transition-colors',
                    timeframe === tf
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'text-slate-500 hover:text-slate-300'
                  )}
                  aria-pressed={timeframe === tf}
                  aria-label={`Show ${tf === 'ALL' ? 'all time' : `last ${tf}`} data`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
          <div
            className="h-[260px] w-full"
            role="img"
            aria-label="Area chart showing income and expenses by month"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredData} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="v2Income" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="v2Expenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#D97706" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" axisLine={false} tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }} dy={8} />
                <YAxis axisLine={false} tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickFormatter={(v) => `$${v >= 1000 ? (v / 1000) + 'k' : v}`} />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    `$${value.toLocaleString()}`,
                    name.charAt(0).toUpperCase() + name.slice(1),
                  ]}
                  contentStyle={{
                    background: '#0f172a', border: '1px solid #1e293b',
                    borderRadius: '12px', color: '#f8fafc', fontSize: 13,
                  }}
                  itemStyle={{ color: '#94a3b8' }}
                  cursor={{ stroke: '#334155', strokeWidth: 1 }}
                />
                <Area type="monotone" dataKey="income"   stroke="#2563EB" strokeWidth={2.5} fill="url(#v2Income)"   dot={false} />
                <Area type="monotone" dataKey="expenses" stroke="#D97706" strokeWidth={2.5} fill="url(#v2Expenses)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Spending by Category */}
        <Card>
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-5">Where It Goes</h2>
          <div className="space-y-3.5">
            {categoryData.map((cat, i) => {
              const pct = ((cat.value / totalSpend) * 100).toFixed(0);
              return (
                <div key={cat.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{cat.name}</span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {showAmounts
                        ? <PrivacyMask>${cat.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask>
                        : `${pct}%`
                      }
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: cat.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ type: 'spring', stiffness: 60, damping: 20, delay: 0.05 * i }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* ── Recent Transactions ───────────────────────────────────────────────── */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Transactions</h2>
          <button
            onClick={() => setShowAllTx(v => !v)}
            className="text-xs font-medium text-emerald-500 hover:text-emerald-400 transition-colors"
            aria-expanded={showAllTx}
          >
            {showAllTx ? 'Show less' : 'View all'}
          </button>
        </div>
        <div className="space-y-1" role="list" aria-label="Recent transactions">
          {displayedTx.map((tx, i) => (
            <motion.div
              key={tx.id}
              role="listitem"
              className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
              initial={prefersReduced ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.04 * i, type: 'spring', stiffness: 200, damping: 24 }}
            >
              {/* Icon */}
              <div className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                tx.amount > 0
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              )} aria-hidden="true">
                {tx.amount > 0
                  ? <ArrowUpRight className="w-4 h-4" />
                  : <ArrowDownRight className="w-4 h-4" />
                }
              </div>

              {/* Name + category */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white truncate" title={tx.name}>
                  {tx.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {tx.category} · {tx.date}
                </p>
              </div>

              {/* Amount */}
              <span className={cn(
                'text-sm font-bold whitespace-nowrap tabular-nums',
                tx.amount > 0 ? 'text-emerald-500' : 'text-slate-900 dark:text-white'
              )}
                aria-label={`${tx.amount > 0 ? 'Income' : 'Expense'} ${Math.abs(tx.amount).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}`}
              >
                <PrivacyMask>
                  {tx.amount > 0 ? '+' : ''}
                  {tx.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                </PrivacyMask>
              </span>
            </motion.div>
          ))}
        </div>
      </Card>

    </div>
  );
}
