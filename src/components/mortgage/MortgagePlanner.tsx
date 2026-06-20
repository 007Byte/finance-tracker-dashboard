/**
 * src/components/mortgage/MortgagePlanner.tsx
 * Mortgage Accelerator — amortization engine + payoff planner
 * Implements the concepts from Version_1.5_Mortgage_Planner.xlsx
 */

import React, { useState, useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { motion } from 'motion/react';
import { Card, cn } from '../ui/Card.js';
import {
  Landmark, Calendar, TrendingDown, PiggyBank,
  ChevronLeft, ChevronRight, Clock, Percent,
  DollarSign, Sliders,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LoanInputs {
  balance: number;
  apr: number;
  termYears: number;
  frequency: 'Monthly' | 'Bi-Weekly';
  extraPayment: number;
  escrow: number;
  firstPaymentDate: string; // ISO yyyy-mm-dd
}

interface AmortRow {
  period: number;
  date: string;
  payment: number;
  principal: number;
  interest: number;
  extra: number;
  endBalance: number;
}

// ─── Amortization engine ──────────────────────────────────────────────────────

function buildSchedule(inputs: LoanInputs, accelerated: boolean): AmortRow[] {
  const { balance, apr, termYears, frequency, extraPayment, firstPaymentDate } = inputs;
  const extra = accelerated ? extraPayment : 0;

  const periodsPerYear = frequency === 'Bi-Weekly' ? 26 : 12;
  const ratePerPeriod = apr / 100 / periodsPerYear;
  const totalPeriods = termYears * periodsPerYear;

  // PMT formula
  const pmt =
    ratePerPeriod === 0
      ? balance / totalPeriods
      : (balance * ratePerPeriod) / (1 - Math.pow(1 + ratePerPeriod, -totalPeriods));

  const rows: AmortRow[] = [];
  let bal = balance;
  let currentDate = new Date(firstPaymentDate + 'T00:00:00');

  for (let p = 1; p <= totalPeriods && bal > 0.005; p++) {
    const interest = bal * ratePerPeriod;
    const principalRaw = pmt - interest;
    const principal = Math.min(principalRaw, bal);
    const extraApplied = Math.min(extra, bal - principal);
    const endBalance = Math.max(bal - principal - extraApplied, 0);

    rows.push({
      period: p,
      date: currentDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      payment: pmt,
      principal,
      interest,
      extra: extraApplied,
      endBalance,
    });

    bal = endBalance;

    // Advance date
    if (frequency === 'Bi-Weekly') {
      currentDate = new Date(currentDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    } else {
      const next = new Date(currentDate);
      next.setMonth(next.getMonth() + 1);
      currentDate = next;
    }
  }

  return rows;
}

function totalInterest(rows: AmortRow[]): number {
  return rows.reduce((s, r) => s + r.interest, 0);
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

function fmtExact(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ─── Chart data ───────────────────────────────────────────────────────────────

interface ChartPoint {
  label: string;
  original: number;
  accelerated: number;
}

function buildChartData(orig: AmortRow[], accel: AmortRow[]): ChartPoint[] {
  // Sample ~40 points for a smooth chart
  const maxLen = Math.max(orig.length, accel.length);
  const step = Math.max(1, Math.floor(maxLen / 40));
  const points: ChartPoint[] = [];

  for (let i = 0; i < maxLen; i += step) {
    points.push({
      label: orig[i]?.date ?? accel[i]?.date ?? '',
      original: orig[i]?.endBalance ?? 0,
      accelerated: accel[i]?.endBalance ?? 0,
    });
  }
  // Always include final point
  const last = {
    label: orig[orig.length - 1]?.date ?? accel[accel.length - 1]?.date ?? '',
    original: 0,
    accelerated: 0,
  };
  if (points[points.length - 1]?.label !== last.label) points.push(last);
  return points;
}

// ─── Stat card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  color: string;
}

function StatCard({ icon: Icon, label, value, sub, color }: StatCardProps) {
  return (
    <Card className="p-4 flex items-start gap-3">
      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', color)}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-base font-bold text-slate-900 dark:text-white truncate">{value}</p>
        {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </Card>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

const ROWS_PER_PAGE = 12;

export function MortgagePlanner() {
  // ── Inputs ──
  const [inputs, setInputs] = useState<LoanInputs>({
    balance: 350000,
    apr: 6.75,
    termYears: 30,
    frequency: 'Monthly',
    extraPayment: 200,
    escrow: 450,
    firstPaymentDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  });

  // ── UI state ──
  const [activeTable, setActiveTable] = useState<'original' | 'accelerated'>('accelerated');
  const [page, setPage] = useState(0);

  // ── Engine ──
  const origSchedule  = useMemo(() => buildSchedule(inputs, false), [inputs]);
  const accelSchedule = useMemo(() => buildSchedule(inputs, true),  [inputs]);
  const chartData     = useMemo(() => buildChartData(origSchedule, accelSchedule), [origSchedule, accelSchedule]);

  // ── Derived stats ──
  const origInterest  = totalInterest(origSchedule);
  const accelInterest = totalInterest(accelSchedule);
  const interestSaved = origInterest - accelInterest;

  const origPayoff  = origSchedule[origSchedule.length - 1]?.date ?? '—';
  const accelPayoff = accelSchedule[accelSchedule.length - 1]?.date ?? '—';

  const origMonths  = origSchedule.length;
  const accelMonths = accelSchedule.length;
  const periodsPerYear = inputs.frequency === 'Bi-Weekly' ? 26 : 12;
  const savedPeriods = origMonths - accelMonths;
  const savedYears   = Math.floor(savedPeriods / periodsPerYear);
  const savedMos     = savedPeriods % periodsPerYear;
  const timeSavedStr =
    savedYears > 0 && savedMos > 0 ? `${savedYears}y ${savedMos}mo`
    : savedYears > 0 ? `${savedYears} year${savedYears !== 1 ? 's' : ''}`
    : savedMos > 0 ? `${savedMos} mo`
    : 'No change';

  // ── Pagination ──
  const tableRows = activeTable === 'original' ? origSchedule : accelSchedule;
  const totalPages = Math.ceil(tableRows.length / ROWS_PER_PAGE);
  const visibleRows = tableRows.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);

  function setField<K extends keyof LoanInputs>(key: K, value: LoanInputs[K]) {
    setInputs(prev => ({ ...prev, [key]: value }));
    setPage(0);
  }

  // ── Payment with escrow ──
  const periodsPerYearN = inputs.frequency === 'Bi-Weekly' ? 26 : 12;
  const ratePerPeriod = inputs.apr / 100 / periodsPerYearN;
  const nPeriods = inputs.termYears * periodsPerYearN;
  const basePmt =
    ratePerPeriod === 0
      ? inputs.balance / nPeriods
      : (inputs.balance * ratePerPeriod) / (1 - Math.pow(1 + ratePerPeriod, -nPeriods));
  const escrowPerPeriod = inputs.frequency === 'Bi-Weekly'
    ? inputs.escrow * 12 / 26
    : inputs.escrow;
  const totalPmt = basePmt + escrowPerPeriod;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex items-center gap-3"
      >
        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-sm shadow-emerald-200">
          <Landmark className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Mortgage Planner</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Discover how extra payments can shorten your loan and save thousands in interest.
          </p>
        </div>
      </motion.div>

      {/* Input Panel + Stat Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        {/* Inputs */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
        >
          <Card className="p-5 space-y-4 xl:col-span-1">
            <div className="flex items-center gap-2 mb-1">
              <Sliders className="w-4 h-4 text-emerald-500" />
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Loan Details</h2>
            </div>

            {/* Loan Balance */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <DollarSign className="w-3 h-3" /> Loan Balance
              </label>
              <input
                type="number"
                min={1000}
                value={inputs.balance}
                onChange={e => setField('balance', Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            {/* APR */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <Percent className="w-3 h-3" /> Annual Interest Rate (APR %)
              </label>
              <input
                type="number"
                min={0.1}
                max={30}
                step={0.01}
                value={inputs.apr}
                onChange={e => setField('apr', Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            {/* Term */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Loan Term (Years)
              </label>
              <div className="flex gap-2">
                {[10, 15, 20, 25, 30].map(y => (
                  <button
                    key={y}
                    onClick={() => setField('termYears', y)}
                    className={cn(
                      'flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                      inputs.termYears === y
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                    )}
                  >
                    {y}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Frequency */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Payment Frequency</label>
              <div className="flex gap-2">
                {(['Monthly', 'Bi-Weekly'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setField('frequency', f)}
                    className={cn(
                      'flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                      inputs.frequency === f
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* First Payment Date */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> First Payment Date
              </label>
              <input
                type="date"
                value={inputs.firstPaymentDate}
                onChange={e => setField('firstPaymentDate', e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            {/* Escrow */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <DollarSign className="w-3 h-3" /> Monthly Escrow (Tax + Insurance)
              </label>
              <input
                type="number"
                min={0}
                value={inputs.escrow}
                onChange={e => setField('escrow', Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            {/* Extra Payment Slider */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex justify-between">
                <span className="flex items-center gap-1"><TrendingDown className="w-3 h-3 text-emerald-500" /> Extra Payment per Period</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{fmt(inputs.extraPayment)}</span>
              </label>
              <input
                type="range"
                min={0}
                max={2000}
                step={25}
                value={inputs.extraPayment}
                onChange={e => setField('extraPayment', Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>$0</span><span>$500</span><span>$1,000</span><span>$1,500</span><span>$2,000</span>
              </div>
              <input
                type="number"
                min={0}
                value={inputs.extraPayment}
                onChange={e => setField('extraPayment', Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            {/* PITI summary */}
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 p-3 text-xs space-y-1">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>P&I Payment</span>
                <span className="font-semibold text-slate-900 dark:text-white">{fmtExact(basePmt)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Escrow / Period</span>
                <span className="font-semibold text-slate-900 dark:text-white">{fmtExact(escrowPerPeriod)}</span>
              </div>
              {inputs.extraPayment > 0 && (
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Extra Payment</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{fmtExact(inputs.extraPayment)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-slate-900 dark:text-white border-t border-emerald-200 dark:border-emerald-800 pt-1 mt-1">
                <span>Total PITI{inputs.extraPayment > 0 ? '+Extra' : ''}</span>
                <span>{fmtExact(totalPmt + (inputs.extraPayment > 0 ? inputs.extraPayment : 0))}</span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Stats + Chart */}
        <div className="xl:col-span-2 flex flex-col gap-4">
          {/* Stat Cards */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.1 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <StatCard
              icon={Calendar}
              label="Original Payoff"
              value={origPayoff}
              sub={`${origSchedule.length} payments`}
              color="bg-slate-500"
            />
            <StatCard
              icon={Calendar}
              label="Accelerated Payoff"
              value={accelPayoff}
              sub={`${accelSchedule.length} payments`}
              color="bg-emerald-500"
            />
            <StatCard
              icon={Clock}
              label="Time Saved"
              value={timeSavedStr}
              sub={`${savedPeriods} fewer payments`}
              color="bg-blue-500"
            />
            <StatCard
              icon={PiggyBank}
              label="Interest Saved"
              value={fmt(interestSaved)}
              sub={`was ${fmt(origInterest)}`}
              color="bg-amber-500"
            />
          </motion.div>

          {/* Chart */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.15 }}
            className="flex-1 min-h-0"
          >
            <Card className="p-5 h-full flex flex-col">
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4">
                Loan Balance Over Time
              </h2>
              <div className="flex-1 min-h-0" style={{ minHeight: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
                  <defs>
                    <linearGradient id="colorOrig" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorAccel" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.6} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(val: number, name: string) => [fmt(val), name === 'original' ? 'Original' : 'Accelerated']}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                  />
                  <Legend
                    formatter={v => v === 'original' ? 'Original Schedule' : 'With Extra Payments'}
                    wrapperStyle={{ fontSize: 12 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="original"
                    name="original"
                    stroke="#94a3b8"
                    strokeWidth={2}
                    fill="url(#colorOrig)"
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="accelerated"
                    name="accelerated"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#colorAccel)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Amortization Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.2 }}
      >
        <Card className="overflow-hidden">
          {/* Table Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Amortization Schedule</h2>
            <div className="flex gap-2">
              {(['original', 'accelerated'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => { setActiveTable(t); setPage(0); }}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                    activeTable === t
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                  )}
                >
                  {t === 'original' ? 'Original' : 'Accelerated'}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50">
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-500 dark:text-slate-400">#</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-slate-500 dark:text-slate-400">Date</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-500 dark:text-slate-400">Payment</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-500 dark:text-slate-400">Principal</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-500 dark:text-slate-400">Interest</th>
                  {activeTable === 'accelerated' && inputs.extraPayment > 0 && (
                    <th className="px-4 py-2.5 text-right font-semibold text-emerald-600 dark:text-emerald-400">Extra</th>
                  )}
                  <th className="px-4 py-2.5 text-right font-semibold text-slate-500 dark:text-slate-400">Balance</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, idx) => (
                  <tr
                    key={row.period}
                    className={cn(
                      'border-t border-slate-100 dark:border-slate-800 transition-colors',
                      idx % 2 === 0
                        ? 'bg-white dark:bg-slate-900'
                        : 'bg-slate-50/50 dark:bg-slate-800/20',
                      row.endBalance < 0.01 && 'bg-emerald-50 dark:bg-emerald-950/20'
                    )}
                  >
                    <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{row.period}</td>
                    <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">{row.date}</td>
                    <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">{fmtExact(row.payment)}</td>
                    <td className="px-4 py-2.5 text-right text-blue-600 dark:text-blue-400">{fmtExact(row.principal)}</td>
                    <td className="px-4 py-2.5 text-right text-red-500 dark:text-red-400">{fmtExact(row.interest)}</td>
                    {activeTable === 'accelerated' && inputs.extraPayment > 0 && (
                      <td className="px-4 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-semibold">
                        {row.extra > 0 ? fmtExact(row.extra) : '—'}
                      </td>
                    )}
                    <td className={cn(
                      'px-4 py-2.5 text-right font-semibold',
                      row.endBalance < 0.01
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-800 dark:text-slate-200'
                    )}>
                      {row.endBalance < 0.01 ? 'PAID OFF ✓' : fmtExact(row.endBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-400">
              {tableRows.length} total payments · showing {page * ROWS_PER_PAGE + 1}–{Math.min((page + 1) * ROWS_PER_PAGE, tableRows.length)}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-slate-500 px-2">
                {page + 1} / {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Disclaimer */}
      <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
        Calculations are estimates for planning purposes only. Consult your lender for exact payoff figures.
        Tax and insurance (escrow) shown separately — not included in amortization principal/interest.
      </p>
    </div>
  );
}
