/**
 * src/components/community/CommunityHub.tsx
 * Main Community Hub — tabbed layout.
 * Tabs: Trending | My Tier | One Tier Up | Challenges | My Contributions | Action Plan
 *
 * PRIVACY ENFORCEMENT:
 *  - Junior profiles (profile_type === 'child') are blocked with an age-gate.
 *  - Strategy cards never receive display_name — only avatar character + tier.
 *  - No financial figures appear in community-facing views.
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp, Users, ArrowUpCircle, Trophy, BookOpen,
  ClipboardList, Plus, Lock
} from 'lucide-react';
import { Card, cn, Tabs, type TabItem } from '../ui/index.js';
import { TrendingFeed } from './TrendingFeed.js';
import { TierView } from './TierView.js';
import { ChallengesHub } from './ChallengesHub.js';
import { ActionPlan } from './ActionPlan.js';
import { ShareStrategyModal } from './ShareStrategyModal.js';
import type { CommunityStrategy, WealthTier } from '../../types/index.js';
import { getWealthTier } from '../../types/index.js';
import { useProfile } from '../../context/ProfileContext.js';
import { useAuth } from '../../auth/useAuth.js';
import { SEEDED_STRATEGIES } from '../../data/communitySeeds.js';

type HubTab = 'trending' | 'my_tier' | 'one_up' | 'challenges' | 'contributions' | 'action_plan';

const BASE_TABS: TabItem[] = [
  { id: 'trending',      label: 'Trending',        icon: TrendingUp   },
  { id: 'my_tier',       label: 'My Tier',         icon: Users        },
  { id: 'one_up',        label: 'One Tier Up',     icon: ArrowUpCircle},
  { id: 'challenges',    label: 'Challenges',      icon: Trophy       },
  { id: 'contributions', label: 'My Contributions',icon: BookOpen     },
  { id: 'action_plan',   label: 'Action Plan',     icon: ClipboardList},
];

// Next tier helper
const TIER_NEXT: Partial<Record<WealthTier, WealthTier>> = {
  starter:  'builder',
  builder:  'investor',
  investor: 'gold',
  gold:     'platinum',
  platinum: 'diamond',
};

export function CommunityHub() {
  const { user } = useAuth();
  const { activeProfile } = useProfile();
  const wealthScore  = user?.wealth_score ?? 0;
  const userTier     = getWealthTier(wealthScore);
  const nextTier     = TIER_NEXT[userTier];
  const isJunior     = activeProfile?.profile_type === 'child';

  const [activeTab,    setActiveTab]    = useState<HubTab>('trending');
  const [showShare,    setShowShare]    = useState(false);
  const [savedIds,     setSavedIds]     = useState<Set<string>>(new Set(['seed-002', 'seed-006']));
  const [upvotedIds,   setUpvotedIds]   = useState<Set<string>>(new Set(['seed-001', 'seed-005']));
  const [myStrategies, setMyStrategies] = useState<CommunityStrategy[]>([]);

  // ── Privacy: Junior profiles cannot access community ──────────────────────
  if (isJunior) {
    return (
      <div className="p-8 max-w-md mx-auto text-center">
        <Card className="p-8">
          <Lock className="w-12 h-12 text-slate-400 mx-auto mb-4" aria-hidden="true" />
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Community Not Available</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            The Community Hub is available for adult profiles only. Ask a parent or guardian to explore community features on their profile.
          </p>
        </Card>
      </div>
    );
  }

  const handleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const handleUpvote = useCallback((id: string) => {
    setUpvotedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const handleTryThis = useCallback((id: string) => {
    setSavedIds((prev) => { const n = new Set(prev); n.add(id); return n; });
    setActiveTab('action_plan');
  }, []);

  const handleShareSubmit = useCallback((draft: Omit<CommunityStrategy, 'id' | 'contributor_profile_id' | 'upvotes' | 'adoption_count' | 'avg_score_improvement' | 'created_at' | 'is_active' | 'is_verified'>) => {
    const newStrategy: CommunityStrategy = {
      ...draft,
      id: `user-${Date.now()}`,
      contributor_profile_id: user?.profile_id ?? null,
      upvotes: 0,
      adoption_count: 0,
      avg_score_improvement: null,
      created_at: new Date().toISOString(),
      is_active: true,
      is_verified: false,
      // Privacy: only expose character, not real name
      sharedByCharacter: 'You',
      sharedByTier: userTier,
    };
    setMyStrategies((prev) => [newStrategy, ...prev]);
  }, [user?.profile_id, userTier]);

  const savedCount    = savedIds.size;
  const pendingCount  = 0; // In live mode: count not_started + in_progress

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Community Hub</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Anonymous strategies from {(18420).toLocaleString()} WealthUp members · Your identity is always protected
          </p>
        </div>
        <button
          onClick={() => setShowShare(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-sm font-bold transition-colors flex-shrink-0 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Share Strategy
        </button>
      </div>

      {/* Community stats banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Active Members',    value: '18,420',  color: 'text-pink-600' },
          { label: 'Strategies Shared', value: '2,847',   color: 'text-indigo-600' },
          { label: 'Avg Score Gain',    value: '+31 pts', color: 'text-emerald-600' },
          { label: 'My Tier',           value: userTier.charAt(0).toUpperCase() + userTier.slice(1), color: 'text-amber-600' },
        ].map((stat) => (
          <Card key={stat.label} className="p-3 text-center">
            <p className={cn('text-xl font-black', stat.color)}>{stat.value}</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Tab bar */}
      <div className="overflow-x-auto">
        <Tabs
          tabs={BASE_TABS.map((tab) => ({
            ...tab,
            badge: tab.id === 'action_plan' && savedCount > 0 ? (
              <span className="w-4 h-4 bg-indigo-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                {savedCount}
              </span>
            ) : undefined,
          }))}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as HubTab)}
          variant="pill"
          ariaLabel="Community sections"
          panelIdPrefix="community-panel"
          className="w-max"
        />
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'trending' && (
            <TrendingFeed
              savedIds={savedIds}
              upvotedIds={upvotedIds}
              onSave={handleSave}
              onUpvote={handleUpvote}
              onTryThis={handleTryThis}
            />
          )}

          {activeTab === 'my_tier' && (
            <TierView
              tier={userTier}
              userScore={wealthScore}
              savedIds={savedIds}
              upvotedIds={upvotedIds}
              onSave={handleSave}
              onUpvote={handleUpvote}
              onTryThis={handleTryThis}
            />
          )}

          {activeTab === 'one_up' && nextTier ? (
            <TierView
              tier={nextTier}
              userScore={wealthScore}
              isOneUp={true}
              savedIds={savedIds}
              upvotedIds={upvotedIds}
              onSave={handleSave}
              onUpvote={handleUpvote}
              onTryThis={handleTryThis}
            />
          ) : activeTab === 'one_up' ? (
            <Card className="p-10 text-center">
              <Trophy className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">You're at the Diamond tier — the peak of WealthUp!</p>
              <p className="text-xs text-slate-400 mt-1">Share your wisdom with the community.</p>
            </Card>
          ) : null}

          {activeTab === 'challenges' && (
            <ChallengesHub userTier={userTier} />
          )}

          {activeTab === 'contributions' && (
            <ContributionsTab strategies={myStrategies} />
          )}

          {activeTab === 'action_plan' && (
            <ActionPlan />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Share modal */}
      <ShareStrategyModal
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        onSubmit={handleShareSubmit}
        userTier={userTier}
        userScore={wealthScore}
      />
    </div>
  );
}

// ─── My Contributions tab ─────────────────────────────────────────────────────

interface ContributionsTabProps {
  strategies: CommunityStrategy[];
}

function ContributionsTab({ strategies }: ContributionsTabProps) {
  if (strategies.length === 0) {
    return (
      <Card className="p-10 text-center">
        <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No contributions yet</p>
        <p className="text-xs text-slate-400 mt-1">
          Share a strategy that worked for you and earn +100 XP. Your avatar and tier are shown — never your real name.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        You've shared {strategies.length} {strategies.length === 1 ? 'strategy' : 'strategies'}. Community stats update as other members try and report results.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {strategies.map((s) => (
          <Card key={s.id} className="p-4">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{s.title}</h4>
              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-full flex-shrink-0">
                Pending Review
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{s.description.slice(0, 100)}…</p>
            <div className="mt-2 flex items-center gap-3 text-[10px] text-slate-400">
              <span>0 upvotes</span>
              <span>0 adopted</span>
              <span className="capitalize">{s.category}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
