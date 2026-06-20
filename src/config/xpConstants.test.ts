/**
 * src/config/xpConstants.test.ts
 * Test suite for XP constants and utility functions
 */

import { describe, it, expect } from 'vitest';
import {
  XP_EVENTS,
  VALID_XP_EVENT_KEYS,
  getStreakMultiplier,
  calculateCoins,
  type XpEventKey,
} from './xpConstants.js';

describe('xpConstants.ts', () => {
  // ─── XP_EVENTS ─────────────────────────────────────────────────────

  describe('XP_EVENTS', () => {
    it('should have XP values for all event types', () => {
      expect(XP_EVENTS.CONNECT_ACCOUNT).toBeDefined();
      expect(XP_EVENTS.ADD_INCOME_PILLAR).toBeDefined();
      expect(XP_EVENTS.HIT_SAVINGS_GOAL).toBeDefined();
      expect(XP_EVENTS.IMPROVE_SCORE_PER_POINT).toBeDefined();
      expect(XP_EVENTS.DAILY_CHECKIN).toBeDefined();
      expect(XP_EVENTS.COMPLETE_TAX_ACTION).toBeDefined();
      expect(XP_EVENTS.ADD_CRYPTO_WALLET).toBeDefined();
      expect(XP_EVENTS.SHARE_COMMUNITY_STRATEGY).toBeDefined();
      expect(XP_EVENTS.COMMUNITY_ADOPTION).toBeDefined();
      expect(XP_EVENTS.COMPLETE_DAILY_CHALLENGE).toBeDefined();
      expect(XP_EVENTS.SETUP_JUNIOR_PROFILE).toBeDefined();
      expect(XP_EVENTS.COMPLETE_BENEFICIARY_AUDIT).toBeDefined();
      expect(XP_EVENTS.REACH_NEW_TIER).toBeDefined();
    });

    it('all XP event values should be positive integers', () => {
      Object.entries(XP_EVENTS).forEach(([key, value]) => {
        expect(typeof value).toBe('number');
        expect(value).toBeGreaterThan(0);
        expect(Number.isInteger(value)).toBe(true);
      });
    });

    it('should have reasonable XP values', () => {
      expect(XP_EVENTS.DAILY_CHECKIN).toBeLessThan(XP_EVENTS.ADD_INCOME_PILLAR);
      expect(XP_EVENTS.ADD_INCOME_PILLAR).toBeLessThan(XP_EVENTS.REACH_NEW_TIER);
      expect(XP_EVENTS.IMPROVE_SCORE_PER_POINT).toBeLessThan(100);
    });

    it('should have specific expected values', () => {
      expect(XP_EVENTS.CONNECT_ACCOUNT).toBe(50);
      expect(XP_EVENTS.ADD_INCOME_PILLAR).toBe(100);
      expect(XP_EVENTS.HIT_SAVINGS_GOAL).toBe(150);
      expect(XP_EVENTS.DAILY_CHECKIN).toBe(10);
    });
  });

  // ─── VALID_XP_EVENT_KEYS ───────────────────────────────────────────

  describe('VALID_XP_EVENT_KEYS', () => {
    it('should be a Set', () => {
      expect(VALID_XP_EVENT_KEYS instanceof Set).toBe(true);
    });

    it('should have entries for all XP_EVENTS keys', () => {
      const keys = Object.keys(XP_EVENTS);
      keys.forEach((key) => {
        expect(VALID_XP_EVENT_KEYS.has(key)).toBe(true);
      });
    });

    it('should match XP_EVENTS keys exactly', () => {
      const eventKeys = Object.keys(XP_EVENTS);
      const validKeys = Array.from(VALID_XP_EVENT_KEYS);
      expect(validKeys.sort()).toEqual(eventKeys.sort());
    });

    it('should not have extra keys', () => {
      const eventKeys = new Set(Object.keys(XP_EVENTS));
      const validKeys = Array.from(VALID_XP_EVENT_KEYS);
      validKeys.forEach((key) => {
        expect(eventKeys.has(key)).toBe(true);
      });
    });

    it('should work with .has() for validation', () => {
      expect(VALID_XP_EVENT_KEYS.has('CONNECT_ACCOUNT')).toBe(true);
      expect(VALID_XP_EVENT_KEYS.has('ADD_INCOME_PILLAR')).toBe(true);
      expect(VALID_XP_EVENT_KEYS.has('INVALID_EVENT')).toBe(false);
    });
  });

  // ─── getStreakMultiplier ───────────────────────────────────────────

  describe('getStreakMultiplier()', () => {
    it('should return 1 for no streak', () => {
      expect(getStreakMultiplier(0)).toBe(1);
      expect(getStreakMultiplier(1)).toBe(1);
      expect(getStreakMultiplier(2)).toBe(1);
      expect(getStreakMultiplier(6)).toBe(1);
    });

    it('should return 2 for 7-day streak', () => {
      expect(getStreakMultiplier(7)).toBe(2);
      expect(getStreakMultiplier(8)).toBe(2);
      expect(getStreakMultiplier(15)).toBe(2);
      expect(getStreakMultiplier(29)).toBe(2);
    });

    it('should return 3 for 30-day streak', () => {
      expect(getStreakMultiplier(30)).toBe(3);
      expect(getStreakMultiplier(31)).toBe(3);
      expect(getStreakMultiplier(100)).toBe(3);
      expect(getStreakMultiplier(365)).toBe(3);
    });

    it('should handle boundary cases', () => {
      // Just below 7-day threshold
      expect(getStreakMultiplier(6)).toBe(1);
      // At 7-day threshold
      expect(getStreakMultiplier(7)).toBe(2);
      // Just below 30-day threshold
      expect(getStreakMultiplier(29)).toBe(2);
      // At 30-day threshold
      expect(getStreakMultiplier(30)).toBe(3);
    });

    it('should return integers', () => {
      [0, 1, 7, 30, 100].forEach((days) => {
        expect(Number.isInteger(getStreakMultiplier(days))).toBe(true);
      });
    });

    it('should return values >= 1', () => {
      [0, 1, 5, 7, 29, 30, 100].forEach((days) => {
        expect(getStreakMultiplier(days)).toBeGreaterThanOrEqual(1);
      });
    });

    it('should maintain monotonic increase', () => {
      const multipliers = [0, 1, 5, 6, 7, 15, 29, 30, 100].map(getStreakMultiplier);
      for (let i = 1; i < multipliers.length; i++) {
        expect(multipliers[i]).toBeGreaterThanOrEqual(multipliers[i - 1]);
      }
    });
  });

  // ─── calculateCoins ────────────────────────────────────────────────

  describe('calculateCoins()', () => {
    it('should calculate 1 coin per 10 XP', () => {
      expect(calculateCoins(10)).toBe(1);
      expect(calculateCoins(20)).toBe(2);
      expect(calculateCoins(50)).toBe(5);
      expect(calculateCoins(100)).toBe(10);
      expect(calculateCoins(1000)).toBe(100);
    });

    it('should round down (floor)', () => {
      expect(calculateCoins(9)).toBe(0);
      expect(calculateCoins(19)).toBe(1);
      expect(calculateCoins(25)).toBe(2);
      expect(calculateCoins(99)).toBe(9);
      expect(calculateCoins(109)).toBe(10);
    });

    it('should return 0 for 0 XP', () => {
      expect(calculateCoins(0)).toBe(0);
    });

    it('should return 0 for XP < 10', () => {
      expect(calculateCoins(1)).toBe(0);
      expect(calculateCoins(5)).toBe(0);
      expect(calculateCoins(9)).toBe(0);
    });

    it('should handle large XP values', () => {
      expect(calculateCoins(10000)).toBe(1000);
      expect(calculateCoins(999999)).toBe(99999);
      expect(calculateCoins(1000000)).toBe(100000);
    });

    it('should always return integers', () => {
      [0, 5, 10, 15, 25, 100, 12345].forEach((xp) => {
        expect(Number.isInteger(calculateCoins(xp))).toBe(true);
      });
    });

    it('should return non-negative values', () => {
      [0, 10, 50, 100, 1000].forEach((xp) => {
        expect(calculateCoins(xp)).toBeGreaterThanOrEqual(0);
      });
    });
  });

  // ─── Integration Tests ──────────────────────────────────────────────

  describe('Integration', () => {
    it('should use consistent multiplier values with example streak scenarios', () => {
      // Scenario: User completes a daily challenge at different streak levels
      const baseXp = XP_EVENTS.COMPLETE_DAILY_CHALLENGE; // 40 XP

      // Day 1-6: 1× multiplier
      expect(Math.round(baseXp * getStreakMultiplier(5))).toBe(40);

      // Day 7-29: 2× multiplier
      expect(Math.round(baseXp * getStreakMultiplier(14))).toBe(80);

      // Day 30+: 3× multiplier
      expect(Math.round(baseXp * getStreakMultiplier(30))).toBe(120);
    });

    it('should calculate coins from XP events with multipliers', () => {
      const baseXp = XP_EVENTS.ADD_INCOME_PILLAR; // 100 XP
      const multiplier = getStreakMultiplier(30); // 3×

      const totalXp = Math.round(baseXp * multiplier);
      const coins = calculateCoins(totalXp);

      expect(totalXp).toBe(300);
      expect(coins).toBe(30);
    });

    it('should handle edge case: 0 multiplier calculation', () => {
      const baseXp = XP_EVENTS.DAILY_CHECKIN; // 10 XP
      const multipliedXp = Math.round(baseXp * getStreakMultiplier(0));
      const coins = calculateCoins(multipliedXp);

      expect(multipliedXp).toBe(10);
      expect(coins).toBe(1);
    });
  });
});
