/**
 * src/config/xpConstants.ts
 * Single source of truth for XP event values and streak multipliers.
 *
 * Shared by:
 *  - Client: src/utils/xpEngine.ts
 *  - Server: server/gamification/xpRoutes.ts
 *
 * SECURITY: Do not add any runtime dependencies here — this file must be
 * importable by both Vite (browser) and Node.js (server) without side effects.
 */

// ─── XP Event Base Values ────────────────────────────────────────────────────

export const XP_EVENTS = {
  CONNECT_ACCOUNT:            50,
  ADD_INCOME_PILLAR:          100,
  HIT_SAVINGS_GOAL:           150,
  IMPROVE_SCORE_PER_POINT:    25,
  DAILY_CHECKIN:              10,
  COMPLETE_TAX_ACTION:        75,
  ADD_CRYPTO_WALLET:          50,
  SHARE_COMMUNITY_STRATEGY:   100,
  COMMUNITY_ADOPTION:         25,   // per adoption of shared strategy
  COMPLETE_DAILY_CHALLENGE:   40,
  SETUP_JUNIOR_PROFILE:       100,
  COMPLETE_BENEFICIARY_AUDIT: 75,
  REACH_NEW_TIER:             500,
} as const;

export type XpEventKey = keyof typeof XP_EVENTS;

/** Set of valid event keys — useful for server-side input validation. */
export const VALID_XP_EVENT_KEYS = new Set<string>(Object.keys(XP_EVENTS));

// ─── Streak Multipliers ──────────────────────────────────────────────────────

/** Returns the streak multiplier for a given consecutive-days count. */
export function getStreakMultiplier(streakDays: number): number {
  if (streakDays >= 30) return 3;
  if (streakDays >= 7)  return 2;
  return 1;
}

// ─── Coin Conversion ─────────────────────────────────────────────────────────

/** 1 WealthCoin per 10 XP earned. */
export function calculateCoins(xp: number): number {
  return Math.floor(xp / 10);
}
