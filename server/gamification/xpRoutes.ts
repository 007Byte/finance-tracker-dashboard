/**
 * server/gamification/xpRoutes.ts
 * REST endpoints for XP events, badges, and gamification data.
 *
 * Endpoints:
 *   POST /api/xp-events          — fire an XP event for the current profile
 *   GET  /api/xp-events          — get XP event history for a profile
 *   POST /api/badges             — award a badge to a profile
 *   GET  /api/badges             — list earned badges for a profile
 *   GET  /api/gamification       — composite: XP total + level + coins + streak + badges
 *
 * Security:
 *   - All routes require JWT auth (requireAuth middleware)
 *   - Row-level security: profile must belong to authenticated household
 *   - Input validation: event_type validated against known XP_EVENTS keys
 *   - No PII in event logs
 */

import { Router } from 'express';
import type { Request, Response } from 'express';
import db from '../db/client.js';
import { requireAuth } from '../auth/authMiddleware.js';
import { sanitizeDisplayName as sanitizeText } from '../../src/utils/sanitize.js';
import { XP_EVENTS, VALID_XP_EVENT_KEYS, getStreakMultiplier } from '../../src/config/xpConstants.js';

const router = Router();
router.use(requireAuth);

// ─── Helper: get authenticated user's profile ─────────────────────────────────

function getProfile(req: Request, profileId?: string): { id: string; xp: number; wealth_coins: number } | null {
  const user = req.user!;
  const pid = profileId ?? user.profile_id;
  return db.prepare(
    'SELECT id, xp, wealth_coins FROM profiles WHERE id = ? AND household_id = ?'
  ).get(pid, user.household_id) as { id: string; xp: number; wealth_coins: number } | null;
}

// ─── POST /api/xp-events ──────────────────────────────────────────────────────

router.post('/', (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const { event_type, extra_xp = 0, profile_id, description } = req.body;

    // Validate event type against shared constants (M-4 fix: single source of truth)
    if (!event_type || !VALID_XP_EVENT_KEYS.has(event_type)) {
      return res.status(400).json({ ok: false, error: 'Invalid event_type' });
    }

    // extra_xp only allowed for IMPROVE_SCORE_PER_POINT (score points * 25)
    const safeExtraXp = event_type === 'IMPROVE_SCORE_PER_POINT'
      ? Math.min(Math.max(0, Math.floor(Number(extra_xp) || 0)), 850 * 25) // max possible score improvement
      : 0;

    const profile = getProfile(req, profile_id);
    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    // Compute XP to award — server-authoritative (M-5 fix: ignore client multiplier)
    const baseXp = XP_EVENTS[event_type as keyof typeof XP_EVENTS];
    // Always compute multiplier from stored streak data — never trust client
    const streakRow = db.prepare(
      'SELECT streak_days FROM profiles WHERE id = ?'
    ).get(profile.id) as { streak_days: number } | undefined;
    const streakDays = streakRow?.streak_days ?? 0;
    const finalMultiplier = getStreakMultiplier(streakDays);
    const xpEarned  = Math.round((baseXp + safeExtraXp) * finalMultiplier);
    const coinsEarned = Math.floor(xpEarned / 10);

    // Update profile XP and coins atomically
    const newXp     = profile.xp + xpEarned;
    const newCoins  = profile.wealth_coins + coinsEarned;
    db.prepare(
      'UPDATE profiles SET xp = ?, wealth_coins = ? WHERE id = ?'
    ).run(newXp, newCoins, profile.id);

    // Log the event
    const safeDesc = description ? sanitizeText(String(description)).slice(0, 128) : event_type;
    db.prepare(`
      INSERT INTO xp_events (profile_id, event_type, xp_earned, coins_earned, description)
      VALUES (?, ?, ?, ?, ?)
    `).run(profile.id, event_type, xpEarned, coinsEarned, safeDesc);

    return res.json({
      ok: true,
      data: {
        xp_earned:   xpEarned,
        coins_earned: coinsEarned,
        new_xp:       newXp,
        new_coins:    newCoins,
      },
    });
  } catch (err) {
    console.error('[XpRoutes] POST /api/xp-events error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── GET /api/xp-events ───────────────────────────────────────────────────────

router.get('/', (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const profileId = (req.query.profile_id as string) ?? user.profile_id;

    const profile = getProfile(req, profileId);
    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    const limit  = Math.min(Math.max(1, Number(req.query.limit) || 50), 200);
    const events = db.prepare(`
      SELECT id, event_type, xp_earned, coins_earned, description, created_at
      FROM xp_events
      WHERE profile_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `).all(profile.id, limit);

    return res.json({ ok: true, data: events });
  } catch (err) {
    console.error('[XpRoutes] GET /api/xp-events error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── POST /api/badges ─────────────────────────────────────────────────────────

router.post('/badges', (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const { badge_id, profile_id } = req.body;

    if (!badge_id || typeof badge_id !== 'string') {
      return res.status(400).json({ ok: false, error: 'badge_id is required' });
    }

    const safeBadgeId = sanitizeText(badge_id).slice(0, 64);

    const profile = getProfile(req, profile_id);
    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    // Idempotent: skip if already earned
    const existing = db.prepare(
      'SELECT id FROM earned_badges WHERE profile_id = ? AND badge_id = ?'
    ).get(profile.id, safeBadgeId);

    if (existing) {
      return res.status(409).json({ ok: false, error: 'Badge already earned' });
    }

    db.prepare(
      'INSERT INTO earned_badges (profile_id, badge_id) VALUES (?, ?)'
    ).run(profile.id, safeBadgeId);

    return res.status(201).json({ ok: true, data: { badge_id: safeBadgeId } });
  } catch (err) {
    console.error('[XpRoutes] POST /api/badges error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── GET /api/badges ──────────────────────────────────────────────────────────

router.get('/badges', (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const profileId = (req.query.profile_id as string) ?? user.profile_id;

    const profile = getProfile(req, profileId);
    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    const badges = db.prepare(
      'SELECT badge_id, earned_at FROM earned_badges WHERE profile_id = ? ORDER BY earned_at DESC'
    ).all(profile.id);

    return res.json({ ok: true, data: badges });
  } catch (err) {
    console.error('[XpRoutes] GET /api/badges error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── GET /api/gamification ────────────────────────────────────────────────────
// Composite endpoint: returns XP total, level, coins, streak, and badges.

router.get('/summary', (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const profileId = (req.query.profile_id as string) ?? user.profile_id;

    const profile = db.prepare(`
      SELECT id, xp, wealth_coins, streak_days
      FROM profiles WHERE id = ? AND household_id = ?
    `).get(profileId, user.household_id) as { id: string; xp: number; wealth_coins: number; streak_days: number } | null;

    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    const badges = db.prepare(
      'SELECT badge_id, earned_at FROM earned_badges WHERE profile_id = ?'
    ).all(profile.id);

    return res.json({
      ok: true,
      data: {
        xp:           profile.xp,
        wealth_coins: profile.wealth_coins,
        streak_days:  profile.streak_days,
        badges,
      },
    });
  } catch (err) {
    console.error('[XpRoutes] GET /api/gamification/summary error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

export default router;
