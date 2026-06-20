/**
 * src/components/sharing/SharingScreen.tsx
 * Main Phase 7 sharing hub — Wealth Card + Referral System.
 *
 * Tabs: My Wealth Card | Share Progress | Refer Friends
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, TrendingUp, Users } from 'lucide-react';
import { Tabs, type TabItem } from '../ui/index.js';
import { WealthCard } from './WealthCard.js';
import { ReferralHub } from './ReferralHub.js';
import { ScoreShareModal } from './ScoreShareModal.js';
import { useAuth } from '../../auth/AuthContext.js';
import { BADGE_REGISTRY } from '../../config/badges.js';
import { IS_DEMO_MODE } from '../../config/demoMode.js';
import type { EarnedBadge, PillarType, WealthTier } from '../../types/index.js';

type TabId = 'card' | 'progress' | 'referral';

const TABS: TabItem[] = [
  { id: 'card',     label: 'My Wealth Card', icon: CreditCard },
  { id: 'progress', label: 'Share Progress', icon: TrendingUp },
  { id: 'referral', label: 'Refer Friends',  icon: Users },
];

// Demo data
const DEMO_PILLARS: PillarType[] = ['employment', 'dividends', 'rental'];
const DEMO_BADGES: EarnedBadge[] = [
  { badge_id: 'score_550', earned_at: '2025-11-01' },
  { badge_id: 'five_pillars', earned_at: '2025-03-10' },
  { badge_id: 'early_adopter', earned_at: '2025-01-15' },
];

export function SharingScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('card');
  const [showScoreShare, setShowScoreShare] = useState(false);

  const wealthScore = user?.wealth_score ?? 634;
  const level = user?.level ?? 5;
  const displayName = user?.display_name ?? 'WealthBuilder2025';

  const tier: WealthTier =
    wealthScore >= 800 ? 'diamond' :
    wealthScore >= 700 ? 'platinum' :
    wealthScore >= 550 ? 'gold' :
    wealthScore >= 400 ? 'investor' :
    wealthScore >= 200 ? 'builder' : 'starter';

  const levelTitles = [
    'Starter', 'Builder', 'Climber', 'Investor', 'Wealth Creator', 'Elite', 'Diamond',
  ];
  const levelTitle = levelTitles[Math.min(level - 1, levelTitles.length - 1)] ?? 'Wealth Creator';

  // Build a quick badge registry lookup for WealthCard
  // BADGE_REGISTRY is an array — index by def.id and use def.icon for emoji display
  const badgeRegistry = Object.fromEntries(
    BADGE_REGISTRY.map((def) => [def.id, { name: def.name, emoji: def.icon }])
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Share Your Journey</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Show the world you're building wealth — inspire others to start their journey.
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <Tabs
          tabs={TABS}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as TabId)}
          variant="button"
          activeColor="bg-emerald-600 text-white shadow-md"
          ariaLabel="Sharing sections"
          panelIdPrefix="share-panel"
        />
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">

        {/* ── Wealth Card ── */}
        {activeTab === 'card' && (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center"
          >
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 text-center">
              Your unique WealthUp identity card — share it anywhere.
            </p>
            <WealthCard
              username={displayName}
              avatarEmoji="🦁"
              tier={tier}
              wealthScore={wealthScore}
              level={level}
              levelTitle={levelTitle}
              pillars={IS_DEMO_MODE ? DEMO_PILLARS : []}
              earnedBadges={IS_DEMO_MODE ? DEMO_BADGES : []}
              badgeRegistry={badgeRegistry}
              motto="Building generational wealth, one pillar at a time."
            />
          </motion.div>
        )}

        {/* ── Share Progress ── */}
        {activeTab === 'progress' && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="max-w-sm mx-auto space-y-4"
          >
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
              Celebrate and share your financial milestones.
            </p>

            {/* Score milestone share */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Score Milestone</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Share a score improvement</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                Share your Wealth Score journey — inspiring others is one of the most powerful things you can do for the community.
              </p>
              <button
                onClick={() => setShowScoreShare(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
              >
                <TrendingUp className="w-4 h-4" />
                Share My Score
              </button>
            </div>

            {/* Wealth card quick share */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Wealth Card</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Download your identity card</p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('card')}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium transition-colors"
              >
                <CreditCard className="w-4 h-4" />
                View My Wealth Card
              </button>
            </div>

            {/* Community message */}
            <div className="text-center">
              <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                "Real wealth is built publicly, inspired by community." — WealthUp community values
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Referral Hub ── */}
        {activeTab === 'referral' && (
          <motion.div
            key="referral"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <ReferralHub />
          </motion.div>
        )}

      </AnimatePresence>

      {/* Score Share Modal */}
      <ScoreShareModal
        isOpen={showScoreShare}
        onClose={() => setShowScoreShare(false)}
        previousScore={wealthScore - 28}
        currentScore={wealthScore}
        currentTier={tier}
        username={displayName}
      />
    </div>
  );
}
