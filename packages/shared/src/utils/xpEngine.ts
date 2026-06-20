/**
 * src/utils/xpEngine.ts
 * XP event system for WealthUp gamification.
 *
 * DESIGN:
 *  - Pure TypeScript utility — no UI dependencies.
 *  - Works in both demo mode (in-memory) and live mode (REST + SQLite).
 *  - All XP values & streak multipliers live in src/config/xpConstants.ts
 *    (shared single source of truth for client + server).
 *  - processXpEvent() is for client-side preview/demo only; the server
 *    always recomputes XP server-side from stored streak data.
 */

import { LEVELS, getLevelForXp } from '../types/index.js';

// Re-export shared constants so existing imports keep working
export { XP_EVENTS, type XpEventKey, getStreakMultiplier, calculateCoins } from '../config/xpConstants.js';
import { XP_EVENTS, type XpEventKey, calculateCoins } from '../config/xpConstants.js';

// ─────────────────────────────────────────────
// Level-Up Detection
// ─────────────────────────────────────────────

export interface XpEventResult {
  xpEarned: number;
  coinsEarned: number;
  newTotal: number;
  leveledUp: boolean;
  newLevel?: number;
  oldLevel?: number;
}

/**
 * Process an XP event and return the result.
 * Caller is responsible for persisting newTotal to the profile.
 *
 * @param currentXp   - Profile's current XP before this event
 * @param event       - The event key from XP_EVENTS
 * @param multiplier  - Streak or bonus multiplier (default 1)
 * @param extraXp     - Additional XP (used for IMPROVE_SCORE_PER_POINT × n)
 */
export function processXpEvent(
  currentXp: number,
  event: XpEventKey,
  multiplier = 1,
  extraXp = 0,
): XpEventResult {
  const baseXp = XP_EVENTS[event];
  const xpEarned = Math.round((baseXp + extraXp) * multiplier);
  const newTotal = currentXp + xpEarned;
  const coinsEarned = calculateCoins(xpEarned);

  const oldLevel = getLevelForXp(currentXp).level;
  const newLevelDef = getLevelForXp(newTotal);
  const leveledUp = newLevelDef.level > oldLevel;

  return {
    xpEarned,
    coinsEarned,
    newTotal,
    leveledUp,
    ...(leveledUp && { oldLevel, newLevel: newLevelDef.level }),
  };
}

// ─────────────────────────────────────────────
// XP to Next Level
// ─────────────────────────────────────────────

export interface XpProgressInfo {
  currentXp: number;
  level: number;
  levelName: string;
  xpIntoLevel: number;
  xpForLevel: number;
  pct: number;           // 0–100
  xpToNext: number;
  isMaxLevel: boolean;
}

export function getXpProgress(currentXp: number): XpProgressInfo {
  const levelDef   = getLevelForXp(currentXp);
  const nextLevel  = LEVELS.find((l) => l.level === levelDef.level + 1);
  const isMaxLevel = !nextLevel;

  const xpIntoLevel = currentXp - levelDef.min_xp;
  const xpForLevel  = isMaxLevel ? 1 : (nextLevel!.min_xp - levelDef.min_xp);
  const pct         = isMaxLevel ? 100 : Math.min(100, Math.round((xpIntoLevel / xpForLevel) * 100));
  const xpToNext    = isMaxLevel ? 0 : (nextLevel!.min_xp - currentXp);

  return {
    currentXp,
    level:       levelDef.level,
    levelName:   levelDef.name,
    xpIntoLevel,
    xpForLevel,
    pct,
    xpToNext,
    isMaxLevel,
  };
}

// ─────────────────────────────────────────────
// Level Unlock Descriptions
// ─────────────────────────────────────────────

export const LEVEL_UNLOCKS: Record<number, string[]> = {
  1: ['Score Tracking', 'Basic Dashboard', 'Income Pillars'],
  2: ['Goals Module', 'Budget Alerts', 'Expense Analytics'],
  3: ['Analytics Deep Dive', 'Pillar Benchmarks', 'Score History'],
  4: ['Wealth Management Suite', 'Market Data Feed', 'Tax Hub'],
  5: ['AI Wealth Coach', 'Tax Optimization Tips', 'Crypto Portfolio'],
  6: ['Business Analysis Tools', 'Family Hierarchy Dashboard', 'Advanced Reports'],
  7: ['Exclusive Diamond Community', 'Priority Feature Access', 'Diamond Badge', 'Diamond Crown Aura'],
};
