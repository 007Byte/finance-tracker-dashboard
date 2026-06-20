/**
 * src/components/gamification/XpProgressBar.tsx
 * Animated XP progress bar showing current level, XP, and WealthCoins.
 * Designed to be embedded in the Header or used standalone.
 */

import React from 'react';
import { motion } from 'motion/react';
import { Zap, Coins } from 'lucide-react';
import { cn } from '../ui/Card.js';
import { getXpProgress } from '../../utils/xpEngine.js';
import { getLevelForXp } from '../../types/index.js';

interface XpProgressBarProps {
  xp: number;
  wealthCoins?: number;
  compact?: boolean;
  className?: string;
}

const LEVEL_COLORS: Record<number, string> = {
  1: 'from-slate-400 to-slate-500',
  2: 'from-orange-400 to-amber-500',
  3: 'from-emerald-400 to-teal-500',
  4: 'from-blue-400 to-indigo-500',
  5: 'from-violet-400 to-purple-500',
  6: 'from-rose-400 to-pink-500',
  7: 'from-amber-400 to-yellow-300',
};

export function XpProgressBar({ xp, wealthCoins = 0, compact = false, className }: XpProgressBarProps) {
  const progress = getXpProgress(xp);
  const levelDef = getLevelForXp(xp);
  const gradient = LEVEL_COLORS[levelDef.level] ?? 'from-emerald-400 to-teal-500';

  if (compact) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <div className="flex items-center gap-1">
          <span className={cn('text-xs font-bold px-1.5 py-0.5 rounded-md bg-gradient-to-r text-white', gradient)}>
            Lv.{levelDef.level}
          </span>
        </div>
        <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden min-w-[80px]">
          <motion.div
            className={cn('h-full rounded-full bg-gradient-to-r', gradient)}
            initial={{ width: '0%' }}
            animate={{ width: `${progress.pct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
          {xp.toLocaleString()} XP
        </span>
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      {/* Level header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br text-white font-bold text-sm shadow-sm', gradient)}>
            {levelDef.level}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
              Lv.{levelDef.level} {levelDef.name}
            </p>
            {!progress.isMaxLevel && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {progress.xpToNext.toLocaleString()} XP to next level
              </p>
            )}
          </div>
        </div>
        {wealthCoins > 0 && (
          <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <Coins className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
              {wealthCoins.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-500" />
            {progress.xpIntoLevel.toLocaleString()} / {progress.isMaxLevel ? '∞' : progress.xpForLevel.toLocaleString()} XP
          </span>
          <span>{progress.pct}%</span>
        </div>
        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className={cn('h-full rounded-full bg-gradient-to-r relative', gradient)}
            initial={{ width: '0%' }}
            animate={{ width: `${progress.pct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          >
            {progress.pct > 15 && (
              <motion.div
                className="absolute inset-0 bg-white/20 rounded-full"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
