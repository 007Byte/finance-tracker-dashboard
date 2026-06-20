/**
 * src/components/profiles/JuniorDashboard.tsx
 * Age-appropriate, colorful dashboard for child profiles (Junior role).
 * Distinct from the adult UI — simpler, more playful, star-rating score.
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { Star, PiggyBank, Trophy, CheckCircle, Circle, Coins, Zap } from 'lucide-react';
import { useProfile } from '../../context/ProfileContext.js';

// Star rating based on wealth score (0-850 → 1-5 stars)
function getStarRating(score: number): number {
  if (score >= 680) return 5;
  if (score >= 510) return 4;
  if (score >= 340) return 3;
  if (score >= 170) return 2;
  return 1;
}

interface Chore {
  id: number;
  label: string;
  reward: number;
  done: boolean;
}

const MOCK_CHORES: Chore[] = [
  { id: 1, label: 'Make my bed', reward: 1, done: true },
  { id: 2, label: 'Do homework', reward: 2, done: true },
  { id: 3, label: 'Clean my room', reward: 3, done: false },
  { id: 4, label: 'Help with dishes', reward: 2, done: false },
  { id: 5, label: 'Walk the dog', reward: 2, done: false },
];

export function JuniorDashboard() {
  const { activeProfile } = useProfile();
  const [chores, setChores] = useState<Chore[]>(MOCK_CHORES);

  const profile = activeProfile;
  const stars = getStarRating(profile?.wealth_score ?? 0);
  const savingsGoal = 150;
  const savingsCurrent = 42;
  const savingsPct = Math.round((savingsCurrent / savingsGoal) * 100);
  const wealthCoins = 240;
  const completedChores = chores.filter((c) => c.done).length;
  const totalReward = chores.filter((c) => c.done).reduce((s, c) => s + c.reward, 0);

  function toggleChore(id: number) {
    setChores((prev) =>
      prev.map((c) => (c.id === id ? { ...c, done: !c.done } : c))
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-amber-50 dark:from-purple-950/20 dark:via-pink-950/20 dark:to-amber-950/20 p-6">
      {/* Header */}
      <div className="max-w-lg mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-400 to-pink-500 text-4xl mb-3 shadow-lg shadow-purple-300">
            {profile?.avatar_character || '🦁'}
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Hey, {profile?.display_name ?? 'Explorer'}! 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">You're doing amazing! Keep it up!</p>
        </motion.div>

        {/* Wealth Score — Star Rating */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-4 shadow-sm border border-purple-100 dark:border-purple-900/30 text-center"
        >
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">My Wealth Score ✨</p>
          <div className="flex items-center justify-center gap-1 mb-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <motion.div
                key={s}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2 + s * 0.08 }}
              >
                <Star
                  className={`w-8 h-8 ${s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700'}`}
                />
              </motion.div>
            ))}
          </div>
          <p className="text-3xl font-bold text-slate-800 dark:text-white">{Math.round(profile?.wealth_score ?? 0)}</p>
          <p className="text-xs text-purple-500 font-medium mt-1">
            {stars >= 5 ? '🏆 Legend! Keep going!' :
             stars >= 4 ? '🌟 Superstar saver!' :
             stars >= 3 ? '⭐ Great progress!' :
             stars >= 2 ? '🌱 Growing strong!' : '🚀 Just getting started!'}
          </p>
        </motion.div>

        {/* WealthCoins + Level */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-gradient-to-br from-amber-400 to-orange-400 rounded-3xl p-4 text-white shadow-sm"
          >
            <Coins className="w-6 h-6 mb-2 text-amber-100" />
            <p className="text-2xl font-bold">{wealthCoins}</p>
            <p className="text-xs text-amber-100 font-medium">WealthCoins 💰</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl p-4 text-white shadow-sm"
          >
            <Zap className="w-6 h-6 mb-2 text-purple-100" />
            <p className="text-2xl font-bold">Level {profile?.level ?? 1}</p>
            <p className="text-xs text-purple-100 font-medium">{profile?.xp ?? 0} XP total</p>
          </motion.div>
        </div>

        {/* Piggy Bank / Savings Goal */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-800 rounded-3xl p-5 mb-4 shadow-sm border border-pink-100 dark:border-pink-900/30"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-pink-100 dark:bg-pink-900/30 flex items-center justify-center">
              <PiggyBank className="w-5 h-5 text-pink-500" />
            </div>
            <div>
              <p className="font-bold text-slate-800 dark:text-white text-sm">New Bike Fund 🚲</p>
              <p className="text-xs text-slate-400">${savingsCurrent} of ${savingsGoal} saved</p>
            </div>
            <div className="ml-auto text-right">
              <span className="text-2xl font-bold text-pink-500">{savingsPct}%</span>
            </div>
          </div>
          <div className="w-full h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${savingsPct}%` }}
              transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-pink-400 to-purple-500 rounded-full"
            />
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">
            ${savingsGoal - savingsCurrent} more to go — you got this! 💪
          </p>
        </motion.div>

        {/* Chore Checklist */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-sm border border-emerald-100 dark:border-emerald-900/30"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <p className="font-bold text-slate-800 dark:text-white text-sm">
                Today's Chores
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 rounded-full">
              ${totalReward} earned 🎉
            </span>
          </div>

          <div className="space-y-2">
            {chores.map((chore) => (
              <button
                key={chore.id}
                onClick={() => toggleChore(chore.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all text-left ${
                  chore.done
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700'
                }`}
              >
                {chore.done ? (
                  <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 flex-shrink-0" />
                )}
                <span className={`flex-1 text-sm font-medium ${chore.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>
                  {chore.label}
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${chore.done ? 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40' : 'text-slate-400 bg-slate-100 dark:bg-slate-700'}`}>
                  +${chore.reward}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 text-center">
            <p className="text-xs text-slate-400">
              {completedChores}/{chores.length} chores done today
              {completedChores === chores.length ? ' — Amazing job! 🏆' : ' — Keep going!'}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
