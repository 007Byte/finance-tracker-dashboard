import { useState } from 'react';
import { Card, Button, cn } from './ui/index.js';
import { PrivacyMask } from './ui/PrivacyMask.js';
import { useToast } from './ui/Toast.js';
import { Plus, Target, Home, Car, Plane, Shield, CheckCircle2, AlertCircle, TrendingUp, Calendar, MoreHorizontal, X } from 'lucide-react';

/**
 * Calculate months until goal is reached given target, current, monthly contribution, and optional annual return
 */
function calcMonthsToGoal(target: number, current: number, monthly: number, annualReturn = 0): number {
  const remaining = target - current;
  if (remaining <= 0) return 0;
  if (monthly <= 0) return Infinity;
  if (annualReturn <= 0) {
    return Math.ceil(remaining / monthly);
  }
  const r = annualReturn / 100 / 12;
  const val = 1 - (remaining * r) / monthly;
  if (val <= 0) return Infinity; // payment too small to ever reach goal
  return Math.ceil(-Math.log(val) / Math.log(1 + r));
}

/**
 * Convert months to a projected completion date string
 */
function monthsToDateStr(months: number): string {
  if (!isFinite(months) || months > 600) return 'Goal unreachable at this rate';
  const d = new Date();
  d.setMonth(d.getMonth() + Math.ceil(months));
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

interface Goal {
  id: number;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  category: string;
  target: number;
  current: number;
  date: string;
  status: 'On Track' | 'Behind' | 'Completed';
  color: 'emerald' | 'blue' | 'amber' | 'purple';
  monthlyContribution: number;
}

const goalsData: Goal[] = [
  { 
    id: 1, 
    name: 'Emergency Fund', 
    icon: Shield, 
    category: 'Safety', 
    target: 20000, 
    current: 15500, 
    date: '2024-12-31', 
    status: 'On Track', 
    color: 'emerald',
    monthlyContribution: 500
  },
  { 
    id: 2, 
    name: 'House Down Payment', 
    icon: Home, 
    category: 'Housing', 
    target: 80000, 
    current: 32000, 
    date: '2026-06-01', 
    status: 'Behind', 
    color: 'blue',
    monthlyContribution: 1200
  },
  { 
    id: 3, 
    name: 'Japan Vacation', 
    icon: Plane, 
    category: 'Travel', 
    target: 8000, 
    current: 2400, 
    date: '2025-04-01', 
    status: 'On Track', 
    color: 'amber',
    monthlyContribution: 400
  },
  { 
    id: 4, 
    name: 'New Car', 
    icon: Car, 
    category: 'Vehicle', 
    target: 35000, 
    current: 35000, 
    date: '2023-11-15', 
    status: 'Completed', 
    color: 'purple',
    monthlyContribution: 0
  },
];

const colorMap: Record<string, { bg: string, text: string, bar: string, lightBg: string }> = {
  emerald: { bg: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500', lightBg: 'bg-emerald-100 dark:bg-emerald-500/20' },
  blue: { bg: 'bg-blue-500', text: 'text-blue-600 dark:text-blue-400', bar: 'bg-blue-500', lightBg: 'bg-blue-100 dark:bg-blue-500/20' },
  amber: { bg: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400', bar: 'bg-amber-500', lightBg: 'bg-amber-100 dark:bg-amber-500/20' },
  purple: { bg: 'bg-purple-500', text: 'text-purple-600 dark:text-purple-400', bar: 'bg-purple-500', lightBg: 'bg-purple-100 dark:bg-purple-500/20' },
};

const GOAL_CATEGORIES = ['Emergency Fund', 'Vacation', 'Home Down Payment', 'Education', 'Retirement', 'Other'];

export function Goals() {
  const { addToast } = useToast();
  const [showCreateGoal, setShowCreateGoal] = useState(false);
  const [openGoalMenu, setOpenGoalMenu] = useState<number | null>(null);
  const [createFormData, setCreateFormData] = useState({
    name: '',
    targetAmount: '',
    targetDate: '',
    category: 'Retirement',
  });

  const totalTarget = goalsData.reduce((sum, goal) => sum + goal.target, 0);
  const totalSaved = goalsData.reduce((sum, goal) => sum + goal.current, 0);
  const overallProgress = (totalSaved / totalTarget) * 100;
  
  const completedGoals = goalsData.filter(g => g.status === 'Completed').length;
  const onTrackGoals = goalsData.filter(g => g.status === 'On Track').length;

  const handleCreateGoal = () => {
    if (!createFormData.name || !createFormData.targetAmount || !createFormData.targetDate) {
      addToast({ type: 'warning', title: 'Missing Fields', description: 'Please fill in all required fields.' });
      return;
    }

    addToast({
      type: 'success',
      title: 'Goal Created',
      description: `Your new financial goal "${createFormData.name}" has been added.`,
    });
    setShowCreateGoal(false);
    setCreateFormData({ name: '', targetAmount: '', targetDate: '', category: 'Retirement' });
  };

  const handleGoalMenuAction = (goalId: number, action: string) => {
    const goal = goalsData.find(g => g.id === goalId);
    if (!goal) return;

    const messages: Record<string, string> = {
      edit: `Edit goal for "${goal.name}" will be available soon.`,
      pause: `Goal "${goal.name}" has been paused.`,
      delete: `Goal "${goal.name}" has been deleted.`,
    };

    addToast({
      type: 'info',
      title: action.charAt(0).toUpperCase() + action.slice(1),
      description: messages[action] || 'Action completed.',
    });
    setOpenGoalMenu(null);
  };

  const handleAddFunds = (goalName: string) => {
    addToast({
      type: 'info',
      title: 'Add Funds',
      description: 'Fund transfers will be available when bank accounts are connected via Plaid.',
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Financial Goals</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track your progress towards your biggest financial milestones.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={() => setShowCreateGoal(true)}>
            Create Goal
          </Button>
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-slate-900 dark:bg-slate-900 border-none text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Target className="w-24 h-24" />
          </div>
          <div className="relative z-10">
            <div className="text-slate-400 text-sm font-medium mb-1">Total Saved</div>
            <div className="text-3xl font-bold mb-4"><PrivacyMask>${totalSaved.toLocaleString()}</PrivacyMask></div>
            <div className="flex items-center text-sm text-slate-300">
              <span className="text-emerald-400 font-medium mr-2">{Math.round(overallProgress)}%</span> 
              of overall target (<PrivacyMask>${totalTarget.toLocaleString()}</PrivacyMask>)
            </div>
            <div className="mt-4 w-full bg-slate-800 rounded-full h-1.5">
              <div 
                className="bg-emerald-500 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, overallProgress)}%` }}
              ></div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Goals Completed</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{completedGoals}</div>
          <div className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Keep up the great work!
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-500/20 rounded-full flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">On Track</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">{onTrackGoals} <span className="text-lg text-slate-500 font-normal">/ {goalsData.length - completedGoals}</span></div>
          <div className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Active goals on schedule
          </div>
        </Card>
      </div>

      {/* Goals Grid */}
      <h2 className="sr-only">Your Goals</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goalsData.map((goal) => {
          const Icon = goal.icon;
          const progress = (goal.current / goal.target) * 100;
          const colors = colorMap[goal.color];
          const isCompleted = goal.status === 'Completed';

          return (
            <Card key={goal.id} className="flex flex-col relative">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", colors.lightBg)}>
                    <Icon className={cn("w-6 h-6", colors.text)} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg">{goal.name}</h3>
                    <span className="text-sm text-slate-500 dark:text-slate-400">{goal.category}</span>
                  </div>
                </div>
                <div className="relative">
                  <button 
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1" 
                    aria-label={`Options for ${goal.name}`}
                    onClick={() => setOpenGoalMenu(openGoalMenu === goal.id ? null : goal.id)}
                  >
                    <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
                  </button>
                  
                  {/* Dropdown Menu */}
                  {openGoalMenu === goal.id && (
                    <div className="absolute right-0 top-8 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-10 min-w-max">
                      <button
                        onClick={() => handleGoalMenuAction(goal.id, 'edit')}
                        className="block w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 first:rounded-t-lg"
                      >
                        Edit Goal
                      </button>
                      <button
                        onClick={() => handleGoalMenuAction(goal.id, 'pause')}
                        className="block w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                      >
                        Pause Goal
                      </button>
                      <button
                        onClick={() => handleGoalMenuAction(goal.id, 'delete')}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 last:rounded-b-lg"
                      >
                        Delete Goal
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-2 flex justify-between items-end">
                <div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">
                    <PrivacyMask>${goal.current.toLocaleString()}</PrivacyMask>
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    of <PrivacyMask>${goal.target.toLocaleString()}</PrivacyMask>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-slate-900 dark:text-white">
                    {Math.round(progress)}%
                  </div>
                </div>
              </div>

              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 mb-6" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label={`${goal.name} progress: ${Math.round(progress)}%`}>
                <div
                  className={cn("h-2.5 rounded-full transition-all duration-500", colors.bar)}
                  style={{ width: `${Math.min(100, progress)}%` }}
                ></div>
              </div>

              {/* Projected completion */}
              {goal.monthlyContribution > 0 && goal.target > goal.current && (() => {
                const monthsNoReturn = calcMonthsToGoal(goal.target, goal.current, goal.monthlyContribution, 0);
                const monthsWith5pct = calcMonthsToGoal(goal.target, goal.current, goal.monthlyContribution, 5);
                const monthsWith7pct = calcMonthsToGoal(goal.target, goal.current, goal.monthlyContribution, 7);
                return (
                  <div className="mt-4 mb-6 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Projected Completion</p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="text-center">
                        <p className="text-slate-400 dark:text-slate-500 mb-0.5">No return</p>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{monthsToDateStr(monthsNoReturn)}</p>
                      </div>
                      <div className="text-center border-x border-slate-200 dark:border-slate-700">
                        <p className="text-emerald-600 dark:text-emerald-400 mb-0.5">At 5% / yr</p>
                        <p className="font-bold text-emerald-700 dark:text-emerald-300">{monthsToDateStr(monthsWith5pct)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-blue-600 dark:text-blue-400 mb-0.5">At 7% / yr</p>
                        <p className="font-bold text-blue-700 dark:text-blue-300">{monthsToDateStr(monthsWith7pct)}</p>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">Assumes consistent monthly contribution of ${goal.monthlyContribution.toLocaleString()}. Returns are not guaranteed.</p>
                  </div>
                );
              })()}

              <div className="mt-auto grid grid-cols-2 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Target Date
                  </div>
                  <div className="font-medium text-slate-900 dark:text-white text-sm">
                    {new Date(goal.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" /> Monthly
                  </div>
                  <div className="font-medium text-slate-900 dark:text-white text-sm">
                    {isCompleted ? '-' : `$${goal.monthlyContribution}/mo`}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className={cn(
                  "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium",
                  goal.status === 'Completed' ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" :
                  goal.status === 'On Track' ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400" :
                  "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
                )}>
                  {goal.status === 'Behind' && <AlertCircle className="w-3 h-3 mr-1" />}
                  {goal.status === 'Completed' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                  {goal.status}
                </span>
                
                {!isCompleted && (
                  <button 
                    onClick={() => handleAddFunds(goal.name)}
                    className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                  >
                    Add Funds
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Create Goal Modal */}
      {showCreateGoal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create New Goal</h2>
              <button
                onClick={() => setShowCreateGoal(false)}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Goal Name *
                </label>
                <input
                  type="text"
                  value={createFormData.name}
                  onChange={(e) => setCreateFormData({ ...createFormData, name: e.target.value })}
                  placeholder="e.g., Home Down Payment"
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Target Amount ($) *
                </label>
                <input
                  type="number"
                  value={createFormData.targetAmount}
                  onChange={(e) => setCreateFormData({ ...createFormData, targetAmount: e.target.value })}
                  placeholder="50000"
                  min="0"
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Target Date *
                </label>
                <input
                  type="date"
                  value={createFormData.targetDate}
                  onChange={(e) => setCreateFormData({ ...createFormData, targetDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Category
                </label>
                <select
                  value={createFormData.category}
                  onChange={(e) => setCreateFormData({ ...createFormData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {GOAL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowCreateGoal(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateGoal}
                className="flex-1 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors font-medium"
              >
                Create Goal
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
