/**
 * src/components/profiles/FamilyDashboard.tsx
 * Combined household overview — all members, shared goals, family Wealth Score.
 */

import { motion } from 'motion/react';
import { Users, TrendingUp, Target, Zap, Trophy, Heart } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { useProfile } from '../../context/ProfileContext.js';
import { useHousehold } from '../../hooks/useHousehold.js';
import { PrivacyAmount, PrivacyMask } from '../ui/PrivacyMask.js';
import { getLevelForXp, getWealthTier, LEVELS } from '../../types/index.js';

const TIER_GRADIENT: Record<string, string> = {
  starter:  'from-red-400 to-orange-400',
  builder:  'from-amber-400 to-yellow-400',
  investor: 'from-slate-400 to-slate-500',
  gold:     'from-yellow-400 to-amber-500',
  platinum: 'from-blue-400 to-indigo-500',
  diamond:  'from-purple-400 to-pink-500',
};

const MOCK_SHARED_GOALS = [
  { name: 'Family Vacation Fund', target: 8000, current: 3200, emoji: '✈️' },
  { name: 'Emergency Fund',       target: 25000, current: 18500, emoji: '🛡️' },
  { name: 'Home Down Payment',    target: 80000, current: 42000, emoji: '🏠' },
];

export function FamilyDashboard() {
  const { profiles, activeProfile } = useProfile();
  const { household } = useHousehold();

  const adults = profiles.filter((p) => p.profile_type !== 'child');
  const avgScore =
    adults.length > 0
      ? adults.reduce((sum, p) => sum + (p.wealth_score ?? 0), 0) / adults.length
      : 0;

  const familyTier = getWealthTier(avgScore);
  const familyXp = household?.xp ?? 0;
  const familyLevel = getLevelForXp(familyXp);
  const nextLevel = LEVELS[familyLevel.level] ?? familyLevel;
  const xpProgress = familyLevel.max_xp === Infinity
    ? 100
    : Math.round(((familyXp - familyLevel.min_xp) / (familyLevel.max_xp - familyLevel.min_xp)) * 100);

  const netWorth = 156_840; // Mock — will come from accounts in Phase 2

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-teal-500 flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {household?.name ?? 'Family'} Dashboard
          </h1>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm ml-13">
          Your household's combined financial snapshot
        </p>
      </div>

      {/* Family Wealth Score + Net Worth */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Family Score */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            'rounded-3xl p-6 bg-gradient-to-br text-white shadow-lg',
            TIER_GRADIENT[familyTier] ?? 'from-emerald-400 to-teal-500'
          )}
        >
          <p className="text-white/80 text-sm font-medium mb-1">Family Wealth Score</p>
          <p className="text-5xl font-bold mb-1">{Math.round(avgScore)}</p>
          <p className="text-white/90 text-sm font-semibold capitalize">{familyTier} Tier</p>
          <p className="text-white/70 text-xs mt-1">Average across {adults.length} adult profile{adults.length !== 1 ? 's' : ''}</p>
        </motion.div>

        {/* Net Worth */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="h-full">
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">Combined Net Worth</p>
            <p className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
              <PrivacyAmount value={netWorth} />
            </p>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span className="text-sm text-emerald-600 dark:text-emerald-400 font-semibold">+12.4% this year</span>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Family XP Level */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/30 flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  Family Level {familyLevel.level} — {familyLevel.name}
                </p>
                <p className="text-xs text-slate-400">
                  {familyXp.toLocaleString()} XP total
                  {familyLevel.max_xp !== Infinity && ` · ${(familyLevel.max_xp - familyXp).toLocaleString()} to Level ${familyLevel.level + 1}`}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-amber-500">{household?.wealth_coins?.toLocaleString() ?? 0}</p>
              <p className="text-xs text-slate-400">WealthCoins</p>
            </div>
          </div>
          <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full"
            />
          </div>
        </Card>
      </motion.div>

      {/* Members Grid */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mb-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-teal-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Members</h2>
          <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
            {profiles.length}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {profiles.map((profile) => {
            const level = getLevelForXp(profile.xp);
            const tier = getWealthTier(profile.wealth_score);
            const isActive = profile.id === activeProfile?.id;
            return (
              <Card
                key={profile.id}
                className={cn(
                  'text-center transition-all cursor-default',
                  isActive && 'ring-2 ring-emerald-500'
                )}
              >
                <div className="text-3xl mb-2">{profile.avatar_character || '🦁'}</div>
                <p className="font-semibold text-slate-900 dark:text-white text-sm truncate">
                  {profile.display_name}
                </p>
                <p className="text-xs text-slate-400 capitalize">{profile.profile_type}</p>
                <div className="mt-2 flex items-center justify-center gap-1">
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full font-medium capitalize',
                    familyTier === 'gold' ? 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30' : 'text-slate-500 bg-slate-100 dark:bg-slate-800'
                  )}>
                    {tier}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400 mt-1">
                  <PrivacyMask>{Math.round(profile.wealth_score)}</PrivacyMask>
                </p>
                <p className="text-[10px] text-slate-400">Lv.{level.level} {level.name}</p>
              </Card>
            );
          })}
        </div>
      </motion.div>

      {/* Shared Goals */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Shared Goals</h2>
          </div>
          <button className="text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline">
            + Add goal
          </button>
        </div>
        <div className="space-y-3">
          {MOCK_SHARED_GOALS.map((goal) => {
            const pct = Math.round((goal.current / goal.target) * 100);
            return (
              <Card key={goal.name} className="hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{goal.emoji}</span>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900 dark:text-white text-sm">{goal.name}</p>
                    <p className="text-xs text-slate-400">
                      <PrivacyAmount value={goal.current} /> of <PrivacyAmount value={goal.target} />
                    </p>
                  </div>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{pct}%</span>
                </div>
                <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full bg-emerald-500 rounded-full"
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </motion.div>

      {/* Community hook */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-6"
      >
        <Card className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20 border-pink-100 dark:border-pink-900/30 text-center py-6">
          <Trophy className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <p className="font-bold text-slate-800 dark:text-white">Family of the Week?</p>
          <p className="text-sm text-slate-500 mt-1">
            Complete 3 shared goals this month to enter the Community leaderboard!
          </p>
          <button className="mt-3 text-sm text-pink-600 dark:text-pink-400 font-semibold hover:underline">
            See leaderboard →
          </button>
        </Card>
      </motion.div>
    </div>
  );
}
