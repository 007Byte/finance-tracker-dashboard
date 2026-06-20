/**
 * src/components/community/TrendingFeed.tsx
 * Paginated list of community strategies, filterable by category and tier.
 * Sorts by (upvotes + adoption_count) descending by default.
 *
 * Privacy: passes only anonymized contributor data to StrategyCard.
 */

import React, { useState, useMemo } from 'react';
import { Search, Filter, SortAsc } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { StrategyCard } from './StrategyCard.js';
import { IS_DEMO_MODE } from '../../config/demoMode.js';
import type { CommunityStrategy, WealthTier, StrategyCategory } from '../../types/index.js';
import { SEEDED_STRATEGIES } from '../../data/communitySeeds.js';

type SortOption = 'trending' | 'newest' | 'score_impact';

interface TrendingFeedProps {
  filterTier?: WealthTier;           // if set, only show strategies for this tier
  savedIds?: Set<string>;
  upvotedIds?: Set<string>;
  onSave?: (id: string) => void;
  onUpvote?: (id: string) => void;
  onTryThis?: (id: string) => void;
  className?: string;
}

const ALL_CATEGORIES: { id: StrategyCategory | 'all'; label: string }[] = [
  { id: 'all',        label: 'All' },
  { id: 'tax',        label: 'Tax' },
  { id: 'pillar',     label: 'Pillars' },
  { id: 'investment', label: 'Investing' },
  { id: 'savings',    label: 'Savings' },
  { id: 'debt',       label: 'Debt' },
  { id: 'crypto',     label: 'Crypto' },
  { id: 'protection', label: 'Protection' },
];

const PAGE_SIZE = 6;

export function TrendingFeed({
  filterTier,
  savedIds = new Set(),
  upvotedIds = new Set(),
  onSave,
  onUpvote,
  onTryThis,
  className,
}: TrendingFeedProps) {
  const [search,      setSearch]      = useState('');
  const [category,    setCategory]    = useState<StrategyCategory | 'all'>('all');
  const [sort,        setSort]        = useState<SortOption>('trending');
  const [page,        setPage]        = useState(1);

  // Use seeded data in demo mode; in live mode would fetch from /api/community/strategies
  const rawStrategies: CommunityStrategy[] = IS_DEMO_MODE ? SEEDED_STRATEGIES : SEEDED_STRATEGIES;

  const filtered = useMemo(() => {
    let list = rawStrategies.filter((s) => s.is_active);

    // Tier filter
    if (filterTier) {
      list = list.filter((s) => s.tier === filterTier);
    }

    // Category filter
    if (category !== 'all') {
      list = list.filter((s) => s.category === category);
    }

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) => s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
      );
    }

    // Sort
    switch (sort) {
      case 'trending':
        list = [...list].sort((a, b) => (b.upvotes + b.adoption_count) - (a.upvotes + a.adoption_count));
        break;
      case 'newest':
        list = [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));
        break;
      case 'score_impact':
        list = [...list].sort((a, b) => (b.avg_score_improvement ?? 0) - (a.avg_score_improvement ?? 0));
        break;
    }

    return list;
  }, [rawStrategies, filterTier, category, search, sort]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated  = filtered.slice(0, page * PAGE_SIZE);

  const hydratedStrategies = paginated.map((s) => ({
    ...s,
    isSaved: savedIds.has(s.id),
    isUpvoted: upvotedIds.has(s.id),
  }));

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search + Sort bar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search strategies…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-700"
          />
        </div>
        <div className="flex items-center gap-1">
          <SortAsc className="w-4 h-4 text-slate-400" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="text-xs border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-2 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="trending">Trending</option>
            <option value="score_impact">Most Impact</option>
            <option value="newest">Newest</option>
          </select>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl overflow-x-auto">
        {ALL_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => { setCategory(c.id as StrategyCategory | 'all'); setPage(1); }}
            className={cn(
              'flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
              category === c.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Results count */}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {filtered.length} {filtered.length === 1 ? 'strategy' : 'strategies'} found
      </p>

      {/* Strategy cards grid */}
      {hydratedStrategies.length === 0 ? (
        <Card className="p-10 text-center">
          <Filter className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No strategies found</p>
          <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or search term</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {hydratedStrategies.map((strategy) => (
            <StrategyCard
              key={strategy.id}
              strategy={strategy}
              onSave={onSave}
              onUpvote={onUpvote}
              onTryThis={onTryThis}
            />
          ))}
        </div>
      )}

      {/* Load more */}
      {page < totalPages && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setPage((p) => p + 1)}
            className="px-6 py-2.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-sm font-semibold rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
          >
            Load more ({filtered.length - page * PAGE_SIZE} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
