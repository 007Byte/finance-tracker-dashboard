/**
 * src/components/investments/IntelligenceDashboard.tsx
 * Main Phase 6 screen — Tier-Based Investment Intelligence.
 *
 * Tabs:
 *   Top 10 for Your Tier  →  Full tier list, match-score ranked
 *   One Tier Up           →  Aspirational preview of next tier
 *   Saved                 →  User-bookmarked investments
 *   My Tracker            →  Investments user has logged
 *
 * Legal framing: "What WealthUp users at your tier are exploring."
 * Disclaimer visible on every tab.
 */

import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  Telescope,
  Bookmark,
  ClipboardList,
  RefreshCw,
  Clock,
  Users,
  Star,
  Lock,
} from 'lucide-react';
import { Card, cn, Tabs, type TabItem } from '../ui/index.js';
import { InvestmentCard } from './InvestmentCard.js';
import { InvestmentTracker } from './InvestmentTracker.js';
import { Disclaimer } from './Disclaimer.js';
import { getInvestmentsForTier, getNextTierInvestments } from '../../config/tierInvestments.js';
import { rankInvestments } from '../../utils/matchScore.js';
import { useAuth } from '../../auth/AuthContext.js';
import { useToast } from '../ui/Toast.js';
import { IS_DEMO_MODE } from '../../config/demoMode.js';
import type {
  MatchedInvestment,
  MatchProfileInput,
  UserInvestment,
  PillarType,
  WealthTier,
} from '../../types/index.js';

// ─── Demo profile — Walker Johnson's actual financial profile ─────────────────
const DEMO_PROFILE: MatchProfileInput = {
  tier: 'platinum',
  existingPillars: ['employment', 'freelance', 'dividends', 'crypto_yield', 'other'] as PillarType[],
  liquidSavings: 59_000,
  monthlyIncome: 9_862,
  debtToIncome: 0,
  hasCrypto: true,
  taxVehicleUtilization: 0.30,
  isBusinessOwner: true,
  wealthScore: 728,
};

// ─── Tab config ────────────────────────────────────────────────────────────────
type TabId = 'top10' | 'next_tier' | 'saved' | 'tracker';

const TABS_BASE: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'top10',     label: 'My Top 10',    icon: TrendingUp },
  { id: 'next_tier', label: 'One Tier Up',  icon: Telescope },
  { id: 'saved',     label: 'Saved',        icon: Bookmark },
  { id: 'tracker',   label: 'My Tracker',   icon: ClipboardList },
];

// ─── Tier display helpers ──────────────────────────────────────────────────────
const TIER_LABELS: Record<WealthTier, string> = {
  starter:  'Starter',
  builder:  'Builder',
  investor: 'Investor',
  gold:     'Gold',
  platinum: 'Platinum',
  diamond:  'Diamond',
};

const TIER_COLORS: Record<WealthTier, string> = {
  starter:  'text-red-600 dark:text-red-400',
  builder:  'text-amber-600 dark:text-amber-400',
  investor: 'text-slate-500 dark:text-slate-400',
  gold:     'text-yellow-600 dark:text-yellow-400',
  platinum: 'text-purple-600 dark:text-purple-400',
  diamond:  'text-sky-600 dark:text-sky-400',
};

const TIER_ORDER: WealthTier[] = ['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond'];

function getNextTier(tier: WealthTier): WealthTier | null {
  const idx = TIER_ORDER.indexOf(tier);
  return idx >= 0 && idx < TIER_ORDER.length - 1 ? TIER_ORDER[idx + 1] : null;
}

// ─── Component ────────────────────────────────────────────────────────────

export function IntelligenceDashboard() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabId>('top10');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [trackedInvestments, setTrackedInvestments] = useState<UserInvestment[]>([]);
  const [trackerTarget, setTrackerTarget] = useState<MatchedInvestment | null>(null);
  const [lastRefreshed] = useState(new Date());

  // Build profile from auth user or demo
  const profile: MatchProfileInput = useMemo(() => {
    if (IS_DEMO_MODE || !user) return DEMO_PROFILE;
    return {
      tier: (user.wealth_score >= 800 ? 'diamond' :
             user.wealth_score >= 700 ? 'platinum' :
             user.wealth_score >= 550 ? 'gold' :
             user.wealth_score >= 400 ? 'investor' :
             user.wealth_score >= 200 ? 'builder' : 'starter') as WealthTier,
      existingPillars: ['employment'] as PillarType[], // would come from pillar API
      liquidSavings: 15_000,
      monthlyIncome: 7_500,
      debtToIncome: 0.28,
      hasCrypto: false,
      taxVehicleUtilization: 0.4,
      isBusinessOwner: false,
      wealthScore: user.wealth_score ?? 485,
    };
  }, [user]);

  const wealthScore = IS_DEMO_MODE ? DEMO_PROFILE.wealthScore : (user?.wealth_score ?? 485);
  const nextTier = getNextTier(profile.tier);

  // Build ranked investment lists
  const topInvestments = useMemo(
    () => rankInvestments(getInvestmentsForTier(profile.tier), profile, savedIds),
    [profile, savedIds],
  );

  const nextTierInvestments = useMemo(
    () => nextTier ? rankInvestments(getNextTierInvestments(profile.tier), profile, savedIds) : [],
    [profile, nextTier, savedIds],
  );

  const savedInvestments = useMemo(
    () => topInvestments.filter(inv => savedIds.has(inv.id)),
    [topInvestments, savedIds],
  );

  const trackedInvestmentIds = useMemo(
    () => new Set(trackedInvestments.map(t => t.investment_id)),
    [trackedInvestments],
  );

  // Memoize investment lookup maps to enable O(1) access in render loops
  const topInvestmentMap = useMemo(
    () => new Map(topInvestments.map(inv => [inv.id, inv])),
    [topInvestments],
  );

  const nextTierInvestmentMap = useMemo(
    () => new Map(nextTierInvestments.map(inv => [inv.id, inv])),
    [nextTierInvestments],
  );

  // ─── Handlers ─────────────────────────────────────────────────────────────────

  const handleSave = useCallback((id: string, saved: boolean) => {
    setSavedIds(prev => {
      const next = new Set(prev);
      if (saved) next.add(id); else next.delete(id);
      return next;
    });
  }, []);

  const handleDidThis = useCallback((investment: MatchedInvestment) => {
    setTrackerTarget(investment);
  }, []);

  const handleTrackerConfirm = useCallback((entry: Omit<UserInvestment, 'id' | 'profile_id'>) => {
    const newEntry: UserInvestment = {
      ...entry,
      id: `inv-${Date.now()}`,
      profile_id: user?.profile_id ?? 'demo',
    };
    setTrackedInvestments(prev => [...prev, newEntry]);
    // Don't close modal yet — show success step
  }, [user]);

  const handleLearnMore = useCallback((investmentTitle: string) => {
    addToast({
      type: 'info',
      title: investmentTitle,
      description: 'Detailed investment research will be available in the next release.',
    });
  }, [addToast]);

  // ─── Summary stats ─────────────────────────────────────────────────────────────
  const topMatchScore = topInvestments[0]?.matchScore ?? 0;
  const communityUserCount = topInvestments.reduce((sum, inv) => sum + inv.communityAdoptionCount, 0);

  // ─── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4 mb-1">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Investment Intelligence
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              What WealthUp users at the{' '}
              <span className={cn('font-semibold', TIER_COLORS[profile.tier])}>
                {TIER_LABELS[profile.tier]}
              </span>{' '}
              tier are exploring right now.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 flex-shrink-0 mt-1">
            <RefreshCw className="w-3 h-3" />
            <span>{lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Top Match</span>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{topMatchScore}%</p>
          <p className="text-xs text-slate-400">Best fit for you</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Bookmark className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Saved</span>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{savedIds.size}</p>
          <p className="text-xs text-slate-400">Investments saved</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <ClipboardList className="w-4 h-4 text-purple-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Tracking</span>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{trackedInvestments.length}</p>
          <p className="text-xs text-slate-400">In progress</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-indigo-500" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Community</span>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {(communityUserCount / 1000).toFixed(0)}K+
          </p>
          <p className="text-xs text-slate-400">Total adoptions</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <Tabs
          tabs={TABS_BASE.map(tab => ({
            ...tab,
            badge: (tab.id === 'saved' && savedIds.size > 0) || (tab.id === 'tracker' && trackedInvestments.length > 0)
              ? (
                <span className="text-xs rounded-full px-1.5 py-0.5 font-bold bg-white/20 text-white">
                  {tab.id === 'saved' ? savedIds.size : trackedInvestments.length}
                </span>
              )
              : undefined,
          }))}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as TabId)}
          variant="button"
          activeColor="bg-blue-600 text-white shadow-md"
          ariaLabel="Investment sections"
          panelIdPrefix="invest-panel"
        />
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">

        {/* ── Top 10 ── */}
        {activeTab === 'top10' && (
          <motion.div
            key="top10"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Personalised Top 10 — {TIER_LABELS[profile.tier]} Tier
              </h2>
              <span className="text-xs text-slate-400">Sorted by match score</span>
            </div>

            <div className="space-y-4 mb-6">
              {topInvestments.map(investment => (
                <InvestmentCard
                  key={investment.id}
                  investment={investment}
                  onSave={handleSave}
                  onDidThis={handleDidThis}
                  onLearnMore={() => handleLearnMore(investment.title)}
                />
              ))}
            </div>

            <Disclaimer className="mb-6" />
          </motion.div>
        )}

        {/* ── One Tier Up ── */}
        {activeTab === 'next_tier' && (
          <motion.div
            key="next_tier"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {nextTier ? (
              <>
                {/* Aspirational banner */}
                <Card className="p-4 mb-4 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/30 dark:to-indigo-950/30 border-purple-200 dark:border-purple-800/40">
                  <div className="flex items-center gap-2 mb-1">
                    <Telescope className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <h2 className="text-base font-semibold text-purple-900 dark:text-purple-200">
                      {TIER_LABELS[nextTier]} Tier Preview
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-purple-200 dark:bg-purple-800 text-purple-700 dark:text-purple-300 font-medium">
                      Aspirational
                    </span>
                  </div>
                  <p className="text-sm text-purple-700 dark:text-purple-300">
                    These are investments that WealthUp users at the{' '}
                    <strong>{TIER_LABELS[nextTier]}</strong> tier are currently exploring.
                    They're shown for inspiration — focus on your current tier first!
                  </p>
                </Card>

                <div className="space-y-4 mb-6">
                  {nextTierInvestments.map(investment => (
                    <InvestmentCard
                      key={investment.id}
                      investment={investment}
                      onSave={handleSave}
                      onDidThis={handleDidThis}
                      onLearnMore={() => handleLearnMore(investment.title)}
                      isAspirational
                    />
                  ))}
                </div>

                <Disclaimer className="mb-6" />
              </>
            ) : (
              // Diamond tier — no "next"
              <Card className="p-8 text-center">
                <div className="text-4xl mb-3">💎</div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  You're at the Diamond Tier
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                  You've reached the highest wealth tier. Your focus now is legacy building, estate optimisation, and generational wealth transfer.
                </p>
                <button
                  onClick={() => setActiveTab('top10')}
                  className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
                >
                  View Your Diamond Tier Strategies →
                </button>
              </Card>
            )}
          </motion.div>
        )}

        {/* ── Saved ── */}
        {activeTab === 'saved' && (
          <motion.div
            key="saved"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {savedInvestments.length === 0 ? (
              <Card className="p-8 text-center">
                <Bookmark className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  No saved investments yet
                </h3>
                <p className="text-sm text-slate-400">
                  Tap the bookmark icon on any investment card to save it for later.
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {savedInvestments.map(investment => (
                  <InvestmentCard
                    key={investment.id}
                    investment={investment}
                    onSave={handleSave}
                    onDidThis={handleDidThis}
                    onLearnMore={() => handleLearnMore(investment.title)}
                  />
                ))}
              </div>
            )}
            <Disclaimer className="mt-6" />
          </motion.div>
        )}

        {/* ── My Tracker ── */}
        {activeTab === 'tracker' && (
          <motion.div
            key="tracker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {trackedInvestments.length === 0 ? (
              <Card className="p-8 text-center">
                <ClipboardList className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  No investments tracked yet
                </h3>
                <p className="text-sm text-slate-400 mb-4">
                  Tap "I Did This" on any investment card to start tracking your progress and Wealth Score impact.
                </p>
                <button
                  onClick={() => setActiveTab('top10')}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
                >
                  Browse My Top 10 →
                </button>
              </Card>
            ) : (
              <div className="space-y-3">
                {trackedInvestments.map(entry => {
                  const investment = topInvestmentMap.get(entry.investment_id)
                    ?? nextTierInvestmentMap.get(entry.investment_id);

                  return (
                    <Card key={entry.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {investment?.title ?? entry.investment_id}
                          </p>
                          <div className="flex items-center gap-3 mt-1">
                            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                              <Calendar className="w-3 h-3" />
                              Started {new Date(entry.started_at).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                              <Star className="w-3 h-3 text-amber-500" />
                              Score at start: {entry.score_at_start}
                            </div>
                          </div>
                          {entry.review_date && (
                            <div className="flex items-center gap-1 mt-1 text-xs text-blue-500 dark:text-blue-400">
                              <Clock className="w-3 h-3" />
                              Review reminder: {new Date(entry.review_date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                        <span className={cn(
                          'text-xs font-medium px-2 py-1 rounded-full flex-shrink-0',
                          entry.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                          entry.status === 'paused' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                          'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400',
                        )}>
                          {entry.status}
                        </span>
                      </div>
                      {entry.score_at_review !== null && (
                        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                          <p className={cn(
                            'text-sm font-semibold',
                            entry.score_at_review > entry.score_at_start
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400',
                          )}>
                            {entry.score_at_review > entry.score_at_start
                              ? `🎉 Score improved by +${entry.score_at_review - entry.score_at_start} pts!`
                              : `Score: ${entry.score_at_review} (keep going!)`}
                          </p>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
            <Disclaimer className="mt-6" />
          </motion.div>
        )}

      </AnimatePresence>

      {/* Investment Tracker Modal */}
      <AnimatePresence>
        {trackerTarget && (
          <InvestmentTracker
            investment={trackerTarget}
            currentWealthScore={wealthScore}
            onClose={() => setTrackerTarget(null)}
            onConfirm={(entry) => {
              handleTrackerConfirm(entry);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Missing import fix
function Calendar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
