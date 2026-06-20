/**
 * src/components/gamification/DailyChallenge.tsx
 * 3 rotating daily challenges with difficulty levels and streak counter.
 * Challenges rotate based on a date-seeded index — same 3 per day globally.
 */

import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Flame, CheckCircle2, Circle, Zap, Calendar } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import type { DailyChallengeDefinition, DailyChallengeDifficulty } from '../../types/index.js';
import { getStreakMultiplier } from '../../utils/xpEngine.js';

// ─── Challenge Bank ────────────────────────────────────────────────────────────

const CHALLENGE_BANK: DailyChallengeDefinition[] = [
  { id: 'review-emergency-fund',   text: 'Review your emergency fund balance and note how many months it covers.',       difficulty: 'easy',   xp: 10, category: 'Savings' },
  { id: 'check-one-budget',        text: 'Check your spending in one budget category vs. your actual spending this month.', difficulty: 'easy',   xp: 10, category: 'Budgets' },
  { id: 'read-score',              text: 'Open your Wealth Score and read the breakdown to identify your lowest category.', difficulty: 'easy',   xp: 10, category: 'Wealth Score' },
  { id: 'check-unmaxed-vehicle',   text: 'Find one tax vehicle you haven\'t maxed and calculate how much room is left.',  difficulty: 'easy',   xp: 10, category: 'Tax' },
  { id: 'pillar-check',            text: 'Review all your income pillars and confirm the amounts are still accurate.',    difficulty: 'easy',   xp: 10, category: 'Income' },
  { id: 'review-crypto',           text: 'Check your crypto portfolio performance and 24h changes.',                      difficulty: 'easy',   xp: 10, category: 'Crypto' },
  { id: 'update-goal',             text: 'Update the current amount on one of your active goals.',                        difficulty: 'easy',   xp: 10, category: 'Goals' },
  { id: 'log-one-expense',         text: 'Log one expense you forgot to categorize this week.',                           difficulty: 'easy',   xp: 10, category: 'Transactions' },
  { id: 'beneficiary-check',       text: 'Check if any beneficiary designations are overdue for review.',                 difficulty: 'medium', xp: 25, category: 'Tax' },
  { id: 'add-transaction-note',    text: 'Add a note to a recent transaction to explain a large purchase.',               difficulty: 'medium', xp: 25, category: 'Transactions' },
  { id: 'review-wealth-score',     text: 'Identify one specific action to improve your lowest Wealth Score category.',    difficulty: 'medium', xp: 25, category: 'Wealth Score' },
  { id: 'passive-income-goal',     text: 'Calculate what % of your expenses are currently covered by passive income.',   difficulty: 'medium', xp: 25, category: 'Income' },
  { id: 'tax-calendar-review',     text: 'Check the Tax Calendar and identify any upcoming deadlines this month.',        difficulty: 'medium', xp: 25, category: 'Tax' },
  { id: 'savings-rate-calc',       text: 'Calculate your savings rate for last month: (income - expenses) / income.',     difficulty: 'medium', xp: 25, category: 'Savings' },
  { id: 'crypto-cost-basis',       text: 'Review your unrealized gains in the Cost Basis Tracker.',                       difficulty: 'medium', xp: 25, category: 'Crypto' },
  { id: 'goal-deadline-check',     text: 'Check if any goals are off track for their target date and adjust the plan.',  difficulty: 'hard',   xp: 40, category: 'Goals' },
  { id: 'year-end-checklist',      text: 'Complete at least 3 new items on the Year-End Optimizer checklist.',            difficulty: 'hard',   xp: 40, category: 'Tax' },
  { id: 'net-worth-calc',          text: 'Manually calculate your current net worth across all accounts.',                difficulty: 'hard',   xp: 40, category: 'Wealth' },
  { id: 'crypto-harvest',          text: 'Review your crypto positions for any tax-loss harvesting opportunities.',       difficulty: 'hard',   xp: 40, category: 'Crypto' },
  { id: 'entity-review',           text: 'Complete the Entity Advisor questionnaire to check your optimal business structure.', difficulty: 'hard', xp: 40, category: 'Tax' },
];

const DIFFICULTY_STYLES: Record<DailyChallengeDifficulty, { label: string; color: string; bg: string; xpColor: string }> = {
  easy:   { label: 'Easy',   color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/30', xpColor: 'text-emerald-600' },
  medium: { label: 'Medium', color: 'text-amber-700 dark:text-amber-400',    bg: 'bg-amber-100 dark:bg-amber-900/30',     xpColor: 'text-amber-600'   },
  hard:   { label: 'Hard',   color: 'text-red-700 dark:text-red-400',        bg: 'bg-red-100 dark:bg-red-900/30',         xpColor: 'text-red-600'     },
};

/** Get today's 3 challenges based on a date seed. */
function getDailyChallenges(): DailyChallengeDefinition[] {
  const today = new Date();
  const seed  = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();

  // Deterministic Fisher-Yates shuffle based on seed
  const shuffled = [...CHALLENGE_BANK];
  let s = seed;
  for (let i = shuffled.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    const j = Math.abs(s) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Pick one from each difficulty
  const easy   = shuffled.find((c) => c.difficulty === 'easy')!;
  const medium = shuffled.find((c) => c.difficulty === 'medium')!;
  const hard   = shuffled.find((c) => c.difficulty === 'hard')!;
  return [easy, medium, hard];
}

// ─── Component ────────────────────────────────────────────────────────────────

interface DailyChallengeProps {
  completedIds: string[];
  streakDays: number;
  onComplete: (challengeId: string) => void;
  className?: string;
}

export function DailyChallenge({ completedIds, streakDays, onComplete, className }: DailyChallengeProps) {
  const challenges = getDailyChallenges();
  const multiplier = getStreakMultiplier(streakDays);
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  // Memoize completedIds as a Set for O(1) lookups and completed count calculation
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const completedToday = useMemo(
    () => challenges.filter((c) => completedSet.has(c.id)).length,
    [challenges, completedSet]
  );

  return (
    <Card className={cn('p-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-indigo-500" />
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">Daily Challenges</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{today}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Streak */}
          <div className="flex items-center gap-1 px-2.5 py-1.5 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-bold text-orange-700 dark:text-orange-400">
              {streakDays}d
            </span>
          </div>
          {multiplier > 1 && (
            <div className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                {multiplier}× XP
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span>{completedToday} / {challenges.length} completed today</span>
          <span>{Math.round((completedToday / challenges.length) * 100)}%</span>
        </div>
        <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
            animate={{ width: `${(completedToday / challenges.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Challenges */}
      <div className="space-y-3">
        {challenges.map((challenge) => {
          const done   = completedSet.has(challenge.id);
          const styles = DIFFICULTY_STYLES[challenge.difficulty];
          const xpActual = Math.round(challenge.xp * multiplier);

          return (
            <motion.div
              key={challenge.id}
              className={cn(
                'flex items-start gap-3 p-4 rounded-2xl border-2 transition-all',
                done
                  ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                  : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
              )}
              layout
            >
              {/* Checkbox */}
              <button
                onClick={() => !done && onComplete(challenge.id)}
                disabled={done}
                className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110 disabled:cursor-default"
                aria-label={done ? `${challenge.text} — completed` : `Complete: ${challenge.text}`}
              >
                {done
                  ? <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  : <Circle className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                }
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className={cn('text-sm font-medium leading-snug', done ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200')}>
                  {challenge.text}
                </p>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', styles.bg, styles.color)}>
                    {styles.label}
                  </span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{challenge.category}</span>
                </div>
              </div>

              {/* XP reward */}
              <div className={cn('flex-shrink-0 text-right', done ? 'text-slate-400' : styles.xpColor)}>
                <div className="flex items-center gap-0.5">
                  <Zap className="w-3 h-3" />
                  <span className="text-sm font-bold">+{xpActual}</span>
                </div>
                <span className="text-[10px] text-slate-400">XP</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Streak milestone note */}
      {streakDays > 0 && streakDays < 7 && (
        <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-4">
          🔥 {7 - streakDays} more day{7 - streakDays !== 1 ? 's' : ''} for <strong>2× XP boost</strong>
        </p>
      )}
      {streakDays >= 7 && streakDays < 30 && (
        <p className="text-xs text-center text-amber-600 dark:text-amber-400 mt-4 font-medium">
          ⚡ 2× XP active! {30 - streakDays} more days for <strong>3× XP</strong>
        </p>
      )}
      {streakDays >= 30 && (
        <p className="text-xs text-center text-amber-600 dark:text-amber-400 mt-4 font-bold">
          🚀 3× XP MEGA-STREAK active! Keep it up!
        </p>
      )}
    </Card>
  );
}
