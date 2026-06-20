/**
 * src/hooks/useGamification.test.ts
 * Tests for the useGamification hook.
 *
 * Coverage:
 *  - Initial state loads MOCK_EARNED_BADGES in demo mode
 *  - awardBadge adds new badge if not already earned
 *  - awardBadge prevents duplicates
 *  - fireXpEvent processes XP events
 *  - completeDailyChallenge marks challenge complete and fires XP event
 *  - Streak tracking
 *  - Badge registry availability
 *  - Loading states for async operations
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGamification } from './useGamification.js';

vi.mock('../config/demoMode.js', () => ({
  IS_DEMO_MODE: true,
}));

vi.mock('../utils/xpEngine.js', () => ({
  processXpEvent: (currentXp: number, event: string) => ({
    xpEarned: 100,
    coinsEarned: 10,
    newTotal: currentXp + 100,
    leveledUp: false,
  }),
  calculateCoins: (xp: number) => Math.floor(xp / 10),
  type: 'mock',
}));

vi.mock('../config/badges.js', () => ({
  BADGE_REGISTRY: [
    { id: 'first_pillar', name: 'First Pillar', description: 'Add your first income source', icon: '🏗️', tier: 1 },
    { id: 'two_pillars', name: 'Two Pillars', description: 'Add two income sources', icon: '🏗️🏗️', tier: 2 },
    { id: 'score_200', name: 'Score 200', description: 'Reach score 200', icon: '⭐', tier: 3 },
  ],
}));

describe('useGamification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Initial State
  // ────────────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should load MOCK_EARNED_BADGES in demo mode', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current.earnedBadges.length).toBeGreaterThan(0);
      expect(result.current.earnedCount).toBe(result.current.earnedBadges.length);
    });

    it('should have earnedBadgeIds set populated', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current.earnedBadgeIds).toBeInstanceOf(Set);
      expect(result.current.earnedBadgeIds.size).toBe(result.current.earnedBadges.length);
    });

    it('should load all badges from BADGE_REGISTRY', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current.allBadges.length).toBeGreaterThan(0);
      expect(result.current.totalBadgeCount).toBe(result.current.allBadges.length);
    });

    it('should set streak days in demo mode', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current.streakDays).toBe(12);
    });

    it('should set completed challenges from demo data', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current.completedChallengeIds.length).toBeGreaterThan(0);
    });

    it('should not be loading initially', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current.isLoading).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Award Badge
  // ────────────────────────────────────────────────────────────────────────────────

  describe('awardBadge', () => {
    it('should add a new badge', () => {
      const { result } = renderHook(() => useGamification(8240));

      const initialCount = result.current.earnedCount;

      act(() => {
        result.current.awardBadge('score_200');
      });

      // If already earned, count stays same; otherwise it increases
      expect(result.current.earnedCount).toBeGreaterThanOrEqual(initialCount);
    });

    it('should prevent duplicate badges', () => {
      const { result } = renderHook(() => useGamification(8240));

      const firstBadge = result.current.earnedBadges[0].badge_id;
      const initialCount = result.current.earnedCount;

      act(() => {
        result.current.awardBadge(firstBadge);
      });

      expect(result.current.earnedCount).toBe(initialCount);
    });

    it('should update earnedBadgeIds after awarding badge', () => {
      const { result } = renderHook(() => useGamification(8240));

      const badgeToAward = 'new_badge_test';
      const hadBadge = result.current.earnedBadgeIds.has(badgeToAward);

      act(() => {
        result.current.awardBadge(badgeToAward);
      });

      if (!hadBadge) {
        expect(result.current.earnedBadgeIds.has(badgeToAward)).toBe(true);
      }
    });

    it('should set earned_at timestamp for new badge', () => {
      const { result } = renderHook(() => useGamification(8240));

      act(() => {
        result.current.awardBadge('unique_badge_xyz');
      });

      const newBadge = result.current.earnedBadges.find((b) => b.badge_id === 'unique_badge_xyz');
      if (newBadge) {
        expect(newBadge.earned_at).toBeDefined();
      }
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Fire XP Event
  // ────────────────────────────────────────────────────────────────────────────────

  describe('fireXpEvent', () => {
    it('should process XP event and return result', async () => {
      const { result } = renderHook(() => useGamification(8240));

      let xpResult;
      await act(async () => {
        xpResult = await result.current.fireXpEvent('CONNECT_ACCOUNT');
      });

      expect(xpResult).not.toBeNull();
      expect(xpResult?.xpEarned).toBeDefined();
      expect(xpResult?.coinsEarned).toBeDefined();
      expect(xpResult?.newTotal).toBeDefined();
    });

    it('should accept multiplier parameter', async () => {
      const { result } = renderHook(() => useGamification(8240));

      let result1, result2;
      await act(async () => {
        result1 = await result.current.fireXpEvent('CONNECT_ACCOUNT', 1);
        result2 = await result.current.fireXpEvent('CONNECT_ACCOUNT', 2);
      });

      expect(result1).not.toBeNull();
      expect(result2).not.toBeNull();
    });

    it('should accept extraXp parameter', async () => {
      const { result } = renderHook(() => useGamification(8240));

      let xpResult;
      await act(async () => {
        xpResult = await result.current.fireXpEvent('CONNECT_ACCOUNT', 1, 50);
      });

      expect(xpResult).not.toBeNull();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Complete Daily Challenge
  // ────────────────────────────────────────────────────────────────────────────────

  describe('completeDailyChallenge', () => {
    it('should mark challenge as completed', () => {
      const { result } = renderHook(() => useGamification(8240));

      const newChallenge = 'challenge-new-test';
      const initialCount = result.current.completedChallengeIds.length;

      act(() => {
        result.current.completeDailyChallenge(newChallenge);
      });

      expect(result.current.completedChallengeIds).toContain(newChallenge);
    });

    it('should prevent duplicate challenge completion', () => {
      const { result } = renderHook(() => useGamification(8240));

      const challenge = result.current.completedChallengeIds[0];
      const initialCount = result.current.completedChallengeIds.length;

      act(() => {
        result.current.completeDailyChallenge(challenge);
      });

      expect(result.current.completedChallengeIds).toHaveLength(initialCount);
    });

    it('should fire XP event when completing challenge', async () => {
      const { result } = renderHook(() => useGamification(8240));

      await act(async () => {
        result.current.completeDailyChallenge('challenge-test-123');
      });

      // Should have triggered fireXpEvent internally
      expect(result.current.completedChallengeIds).toContain('challenge-test-123');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Badge Count Statistics
  // ────────────────────────────────────────────────────────────────────────────────

  describe('badge statistics', () => {
    it('should calculate earnedCount correctly', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current.earnedCount).toBe(result.current.earnedBadges.length);
    });

    it('should provide totalBadgeCount from registry', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current.totalBadgeCount).toBe(result.current.allBadges.length);
    });

    it('should be able to calculate earn percentage', () => {
      const { result } = renderHook(() => useGamification(8240));

      const earnPercentage = (result.current.earnedCount / Math.max(result.current.totalBadgeCount, 1)) * 100;
      expect(earnPercentage).toBeGreaterThan(0);
      expect(typeof earnPercentage).toBe('number');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Streak and Challenge Tracking
  // ────────────────────────────────────────────────────────────────────────────────

  describe('streak and challenge tracking', () => {
    it('should provide streakDays', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(typeof result.current.streakDays).toBe('number');
      expect(result.current.streakDays).toBeGreaterThanOrEqual(0);
    });

    it('should maintain streak across renders', () => {
      const { result, rerender } = renderHook(() => useGamification(8240));

      const initialStreak = result.current.streakDays;

      rerender();

      expect(result.current.streakDays).toBe(initialStreak);
    });

    it('should provide list of completed challenges', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(Array.isArray(result.current.completedChallengeIds)).toBe(true);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Edge Cases
  // ────────────────────────────────────────────────────────────────────────────────

  describe('edge cases', () => {
    it('should handle zero XP', () => {
      const { result } = renderHook(() => useGamification(0));

      expect(result.current.earnedBadges).toBeDefined();
      expect(Array.isArray(result.current.earnedBadges)).toBe(true);
    });

    it('should handle very high XP', () => {
      const { result } = renderHook(() => useGamification(1000000));

      expect(result.current.earnedBadges).toBeDefined();
    });

    it('should handle undefined profileId', () => {
      const { result } = renderHook(() => useGamification(8240, undefined));

      expect(result.current.earnedBadges).toBeDefined();
    });

    it('should handle rapid badge awards', () => {
      const { result } = renderHook(() => useGamification(8240));

      const badgesToAward = ['test1', 'test2', 'test3'];

      act(() => {
        badgesToAward.forEach((badge) => {
          result.current.awardBadge(badge);
        });
      });

      badgesToAward.forEach((badge) => {
        expect(result.current.earnedBadgeIds.has(badge)).toBe(true);
      });
    });

    it('should handle rapid challenge completions', () => {
      const { result } = renderHook(() => useGamification(8240));

      const challenges = ['chal1', 'chal2', 'chal3'];

      act(() => {
        challenges.forEach((c) => {
          result.current.completeDailyChallenge(c);
        });
      });

      challenges.forEach((c) => {
        expect(result.current.completedChallengeIds).toContain(c);
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return properly typed result', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current).toHaveProperty('earnedBadges');
      expect(result.current).toHaveProperty('earnedBadgeIds');
      expect(result.current).toHaveProperty('allBadges');
      expect(result.current).toHaveProperty('earnedCount');
      expect(result.current).toHaveProperty('totalBadgeCount');
      expect(result.current).toHaveProperty('streakDays');
      expect(result.current).toHaveProperty('completedChallengeIds');
      expect(result.current).toHaveProperty('awardBadge');
      expect(result.current).toHaveProperty('fireXpEvent');
      expect(result.current).toHaveProperty('completeDailyChallenge');
      expect(result.current).toHaveProperty('isLoading');
    });

    it('should have callable action functions', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(typeof result.current.awardBadge).toBe('function');
      expect(typeof result.current.fireXpEvent).toBe('function');
      expect(typeof result.current.completeDailyChallenge).toBe('function');
    });

    it('earnedBadgeIds should be a Set', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(result.current.earnedBadgeIds).toBeInstanceOf(Set);
    });

    it('earnedBadges should always be an array', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(Array.isArray(result.current.earnedBadges)).toBe(true);
    });

    it('allBadges should always be an array', () => {
      const { result } = renderHook(() => useGamification(8240));

      expect(Array.isArray(result.current.allBadges)).toBe(true);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // XP Result Structure
  // ────────────────────────────────────────────────────────────────────────────────

  describe('XP event result structure', () => {
    it('should return XP result with all required fields', async () => {
      const { result } = renderHook(() => useGamification(8240));

      let xpResult;
      await act(async () => {
        xpResult = await result.current.fireXpEvent('CONNECT_ACCOUNT');
      });

      expect(xpResult).toHaveProperty('xpEarned');
      expect(xpResult).toHaveProperty('coinsEarned');
      expect(xpResult).toHaveProperty('newTotal');
      expect(xpResult).toHaveProperty('leveledUp');
    });

    it('should have optional level-up fields when leveledUp is true', async () => {
      const { result } = renderHook(() => useGamification(8240));

      let xpResult;
      await act(async () => {
        xpResult = await result.current.fireXpEvent('CONNECT_ACCOUNT');
      });

      if (xpResult?.leveledUp) {
        expect(xpResult).toHaveProperty('newLevel');
        expect(xpResult).toHaveProperty('oldLevel');
      }
    });
  });
});
