/**
 * src/components/gamification/GamificationScreen.tsx
 * Main gamification screen — tabbed layout with Badges, Daily Challenges,
 * and Stats overview. Uses the useGamification hook for all state.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Calendar, Zap, Flame, Star, TrendingUp } from 'lucide-react';
import { Card, cn, Tabs, type TabItem } from '../ui/index.js';
import { BadgeGallery } from './BadgeGallery.js';
import { DailyChallenge } from './DailyChallenge.js';
import { LevelUpModal } from './LevelUpModal.js';
import { useGamification } from '../../hooks/useGamification.js';
import { getXpProgress, LEVEL_UNLOCKS } from '../../utils/xpEngine.js';
import { getLevelForXp } from '../../types/index.js';
import { useAuth } from '../../auth/useAuth.js';
import { IS_DEMO_MODE } from '../../config/demoMode.js';

type GamTab = 'badges' | 'challenges' | 'stats';

const TABS: TabItem[] = [
  { id: 'badges',     label: 'Badges',           icon: Trophy   },
  { id: 'challenges', label: 'Daily Challenges',  icon: Calendar },
  { id: 'stats',      label: 'Progress',          icon: TrendingUp },
];

// Level gradient colors
const LEVEL_COLORS: Record<number, { from: string; to: string; text: string; bg: string }> = {
  1: { from: '#64748b', to: '#475569', text: 'text-slate-600',   bg: 'bg-slate-100 dark:bg-slate-800' },
  2: { from: '#f97316', to: '#ea580c', text: 'text-orange-600',  bg: 'bg-orange-50 dark:bg-orange-950/30' },
  3: { from: '#10b981', to: '#059669', text: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  4: { from: '#3b82f6', to: '#2563eb', text: 'text-blue-600',    bg: 'bg-blue-50 dark:bg-blue-950/30' },
  5: { from: '#8b5cf6', to: '#7c3aed', text: 'text-violet-600',  bg: 'bg-violet-50 dark:bg-violet-950/30' },
  6: { from: '#ec4899', to: '#db2777', text: 'text-pink-600',    bg: 'bg-pink-50 dark:bg-pink-950/30' },
  7: { from: '#f59e0b', to: '#d97706', text: 'text-amber-600',   bg: 'bg-amber-50 dark:bg-amber-950/30' },
};

export function GamificationScreen() {
  const { user } = useAuth();
  const currentXp = user?.xp ?? 0;
  const currentCoins = user?.wealth_coins ?? 0;

  const gamification = useGamification(currentXp, user?.profile_id);
  const [activeTab, setActiveTab]   = useState<GamTab>('badges');
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [levelUpInfo, setLevelUpInfo] = useState({ old: 1, new: 2 });

  const progress  = getXpProgress(currentXp);
  const levelDef  = getLevelForXp(currentXp);
  const colors    = LEVEL_COLORS[levelDef.level] ?? LEVEL_COLORS[1];
  const unlocks   = LEVEL_UNLOCKS[levelDef.level] ?? [];

  // Demo: allow testing level-up modal via a button in stats tab
  const handleDemoLevelUp = () => {
    setLevelUpInfo({ old: levelDef.level, new: Math.min(7, levelDef.level + 1) });
    setShowLevelUp(true);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">

      {/* Hero Header */}
      <div className={cn('rounded-2xl p-6 flex items-start justify-between gap-4', colors.bg)}>
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-md"
              style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}
            >
              {levelDef.level}
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                {levelDef.name}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">Level {levelDef.level} · {currentXp.toLocaleString()} XP total</p>
            </div>
          </div>

          {/* XP progress bar */}
          <div className="w-72 max-w-full mt-3">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{progress.xpIntoLevel.toLocaleString()} / {progress.xpForLevel.toLocaleString()} XP</span>
              {!progress.isMaxLevel && (
                <span>{progress.xpToNext.toLocaleString()} to Level {levelDef.level + 1}</span>
              )}
            </div>
            <div className="h-3 bg-white/60 dark:bg-slate-800/60 rounded-full overflow-hidden" role="progressbar" aria-valuenow={Math.round(progress.pct)} aria-valuemin={0} aria-valuemax={100} aria-label={`XP progress: ${Math.round(progress.pct)}% to next level`}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${colors.from}, ${colors.to})` }}
                initial={{ width: 0 }}
                animate={{ width: `${progress.pct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Current unlocks */}
          {unlocks.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {unlocks.map((u) => (
                <span key={u} className="text-[10px] font-medium px-2 py-0.5 bg-white/70 dark:bg-slate-900/40 rounded-full text-slate-600 dark:text-slate-300">
                  {u}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Right stats */}
        <div className="flex-shrink-0 flex flex-col items-end gap-2">
          {/* Streak */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-800">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-bold text-orange-700 dark:text-orange-400">
              {gamification.streakDays}d streak
            </span>
          </div>
          {/* WealthCoins */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
            <Star className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-bold text-amber-700 dark:text-amber-400">
              {currentCoins.toLocaleString()} WC
            </span>
          </div>
          {/* Badges earned */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-200 dark:border-indigo-800">
            <Trophy className="w-4 h-4 text-indigo-500" />
            <span className="text-sm font-bold text-indigo-700 dark:text-indigo-400">
              {gamification.earnedCount}/{gamification.totalBadgeCount} badges
            </span>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <Tabs
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as GamTab)}
        variant="pill"
        ariaLabel="Gamification sections"
        panelIdPrefix="gam-panel"
      />

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'badges' && (
            <BadgeGallery
              earnedBadges={gamification.earnedBadges}
            />
          )}

          {activeTab === 'challenges' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <DailyChallenge
                  completedIds={gamification.completedChallengeIds}
                  streakDays={gamification.streakDays}
                  onComplete={gamification.completeDailyChallenge}
                />
              </div>

              {/* Streak milestones */}
              <Card className="p-5">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-500" />
                  Streak Milestones
                </h3>
                <div className="space-y-3">
                  {[
                    { days: 3,   label: '3-Day Rookie',    icon: '🌱', xp: '1× XP',  done: gamification.streakDays >= 3 },
                    { days: 7,   label: 'Week Warrior',    icon: '🔥', xp: '2× XP',  done: gamification.streakDays >= 7 },
                    { days: 14,  label: 'Fortnight',       icon: '⚡', xp: '2× XP',  done: gamification.streakDays >= 14 },
                    { days: 30,  label: 'Month Master',    icon: '🚀', xp: '3× XP',  done: gamification.streakDays >= 30 },
                    { days: 90,  label: 'Quarter Champion',icon: '💎', xp: '3× XP',  done: gamification.streakDays >= 90 },
                    { days: 365, label: 'Year Legend',     icon: '👑', xp: '3× XP',  done: gamification.streakDays >= 365 },
                  ].map((m) => (
                    <div key={m.days} className={cn(
                      'flex items-center gap-3 p-2.5 rounded-xl',
                      m.done
                        ? 'bg-orange-50 dark:bg-orange-900/20'
                        : 'bg-slate-50 dark:bg-slate-800/50 opacity-60'
                    )}>
                      <span className="text-xl">{m.done ? m.icon : '⬜'}</span>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{m.label}</p>
                        <p className="text-[10px] text-slate-500">{m.days} days · {m.xp}</p>
                      </div>
                      {m.done && <span className="text-xs text-orange-600 font-bold">✓</span>}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'stats' && (
            <ProgressStats
              xp={currentXp}
              coins={currentCoins}
              streakDays={gamification.streakDays}
              earnedCount={gamification.earnedCount}
              totalBadgeCount={gamification.totalBadgeCount}
              onDemoLevelUp={handleDemoLevelUp}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Level-up modal */}
      <LevelUpModal
        show={showLevelUp}
        oldLevel={levelUpInfo.old}
        newLevel={levelUpInfo.new}
        onClose={() => setShowLevelUp(false)}
      />
    </div>
  );
}

// ─── Progress Stats sub-component ─────────────────────────────────────────────

interface ProgressStatsProps {
  xp: number;
  coins: number;
  streakDays: number;
  earnedCount: number;
  totalBadgeCount: number;
  onDemoLevelUp: () => void;
}

function ProgressStats({ xp, coins, streakDays, earnedCount, totalBadgeCount, onDemoLevelUp }: ProgressStatsProps) {
  const progress = getXpProgress(xp);

  const statCards = [
    { label: 'Total XP',       value: xp.toLocaleString(),          icon: Zap,       color: 'text-amber-600',  bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'WealthCoins',    value: coins.toLocaleString(),        icon: Star,      color: 'text-amber-500',  bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
    { label: 'Current Streak', value: `${streakDays} days`,          icon: Flame,     color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { label: 'Badges Earned',  value: `${earnedCount} / ${totalBadgeCount}`, icon: Trophy, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
  ];

  // XP needed per level for roadmap
  const levelRoadmap = [
    { level: 1, name: 'Starter',        min_xp: 0 },
    { level: 2, name: 'Builder',        min_xp: 500 },
    { level: 3, name: 'Climber',        min_xp: 1500 },
    { level: 4, name: 'Investor',       min_xp: 3500 },
    { level: 5, name: 'Wealth Creator', min_xp: 7500 },
    { level: 6, name: 'Elite',          min_xp: 15000 },
    { level: 7, name: 'Diamond',        min_xp: 30000 },
  ];

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <Card key={s.label} className="p-4">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', s.bg)}>
              <s.icon className={cn('w-4 h-4', s.color)} />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{s.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Level roadmap */}
      <Card className="p-6">
        <h3 className="font-bold text-slate-900 dark:text-white mb-5">Level Roadmap</h3>
        <div className="space-y-3">
          {levelRoadmap.map((lvl, i) => {
            const isCurrentLevel = progress.level === lvl.level;
            const isPast   = xp >= lvl.min_xp && !isCurrentLevel;
            const isFuture = xp < lvl.min_xp;
            const lvlColors = LEVEL_COLORS[lvl.level] ?? LEVEL_COLORS[1];

            // Progress within this level
            const nextLvl = levelRoadmap[i + 1];
            const levelPct = nextLvl
              ? Math.min(100, Math.round(Math.max(0, xp - lvl.min_xp) / (nextLvl.min_xp - lvl.min_xp) * 100))
              : 100;

            return (
              <div key={lvl.level} className={cn(
                'p-3 rounded-xl transition-all',
                isCurrentLevel ? cn(lvlColors.bg, 'ring-2 ring-indigo-300 dark:ring-indigo-700') : '',
                isFuture ? 'opacity-40' : ''
              )}>
                <div className="flex items-center gap-3 mb-1.5">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${lvlColors.from}, ${lvlColors.to})` }}
                  >
                    {lvl.level}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {lvl.name}
                        {isCurrentLevel && <span className="ml-2 text-[10px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 px-1.5 py-0.5 rounded-full">CURRENT</span>}
                      </p>
                      <p className="text-xs text-slate-400">{lvl.min_xp.toLocaleString()} XP</p>
                    </div>
                  </div>
                </div>
                {(isCurrentLevel || isPast) && (
                  <div className="ml-11">
                    <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${isPast ? 100 : levelPct}%`,
                          background: `linear-gradient(90deg, ${lvlColors.from}, ${lvlColors.to})`,
                        }}
                      />
                    </div>
                    {/* Unlocks */}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {(LEVEL_UNLOCKS[lvl.level] ?? []).map((u) => (
                        <span key={u} className="text-[9px] text-slate-500 dark:text-slate-400">• {u}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Demo: test level-up modal */}
      {IS_DEMO_MODE && (
        <Card className="p-4 border-dashed border-2 border-indigo-200 dark:border-indigo-800">
          <p className="text-xs text-indigo-600 dark:text-indigo-400 mb-2 font-medium">🎮 Demo Controls</p>
          <button
            onClick={onDemoLevelUp}
            className="px-4 py-2 bg-indigo-500 text-white rounded-xl text-sm font-semibold hover:bg-indigo-600 transition-colors"
          >
            Trigger Level-Up Modal
          </button>
        </Card>
      )}
    </div>
  );
}
