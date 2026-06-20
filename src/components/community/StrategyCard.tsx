/**
 * src/components/community/StrategyCard.tsx
 * Reusable community strategy card. Shows all strategy metadata,
 * upvote button, save/unsave, and a "Try This" CTA.
 * Privacy: never renders real name — only avatar character + tier.
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp, Wallet, Coins, PiggyBank, CreditCard, Bitcoin,
  Shield, Star, CheckCircle2, Bookmark, BookmarkCheck, ThumbsUp,
  Clock, BarChart3, BadgeCheck
} from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import type { CommunityStrategy, WealthTier } from '../../types/index.js';

interface StrategyCardProps {
  key?: React.Key | null;
  strategy: CommunityStrategy;
  onUpvote?:  (id: string) => void;
  onSave?:    (id: string) => void;
  onTryThis?: (id: string) => void;
  compact?: boolean;
  className?: string;
}

// Category display metadata
const CATEGORY_META = {
  tax:        { icon: Wallet,     label: 'Tax Strategy', color: 'text-amber-600',  bg: 'bg-amber-50 dark:bg-amber-900/30' },
  pillar:     { icon: TrendingUp, label: 'Income Pillar', color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
  investment: { icon: BarChart3,  label: 'Investment',   color: 'text-blue-600',   bg: 'bg-blue-50 dark:bg-blue-900/30' },
  savings:    { icon: PiggyBank,  label: 'Savings',      color: 'text-teal-600',   bg: 'bg-teal-50 dark:bg-teal-900/30' },
  debt:       { icon: CreditCard, label: 'Debt Paydown', color: 'text-red-600',    bg: 'bg-red-50 dark:bg-red-900/30' },
  crypto:     { icon: Bitcoin,    label: 'Crypto',       color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/30' },
  protection: { icon: Shield,     label: 'Protection',   color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/30' },
} as const;

const TIER_META: Record<WealthTier, { label: string; color: string; bg: string }> = {
  starter:  { label: 'Starter',       color: 'text-slate-600',   bg: 'bg-slate-100 dark:bg-slate-800' },
  builder:  { label: 'Builder',       color: 'text-orange-700',  bg: 'bg-orange-50 dark:bg-orange-900/30' },
  investor: { label: 'Investor',      color: 'text-emerald-700', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
  gold:     { label: 'Wealth Creator',color: 'text-amber-700',   bg: 'bg-amber-50 dark:bg-amber-900/30' },
  platinum: { label: 'Elite',         color: 'text-sky-700',     bg: 'bg-sky-50 dark:bg-sky-900/30' },
  diamond:  { label: 'Diamond',       color: 'text-violet-700',  bg: 'bg-violet-50 dark:bg-violet-900/30' },
};

const DIFFICULTY_COLORS = {
  easy:   'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30',
  medium: 'text-amber-600   bg-amber-50   dark:bg-amber-900/30',
  hard:   'text-red-600     bg-red-50     dark:bg-red-900/30',
};

export function StrategyCard({ strategy, onUpvote, onSave, onTryThis, compact, className }: StrategyCardProps) {
  const cat   = CATEGORY_META[strategy.category];
  const tier  = TIER_META[strategy.tier];

  return (
    <Card className={cn('p-5 hover:shadow-md transition-shadow', className)}>
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Category chip */}
          <span className={cn('flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full', cat.bg, cat.color)}>
            <cat.icon className="w-2.5 h-2.5" />
            {cat.label}
          </span>
          {/* Tier chip */}
          <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', tier.bg, tier.color)}>
            {tier.label}
          </span>
          {/* Verified badge */}
          {strategy.is_verified && (
            <span className="flex items-center gap-0.5 text-[10px] font-semibold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">
              <BadgeCheck className="w-2.5 h-2.5" />
              CFP Verified
            </span>
          )}
        </div>

        {/* Save button */}
        <button
          onClick={() => onSave?.(strategy.id)}
          aria-label={strategy.isSaved ? 'Unsave strategy' : 'Save strategy'}
          className="flex-shrink-0 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {strategy.isSaved
            ? <BookmarkCheck className="w-4 h-4 text-indigo-500" />
            : <Bookmark className="w-4 h-4 text-slate-400" />
          }
        </button>
      </div>

      {/* Title */}
      <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug mb-1.5">
        {strategy.title}
      </h3>

      {/* Description */}
      {!compact && (
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
          {strategy.description}
        </p>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        <StatChip
          icon={<CheckCircle2 className="w-3 h-3 text-emerald-500" />}
          value={strategy.adoption_count.toLocaleString()}
          label="adopted"
        />
        {strategy.avg_score_improvement !== null && (
          <StatChip
            icon={<TrendingUp className="w-3 h-3 text-blue-500" />}
            value={`+${strategy.avg_score_improvement} pts`}
            label="avg. score"
          />
        )}
        <StatChip
          icon={<Clock className="w-3 h-3 text-amber-500" />}
          value={strategy.time_to_results}
          label="to results"
        />
        <StatChip
          icon={<Star className="w-3 h-3 text-pink-500" />}
          value={strategy.upvotes.toLocaleString()}
          label="upvotes"
        />
      </div>

      {/* Difficulty + anonymous contributor row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize', DIFFICULTY_COLORS[strategy.difficulty])}>
            {strategy.difficulty}
          </span>
        </div>
        {strategy.sharedByCharacter && (
          <p className="text-[10px] text-slate-400">
            Shared by <span className="font-medium text-slate-600 dark:text-slate-300">
              {strategy.sharedByCharacter}
            </span> · {strategy.sharedByTier ? TIER_META[strategy.sharedByTier].label : ''}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => onTryThis?.(strategy.id)}
          className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors"
        >
          Try This →
        </motion.button>
        <button
          onClick={() => onUpvote?.(strategy.id)}
          className={cn(
            'flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold transition-colors border',
            strategy.isUpvoted
              ? 'bg-pink-50 border-pink-200 text-pink-600 dark:bg-pink-900/20 dark:border-pink-800'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          )}
          aria-label="Upvote strategy"
        >
          <ThumbsUp className="w-3 h-3" />
          {strategy.upvotes.toLocaleString()}
        </button>
      </div>

      {/* Legal disclaimer — always visible */}
      <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-2 leading-relaxed">
        Community strategies reflect member experiences and are not professional financial advice. Results vary. Consult a licensed advisor before making financial decisions.
      </p>
    </Card>
  );
}

function StatChip({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center gap-1 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
      {icon}
      <div>
        <p className="text-[10px] font-bold text-slate-800 dark:text-slate-200 leading-none">{value}</p>
        <p className="text-[9px] text-slate-400 leading-none">{label}</p>
      </div>
    </div>
  );
}
