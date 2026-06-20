/**
 * src/components/investments/InvestmentCard.tsx
 * Displays a single investment recommendation with rank, match score,
 * risk badge, community stats, and action buttons.
 *
 * Legal: framed as education / "what users at this tier explore."
 * Disclaimer is always visible at card bottom.
 */

import { useState, type ComponentType } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Users,
  TrendingUp,
  Clock,
  Shield,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { Disclaimer } from './Disclaimer.js';
import type { MatchedInvestment } from '../../types/index.js';

// ─── Metadata maps ─────────────────────────────────────────────────────────────

const RISK_META: Record<string, { label: string; color: string; bg: string }> = {
  none:       { label: 'No Risk',    color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  very_low:   { label: 'Very Low',   color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  low:        { label: 'Low',        color: 'text-blue-600 dark:text-blue-400',       bg: 'bg-blue-100 dark:bg-blue-900/30' },
  low_medium: { label: 'Low–Med',    color: 'text-sky-600 dark:text-sky-400',         bg: 'bg-sky-100 dark:bg-sky-900/30' },
  medium:     { label: 'Medium',     color: 'text-amber-600 dark:text-amber-400',     bg: 'bg-amber-100 dark:bg-amber-900/30' },
  high:       { label: 'High',       color: 'text-orange-600 dark:text-orange-400',   bg: 'bg-orange-100 dark:bg-orange-900/30' },
  very_high:  { label: 'Very High',  color: 'text-red-600 dark:text-red-400',         bg: 'bg-red-100 dark:bg-red-900/30' },
};

const CATEGORY_META: Record<string, { label: string; emoji: string }> = {
  savings:    { label: 'Savings',     emoji: '🏦' },
  retirement: { label: 'Retirement',  emoji: '🎯' },
  market:     { label: 'Market',      emoji: '📈' },
  real_estate:{ label: 'Real Estate', emoji: '🏠' },
  business:   { label: 'Business',    emoji: '💼' },
  protection: { label: 'Protection',  emoji: '🛡️' },
  tax:        { label: 'Tax',         emoji: '📋' },
  crypto:     { label: 'Crypto',      emoji: '₿' },
  alternative:{ label: 'Alternative', emoji: '🔀' },
  estate:     { label: 'Estate',      emoji: '🏛️' },
};

const TIME_HORIZON_LABELS: Record<string, string> = {
  immediate: '< 1 yr',
  short:     '1–3 yrs',
  medium:    '3–10 yrs',
  long:      '10+ yrs',
};

const TIER_COLORS: Record<string, string> = {
  starter:          'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  builder:          'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  investor:         'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  gold:             'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  platinum_diamond: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
};

// ─── Match score bar ───────────────────────────────────────────────────────────
function MatchBar({ score }: { score: number }) {
  const pct = Math.round(score);
  const color =
    pct >= 80 ? 'bg-emerald-500' :
    pct >= 60 ? 'bg-blue-500' :
    pct >= 40 ? 'bg-amber-500' :
                'bg-slate-400';

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <motion.div
          className={cn('h-full rounded-full', color)}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 w-8 text-right">
        {pct}%
      </span>
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface InvestmentCardProps {
  key?: string | number | null;
  investment: MatchedInvestment;
  onSave?: (id: string, saved: boolean) => void;
  onLearnMore?: (investment: MatchedInvestment) => void;
  onDidThis?: (investment: MatchedInvestment) => void;
  /** Shows "Aspirational" badge — used in One Tier Up preview */
  isAspirational?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function InvestmentCard({
  investment,
  onSave,
  onLearnMore,
  onDidThis,
  isAspirational = false,
}: InvestmentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [saved, setSaved] = useState(investment.isSaved ?? false);
  const [didThisClicked, setDidThisClicked] = useState(!!investment.userInvestment);

  const risk = RISK_META[investment.riskLevel] ?? RISK_META['medium'];
  const cat = CATEGORY_META[investment.category] ?? { label: investment.category, emoji: '📦' };
  const tierColor = TIER_COLORS[investment.tier] ?? 'bg-slate-100 text-slate-600';

  function handleSave() {
    const next = !saved;
    setSaved(next);
    onSave?.(investment.id, next);
  }

  function handleDidThis() {
    setDidThisClicked(true);
    onDidThis?.(investment);
  }

  return (
    <Card className="relative overflow-hidden">
      {/* Top accent line — colour based on match score */}
      <div
        className={cn(
          'absolute top-0 left-0 right-0 h-1 rounded-t-xl',
          investment.matchScore >= 80 ? 'bg-emerald-500' :
          investment.matchScore >= 60 ? 'bg-blue-500' :
          investment.matchScore >= 40 ? 'bg-amber-500' :
                                        'bg-slate-400',
        )}
      />

      <div className="p-4 pt-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Rank */}
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300">
              #{investment.rank}
            </span>
            {/* Category emoji */}
            <span className="text-xl leading-none">{cat.emoji}</span>
            {/* Tier badge */}
            <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full capitalize', tierColor)}>
              {investment.tier === 'platinum_diamond' ? 'Platinum+' : investment.tier}
            </span>
            {/* Passive income badge */}
            {investment.isPassiveIncome && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                💰 Passive
              </span>
            )}
            {/* Aspirational preview badge */}
            {isAspirational && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                🔭 Next Tier
              </span>
            )}
          </div>

          {/* Save button */}
          <button
            onClick={handleSave}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              saved
                ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700',
            )}
            aria-label={saved ? 'Unsave investment' : 'Save investment'}
          >
            {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1 leading-snug">
          {investment.title}
        </h3>

        {/* Short description */}
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
          {investment.description.length > 140 && !expanded
            ? investment.description.slice(0, 140) + '…'
            : investment.description}
        </p>

        {/* Popularity in your tier — community-level framing, not personalized advice */}
        {!isAspirational && (
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Popular in your tier</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">Based on community activity</span>
            </div>
            <MatchBar score={investment.matchScore} />
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>{investment.avgReturn}</span>
          </div>
          <div className={cn('flex items-center gap-1.5 text-xs font-medium rounded px-1.5 py-0.5', risk.bg, risk.color)}>
            <Shield className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{risk.label} Risk</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <Users className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
            <span>{investment.communityAdoptionCount.toLocaleString()} users tried this → +{investment.communityAvgScoreImpact} pts</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            <span>{TIME_HORIZON_LABELS[investment.timeHorizon]}</span>
          </div>
        </div>

        {/* Min capital */}
        {investment.minCapital !== null && (
          <p className="text-xs text-slate-500 dark:text-slate-500 mb-3">
            Min capital: <span className="font-medium text-slate-700 dark:text-slate-300">${investment.minCapital.toLocaleString()}</span>
          </p>
        )}

        {/* Expandable "Why This Tier" section */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="border-t border-slate-100 dark:border-slate-700 pt-3 mb-3">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                  Why This Tier
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {investment.whyThisTier}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expand/collapse toggle */}
        <button
          onClick={() => setExpanded(e => !e)}
          className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors mb-3"
        >
          {expanded ? (
            <><ChevronUp className="w-3 h-3" /> Less</>
          ) : (
            <><ChevronDown className="w-3 h-3" /> Why this tier</>
          )}
        </button>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {didThisClicked ? (
            <div className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Tracking this!</span>
            </div>
          ) : (
            <button
              onClick={handleDidThis}
              className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
            >
              ✅ I Did This
            </button>
          )}

          <button
            onClick={() => onLearnMore?.(investment)}
            className="flex items-center gap-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 transition-colors"
          >
            Learn More
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        {/* Required disclaimer — always visible */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50">
          <Disclaimer compact />
        </div>
      </div>
    </Card>
  );
}
