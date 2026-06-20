/**
 * src/components/gamification/BadgeGallery.tsx
 * Grid of all badges — earned ones glow, locked ones are greyed out.
 * Shows category tabs with earned counts.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Lock, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import {
  BADGE_REGISTRY, getBadgesByCategory, RARITY_COLORS, RARITY_LABELS,
  type BadgeCategory, type BadgeDefinition,
} from '../../config/badges.js';
import type { EarnedBadge } from '../../types/index.js';

interface BadgeGalleryProps {
  earnedBadges: EarnedBadge[];
  className?: string;
}

const CATEGORIES: { id: BadgeCategory | 'all'; label: string; emoji: string }[] = [
  { id: 'all',       label: 'All',        emoji: '🏆' },
  { id: 'score',     label: 'Score',      emoji: '📊' },
  { id: 'pillar',    label: 'Pillars',    emoji: '🏛️' },
  { id: 'tax',       label: 'Tax',        emoji: '🏛️' },
  { id: 'crypto',    label: 'Crypto',     emoji: '₿' },
  { id: 'family',    label: 'Family',     emoji: '👨‍👩‍👧' },
  { id: 'streak',    label: 'Streaks',    emoji: '🔥' },
  { id: 'community', label: 'Community',  emoji: '📢' },
  { id: 'security',  label: 'Security',   emoji: '🔐' },
  { id: 'special',   label: 'Special',    emoji: '✨' },
];

interface BadgeCardProps {
  key?: React.Key | null;
  badge: BadgeDefinition;
  earned: boolean;
  earnedAt?: string;
}

function BadgeCard({ badge, earned, earnedAt }: BadgeCardProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const rarityClass = RARITY_COLORS[badge.rarity];

  return (
    <div className="relative" onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>
      <motion.div
        className={cn(
          'flex flex-col items-center p-3 rounded-2xl border-2 transition-all cursor-help select-none',
          earned
            ? `ring-2 ${rarityClass} border-transparent`
            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 opacity-50 grayscale'
        )}
        whileHover={{ scale: earned ? 1.05 : 1.02 }}
      >
        {/* Glow for earned legendary/epic */}
        {earned && (badge.rarity === 'legendary' || badge.rarity === 'epic') && (
          <motion.div
            className="absolute inset-0 rounded-2xl opacity-20"
            style={{ background: badge.rarity === 'legendary' ? '#FCD34D' : '#A855F7' }}
            animate={{ opacity: [0.1, 0.25, 0.1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        <span className="text-3xl mb-1.5 leading-none" role="img" aria-label={badge.name}>
          {badge.icon}
        </span>
        <span className="text-[11px] font-semibold text-center leading-tight text-slate-700 dark:text-slate-300 max-w-[70px]">
          {badge.name}
        </span>
        {!earned && (
          <Lock className="w-3 h-3 text-slate-400 dark:text-slate-500 mt-1" />
        )}
        {earned && earnedAt && (
          <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5">
            {new Date(earnedAt).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
          </span>
        )}
        {earned && (
          <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded-full mt-1', rarityClass)}>
            {RARITY_LABELS[badge.rarity]}
          </span>
        )}
      </motion.div>

      {/* Tooltip */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20 w-52 bg-slate-900 dark:bg-slate-800 text-white text-xs rounded-xl p-3 shadow-xl pointer-events-none"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
          >
            <p className="font-bold mb-1">{badge.name}</p>
            <p className="text-slate-300 mb-2">{badge.description}</p>
            <p className="text-slate-400 text-[10px]">
              <span className="font-semibold text-slate-200">How to earn: </span>
              {badge.earnCondition}
            </p>
            {earned && earnedAt && (
              <p className="text-emerald-400 text-[10px] mt-1">
                ✓ Earned {new Date(earnedAt).toLocaleDateString()}
              </p>
            )}
            {/* Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 dark:bg-slate-800 rotate-45 -mt-1" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function BadgeGallery({ earnedBadges, className }: BadgeGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<BadgeCategory | 'all'>('all');
  const [showAll, setShowAll] = useState(false);

  const earnedMap = new Map(earnedBadges.map((b) => [b.badge_id, b.earned_at]));
  const earnedIds = new Set(earnedBadges.map((b) => b.badge_id));

  const filteredBadges =
    activeCategory === 'all'
      ? BADGE_REGISTRY
      : getBadgesByCategory(activeCategory);

  // Sort: earned first, then by rarity
  const sorted = [...filteredBadges].sort((a, b) => {
    const aEarned = earnedIds.has(a.id) ? 0 : 1;
    const bEarned = earnedIds.has(b.id) ? 0 : 1;
    if (aEarned !== bEarned) return aEarned - bEarned;
    return 0;
  });

  const displayed = showAll ? sorted : sorted.slice(0, 24);

  const earnedInCategory =
    activeCategory === 'all'
      ? earnedBadges.length
      : filteredBadges.filter((b) => earnedIds.has(b.id)).length;
  const totalInCategory = filteredBadges.length;

  return (
    <Card className={cn('p-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          <h2 className="font-bold text-slate-900 dark:text-white">Badge Gallery</h2>
        </div>
        <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          {earnedBadges.length} / {BADGE_REGISTRY.length} earned
        </div>
      </div>

      {/* Category tabs — scrollable on mobile */}
      <div className="flex gap-1.5 flex-wrap mb-5">
        {CATEGORIES.map((cat) => {
          const catEarned = cat.id === 'all'
            ? earnedBadges.length
            : getBadgesByCategory(cat.id as BadgeCategory).filter((b) => earnedIds.has(b.id)).length;
          const catTotal = cat.id === 'all'
            ? BADGE_REGISTRY.length
            : getBadgesByCategory(cat.id as BadgeCategory).length;

          return (
            <button
              key={cat.id}
              onClick={() => { setActiveCategory(cat.id as BadgeCategory | 'all'); setShowAll(false); }}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors',
                activeCategory === cat.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              )}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
              <span className={cn(
                'text-[10px] font-bold px-1 py-0.5 rounded-full',
                activeCategory === cat.id ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              )}>
                {catEarned}/{catTotal}
              </span>
            </button>
          );
        })}
      </div>

      {/* Progress for current category */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span>{earnedInCategory} of {totalInCategory} earned</span>
          <span>{Math.round((earnedInCategory / totalInCategory) * 100)}%</span>
        </div>
        <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full"
            animate={{ width: `${(earnedInCategory / totalInCategory) * 100}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Badge grid */}
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3">
        {displayed.map((badge) => (
          <BadgeCard
            key={badge.id}
            badge={badge}
            earned={earnedIds.has(badge.id)}
            earnedAt={earnedMap.get(badge.id)}
          />
        ))}
      </div>

      {/* Show more / less */}
      {sorted.length > 24 && (
        <button
          onClick={() => setShowAll((v) => !v)}
          className="mt-4 w-full flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          {showAll ? (
            <><ChevronUp className="w-4 h-4" /> Show less</>
          ) : (
            <><ChevronDown className="w-4 h-4" /> Show all {sorted.length} badges</>
          )}
        </button>
      )}
    </Card>
  );
}
