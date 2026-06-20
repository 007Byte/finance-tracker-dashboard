import { useState } from 'react';
import { Card, Button, cn, useToast } from './ui/index.js';
import { PrivacyMask } from './ui/PrivacyMask.js';
import { Plus, MoreHorizontal, AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { BarChart, Bar, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

// Expanded budget data: 12+ categories with monthly and annual budgets
const budgetData = [
  {
    group: 'Housing',
    color: '#3b82f6',
    items: [
      { id: 1, name: 'Rent/Mortgage', budgeted: 1200, spent: 1200, period: 'Monthly' },
      { id: 2, name: 'Property Tax', budgeted: 150, spent: 0, period: 'Annual' },
      { id: 3, name: 'Home Maintenance', budgeted: 200, spent: 85, period: 'Monthly' },
    ]
  },
  {
    group: 'Utilities & Bills',
    color: '#06b6d4',
    items: [
      { id: 4, name: 'Electricity', budgeted: 95, spent: 95, period: 'Monthly' },
      { id: 5, name: 'Internet', budgeted: 28, spent: 28, period: 'Monthly' },
      { id: 6, name: 'Water & Sewage', budgeted: 50, spent: 65, period: 'Monthly' }, // Over budget
      { id: 7, name: 'Phone Bill', budgeted: 40, spent: 40, period: 'Monthly' },
    ]
  },
  {
    group: 'Food & Dining',
    color: '#10b981',
    items: [
      { id: 8, name: 'Groceries', budgeted: 500, spent: 420, period: 'Monthly' },
      { id: 9, name: 'Dining Out', budgeted: 200, spent: 240, period: 'Monthly' }, // Over budget
      { id: 10, name: 'Coffee & Snacks', budgeted: 75, spent: 62, period: 'Monthly' },
    ]
  },
  {
    group: 'Transportation',
    color: '#f59e0b',
    items: [
      { id: 11, name: 'Grab/Taxi', budgeted: 100, spent: 78, period: 'Monthly' },
      { id: 12, name: 'Gas/Fuel', budgeted: 150, spent: 130, period: 'Monthly' },
      { id: 13, name: 'Car Maintenance', budgeted: 100, spent: 42, period: 'Monthly' },
      { id: 14, name: 'Car Insurance', budgeted: 85, spent: 85, period: 'Monthly' },
    ]
  },
  {
    group: 'Health & Wellness',
    color: '#ec4899',
    items: [
      { id: 15, name: 'Health Insurance', budgeted: 85, spent: 85, period: 'Monthly' },
      { id: 16, name: 'Medical/Dental', budgeted: 150, spent: 120, period: 'Monthly' },
      { id: 17, name: 'Pharmacy & Supplements', budgeted: 50, spent: 45, period: 'Monthly' },
      { id: 18, name: 'Fitness Membership', budgeted: 45, spent: 45, period: 'Monthly' },
    ]
  },
  {
    group: 'Entertainment & Personal',
    color: '#8b5cf6',
    items: [
      { id: 19, name: 'Streaming Services', budgeted: 25, spent: 25, period: 'Monthly' },
      { id: 20, name: 'Movies & Hobbies', budgeted: 100, spent: 65, period: 'Monthly' },
      { id: 21, name: 'Personal Care', budgeted: 60, spent: 55, period: 'Monthly' },
      { id: 22, name: 'Shopping', budgeted: 150, spent: 180, period: 'Monthly' }, // Over budget
    ]
  },
  {
    group: 'Education & Development',
    color: '#f97316',
    items: [
      { id: 23, name: 'Online Courses', budgeted: 100, spent: 50, period: 'Monthly' },
      { id: 24, name: 'Books & Learning', budgeted: 50, spent: 35, period: 'Monthly' },
    ]
  },
  {
    group: 'Savings & Investments',
    color: '#06d6a0',
    items: [
      { id: 25, name: 'Emergency Fund', budgeted: 300, spent: 300, period: 'Monthly' },
      { id: 26, name: 'Retirement Fund', budgeted: 400, spent: 400, period: 'Monthly' },
      { id: 27, name: 'Investment Account', budgeted: 200, spent: 200, period: 'Monthly' },
    ]
  },
  {
    group: 'Vacation & Travel',
    color: '#fb923c',
    items: [
      { id: 28, name: 'Flights', budgeted: 200, spent: 150, period: 'Monthly' },
      { id: 29, name: 'Accommodation', budgeted: 300, spent: 250, period: 'Monthly' },
      { id: 30, name: 'Activities & Dining', budgeted: 200, spent: 175, period: 'Monthly' },
    ]
  },
  {
    group: 'Subscriptions',
    color: '#a3e635',
    items: [
      { id: 31, name: 'Music/Video Services', budgeted: 25, spent: 25, period: 'Monthly' },
      { id: 32, name: 'SaaS Tools', budgeted: 50, spent: 45, period: 'Monthly' },
      { id: 33, name: 'News/Magazine', budgeted: 15, spent: 15, period: 'Monthly' },
    ]
  },
  {
    group: 'Gifts & Donations',
    color: '#ec4899',
    items: [
      { id: 34, name: 'Gifts for Others', budgeted: 100, spent: 85, period: 'Monthly' },
      { id: 35, name: 'Charitable Donations', budgeted: 75, spent: 75, period: 'Monthly' },
    ]
  },
  {
    group: 'Miscellaneous',
    color: '#94a3b8',
    items: [
      { id: 36, name: 'Office Supplies', budgeted: 50, spent: 30, period: 'Monthly' },
      { id: 37, name: 'Household Items', budgeted: 80, spent: 95, period: 'Monthly' }, // Over budget
      { id: 38, name: 'Other Expenses', budgeted: 100, spent: 75, period: 'Monthly' },
    ]
  },
];

export function Budgets() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [createFormData, setCreateFormData] = useState({ categoryName: '', budgetedAmount: '', period: 'Monthly' });
  const { addToast } = useToast();

  // Calculate totals
  const totalBudgeted = budgetData.reduce((acc, group) => 
    acc + group.items.reduce((sum, item) => sum + item.budgeted, 0), 0
  );
  
  const totalSpent = budgetData.reduce((acc, group) => 
    acc + group.items.reduce((sum, item) => sum + item.spent, 0), 0
  );

  const totalRemaining = totalBudgeted - totalSpent;
  const overBudgetCount = budgetData.reduce((count, group) =>
    count + group.items.filter(item => item.spent > item.budgeted).length, 0
  );

  // Prepare data for the horizontal bar chart (actual vs budgeted)
  const chartData = budgetData.map(group => {
    const spent = group.items.reduce((sum, item) => sum + item.spent, 0);
    const budgeted = group.items.reduce((sum, item) => sum + item.budgeted, 0);
    const percentSpent = (spent / budgeted) * 100;
    return {
      name: group.group,
      actual: spent,
      budget: budgeted,
      percentSpent,
    };
  }).sort((a, b) => b.actual - a.actual); // Sort by actual spend descending

  // Compute bar color based on spend ratio
  const getBarColor = (percentSpent: number): string => {
    if (percentSpent > 100) return '#DC2626'; // Red: over budget
    if (percentSpent >= 80) return '#D97706'; // Amber: 80-100% of budget
    return '#2563EB'; // Blue: under 80%
  };

  const handleCreateBudget = () => {
    if (!createFormData.categoryName || !createFormData.budgetedAmount) {
      addToast({ type: 'warning', title: 'Missing Fields', description: 'Please fill in all required fields.' });
      return;
    }
    setShowCreateModal(false);
    setCreateFormData({ categoryName: '', budgetedAmount: '', period: 'Monthly' });
    addToast({ type: 'success', title: 'Budget Created', description: 'Your budget has been created successfully.' });
  };

  const handleEditBudget = (itemId: number) => {
    setOpenMenuId(null);
    addToast({ type: 'info', title: 'Edit Budget', description: 'Budget editing coming in next release.' });
  };

  const handleDeleteBudget = (itemId: number) => {
    setOpenMenuId(null);
    addToast({ type: 'warning', title: 'Delete Budget', description: 'Budget deletion coming in next release.' });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Budgets</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your monthly and annual spending limits and track your pacing.</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowCreateModal(true)} variant="primary" icon={<Plus className="w-4 h-4" />}>
            Create Budget
          </Button>
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-slate-900 dark:bg-slate-900 border-none text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <TrendingUp className="w-24 h-24" />
          </div>
          <div className="relative z-10">
            <div className="text-slate-400 text-sm font-medium mb-1">Left to Spend</div>
            <div className="text-3xl font-bold mb-4"><PrivacyMask>${Math.max(0, totalRemaining).toLocaleString('en-US', { minimumFractionDigits: 2 })}</PrivacyMask></div>
            <div className="flex items-center text-sm text-slate-300">
              <span className="text-emerald-400 font-medium mr-2">{Math.round((totalSpent / totalBudgeted) * 100)}%</span> 
              of budget used
            </div>
            <div className="mt-4 w-full bg-slate-800 rounded-full h-1.5">
              <div 
                className="bg-emerald-500 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, (totalSpent / totalBudgeted) * 100)}%` }}
              ></div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Total Budgeted</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white"><PrivacyMask>${totalBudgeted.toLocaleString('en-US', { minimumFractionDigits: 2 })}</PrivacyMask></div>
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Allocated across 12 categories</span>
          </div>
        </Card>

        <Card>
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Total Spent</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white"><PrivacyMask>${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 })}</PrivacyMask></div>
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            <span>{overBudgetCount} categories over budget</span>
          </div>
        </Card>
      </div>

      {/* Spending Breakdown — horizontal bar chart */}
      <Card className="p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white">Budget vs. Actual Spending</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sorted by actual spending. Green = under budget, Amber = 80–100%, Red = over budget.</p>
        </div>
        <div className="p-6 w-full overflow-x-auto">
          <div className="w-full min-h-[400px]" role="img" aria-label="Budget vs. actual spending by category, displayed as grouped horizontal bars">
            <ResponsiveContainer width="100%" height={Math.max(400, chartData.length * 40)}>
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-700"
                  vertical={false}
                />
                <XAxis
                  type="number"
                  stroke="currentColor"
                  className="text-slate-500 dark:text-slate-400 text-xs"
                  tickFormatter={(value: number) => `$${(value / 1000).toFixed(0)}k`}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={145}
                  stroke="currentColor"
                  className="text-slate-700 dark:text-slate-300 text-xs"
                  tick={{ fill: 'currentColor' }}
                />
                <Tooltip
                  formatter={(value: number) => `$${value.toLocaleString()}`}
                  labelFormatter={(label: string) => label}
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    backgroundColor: 'rgb(15, 23, 42)',
                    color: 'rgb(226, 232, 240)'
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '16px' }} />
                {/* Actual spending bars - color-coded by budget status */}
                <Bar
                  dataKey="actual"
                  fill="#2563EB"
                  name="Actual Spent"
                  radius={[0, 8, 8, 0]}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-actual-${index}`}
                      fill={getBarColor(entry.percentSpent)}
                    />
                  ))}
                </Bar>
                {/* Budget bars - semi-transparent */}
                <Bar
                  dataKey="budget"
                  fill="#9CA3AF"
                  name="Budget"
                  radius={[0, 8, 8, 0]}
                  opacity={0.4}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary legend below chart */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: '#2563EB' }}></div>
              <span className="text-slate-600 dark:text-slate-400">Under 80% of budget</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: '#D97706' }}></div>
              <span className="text-slate-600 dark:text-slate-400">80–100% of budget</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: '#DC2626' }}></div>
              <span className="text-slate-600 dark:text-slate-400">Over budget</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Detailed Budget List — full width */}
      <div className="space-y-6">
        {budgetData.map((group) => {
          const groupBudgeted = group.items.reduce((sum, item) => sum + item.budgeted, 0);
          const groupSpent = group.items.reduce((sum, item) => sum + item.spent, 0);

          return (
            <Card key={group.group} className="p-0 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: group.color }}></div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{group.group}</h3>
                </div>
                <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  <PrivacyMask>${groupSpent.toLocaleString()} / ${groupBudgeted.toLocaleString()}</PrivacyMask>
                </div>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {group.items.map((item) => {
                  const percentSpent = (item.spent / item.budgeted) * 100;
                  const isOverBudget = item.spent > item.budgeted;
                  const remaining = item.budgeted - item.spent;

                  let progressColor = "bg-emerald-500";
                  if (isOverBudget) progressColor = "bg-red-500";
                  else if (percentSpent > 85) progressColor = "bg-amber-500";

                  return (
                    <div key={item.id} className="p-6 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors relative">
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex flex-col">
                          <div className="font-medium text-slate-900 dark:text-white">{item.name}</div>
                          {item.period && <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.period}</div>}
                        </div>
                        <div className="flex items-center gap-6 text-sm">
                          <div className="text-right hidden sm:block">
                            <div className="text-slate-500 dark:text-slate-400 text-xs mb-0.5">Budgeted</div>
                            <div className="font-medium text-slate-900 dark:text-white"><PrivacyMask>${item.budgeted.toLocaleString()}</PrivacyMask></div>
                          </div>
                          <div className="text-right hidden sm:block">
                            <div className="text-slate-500 dark:text-slate-400 text-xs mb-0.5">Spent</div>
                            <div className="font-medium text-slate-900 dark:text-white"><PrivacyMask>${item.spent.toLocaleString()}</PrivacyMask></div>
                          </div>
                          <div className="text-right w-20">
                            <div className="text-slate-500 dark:text-slate-400 text-xs mb-0.5">Available</div>
                            <div className={cn(
                              "font-bold",
                              isOverBudget ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"
                            )}>
                              {isOverBudget ? '-' : ''}<PrivacyMask>${Math.abs(remaining).toLocaleString()}</PrivacyMask>
                            </div>
                          </div>
                          <div className="relative">
                            <button
                              onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                              aria-label={`Options for ${item.name} budget`}
                            >
                              <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
                            </button>
                            {openMenuId === item.id && (
                              <div className="absolute right-0 top-full mt-1 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 py-1 z-20 w-36">
                                <button
                                  onClick={() => handleEditBudget(item.id)}
                                  className="w-full text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  Edit Budget
                                </button>
                                <button
                                  onClick={() => handleDeleteBudget(item.id)}
                                  className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                                >
                                  Delete Budget
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="relative w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden" role="progressbar" aria-valuenow={Math.round(percentSpent)} aria-valuemin={0} aria-valuemax={100} aria-label={`${item.name} budget: ${Math.round(percentSpent)}% spent`}>
                        <div
                          className={cn("absolute top-0 left-0 h-full rounded-full transition-all duration-500", progressColor)}
                          style={{ width: `${Math.min(100, percentSpent)}%` }}
                        ></div>
                      </div>
                      {isOverBudget && (
                        <div className="mt-2 text-xs text-red-500 flex items-center gap-1" role="alert">
                          <AlertCircle className="w-3 h-3" aria-hidden="true" />
                          Over budget by <PrivacyMask>${Math.abs(remaining).toLocaleString()}</PrivacyMask>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Create Budget Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowCreateModal(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Create New Budget</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category Name</label>
                <input 
                  type="text" 
                  placeholder="e.g., Dining Out" 
                  value={createFormData.categoryName}
                  onChange={e => setCreateFormData({...createFormData, categoryName: e.target.value})}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Monthly Budget</label>
                <input 
                  type="number" 
                  placeholder="0.00" 
                  value={createFormData.budgetedAmount}
                  onChange={e => setCreateFormData({...createFormData, budgetedAmount: e.target.value})}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Period</label>
                <select 
                  value={createFormData.period}
                  onChange={e => setCreateFormData({...createFormData, period: e.target.value})}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none">
                  <option>Monthly</option>
                  <option>Annual</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowCreateModal(false)} className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Cancel</button>
              <button onClick={handleCreateBudget} className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
