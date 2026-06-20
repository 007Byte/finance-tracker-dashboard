/**
 * src/utils/xpEngine.test.ts
 * Unit tests for the XP engine, streak multipliers, coins, and level-up detection.
 */

import { describe, it, expect } from 'vitest';
import {
  XP_EVENTS,
  getStreakMultiplier,
  calculateCoins,
  processXpEvent,
  getXpProgress,
  LEVEL_UNLOCKS,
} from './xpEngine.js';

// ─── XP Constants ─────────────────────────────────────────────────────────────

describe('XP_EVENTS', () => {
  it('has expected event keys', () => {
    expect(XP_EVENTS.CONNECT_ACCOUNT).toBe(50);
    expect(XP_EVENTS.ADD_INCOME_PILLAR).toBe(100);
    expect(XP_EVENTS.HIT_SAVINGS_GOAL).toBe(150);
    expect(XP_EVENTS.DAILY_CHECKIN).toBe(10);
    expect(XP_EVENTS.REACH_NEW_TIER).toBe(500);
  });

  it('all values are positive integers', () => {
    for (const [key, val] of Object.entries(XP_EVENTS)) {
      expect(val).toBeGreaterThan(0);
      expect(Number.isInteger(val)).toBe(true);
    }
  });
});

// ─── Streak Multipliers ──────────────────────────────────────────────────────

describe('getStreakMultiplier', () => {
  it('returns 1x for streaks under 7 days', () => {
    expect(getStreakMultiplier(0)).toBe(1);
    expect(getStreakMultiplier(1)).toBe(1);
    expect(getStreakMultiplier(6)).toBe(1);
  });

  it('returns 2x for 7-29 day streaks', () => {
    expect(getStreakMultiplier(7)).toBe(2);
    expect(getStreakMultiplier(14)).toBe(2);
    expect(getStreakMultiplier(29)).toBe(2);
  });

  it('returns 3x for 30+ day streaks', () => {
    expect(getStreakMultiplier(30)).toBe(3);
    expect(getStreakMultiplier(100)).toBe(3);
    expect(getStreakMultiplier(365)).toBe(3);
  });
});

// ─── Coins ───────────────────────────────────────────────────────────────────

describe('calculateCoins', () => {
  it('gives 1 coin per 10 XP', () => {
    expect(calculateCoins(10)).toBe(1);
    expect(calculateCoins(100)).toBe(10);
    expect(calculateCoins(1000)).toBe(100);
  });

  it('floors partial coins', () => {
    expect(calculateCoins(15)).toBe(1);
    expect(calculateCoins(9)).toBe(0);
    expect(calculateCoins(0)).toBe(0);
  });
});

// ─── processXpEvent ──────────────────────────────────────────────────────────

describe('processXpEvent', () => {
  it('awards base XP for a standard event', () => {
    const result = processXpEvent(0, 'CONNECT_ACCOUNT');
    expect(result.xpEarned).toBe(50);
    expect(result.newTotal).toBe(50);
    expect(result.coinsEarned).toBe(5);
  });

  it('applies streak multiplier', () => {
    const result = processXpEvent(0, 'DAILY_CHECKIN', 2);
    expect(result.xpEarned).toBe(20); // 10 base × 2
    expect(result.coinsEarned).toBe(2);
  });

  it('includes extraXp in calculation', () => {
    // 25 base + 75 extra = 100, × 1 multiplier = 100
    const result = processXpEvent(0, 'IMPROVE_SCORE_PER_POINT', 1, 75);
    expect(result.xpEarned).toBe(100);
  });

  it('adds XP to current total', () => {
    const result = processXpEvent(1000, 'ADD_INCOME_PILLAR');
    expect(result.newTotal).toBe(1100);
  });

  it('detects level-up correctly', () => {
    // Level 1: 0-499, Level 2: 500+
    const result = processXpEvent(450, 'CONNECT_ACCOUNT'); // 450 + 50 = 500
    expect(result.leveledUp).toBe(true);
    expect(result.oldLevel).toBe(1);
    expect(result.newLevel).toBe(2);
  });

  it('does not flag level-up when staying in same level', () => {
    const result = processXpEvent(100, 'DAILY_CHECKIN'); // 100 + 10 = 110
    expect(result.leveledUp).toBe(false);
    expect(result.newLevel).toBeUndefined();
  });

  it('handles multi-level jump', () => {
    // Level 1: 0-499, Level 3: 1500+
    const result = processXpEvent(0, 'REACH_NEW_TIER', 3); // 500 × 3 = 1500 → Level 3
    expect(result.leveledUp).toBe(true);
    expect(result.oldLevel).toBe(1);
    expect(result.newLevel).toBe(3);
  });
});

// ─── getXpProgress ───────────────────────────────────────────────────────────

describe('getXpProgress', () => {
  it('returns level 1 for 0 XP', () => {
    const prog = getXpProgress(0);
    expect(prog.level).toBe(1);
    expect(prog.levelName).toBe('Starter');
    expect(prog.xpIntoLevel).toBe(0);
    expect(prog.pct).toBe(0);
    expect(prog.isMaxLevel).toBe(false);
  });

  it('calculates correct progress mid-level', () => {
    const prog = getXpProgress(250); // Level 1 (0-499), 50% through
    expect(prog.level).toBe(1);
    expect(prog.xpIntoLevel).toBe(250);
    expect(prog.xpForLevel).toBe(500); // 500 - 0
    expect(prog.pct).toBe(50);
    expect(prog.xpToNext).toBe(250);
  });

  it('returns correct level for each threshold', () => {
    expect(getXpProgress(0).level).toBe(1);
    expect(getXpProgress(500).level).toBe(2);
    expect(getXpProgress(1500).level).toBe(3);
    expect(getXpProgress(3500).level).toBe(4);
    expect(getXpProgress(7500).level).toBe(5);
    expect(getXpProgress(15000).level).toBe(6);
    expect(getXpProgress(30000).level).toBe(7);
  });

  it('shows max level at 30000+ XP', () => {
    const prog = getXpProgress(50000);
    expect(prog.level).toBe(7);
    expect(prog.isMaxLevel).toBe(true);
    expect(prog.pct).toBe(100);
    expect(prog.xpToNext).toBe(0);
  });
});

// ─── LEVEL_UNLOCKS ───────────────────────────────────────────────────────────

describe('LEVEL_UNLOCKS', () => {
  it('has unlock definitions for all 7 levels', () => {
    for (let i = 1; i <= 7; i++) {
      expect(LEVEL_UNLOCKS[i]).toBeDefined();
      expect(LEVEL_UNLOCKS[i].length).toBeGreaterThan(0);
    }
  });
});
