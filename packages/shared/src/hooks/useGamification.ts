/**
 * src/hooks/useGamification.ts
 * Central hook for gamification state: XP events, earned badges, daily challenges,
 * streak tracking, and WealthCoins balance.
 *
 * Demo mode: uses in-memory mock data.
 * Live mode: REST /api/xp-events and /api/badges.
 */

import { useState, useCallback, useMemo } from 'react';
import { processXpEvent, calculateCoins, type XpEventKey, type XpEventResult } from '../utils/xpEngine.js';
import { BADGE_REGISTRY, type BadgeDefinition } from '../config/badges.js';
import { IS_DEMO_MODE } from '../config/demoMode.js';
import type { EarnedBadge, XpEvent } from '../types/index.js';

// ─── Demo seed data ────────────────────────────────────────────────────────────

const MOCK_EARNED_BADGES: EarnedBadge[] = [
  { badge_id: 'first_pillar',      earned_at: '2025-01-15' },
  { badge_id: 'two_pillars',       earned_at: '2025-02-01' },
  { badge_id: 'five_pillars',      earned_at: '2025-03-10' },
  { badge_id: 'passive_pioneer',   earned_at: '2025-02-01' },
  { badge_id: 'score_200',         earned_at: '2025-02-10' },
  { badge_id: 'score_400',         earned_at: '2025-06-01' },
  { badge_id: 'score_550',         earned_at: '2025-11-01' },
  { badge_id: 'crypto_pioneer',    earned_at: '2025-03-10' },
  { badge_id: 'first_tax_vehicle', earned_at: '2025-01-20' },
  { badge_id: 'family_builder',    earned_at: '2025-01-15' },
  { badge_id: 'junior_coach',      earned_at: '2025-02-01' },
  { badge_id: 'legacy_starter',    earned_at: '2025-01-20' },
  { badge_id: 'streak_3',          earned_at: '2025-01-18' },
  { badge_id: 'week_warrior',      earned_at: '2025-01-22' },
  { badge_id: 'privacy_guard',     earned_at: '2025-01-15' },
  { badge_id: 'first_goal',        earned_at: '2025-01-15' },
  { badge_id: 'goal_crusher',      earned_at: '2025-12-31' },
  { badge_id: 'complete_profile',  earned_at: '2025-01-15' },
  { badge_id: 'first_connection',  earned_at: '2025-01-15' },
  { badge_id: 'early_adopter',     earned_at: '2025-01-15' },
  { badge_id: '529_founder',       earned_at: '2025-02-01' },
  { badge_id: 'diamond_hands',     earned_at: '2025-10-15' },
  { badge_id: 'wealth_score_500',  earned_at: '2025-09-01' },
];

const MOCK_STREAK_DAYS = 12;
const MOCK_DAILY_CHALLENGE_COMPLETED = ['challenge-spend', 'challenge-emergency'];

// ─── Hook ──────────────────────────────────────────────────────────────────────

export interface GamificationState {
  // Badges
  earnedBadges: EarnedBadge[];
  earnedBadgeIds: Set<string>;
  allBadges: BadgeDefinition[];
  earnedCount: number;
  totalBadgeCount: number;

  // Streaks
  streakDays: number;

  // Daily challenges
  completedChallengeIds: string[];

  // Actions
  awardBadge: (badgeId: string) => void;
  fireXpEvent: (event: XpEventKey, multiplier?: number, extraXp?: number) => Promise<XpEventResult | null>;
  completeDailyChallenge: (challengeId: string) => void;
  isLoading: boolean;
}


export function useGamification(currentXp: number, _profileId?: string): GamificationState {
  const [earnedBadges, setEarnedBadges] = useState<EarnedBadge[]>(
    IS_DEMO_MODE ? MOCK_EARNED_BADGES : []
  );
  const [streakDays] = useState(IS_DEMO_MODE ? MOCK_STREAK_DAYS : 0);
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>(
    IS_DEMO_MODE ? MOCK_DAILY_CHALLENGE_COMPLETED : []
  );
  const [isLoading, setIsLoading] = useState(false);

  const earnedBadgeIds = useMemo(
    () => new Set(earnedBadges.map((b) => b.badge_id)),
    [earnedBadges]
  );

  /** Award a badge if not already earned. */
  const awardBadge = useCallback((badgeId: string) => {
    if (earnedBadgeIds.has(badgeId)) return;
    const newBadge: EarnedBadge = { badge_id: badgeId, earned_at: new Date().toISOString() };

    if (IS_DEMO_MODE) {
      setEarnedBadges((prev) => [...prev, newBadge]);
      return;
    }

    // Live mode: persist to server
    fetch('/api/badges', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ badge_id: badgeId }),
    }).then((r) => {
      if (r.ok) setEarnedBadges((prev) => [...prev, newBadge]);
    });
  }, [earnedBadgeIds]);

  /** Fire an XP event and return the result. */
  const fireXpEvent = useCallback(async (
    event: XpEventKey,
    multiplier = 1,
    extraXp = 0,
  ): Promise<XpEventResult | null> => {
    const result = processXpEvent(currentXp, event, multiplier, extraXp);

    if (!IS_DEMO_MODE) {
      setIsLoading(true);
      try {
        const r = await fetch('/api/xp-events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_type: event, multiplier, extra_xp: extraXp }),
        });
        if (!r.ok) return null;
      } catch {
        return null;
      } finally {
        setIsLoading(false);
      }
    }

    return result;
  }, [currentXp]);

  /** Mark a daily challenge as complete. */
  const completeDailyChallenge = useCallback((challengeId: string) => {
    if (completedChallengeIds.includes(challengeId)) return;
    setCompletedChallengeIds((prev) => [...prev, challengeId]);
    fireXpEvent('COMPLETE_DAILY_CHALLENGE');
  }, [completedChallengeIds, fireXpEvent]);

  return {
    earnedBadges,
    earnedBadgeIds,
    allBadges: BADGE_REGISTRY,
    earnedCount: earnedBadges.length,
    totalBadgeCount: BADGE_REGISTRY.length,
    streakDays,
    completedChallengeIds,
    awardBadge,
    fireXpEvent,
    completeDailyChallenge,
    isLoading,
  };
}
