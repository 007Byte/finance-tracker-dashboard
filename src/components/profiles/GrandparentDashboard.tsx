/**
 * src/components/profiles/GrandparentDashboard.tsx
 * Clean, high-contrast, large-text view for grandparent profiles.
 * Read-only view of grandchildren's progress + contribution panel.
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, TrendingUp, Gift, BookOpen, GraduationCap, Type } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { useProfile } from '../../context/ProfileContext.js';
import { PrivacyAmount } from '../ui/PrivacyMask.js';
import type { Profile } from '../../types/index.js';

const MOCK_GRANDCHILDREN: Array<{
  name: string;
  avatar: string;
  age: number;
  savingsGoal: number;
  currentSavings: number;
  score: number;
  has529: boolean;
}> = [
  { name: 'Little Leo',   avatar: '🦁', age: 10, savingsGoal: 500, currentSavings: 280, score: 340, has529: true },
  { name: 'Sweet Sofia',  avatar: '🌸', age: 7,  savingsGoal: 200, currentSavings: 85,  score: 180, has529: false },
];

const MOCK_LEGACY_GOAL = {
  target: 500_000,
  current: 312_400,
};

export function GrandparentDashboard() {
  const { activeProfile } = useProfile();
  const [largeText, setLargeText] = useState(false);
  const [contributingTo, setContributingTo] = useState<string | null>(null);
  const [amount, setAmount] = useState('');

  const textSize = largeText ? 'text-lg' : 'text-sm';
  const headingSize = largeText ? 'text-3xl' : 'text-2xl';
  const subSize = largeText ? 'text-base' : 'text-sm';
  const legacyPct = Math.round((MOCK_LEGACY_GOAL.current / MOCK_LEGACY_GOAL.target) * 100);

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className={cn('font-bold text-slate-900 dark:text-white', headingSize)}>
            Welcome, {activeProfile?.display_name ?? 'Family Elder'} 👴
          </h1>
          <p className={cn('text-slate-500 dark:text-slate-400 mt-1', subSize)}>
            Watching your family's wealth grow — one generation at a time.
          </p>
        </div>
        <button
          onClick={() => setLargeText((v) => !v)}
          title="Toggle large text"
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all',
            largeText
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400'
              : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300'
          )}
        >
          <Type className="w-4 h-4" />
          <span className="text-xs font-medium">{largeText ? 'Normal' : 'Large'} text</span>
        </button>
      </div>

      {/* Grandchildren Progress */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Heart className="w-5 h-5 text-pink-500" />
          <h2 className={cn('font-bold text-slate-800 dark:text-white', largeText ? 'text-xl' : 'text-lg')}>
            The Grandkids
          </h2>
        </div>

        <div className="space-y-4">
          {MOCK_GRANDCHILDREN.map((child) => {
            const pct = Math.round((child.currentSavings / child.savingsGoal) * 100);
            const stars = child.score >= 500 ? 5 : child.score >= 350 ? 4 : child.score >= 200 ? 3 : 2;

            return (
              <Card key={child.name} className="hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 flex items-center justify-center text-3xl flex-shrink-0">
                    {child.avatar}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <p className={cn('font-bold text-slate-900 dark:text-white', largeText ? 'text-lg' : 'text-base')}>
                          {child.name}
                        </p>
                        <p className={cn('text-slate-400', textSize)}>Age {child.age}</p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1,2,3,4,5].map((s) => (
                          <span key={s} className={`text-lg ${s <= stars ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700'}`}>★</span>
                        ))}
                      </div>
                    </div>

                    {/* Savings bar */}
                    <div className="mt-3">
                      <div className="flex justify-between mb-1">
                        <span className={cn('text-slate-500', textSize)}>Savings goal</span>
                        <span className={cn('font-semibold text-slate-700 dark:text-slate-300', textSize)}>
                          <PrivacyAmount value={child.currentSavings} /> / <PrivacyAmount value={child.savingsGoal} />
                        </span>
                      </div>
                      <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                        />
                      </div>
                    </div>

                    {/* 529 badge */}
                    {child.has529 && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <GraduationCap className="w-4 h-4 text-blue-500" />
                        <span className={cn('text-blue-600 dark:text-blue-400 font-medium', textSize)}>
                          529 College Fund active
                        </span>
                      </div>
                    )}

                    {/* Contribute button */}
                    <button
                      onClick={() => setContributingTo(child.name)}
                      className="mt-3 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                    >
                      <Gift className="w-4 h-4" />
                      <span className={textSize}>Contribute a gift</span>
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Legacy Goal Tracker */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-indigo-500" />
          <h2 className={cn('font-bold text-slate-800 dark:text-white', largeText ? 'text-xl' : 'text-lg')}>
            My Legacy Goal
          </h2>
        </div>
        <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20 border-indigo-100 dark:border-indigo-900/30">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className={cn('font-bold text-slate-800 dark:text-white', largeText ? 'text-2xl' : 'text-xl')}>
                <PrivacyAmount value={MOCK_LEGACY_GOAL.current} />
              </p>
              <p className={cn('text-slate-500', textSize)}>
                of <PrivacyAmount value={MOCK_LEGACY_GOAL.target} /> legacy goal
              </p>
            </div>
            <div className="text-right">
              <p className={cn('font-bold text-indigo-600 dark:text-indigo-400', largeText ? 'text-3xl' : 'text-2xl')}>
                {legacyPct}%
              </p>
              <p className={cn('text-slate-400', textSize)}>on track</p>
            </div>
          </div>
          <div className="w-full h-4 bg-white/60 dark:bg-slate-800/60 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${legacyPct}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
            />
          </div>
          <p className={cn('text-center text-slate-500 mt-2', textSize)}>
            Projected to reach goal in <strong className="text-indigo-600">8 years</strong> at current rate
          </p>
        </Card>
      </section>

      {/* Contribution prompt */}
      {contributingTo && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <Card className="w-full max-w-sm">
            <h3 className={cn('font-bold text-slate-900 dark:text-white mb-4', largeText ? 'text-xl' : 'text-lg')}>
              Gift to {contributingTo}
            </h3>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount ($)"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setContributingTo(null)}
                className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium py-3 rounded-2xl"
              >
                Cancel
              </button>
              <button
                onClick={() => { alert(`Gift of $${amount} to ${contributingTo} recorded! 🎁`); setContributingTo(null); setAmount(''); }}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 rounded-2xl transition-colors"
              >
                Send Gift 🎁
              </button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Learn More */}
      <Card className="bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-amber-600 flex-shrink-0" />
          <div>
            <p className={cn('font-semibold text-slate-800 dark:text-white', textSize)}>
              New here? Learn how to maximize your legacy.
            </p>
            <p className={cn('text-slate-500 mt-0.5', largeText ? 'text-sm' : 'text-xs')}>
              Check out the Investment Intelligence tab for top strategies at your wealth tier.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
