/**
 * src/components/debt/DebtPayoffPlanner.tsx
 *
 * Debt Payoff Planner — Avalanche / Snowball Strategy Engine
 *
 * Captures: debt name, type, balance, APR, credit limit, minimum payment.
 * Sorts by "bleeding money" (annual interest cost) so users immediately see
 * which debts are destroying wealth fastest.
 * Simulates avalanche & snowball payoff schedules, compares total interest paid,
 * and surfaces balance-transfer opportunities for high-APR cards.
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, cn } from '../ui/Card.js';
import {
  Flame, Plus, Trash2, X, DollarSign, Percent,
  TrendingDown, CreditCard, GraduationCap, Car,
  Home, MoreHorizontal, ChevronDown, ChevronUp,
  Lightbulb, AlertTriangle, CheckCircle2, ArrowRight,
  Sliders, RefreshCw,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend, AreaChart, Area,
} from 'recharts';

// ─── Types ────────────────────────────────────────────────────────────────────

type DebtType = 'credit_card' | 'student_loan' | 'auto_loan' | 'personal_loan' | 'mortgage' | 'medical' | 'other';

interface Debt {
  id: string;
  name: string;
  type: DebtType;
  balance: number;
  apr: number;
  minPayment: number;
  creditLimit?: number;   // for credit cards only
  promoApr?: number;      // promo/0% APR active
  promoEnds?: string;     // e.g. "Dec 2026"
}

type Strategy = 'avalanche' | 'snowball';

// ─── Seed data (from CC Tracker + realistic examples) ────────────────────────

const SEED_DEBTS: Debt[] = [
  {
    id: '1',
    name: 'Chase Freedom Unlimited',
    type: 'credit_card',
    balance: 2840,
    apr: 28.49,
    minPayment: 57,
    creditLimit: 16100,
    promoApr: 0,
    promoEnds: 'Dec 2026',
  },
  {
    id: '2',
    name: 'Navy Federal FlagShip',
    type: 'credit_card',
    balance: 5200,
    apr: 18.0,
    minPayment: 104,
    creditLimit: 25000,
  },
  {
    id: '3',
    name: 'Capital One Venture',
    type: 'credit_card',
    balance: 1450,
    apr: 4.0,
    minPayment: 29,
    creditLimit: 25000,
  },
];

// ─── Debt type meta ───────────────────────────────────────────────────────────

const DEBT_META: Record<DebtType, { label: string; icon: React.ElementType; color: string }> = {
  credit_card:   { label: 'Credit Card',    icon: CreditCard,     color: '#ef4444' },
  student_loan:  { label: 'Student Loan',   icon: GraduationCap,  color: '#8b5cf6' },
  auto_loan:     { label: 'Auto Loan',      icon: Car,            color: '#f59e0b' },
  personal_loan: { label: 'Personal Loan',  icon: DollarSign,     color: '#3b82f6' },
  mortgage:      { label: 'Mortgage',       icon: Home,           color: '#0d9488' },
  medical:       { label: 'Medical Debt',   icon: MoreHorizontal, color: '#ec4899' },
  other:         { label: 'Other',          icon: MoreHorizontal, color: '#64748b' },
};

// ─── Urgency scoring ──────────────────────────────────────────────────────────

function urgency(debt: Debt): 'critical' | 'high' | 'medium' | 'low' {
  const effectiveApr = debt.promoApr !== undefined ? debt.promoApr : debt.apr;
  if (effectiveApr >= 22) return 'critical';
  if (effectiveApr >= 15) return 'high';
  if (effectiveApr >= 8)  return 'medium';
  return 'low';
}

const URGENCY_STYLE = {
  critical: { label: 'BLEEDING MONEY',   bg: 'bg-red-50 dark:bg-red-950/30',    border: 'border-red-300 dark:border-red-800',    badge: 'bg-red-500 text-white',      text: 'text-red-600 dark:text-red-400',      flame: 3 },
  high:     { label: 'PAY ASAP',         bg: 'bg-orange-50 dark:bg-orange-950/20', border: 'border-orange-200 dark:border-orange-800', badge: 'bg-orange-500 text-white',   text: 'text-orange-600 dark:text-orange-400', flame: 2 },
  medium:   { label: 'NEXT PRIORITY',    bg: 'bg-amber-50 dark:bg-amber-950/20', border: 'border-amber-200 dark:border-amber-800',  badge: 'bg-amber-500 text-white',    text: 'text-amber-600 dark:text-amber-400',   flame: 1 },
  low:      { label: 'MINIMUM IS FINE',  bg: 'bg-slate-50 dark:bg-slate-800/40', border: 'border-slate-200 dark:border-slate-700',  badge: 'bg-slate-400 text-white',    text: 'text-slate-500 dark:text-slate-400',   flame: 0 },
};

// ─── Payoff simulation ────────────────────────────────────────────────────────

interface SimResult {
  months: number;
  totalInterest: number;
  monthlySnapshots: { month: number; totalBalance: number }[];
  order: string[];   // debt names in payoff order
}

function simulatePayoff(debts: Debt[], extraPayment: number, strategy: Strategy): SimResult {
  if (debts.length === 0) return { months: 0, totalInterest: 0, monthlySnapshots: [], order: [] };

  // Sort a working copy
  const sorted = [...debts].sort((a, b) => {
    if (strategy === 'avalanche') {
      const aprA = a.promoApr !== undefined ? a.promoApr : a.apr;
      const aprB = b.promoApr !== undefined ? b.promoApr : b.apr;
      return aprB - aprA;
    }
    return a.balance - b.balance; // snowball: lowest balance first
  });

  let balances = sorted.map(d => d.balance);
  let totalInterest = 0;
  let months = 0;
  const snapshots: { month: number; totalBalance: number }[] = [];
  const paidOffOrder: string[] = [];

  const MAX_MONTHS = 600; // 50 year cap

  while (balances.some(b => b > 0.01) && months < MAX_MONTHS) {
    months++;
    let remainingExtra = extraPayment;

    // Apply interest + minimum payments
    for (let i = 0; i < sorted.length; i++) {
      if (balances[i] <= 0) continue;
      const effectiveApr = sorted[i].promoApr !== undefined ? sorted[i].promoApr : sorted[i].apr;
      const monthlyRate = effectiveApr / 100 / 12;
      const interest = balances[i] * monthlyRate;
      totalInterest += interest;
      balances[i] += interest;

      const min = Math.min(sorted[i].minPayment, balances[i]);
      balances[i] -= min;
      if (balances[i] < 0.01) {
        if (!paidOffOrder.includes(sorted[i].name)) paidOffOrder.push(sorted[i].name);
        balances[i] = 0;
      }
    }

    // Apply extra payment to first non-zero balance (already sorted by strategy)
    for (let i = 0; i < sorted.length && remainingExtra > 0; i++) {
      if (balances[i] <= 0) continue;
      const pay = Math.min(remainingExtra, balances[i]);
      balances[i] -= pay;
      remainingExtra -= pay;
      if (balances[i] < 0.01) {
        if (!paidOffOrder.includes(sorted[i].name)) paidOffOrder.push(sorted[i].name);
        balances[i] = 0;
      }
    }

    // Snapshot every 3 months (for chart performance)
    if (months % 3 === 0 || months === 1) {
      snapshots.push({ month: months, totalBalance: balances.reduce((s, b) => s + b, 0) });
    }
  }

  // Final snapshot
  snapshots.push({ month: months, totalBalance: 0 });

  return { months, totalInterest, monthlySnapshots: snapshots, order: paidOffOrder };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const fmtD = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

function monthsToStr(m: number): string {
  if (m <= 0) return '—';
  const y = Math.floor(m / 12);
  const mo = m % 12;
  if (y === 0) return `${mo}mo`;
  if (mo === 0) return `${y}y`;
  return `${y}y ${mo}mo`;
}

// ─── Add Debt Form ────────────────────────────────────────────────────────────

interface AddFormProps { onAdd: (d: Debt) => void; onClose: () => void; }

function AddDebtForm({ onAdd, onClose }: AddFormProps) {
  const [form, setForm] = useState({
    name: '', type: 'credit_card' as DebtType,
    balance: '', apr: '', minPayment: '', creditLimit: '',
    promoApr: '', promoEnds: '',
  });
  const hasPromo = form.type === 'credit_card';

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bal = parseFloat(form.balance);
    const apr = parseFloat(form.apr);
    const min = parseFloat(form.minPayment) || Math.max(25, bal * 0.02);
    if (!form.name.trim() || isNaN(bal) || isNaN(apr)) return;
    const debt: Debt = {
      id: Date.now().toString(),
      name: form.name.trim(),
      type: form.type,
      balance: bal,
      apr,
      minPayment: min,
    };
    if (form.creditLimit) debt.creditLimit = parseFloat(form.creditLimit);
    if (hasPromo && form.promoApr !== '') {
      debt.promoApr = parseFloat(form.promoApr);
      if (form.promoEnds) debt.promoEnds = form.promoEnds;
    }
    onAdd(debt);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md"
      >
        <Card className="p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Debt</h3>
            <button onClick={onClose} aria-label="Close Add Debt panel" className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Account Name</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Chase Sapphire" required
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-400" />
            </div>
            {/* Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Debt Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-400">
                {Object.entries(DEBT_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            {/* Balance + APR */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Current Balance ($)</label>
                <input type="number" min={1} step={0.01} value={form.balance} onChange={e => set('balance', e.target.value)} placeholder="5,000" required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">APR (%)</label>
                <input type="number" min={0} max={100} step={0.01} value={form.apr} onChange={e => set('apr', e.target.value)} placeholder="24.99" required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
            </div>
            {/* Min payment + Credit limit */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Min Payment ($/mo)</label>
                <input type="number" min={1} step={1} value={form.minPayment} onChange={e => set('minPayment', e.target.value)} placeholder="auto-calc"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
              {form.type === 'credit_card' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Credit Limit ($)</label>
                  <input type="number" min={0} step={100} value={form.creditLimit} onChange={e => set('creditLimit', e.target.value)} placeholder="10,000"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-400" />
                </div>
              )}
            </div>
            {/* Promo APR */}
            {hasPromo && (
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 p-3 space-y-2">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Promotional / 0% APR (optional)</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Promo APR (%)</label>
                    <input type="number" min={0} step={0.01} value={form.promoApr} onChange={e => set('promoApr', e.target.value)} placeholder="0"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Ends (e.g. Dec 2026)</label>
                    <input type="text" value={form.promoEnds} onChange={e => set('promoEnds', e.target.value)} placeholder="Dec 2026"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                  </div>
                </div>
              </div>
            )}
            <div className="flex gap-3 pt-1">
              <button type="button" onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                Cancel
              </button>
              <button type="submit"
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors shadow-sm shadow-red-200">
                Add Debt
              </button>
            </div>
          </form>
        </Card>
      </motion.div>
    </motion.div>
  );
}

// ─── Payoff Date Estimator ────────────────────────────────────────────────────

function estimatePayoffDate(debt: Debt, extraPayment = 0): string {
  const apr = debt.promoApr !== undefined ? debt.promoApr : debt.apr;
  if (apr === 0) {
    if (debt.minPayment <= 0) return 'Unknown';
    const months = Math.ceil(debt.balance / (debt.minPayment + extraPayment));
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }
  const monthlyRate = apr / 100 / 12;
  const pmt = debt.minPayment + extraPayment;
  if (pmt <= debt.balance * monthlyRate) return '50+ yrs';
  const months = Math.ceil(-Math.log(1 - (debt.balance * monthlyRate) / pmt) / Math.log(1 + monthlyRate));
  if (months > 600) return '50+ yrs';
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

// ─── Debt Card ────────────────────────────────────────────────────────────────

interface DebtCardProps {
  debt: Debt;
  rank: number;
  onRemove: (id: string) => void;
}

function DebtCard({ debt, rank, onRemove }: DebtCardProps) {
  const [expanded, setExpanded] = useState(false);
  const meta = DEBT_META[debt.type];
  const Icon = meta.icon;
  const effectiveApr = debt.promoApr !== undefined ? debt.promoApr : debt.apr;
  const urg = urgency(debt);
  const style = URGENCY_STYLE[urg];
  const annualInterest = debt.balance * (effectiveApr / 100);
  const monthlyInterest = annualInterest / 12;
  const utilizationPct = debt.creditLimit ? Math.round((debt.balance / debt.creditLimit) * 100) : null;

  const isPromoActive = debt.promoApr !== undefined;

  return (
    <div className={cn('rounded-2xl border p-4 transition-shadow hover:shadow-md', style.bg, style.border)}>
      {/* Row 1: rank + name + urgency + flames */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Rank badge */}
          <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-black', style.badge)}>
            {rank}
          </div>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: meta.color + '20' }}>
            <Icon className="w-4 h-4 flex-shrink-0" style={{ color: meta.color }} />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 dark:text-white text-sm truncate">{debt.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{meta.label}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Urgency flames */}
          {style.flame > 0 && (
            <div className="flex">
              {Array.from({ length: style.flame }).map((_, i) => (
                <Flame key={i} className={cn('w-4 h-4', style.text)} />
              ))}
            </div>
          )}
          {isPromoActive && (
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              0% → {debt.promoEnds}
            </span>
          )}
          <button
            onClick={() => setExpanded(v => !v)}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onRemove(debt.id)}
            className="p-1 text-slate-300 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row 2: key metrics */}
      <div className="mt-3 grid grid-cols-3 gap-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Balance</p>
          <p className="text-base font-black text-slate-900 dark:text-white">{fmt(debt.balance)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">APR {isPromoActive ? '(promo)' : ''}</p>
          <p className={cn('text-base font-black', effectiveApr === 0 ? 'text-emerald-600 dark:text-emerald-400' : style.text)}>
            {effectiveApr}%
            {isPromoActive && debt.apr > 0 && (
              <span className="text-xs text-slate-400 ml-1 font-normal">({debt.apr}% after)</span>
            )}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Monthly cost</p>
          <p className={cn('text-base font-black', monthlyInterest > 50 ? style.text : 'text-slate-700 dark:text-slate-200')}>
            {effectiveApr === 0 ? <span className="text-emerald-600 dark:text-emerald-400">$0 interest</span> : fmtD(monthlyInterest)}
          </p>
        </div>
      </div>

      {/* Urgency label */}
      <div className="mt-2 flex items-center gap-2">
        <span className={cn('inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full', style.badge)}>
          {style.label}
        </span>
        {effectiveApr > 0 && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {fmt(annualInterest)} lost to interest this year
          </span>
        )}
      </div>

      {/* Utilization bar (credit cards) */}
      {utilizationPct !== null && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Credit utilization</span>
            <span className={cn('font-bold', utilizationPct > 50 ? 'text-red-500' : utilizationPct > 30 ? 'text-amber-500' : 'text-emerald-500')}>
              {utilizationPct}% of {fmt(debt.creditLimit!)}
            </span>
          </div>
          <div className="h-2 bg-white dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all duration-700', utilizationPct > 50 ? 'bg-red-500' : utilizationPct > 30 ? 'bg-amber-500' : 'bg-emerald-500')}
              style={{ width: `${Math.min(utilizationPct, 100)}%` }}
            />
          </div>
          {utilizationPct > 30 && (
            <p className="text-xs text-slate-400 mt-1">⚠ High utilization hurts your credit score. Try to stay below 30%.</p>
          )}
        </div>
      )}

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-slate-700/50 grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex justify-between"><span>Annual interest</span><span className="font-semibold text-slate-800 dark:text-slate-200">{fmt(annualInterest)}</span></div>
              <div className="flex justify-between"><span>Min payment</span><span className="font-semibold text-slate-800 dark:text-slate-200">{fmt(debt.minPayment)}/mo</span></div>
              <div className="flex justify-between"><span>Interest / day</span><span className="font-semibold text-slate-800 dark:text-slate-200">{fmtD(annualInterest / 365)}</span></div>
              <div className="flex justify-between"><span>Est. payoff (min pmt)</span><span className="font-semibold text-slate-800 dark:text-slate-200">{estimatePayoffDate(debt)}</span></div>
              {debt.creditLimit && (
                <div className="flex justify-between"><span>Available credit</span><span className="font-semibold text-slate-800 dark:text-slate-200">{fmt(debt.creditLimit - debt.balance)}</span></div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Balance Transfer Tip ─────────────────────────────────────────────────────

const TRANSFER_CARDS = [
  { name: 'Chase Slate Edge℠',          promo: '0% for 21 months', fee: '3%', minCredit: 'Good' },
  { name: 'Citi Diamond Preferred®',     promo: '0% for 21 months', fee: '3–5%', minCredit: 'Good' },
  { name: 'Wells Fargo Reflect® Card',   promo: '0% for 21 months', fee: '5%',  minCredit: 'Good–Excellent' },
  { name: 'Discover it® Balance Transfer', promo: '0% for 18 months', fee: '3%', minCredit: 'Fair' },
];

// ─── Main Component ───────────────────────────────────────────────────────────

export function DebtPayoffPlanner() {
  const [debts, setDebts]           = useState<Debt[]>(SEED_DEBTS);
  const [strategy, setStrategy]     = useState<Strategy>('avalanche');
  const [extraPayment, setExtraPayment] = useState(200);
  const [showAdd, setShowAdd]       = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);

  // ── Derived ──
  const totalDebt     = debts.reduce((s, d) => s + d.balance, 0);
  const totalMinPmt   = debts.reduce((s, d) => s + d.minPayment, 0);
  const totalAnnualInterest = debts.reduce((s, d) => {
    const apr = d.promoApr !== undefined ? d.promoApr : d.apr;
    return s + d.balance * (apr / 100);
  }, 0);

  // Sort debts for display
  const sortedDebts = useMemo(() => {
    return [...debts].sort((a, b) => {
      const aprA = a.promoApr !== undefined ? a.promoApr : a.apr;
      const aprB = b.promoApr !== undefined ? b.promoApr : b.apr;
      if (strategy === 'avalanche') return aprB - aprA; // highest APR first
      return a.balance - b.balance;
    });
  }, [debts, strategy]);

  // Simulation: with extra payment vs. minimum only
  const withExtra  = useMemo(() => simulatePayoff(debts, extraPayment,  strategy), [debts, extraPayment, strategy]);
  const minOnly    = useMemo(() => simulatePayoff(debts, 0,             strategy), [debts, strategy]);

  const interestSaved = minOnly.totalInterest - withExtra.totalInterest;
  const monthsSaved   = minOnly.months - withExtra.months;

  // Balance transfer candidates: high APR, non-promo CC debts
  const transferCandidates = debts.filter(d => d.type === 'credit_card' && d.apr >= 18 && d.promoApr === undefined);

  // Chart: overlay both scenarios (every 3-month snapshot)
  const chartData = useMemo(() => {
    const maxLen = Math.max(withExtra.monthlySnapshots.length, minOnly.monthlySnapshots.length);
    return Array.from({ length: maxLen }, (_, i) => ({
      month: (withExtra.monthlySnapshots[i]?.month ?? minOnly.monthlySnapshots[i]?.month ?? 0),
      withExtra: withExtra.monthlySnapshots[i]?.totalBalance ?? 0,
      minOnly: minOnly.monthlySnapshots[i]?.totalBalance ?? 0,
    }));
  }, [withExtra, minOnly]);

  const handleAdd    = (d: Debt) => setDebts(prev => [...prev, d]);
  const handleRemove = (id: string) => setDebts(prev => prev.filter(d => d.id !== id));

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Debt Payoff Planner</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            See exactly which debt is costing you the most — and the fastest path to debt-free.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm shadow-red-200"
        >
          <Plus className="w-4 h-4" /> Add Debt
        </button>
      </div>

      {/* Summary KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Debt',             value: fmt(totalDebt),              sub: `${debts.length} account${debts.length !== 1 ? 's' : ''}`, icon: CreditCard, color: 'bg-red-500' },
          { label: 'Annual Interest Burn',   value: fmt(totalAnnualInterest),    sub: `${fmtD(totalAnnualInterest / 12)}/month wasted`, icon: Flame,       color: 'bg-orange-500' },
          { label: 'Interest Savings*',      value: fmt(Math.max(0, interestSaved)), sub: `vs. minimum-only payments`, icon: TrendingDown, color: 'bg-emerald-500' },
          { label: 'Debt-Free In*',          value: monthsToStr(withExtra.months), sub: `vs. ${monthsToStr(minOnly.months)} on minimums`, icon: CheckCircle2, color: 'bg-blue-500' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-4">
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', s.color)}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{s.value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{s.sub}</p>
            </Card>
          );
        })}
      </div>
      <p className="text-xs text-slate-400 -mt-2">* Based on current extra payment setting below</p>

      {/* Strategy + Extra Payment controls */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          {/* Strategy toggle */}
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">Payoff Strategy</p>
            <div className="flex gap-2">
              {(['avalanche', 'snowball'] as const).map(s => (
                <button key={s} onClick={() => setStrategy(s)}
                  className={cn('px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-colors',
                    strategy === s ? 'bg-red-500 text-white shadow-sm shadow-red-200' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  )}>{s}</button>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              {strategy === 'avalanche'
                ? '🔥 Avalanche: highest APR first — saves the most money'
                : '⛄ Snowball: lowest balance first — fastest psychological wins'}
            </p>
          </div>

          <div className="h-12 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />

          {/* Extra payment slider */}
          <div className="flex-1">
            <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              <span className="flex items-center gap-1"><Sliders className="w-3 h-3" /> Extra Monthly Payment</span>
              <span className="text-red-500 font-black text-sm">{fmt(extraPayment)}/mo</span>
            </div>
            <input type="range" min={0} max={1000} step={25} value={extraPayment}
              onChange={e => setExtraPayment(Number(e.target.value))}
              className="w-full accent-red-500" />
            <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
              <span>$0</span><span>$250</span><span>$500</span><span>$750</span><span>$1,000</span>
            </div>
          </div>

          <div className="h-12 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />

          {/* Min payment total */}
          <div className="text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Monthly Payment</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{fmt(totalMinPmt + extraPayment)}</p>
            <p className="text-xs text-slate-400">min {fmt(totalMinPmt)} + extra {fmt(extraPayment)}</p>
          </div>
        </div>
      </Card>

      {/* Payoff chart */}
      {debts.length > 0 && (
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4">
            Payoff Timeline — {strategy === 'avalanche' ? 'Avalanche' : 'Snowball'} Strategy
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
              <defs>
                <linearGradient id="minGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="extraGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.6} />
              <XAxis dataKey="month" tickFormatter={v => `${v}mo`} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip
                formatter={(val: number, name: string) => [fmt(val), name === 'minOnly' ? 'Minimum Only' : `With +${fmt(extraPayment)} Extra`]}
                labelFormatter={l => `Month ${l}`}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Legend formatter={v => v === 'minOnly' ? 'Minimum payments only' : `With ${fmt(extraPayment)}/mo extra`} wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="minOnly"   stroke="#f97316" strokeWidth={2} fill="url(#minGrad)"   dot={false} />
              <Area type="monotone" dataKey="withExtra" stroke="#10b981" strokeWidth={2} fill="url(#extraGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
          {monthsSaved > 0 && (
            <div className="mt-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/30 p-3 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
              <p className="text-sm text-emerald-800 dark:text-emerald-300">
                Adding <strong>{fmt(extraPayment)}/month</strong> gets you debt-free <strong>{monthsToStr(monthsSaved)} sooner</strong> and saves <strong>{fmt(Math.max(0, interestSaved))}</strong> in interest.
              </p>
            </div>
          )}
        </Card>
      )}

      {/* Promo APR expiration alerts */}
      {(() => {
        const expiringPromos = debts.filter(d => {
          if (d.promoApr === undefined || !d.promoEnds) return false;
          // Parse month/year strings like "Dec 2026"
          const parts = d.promoEnds.split(' ');
          if (parts.length < 2) return false;
          const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
          const month = months.indexOf(parts[0]);
          const year = parseInt(parts[1]);
          if (month === -1 || isNaN(year)) return false;
          const expiryDate = new Date(year, month, 1);
          const nowDate = new Date();
          const msInDay = 86400000;
          const daysUntilExpiry = (expiryDate.getTime() - nowDate.getTime()) / msInDay;
          return daysUntilExpiry >= 0 && daysUntilExpiry <= 180; // Alert if expiring within 6 months
        });

        return expiringPromos.length > 0 ? (
          <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <p className="text-sm font-bold text-amber-800 dark:text-amber-300">Promotional APR Expiring Soon</p>
            </div>
            {expiringPromos.map(d => (
              <p key={d.id} className="text-xs text-amber-700 dark:text-amber-400">
                <strong>{d.name}</strong>: 0% promo ends <strong>{d.promoEnds}</strong> — rate will jump to <strong>{d.apr}% APR</strong>. Plan to pay off or transfer the balance before expiry.
              </p>
            ))}
          </div>
        ) : null;
      })()}

      {/* Debt priority list */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Priority Order — {strategy === 'avalanche' ? 'Pay highest interest cost first' : 'Pay lowest balance first'}
          </h2>
          {withExtra.order.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <span>Payoff order:</span>
              {withExtra.order.map((name, i) => (
                <React.Fragment key={name}>
                  <span className="font-medium text-slate-600 dark:text-slate-300">{name}</span>
                  {i < withExtra.order.length - 1 && <ArrowRight className="w-3 h-3" />}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {debts.length === 0 ? (
          <Card className="p-10 text-center">
            <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No debts added yet. Add your first debt to start planning your payoff.</p>
            <button onClick={() => setShowAdd(true)} className="mt-4 px-5 py-2.5 bg-red-500 text-white text-sm font-semibold rounded-xl hover:bg-red-600 transition-colors">
              Add First Debt
            </button>
          </Card>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {sortedDebts.map((debt, i) => (
                <motion.div
                  key={debt.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                >
                  <DebtCard debt={debt} rank={i + 1} onRemove={handleRemove} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Balance Transfer Opportunity */}
      {transferCandidates.length > 0 && (
        <Card className="p-5 border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center flex-shrink-0">
                <RefreshCw className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">💡 Balance Transfer Opportunity</h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                  You have <strong>{transferCandidates.length}</strong> high-APR card{transferCandidates.length > 1 ? 's' : ''} (
                  {transferCandidates.map(c => `${c.name} at ${c.apr}%`).join(', ')}) that could be transferred to a 0% card.
                  You'd stop paying <strong>{fmt(transferCandidates.reduce((s, c) => s + c.balance * c.apr / 100, 0))}/year</strong> in interest during the promo period.
                </p>
              </div>
            </div>
            <button onClick={() => setShowTransfer(v => !v)}
              className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-white hover:bg-emerald-600 transition-colors">
              {showTransfer ? 'Hide' : 'View Cards'}
            </button>
          </div>

          <AnimatePresence>
            {showTransfer && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TRANSFER_CARDS.map(card => (
                    <div key={card.name} className="rounded-xl bg-white dark:bg-slate-800/60 border border-emerald-100 dark:border-emerald-900/30 p-3">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{card.name}</p>
                      <div className="mt-1.5 space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex justify-between"><span>Promo period</span><span className="font-semibold text-emerald-600 dark:text-emerald-400">{card.promo}</span></div>
                        <div className="flex justify-between"><span>Transfer fee</span><span className="font-semibold">{card.fee}</span></div>
                        <div className="flex justify-between"><span>Credit needed</span><span className="font-semibold">{card.minCredit}</span></div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                  <strong>Important:</strong> Balance transfer fees (typically 3–5%) apply. This is still usually far cheaper than 20–30% APR over several months. Always verify current offers directly with the issuer. This is educational guidance — not financial advice.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}

      {/* Strategy explainer */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Understanding Your Strategy</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={cn('rounded-xl p-4 border-2 transition-all', strategy === 'avalanche' ? 'border-red-400 bg-red-50 dark:bg-red-950/20' : 'border-slate-200 dark:border-slate-700')}>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-red-500" /> Avalanche Method
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Attack the highest-APR debt first. Mathematically optimal — saves the most money in total interest over time. Recommended if you can stay disciplined.
            </p>
          </div>
          <div className={cn('rounded-xl p-4 border-2 transition-all', strategy === 'snowball' ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/20' : 'border-slate-200 dark:border-slate-700')}>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              ⛄ Snowball Method
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Pay off the smallest balance first. You see debts disappear faster — building momentum and motivation. Costs slightly more interest but wins psychologically.
            </p>
          </div>
        </div>
        <div className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 p-3">
          <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
            <strong>The golden rule:</strong> Any debt over 15% APR is bleeding money. Your first financial priority — before investing beyond your employer match — should be eliminating high-interest debt. Paying off a 28% APR card is the equivalent of earning a guaranteed 28% return on investment.
          </p>
        </div>
        <p className="text-xs text-slate-400 mt-3">
          This planner provides educational guidance only. Always consult a licensed financial advisor before making significant debt management decisions.
        </p>
      </Card>

      {/* Add modal */}
      <AnimatePresence>
        {showAdd && <AddDebtForm onAdd={handleAdd} onClose={() => setShowAdd(false)} />}
      </AnimatePresence>
    </div>
  );
}
