/**
 * src/components/community/TierView.tsx
 * Renders a TrendingFeed filtered to a specific tier.
 * Used for "My Tier" and "One Tier Up" tabs in CommunityHub.
 */

import React from 'react';
import { ArrowUpCircle } from 'lucide-react';
import { cn } from '../ui/Card.js';
import { TrendingFeed } from './TrendingFeed.js';
import type { WealthTier } from '../../types/index.js';

const TIER_NEXT: Partial<Record<WealthTier, WealthTier>> = {
  starter:  'builder',
  builder:  'investor',
  investor: 'gold',
  gold:     'platinum',
  platinum: 'diamond',
};

const TIER_SCORE_RANGE: Record<WealthTier, string> = {
  starter:  '0–199',
  builder:  '200–399',
  investor: '400–549',
  gold:     '550–699',
  platinum: '700–799',
  diamond:  '800–850',
};

const TIER_LABELS: Record<WealthTier, string> = {
  starter:  'Starter',
  builder:  'Builder',
  investor: 'Investor',
  gold:     'Wealth Creator',
  platinum: 'Elite',
  diamond:  'Diamond Legacy',
};

interface TierViewProps {
  tier: WealthTier;
  userScore: number;
  isOneUp?: boolean;          // true when showing "One Tier Up" view
  savedIds?: Set<string>;
  upvotedIds?: Set<string>;
  onSave?: (id: string) => void;
  onUpvote?: (id: string) => void;
  onTryThis?: (id: string) => void;
  className?: string;
}

export function TierView({
  tier,
  userScore,
  isOneUp = false,
  savedIds,
  upvotedIds,
  onSave,
  onUpvote,
  onTryThis,
  className,
}: TierViewProps) {
  const tierLabel  = TIER_LABELS[tier];
  const scoreRange = TIER_SCORE_RANGE[tier];
  const scoreNeeded = isOneUp
    ? parseInt(scoreRange.split('–')[0], 10) - userScore
    : null;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Tier header */}
      {isOneUp && (
        <div className="flex items-start gap-3 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800">
          <ArrowUpCircle className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-indigo-800 dark:text-indigo-200">
              This is what <strong>{tierLabel}</strong> users are doing
            </p>
            <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5">
              {scoreNeeded !== null && scoreNeeded > 0
                ? `You need +${scoreNeeded} points to reach the ${tierLabel} tier (${scoreRange}). These strategies got them there.`
                : `You're close to the ${tierLabel} tier (${scoreRange}). These strategies will take you there.`
              }
            </p>
          </div>
        </div>
      )}

      <TrendingFeed
        filterTier={tier}
        savedIds={savedIds}
        upvotedIds={upvotedIds}
        onSave={onSave}
        onUpvote={onUpvote}
        onTryThis={onTryThis}
      />
    </div>
  );
}
