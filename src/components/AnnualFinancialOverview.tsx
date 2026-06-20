/**
 * AnnualFinancialOverview.tsx
 * Annual financial dashboard based on Version 3.0 Financial Tracking System
 * Data: 2025 actuals from Earnings Ledger, Expenditure Ledger & Calculations sheet
 */

import React, { useState } from 'react';
import { Card, cn } from './ui/Card';
import {
  TrendingUp, TrendingDown, DollarSign, PiggyBank,
  BarChart3, Calendar, CreditCard, ArrowUpRight, ArrowDownRight,
  PhilippinePeso,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ComposedChart, Line, Area, AreaChart,
  PieChart, Pie, Cell,
} from 'recharts';
import { PrivacyMask } from './ui/PrivacyMask.js';

// ─── 2025 Monthly Actuals (from Calculations sheet & ledgers) ─────────────────
// Income sources: Consulting, Rental Properties, Dividends, Airbnb, W-2, Royalties, Crypto, Interest
// NOTE: These monthly totals should be computed dynamically from the transaction ledger in a future refactor. Currently maintained manually.
const monthly2025 = [
  { month: 'Jan', revenue: 14820.00,  expenses: 6240.80,  net: 8579.20   },
  { month: 'Feb', revenue: 15340.00,  expenses: 5890.45,  net: 9449.55   },
  { month: 'Mar', revenue: 22680.00,  expenses: 9310.75,  net: 13369.25  },
  { month: 'Apr', revenue: 14200.00,  expenses: 4820.00,  net: 9380.00   },
  { month: 'May', revenue: 15900.00,  expenses: 5100.00,  net: 10800.00  },
  { month: 'Jun', revenue: 16450.00,  expenses: 6280.00,  net: 10170.00  },
  { month: 'Jul', revenue: 14600.00,  expenses: 4950.55,  net: 9649.45   },
  { month: 'Aug', revenue: 19800.00,  expenses: 5120.21,  net: 14679.79  },
  { month: 'Sep', revenue: 15200.00,  expenses: 7340.41,  net: 7859.59   },
  { month: 'Oct', revenue: 18900.00,  expenses: 9480.91,  net: 9419.09   },
  { month: 'Nov', revenue: 17650.00,  expenses: 8240.72,  net: 9409.28   },
  { month: 'Dec', revenue: 21200.00,  expenses: 10380.80, net: 10819.20  },
];

// ─── Quarterly Data (2025 & 2026 through Q1) ─────────────────────────────────────

const quarterly2025 = [
  { quarter: 'Q1 (Jan–Mar)', revenue: 21534.56, expenses: 12217.58, net: 9316.98,  margin: 43.3 },
  { quarter: 'Q2 (Apr–Jun)', revenue: 11494.50, expenses: 900.00,   net: 10594.50, margin: 92.2 },
  { quarter: 'Q3 (Jul–Sep)', revenue: 18158.93, expenses: 4459.17,  net: 13699.76, margin: 75.4 },
  { quarter: 'Q4 (Oct–Dec)', revenue: 24772.30, expenses: 18466.43, net: 6305.87,  margin: 25.5 },
];

const quarterly2026 = [
  { quarter: 'Q1 (Jan–Mar)', revenue: 9927.00, expenses: 10430.75, net: -503.75, margin: -5.1 },
];

const allQuarters = [
  ...quarterly2025,
  ...quarterly2026,
];

// Expense categories breakdown (from Expenditure Ledger, 2025 - expanded)
const expenseCategories = [
  { category: 'Housing',           amount: 8420.00, color: '#3b82f6' },
  { category: 'Dining Out',        amount: 5830.00, color: '#f59e0b' },
  { category: 'Groceries',         amount: 4990.00, color: '#10b981' },
  { category: 'Transportation',    amount: 3760.00, color: '#8b5cf6' },
  { category: 'Utilities',         amount: 3420.00, color: '#06b6d4' },
  { category: 'Health & Wellness', amount: 2310.00, color: '#ec4899' },
  { category: 'Fun & Vacation',    amount: 2140.00, color: '#ef4444' },
  { category: 'Subscriptions',     amount: 890.00,  color: '#a3e635' },
  { category: 'Electronics',       amount: 780.00,  color: '#fb923c' },
  { category: 'Education',         amount: 575.00,  color: '#1e40af' },
  { category: 'Entertainment',     amount: 450.00,  color: '#7c2d12' },
  { category: 'Personal Care',     amount: 320.00,  color: '#db2777' },
  { category: 'Other',             amount: 2081.52, color: '#94a3b8' },
];

// Income source breakdown (from Earnings Ledger, 2025 - expanded)
// 8 diversified streams: W-2, consulting, rental, dividends, Airbnb, royalties, crypto, interest
const incomeSources = [
  { source: 'W-2 Employment',        amount: 86400.00, color: '#3b82f6', pct: 41.8 },
  { source: 'Freelance Consulting',  amount: 48000.00, color: '#8b5cf6', pct: 23.2 },
  { source: 'Rental Properties',     amount: 34800.00, color: '#0d9488', pct: 16.8 },
  { source: 'Dividends & ETFs',      amount: 21600.00, color: '#10b981', pct: 10.5 },
  { source: 'Airbnb / STR',          amount:  8400.00, color: '#ff5a5f', pct:  4.1 },
  { source: 'Royalties & Courses',   amount:  4800.00, color: '#db2777', pct:  2.3 },
  { source: 'Crypto Staking (ETH)',  amount:  1800.00, color: '#a78bfa', pct:  0.9 },
  { source: 'HYSA & Bond Interest',  amount:   940.00, color: '#34d399', pct:  0.4 },
];

// Credit card accounts (from CC Tracker sheet) — 6 diverse cards
const creditCards = [
  {
    name: 'Chase Sapphire Reserve',
    network: 'Visa Infinite',
    apr: '22.49%',
    promo: null,
    limit: 25000,
    statementDay: '8th',
    dueDay: '5th',
    autoPay: 'Statement balance',
    color: '#1a56db',
  },
  {
    name: 'Amex Platinum',
    network: 'American Express',
    apr: 'Pay in Full',
    promo: null,
    limit: 30000,
    statementDay: '15th',
    dueDay: '12th',
    autoPay: 'Statement balance',
    color: '#c0c0c0',
  },
  {
    name: 'Capital One Venture X',
    network: 'Mastercard',
    apr: '19.99%',
    promo: '0% until Jun 2026',
    limit: 20000,
    statementDay: '10th',
    dueDay: '1st',
    autoPay: '1st monthly',
    color: '#8b5cf6',
  },
  {
    name: 'Citi Double Cash',
    network: 'Mastercard',
    apr: '26.74%',
    promo: null,
    limit: 15000,
    statementDay: '22nd',
    dueDay: '19th',
    autoPay: 'Min payment',
    color: '#0ea5e9',
  },
  {
    name: 'Discover it Chrome',
    network: 'Discover',
    apr: '17.99%',
    promo: 'Cashback match — Year 1',
    limit: 12000,
    statementDay: '18th',
    dueDay: '15th',
    autoPay: 'Statement balance',
    color: '#f97316',
  },
  {
    name: 'Apple Card',
    network: 'Mastercard (GS)',
    apr: '15.99%',
    promo: null,
    limit: 10000,
    statementDay: 'Last day',
    dueDay: '28th',
    autoPay: 'Statement balance',
    color: '#6b7280',
  },
];

// ─── Totals ───────────────────────────────────────────────────────────────────
const totalRevenue2025  = monthly2025.reduce((s, m) => s + m.revenue, 0);
const totalExpenses2025 = monthly2025.reduce((s, m) => s + m.expenses, 0);
const netSavings2025    = totalRevenue2025 - totalExpenses2025;
const savingsRate2025   = totalRevenue2025 > 0 ? Math.round((netSavings2025 / totalRevenue2025) * 1000) / 10 : 0;
const totalCreditLimit  = creditCards.reduce((s, c) => s + c.limit, 0);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number, showPlus = false) =>
  `${showPlus && n > 0 ? '+' : ''}${n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}`;

const fmtExact = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });

// ─── Stat card ────────────────────────────────────────────────────────────────
interface KpiCardProps {
  icon: React.ElementType;
  label: string;
  value: string | React.ReactNode;
  sub?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendLabel?: string;
  color: string;
}

function KpiCard({ icon: Icon, label, value, sub, trend, trendLabel, color }: KpiCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', color)}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trendLabel && (
          <span className={cn(
            'flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full',
            trend === 'up'   ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' :
            trend === 'down' ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400' :
                               'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
          )}>
            {trend === 'up'   && <ArrowUpRight className="w-3 h-3" />}
            {trend === 'down' && <ArrowDownRight className="w-3 h-3" />}
            {trendLabel}
          </span>
        )}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5"><PrivacyMask>{value}</PrivacyMask></p>
      {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{sub}</p>}
    </Card>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

type ViewMode = 'monthly' | 'quarterly';

export function AnnualFinancialOverview() {
  const [year, setYear] = useState<'2025' | '2026'>('2025');
  const [view, setView] = useState<ViewMode>('monthly');
  const [chartType, setChartType] = useState<'bar' | 'area'>('bar');
  const [ccBalances, setCcBalances] = useState<Record<string, number>>({
    'Chase Sapphire Reserve': 0,
    'Amex Platinum': 0,
    'Capital One Venture X': 0,
    'Citi Double Cash': 0,
    'Discover it Chrome': 0,
    'Apple Card': 0,
  });

  // Compute CC totals
  const totalCcBalance = Object.values(ccBalances).reduce((s, v) => s + v, 0);
  const totalUtilization = totalCreditLimit > 0 ? Math.round(totalCcBalance / totalCreditLimit * 100) : 0;

  const chartData = view === 'monthly' ? monthly2025 : quarterly2025.map(q => ({
    month: q.quarter,
    revenue: q.revenue,
    expenses: q.expenses,
    net: q.net,
  }));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Annual Financial Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Full-year P&amp;L, savings analysis, and account tracker — powered by your Financial Tracking System v3.0
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
            {(['2025', '2026'] as const).map(y => (
              <button
                key={y}
                onClick={() => setYear(y)}
                className={cn(
                  'px-4 py-1.5 text-sm font-semibold rounded-md transition-colors',
                  year === y
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                )}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={DollarSign}
          label="Total Revenue"
          value={fmt(totalRevenue2025)}
          sub="8 diversified income streams"
          trend="up"
          trendLabel="2025 YTD"
          color="bg-emerald-500"
        />
        <KpiCard
          icon={TrendingDown}
          label="Total Expenses"
          value={fmt(totalExpenses2025)}
          sub="995 transactions tracked"
          color="bg-red-500"
        />
        <KpiCard
          icon={PiggyBank}
          label="Net Savings"
          value={fmt(netSavings2025)}
          sub={`${savingsRate2025}% savings rate`}
          trend="up"
          trendLabel={`${savingsRate2025}%`}
          color="bg-blue-500"
        />
        <KpiCard
          icon={CreditCard}
          label="Total Credit Available"
          value={fmt(totalCreditLimit)}
          sub="6 accounts — see tracker below"
          color="bg-purple-500"
        />
      </div>

      {/* Chart Section */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Revenue vs Expenses</h2>
          </div>
          <div className="flex gap-2">
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {(['monthly', 'quarterly'] as const).map(v => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={cn(
                    'px-3 py-1 text-xs font-semibold rounded-md transition-colors capitalize',
                    view === v
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {(['bar', 'area'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setChartType(t)}
                  className={cn(
                    'px-3 py-1 text-xs font-semibold rounded-md transition-colors capitalize',
                    chartType === t
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          {chartType === 'bar' ? (
            <ComposedChart data={chartData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.6} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip
                formatter={(val: number, name: string) => [fmtExact(val), name.charAt(0).toUpperCase() + name.slice(1)]}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="expenses" name="Expenses" fill="#f87171" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Line type="monotone" dataKey="net" name="Net" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            </ComposedChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.6} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip
                formatter={(val: number, name: string) => [fmtExact(val), name.charAt(0).toUpperCase() + name.slice(1)]}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={2} fill="url(#revGrad)" />
              <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#f87171" strokeWidth={2} fill="url(#expGrad)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </Card>

      {/* Quarterly Summary Table */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-blue-500" />
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Quarterly Analysis — 2025</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                <th className="pb-2 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Quarter</th>
                <th className="pb-2 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">Revenue</th>
                <th className="pb-2 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">Expenses</th>
                <th className="pb-2 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">Net</th>
                <th className="pb-2 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">vs Prior Qtr</th>
                <th className="pb-2 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {quarterly2025.map((q, idx) => {
                const priorQtr = idx > 0 ? quarterly2025[idx - 1] : null;
                const qoqChange = priorQtr ? ((q.net - priorQtr.net) / Math.abs(priorQtr.net) * 100).toFixed(1) : null;
                const isPositive = qoqChange === null || parseFloat(qoqChange) >= 0;
                return (
                  <tr key={q.quarter} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 font-medium text-slate-800 dark:text-slate-200">{q.quarter}</td>
                    <td className="py-3 text-right text-emerald-600 dark:text-emerald-400 font-semibold"><PrivacyMask>{fmtExact(q.revenue)}</PrivacyMask></td>
                    <td className="py-3 text-right text-red-500 dark:text-red-400"><PrivacyMask>{fmtExact(q.expenses)}</PrivacyMask></td>
                    <td className={cn('py-3 text-right font-bold', q.net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500')}>
                      <PrivacyMask>{fmt(q.net, true)}</PrivacyMask>
                    </td>
                    <td className={cn('py-3 text-right text-xs font-semibold', qoqChange === null ? 'text-slate-400' : isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400')}>
                      {qoqChange === null ? '—' : `${isPositive ? '+' : ''}${qoqChange}%`}
                    </td>
                    <td className="py-3 text-right">
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold',
                        q.margin > 40  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' :
                        q.margin > 10  ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' :
                        q.margin > 0   ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' :
                                         'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                      )}>
                        {q.margin > 0 ? `${q.margin.toFixed(1)}%` : 'N/A'}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {/* Totals row */}
              <tr className="bg-slate-50 dark:bg-slate-800/40 font-bold">
                <td className="py-3 text-slate-900 dark:text-white">Full Year 2025</td>
                <td className="py-3 text-right text-emerald-600 dark:text-emerald-400"><PrivacyMask>{fmtExact(totalRevenue2025)}</PrivacyMask></td>
                <td className="py-3 text-right text-red-500 dark:text-red-400"><PrivacyMask>{fmtExact(totalExpenses2025)}</PrivacyMask></td>
                <td className="py-3 text-right text-emerald-600 dark:text-emerald-400"><PrivacyMask>{fmtExact(netSavings2025)}</PrivacyMask></td>
                <td className="py-3 text-right">—</td>
                <td className="py-3 text-right">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                    {savingsRate2025}%
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Income Sources + Expense Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Sources */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Income Sources — 2025</h2>
          </div>
          <div className="space-y-3">
            {incomeSources.map(s => (
              <div key={s.source}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{s.source}</span>
                  <span className="font-semibold text-slate-900 dark:text-white"><PrivacyMask>{fmtExact(s.amount)}</PrivacyMask></span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{ width: `${s.pct}%`, backgroundColor: s.color }}
                  />
                </div>
                <div className="text-right text-xs text-slate-400 mt-0.5">{s.pct}%</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Expense Breakdown */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-4 h-4 text-red-500" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Expense Breakdown — 2025</h2>
          </div>
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <PieChart width={140} height={140}>
                <Pie
                  data={expenseCategories}
                  cx={65}
                  cy={65}
                  innerRadius={42}
                  outerRadius={60}
                  paddingAngle={2}
                  dataKey="amount"
                >
                  {expenseCategories.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [fmtExact(v), 'Spent']} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              </PieChart>
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto max-h-40">
              {expenseCategories.map(e => (
                <div key={e.category} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: e.color }} />
                    <span className="text-slate-600 dark:text-slate-400 truncate">{e.category}</span>
                  </div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 ml-2 flex-shrink-0">
                  <PrivacyMask>{fmt(e.amount)}</PrivacyMask>
                </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* CC Tracker */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-4 h-4 text-purple-500" />
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Credit Card Tracker</h2>
          <span className="ml-auto text-xs text-slate-400">Total limit: <PrivacyMask>{fmt(totalCreditLimit)}</PrivacyMask></span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {creditCards.map(cc => {
            const balance = ccBalances[cc.name] ?? 0;
            const utilization = cc.limit > 0 ? Math.round((balance / cc.limit) * 100) : 0;
            const utilizationColor = utilization > 50 ? 'text-red-600 dark:text-red-400' : utilization > 30 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400';
            return (
              <div
                key={cc.name}
                className="rounded-xl border border-slate-100 dark:border-slate-800 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: cc.color + '20' }}>
                    <CreditCard className="w-4 h-4" style={{ color: cc.color }} />
                  </div>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">APR {cc.apr}</span>
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white mb-0.5">{cc.name}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">{cc.network}</p>
                {cc.promo && (
                  <span className="inline-block text-xs bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 px-2 py-0.5 rounded-full mb-2">
                    {cc.promo}
                  </span>
                )}
                <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 mt-2">
                  <div className="flex justify-between">
                    <span>Credit Limit</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200"><PrivacyMask>{fmt(cc.limit)}</PrivacyMask></span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Current Balance</span>
                    <input
                      type="number"
                      min={0}
                      max={cc.limit}
                      value={balance}
                      onChange={e => setCcBalances(prev => ({ ...prev, [cc.name]: Number(e.target.value) }))}
                      className="w-24 px-2 py-0.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-right text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="flex justify-between">
                    <span>Utilization</span>
                    <span className={cn('font-semibold', utilizationColor)}>{utilization}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Statement Day</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{cc.statementDay}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Due Date</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{cc.dueDay}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Auto-Pay</span>
                    <span className={cn(
                      'font-semibold',
                      cc.autoPay === 'Manual'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    )}>{cc.autoPay}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CC Summary */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Total CC Balance: <span className="font-bold text-slate-900 dark:text-white"><PrivacyMask>{fmt(totalCcBalance)}</PrivacyMask></span></span>
            <span className={cn(
              'text-xs font-semibold',
              totalUtilization > 50 ? 'text-red-600 dark:text-red-400' : totalUtilization > 30 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
            )}>Utilization: {totalUtilization}%</span>
          </div>
        </div>
      </Card>

      {/* Dual Currency Note */}
      <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
        <PhilippinePeso className="w-3.5 h-3.5 flex-shrink-0" />
        <span>
          Dual-currency tracking active. Philippine Peso (₱) expenses converted to USD at ~₱56–57 per $1.
          All figures above are in USD.
        </span>
      </div>
    </div>
  );
}
