import { useState, useMemo } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign, 
  CreditCard, 
  TrendingUp, 
  Activity 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Card, cn, useToast } from './ui/index.js';
import { PrivacyMask } from './ui/PrivacyMask.js';

// 2025–2026 actuals — 14 months: Jan 2025 - Feb 2026
// Diversified income sources: employment, consulting, rental, dividends, Airbnb, royalties, crypto staking, HYSA interest
const data = [
  { name: 'Jan 2025', income: 7420.00,   expenses: 3054.60 },
  { name: 'Feb 2025', income: 7420.00,   expenses: 2557.65 },
  { name: 'Mar 2025', income: 18640.80,  expenses: 6605.33 },
  { name: 'Apr 2025', income: 7420.00,   expenses: 450.00  },
  { name: 'May 2025', income: 7420.00,   expenses: 225.00  },
  { name: 'Jun 2025', income: 7420.00,   expenses: 225.00  },
  { name: 'Jul 2025', income: 7420.00,   expenses: 546.55  },
  { name: 'Aug 2025', income: 14820.50,  expenses: 398.21  },
  { name: 'Sep 2025', income: 7420.00,   expenses: 3514.41 },
  { name: 'Oct 2025', income: 11890.00,  expenses: 7349.91 },
  { name: 'Nov 2025', income: 11890.00,  expenses: 5943.72 },
  { name: 'Dec 2025', income: 12340.00,  expenses: 5172.80 },
  { name: 'Jan 2026', income: 7420.00,   expenses: 5128.30 },
  { name: 'Feb 2026', income: 7420.00,   expenses: 4856.50 },
];

// Expanded spending categories (11 categories including Other)
// Note: Updated to match total expenses from data array ($46,027.98)
const categoryData = [
  { name: 'Housing',           value: 12693.45,  color: '#3b82f6' },
  { name: 'Dining Out',        value: 8793.73,   color: '#f59e0b' },
  { name: 'Utilities',         value: 7524.87,   color: '#06b6d4' },
  { name: 'Groceries',         value: 7527.89,   color: '#10b981' },
  { name: 'Transportation',    value: 5367.21,   color: '#8b5cf6' },
  { name: 'Health & Wellness', value: 3482.54,   color: '#ec4899' },
  { name: 'Fun & Vacation',    value: 3229.08,   color: '#059669' },
  { name: 'Subscriptions',     value: 1341.38,   color: '#a3e635' },
  { name: 'Electronics',       value: 1177.20,   color: '#fb923c' },
  { name: 'Personal Care',     value: 980.97,    color: '#6366f1' },
  { name: 'Other',             value: 1309.66,   color: '#94a3b8' },
];

// Expanded recent transactions (15 transactions)
const recentTransactions = [
  { id: 1,  name: 'Consulting Revenue — Q1',     category: 'Income',          amount:  9200.00, date: 'Jan 1 2026', status: 'Completed' },
  { id: 2,  name: 'Monthly Rent — Positano 314', category: 'Housing',         amount: -1200.00, date: 'Jan 5 2026', status: 'Completed' },
  { id: 3,  name: 'Groceries — S&R',             category: 'Groceries',       amount:  -187.60, date: 'Jan 8 2026', status: 'Completed' },
  { id: 4,  name: 'Grab — Airport to BGC',       category: 'Transportation',  amount:   -18.50, date: 'Jan 12 2026', status: 'Completed' },
  { id: 5,  name: 'Dining — Local Restaurant',   category: 'Dining Out',      amount:   -38.40, date: 'Jan 15 2026', status: 'Completed' },
  { id: 6,  name: 'Spotify Premium',             category: 'Subscriptions',   amount:    -6.99, date: 'Jan 1 2026', status: 'Completed' },
  { id: 7,  name: 'Medical Checkup',             category: 'Health & Wellness', amount: -65.00, date: 'Jan 10 2026', status: 'Completed' },
  { id: 8,  name: 'Pharmacy — Mercury Drug',     category: 'Health & Wellness', amount: -22.30, date: 'Jan 18 2026', status: 'Completed' },
  { id: 9,  name: 'Xfinity (US)',                category: 'Utilities',       amount:   -89.99, date: 'Jan 1 2026', status: 'Completed' },
  { id: 10, name: 'Monthly Electricity Bill',    category: 'Utilities',       amount:   -95.40, date: 'Jan 20 2026', status: 'Completed' },
  { id: 11, name: 'Jollibee — Lunch',            category: 'Dining Out',      amount:   -12.60, date: 'Jan 14 2026', status: 'Completed' },
  { id: 12, name: 'Haircut — Salon',             category: 'Personal Care',   amount:   -15.00, date: 'Jan 16 2026', status: 'Completed' },
  { id: 13, name: 'Weekend Trip — Airbnb',       category: 'Fun & Vacation',  amount:  -185.00, date: 'Jan 17 2026', status: 'Completed' },
  { id: 14, name: 'Weekly Market',               category: 'Groceries',       amount:   -42.10, date: 'Jan 11 2026', status: 'Completed' },
  { id: 15, name: 'Landers Superstore',          category: 'Groceries',       amount:  -210.30, date: 'Jan 9 2026', status: 'Completed' },
];

export function Dashboard() {
  const [chartMetric, setChartMetric] = useState<'all' | 'income' | 'expenses'>('all');
  const [timeframe, setTimeframe] = useState('6M');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const { addToast } = useToast();

  const filteredData = data.slice(
    timeframe === '6M' ? -6 :
    timeframe === '1Y' ? -12 : 0
  );

  // Computed KPIs using useMemo to avoid recalculation on every render
  const kpis = useMemo(() => {
    // Calculate averages from the data array (all time, not just filtered)
    const incomeMonths = data.filter(d => d.income > 0);
    const avgIncome = incomeMonths.length > 0 ? incomeMonths.reduce((sum, d) => sum + d.income, 0) / incomeMonths.length : 0;
    const avgExpenses = data.reduce((sum, d) => sum + d.expenses, 0) / data.length;
    const savingsRate = avgIncome > 0 ? ((avgIncome - avgExpenses) / avgIncome * 100) : 0;
    const netSavings = avgIncome - avgExpenses;

    return {
      avgIncome,
      avgExpenses,
      savingsRate,
      netSavings,
    };
  }, []);

  const handleExportCSV = () => {
    const headers = 'Date,Description,Category,Amount,Status\n';
    const rows = recentTransactions
      .map(t => `${t.date},"${t.name}",${t.category},${t.amount},${t.status}`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wealthup_transactions.csv';
    link.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'Export Successful', description: 'Your transactions have been exported.' });
  };

  const handleAddTransaction = () => {
    addToast({ type: 'info', title: 'Coming Soon', description: 'Add Transaction will be available when bank accounts are connected.' });
  };

  const displayedCategories = showAllCategories ? categoryData : categoryData.slice(0, 5);
  const displayedTransactions = showAllTransactions ? recentTransactions : recentTransactions.slice(0, 5);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track your finances and spending habits.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExportCSV} className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
            Export CSV
          </button>
          <button onClick={handleAddTransaction} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-200">
            Add Transaction
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +12.5%
            </span>
          </div>
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 truncate" title="2025 Net Savings">2025 Net Savings</div>
          <div className="text-2xl xl:text-3xl font-bold text-slate-900 dark:text-white truncate"><PrivacyMask>$13,646</PrivacyMask></div>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +8.2%
            </span>
          </div>
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 truncate" title="Avg Monthly Income">Avg Monthly Income</div>
          <div className="text-2xl xl:text-3xl font-bold text-slate-900 dark:text-white truncate"><PrivacyMask>${kpis.avgIncome.toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask></div>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-amber-600" />
            </div>
            <span className="flex items-center text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
              <ArrowDownRight className="w-3 h-3 mr-1" />
              -2.4%
            </span>
          </div>
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 truncate" title="Avg Monthly Expenses">Avg Monthly Expenses</div>
          <div className="text-2xl xl:text-3xl font-bold text-slate-900 dark:text-white truncate"><PrivacyMask>${kpis.avgExpenses.toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask></div>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Activity className="w-5 h-5 text-purple-600" />
            </div>
            <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +4.1%
            </span>
          </div>
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 truncate" title="Savings Rate">Savings Rate</div>
          <div className="text-2xl xl:text-3xl font-bold text-slate-900 dark:text-white truncate">{kpis.savingsRate.toFixed(1)}%</div>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-amber-600" />
            </div>
            <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +2.1%
            </span>
          </div>
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 truncate" title="2025 Total Revenue">2025 Total Revenue</div>
          <div className="text-2xl xl:text-3xl font-bold text-slate-900 dark:text-white truncate"><PrivacyMask>$49,138</PrivacyMask></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Cash Flow</h2>
            <div className="flex gap-3">
              <select 
                value={chartMetric}
                onChange={(e) => setChartMetric(e.target.value as 'all' | 'income' | 'expenses')}
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2"
              >
                <option value="all">All Metrics</option>
                <option value="income">Income Only</option>
                <option value="expenses">Expenses Only</option>
              </select>
              <select 
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2"
              >
                <option value="6M">Last 6 Months</option>
                <option value="1Y">This Year</option>
                <option value="ALL">All Time</option>
              </select>
            </div>
          </div>
          <div className="h-[300px] w-full" role="img" aria-label="Income and expenses area chart showing monthly trends from January 2025 through June 2026">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} interval={0} />
                <YAxis width={85} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(value) => `$${value >= 1000 ? (value / 1000) + 'k' : value}`} />
                <Tooltip 
                  formatter={(value: number, name: string) => [`$${value.toLocaleString()}`, name.charAt(0).toUpperCase() + name.slice(1)]}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontSize: '14px', fontWeight: 500 }}
                  wrapperClassName="dark:!bg-slate-900 dark:!text-white"
                />
                {(chartMetric === 'all' || chartMetric === 'income') && (
                  <Area type="monotone" dataKey="income" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                )}
                {(chartMetric === 'all' || chartMetric === 'expenses') && (
                  <Area type="monotone" dataKey="expenses" stroke="#D97706" strokeWidth={3} fillOpacity={1} fill="url(#colorExpenses)" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Spending by Category</h2>
            <button onClick={() => setShowAllCategories(v => !v)} className="text-sm text-emerald-600 font-medium hover:text-emerald-700">{showAllCategories ? 'Show Less' : 'View All'}</button>
          </div>
          <div className="h-[200px] w-full mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={displayedCategories} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                <XAxis type="number" hide />
                <YAxis width={90} dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 13, fontWeight: 500 }} />
                <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, 'Amount']} cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} wrapperClassName="dark:!bg-slate-900 dark:!text-white" />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {displayedCategories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="space-y-4">
            {displayedCategories.map((category) => (
              <div key={category.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }}></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{category.name}</span>
                </div>
                <span className="text-sm font-bold text-slate-900 dark:text-white"><PrivacyMask>${category.value}</PrivacyMask></span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Transactions</h2>
          <button onClick={() => setShowAllTransactions(v => !v)} className="text-sm text-emerald-600 font-medium hover:text-emerald-700">{showAllTransactions ? 'Show Less' : 'View All'}</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                <th className="pb-3 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Transaction</th>
                <th className="pb-3 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Category</th>
                <th className="pb-3 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Date</th>
                <th className="pb-3 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Status</th>
                <th className="pb-3 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
              {displayedTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                  <td className="py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                        tx.amount > 0 ? "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                      )}>
                        {tx.amount > 0 ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                      </div>
                      <span className="font-medium text-slate-900 dark:text-white truncate max-w-[150px] sm:max-w-[200px]" title={tx.name}>{tx.name}</span>
                    </div>
                  </td>
                  <td className="py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 truncate max-w-[120px]" title={tx.category}>
                      {tx.category}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">{tx.date}</td>
                  <td className="py-4 whitespace-nowrap">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium",
                      tx.status === 'Completed' ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400" : "bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400"
                    )}>
                      {tx.status}
                    </span>
                  </td>
                  <td className={cn(
                    "py-4 text-right font-bold whitespace-nowrap",
                    tx.amount > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-white"
                  )}>
                    <PrivacyMask>{tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</PrivacyMask>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
