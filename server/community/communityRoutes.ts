/**
 * server/community/communityRoutes.ts
 * REST endpoints for Community Hub: strategies, saved strategies, challenges.
 *
 * PRIVACY ENFORCEMENT (server-side):
 *  - GET /api/community/strategies — returns contributor_avatar_character + contributor_tier only;
 *    NEVER returns contributor_profile_id, display_name, or any financial figures.
 *  - Junior profiles (profile_type = 'child') receive 403 on all community endpoints.
 *  - Strategy descriptions are scanned for PII patterns before storage.
 *  - strategy upvote/save counts are aggregated — individual user actions are not exposed.
 *
 * Endpoints:
 *   GET    /api/community/strategies          — list strategies (filterable by tier/category)
 *   POST   /api/community/strategies          — submit a new strategy (contributor anonymous)
 *   POST   /api/community/strategies/:id/upvote  — toggle upvote
 *   GET    /api/community/saved               — user's action plan (saved strategies)
 *   POST   /api/community/saved               — save a strategy to action plan
 *   PATCH  /api/community/saved/:id           — update status / report results
 *   DELETE /api/community/saved/:id           — remove from action plan
 *   GET    /api/community/challenges          — list active challenges
 *   POST   /api/community/challenges/:id/join — join a challenge
 *   DELETE /api/community/challenges/:id/join — leave a challenge
 */

import { Router } from 'express';
import type { Request, Response } from 'express';
import db from '../db/client.js';
import { requireAuth } from '../auth/authMiddleware.js';
import { sanitizeDisplayName as sanitizeText } from '../../src/utils/sanitize.js';

const router = Router();
router.use(requireAuth);

// ─── PII detection (server-side mirror of client check) ───────────────────────

const PII_PATTERNS = [
  /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/,
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/,
  /\b\d{3}-\d{2}-\d{4}\b/,
  /\$\s?\d{1,3}(,\d{3}){2,}/,
  /\b(?:https?|ftp):\/\/\S+/i,
];

function hasPii(text: string): boolean {
  return PII_PATTERNS.some((p) => p.test(text));
}

// ─── Junior profile guard ─────────────────────────────────────────────────────

function isJuniorProfile(req: Request): boolean {
  const user = req.user!;
  const profile = db.prepare(
    'SELECT profile_type FROM profiles WHERE id = ? AND household_id = ?'
  ).get(user.profile_id, user.household_id) as { profile_type: string } | undefined;
  return profile?.profile_type === 'child';
}

function juniorCheck(req: Request, res: Response): boolean {
  if (isJuniorProfile(req)) {
    res.status(403).json({ ok: false, error: 'Community features are not available for junior profiles.' });
    return true;
  }
  return false;
}

// ─── GET /api/community/strategies ───────────────────────────────────────────

router.get('/strategies', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const VALID_SORTS = new Set(['trending', 'score_impact', 'newest']);
    const { tier, category, sort: rawSort = 'trending', limit: rawLimit = '20', offset: rawOffset = '0' } = req.query as Record<string, string>;
    const sort   = VALID_SORTS.has(rawSort) ? rawSort : 'trending';
    const limit  = Math.min(Math.max(1, parseInt(rawLimit,  10) || 20), 50);
    const offset = Math.max(0, parseInt(rawOffset, 10) || 0);

    let query = `
      SELECT
        s.id,
        s.title,
        s.description,
        s.category,
        s.tier,
        s.difficulty,
        s.time_to_results,
        s.is_verified,
        s.upvotes,
        s.adoption_count,
        s.avg_score_improvement,
        s.created_at,
        -- Privacy: expose avatar character + tier ONLY, never profile_id or name
        p.avatar_character AS shared_by_character,
        p.wealth_tier      AS shared_by_tier
      FROM community_strategies s
      LEFT JOIN profiles p ON p.id = s.contributor_profile_id
      WHERE s.is_active = 1
    `;

    const params: (string | number)[] = [];

    if (tier)     { query += ' AND s.tier = ?';     params.push(tier); }
    if (category) { query += ' AND s.category = ?'; params.push(category); }

    switch (sort) {
      case 'score_impact': query += ' ORDER BY s.avg_score_improvement DESC, s.upvotes DESC'; break;
      case 'newest':       query += ' ORDER BY s.created_at DESC'; break;
      default:             query += ' ORDER BY (s.upvotes + s.adoption_count) DESC'; break;
    }

    query += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const strategies = db.prepare(query).all(...params);
    return res.json({ ok: true, data: strategies });
  } catch (err) {
    console.error('[CommunityRoutes] GET /strategies error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── POST /api/community/strategies ──────────────────────────────────────────

const VALID_CATEGORIES = new Set(['tax', 'pillar', 'investment', 'savings', 'debt', 'crypto', 'protection']);
const VALID_TIERS      = new Set(['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond']);
const VALID_DIFF       = new Set(['easy', 'medium', 'hard']);

router.post('/strategies', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const user = req.user!;
    const { title, description, category, tier, difficulty, time_to_results } = req.body;

    // Validate required fields
    if (!title || !description || !category || !tier || !difficulty || !time_to_results) {
      return res.status(400).json({ ok: false, error: 'Missing required fields' });
    }
    if (!VALID_CATEGORIES.has(category)) return res.status(400).json({ ok: false, error: 'Invalid category' });
    if (!VALID_TIERS.has(tier))          return res.status(400).json({ ok: false, error: 'Invalid tier' });
    if (!VALID_DIFF.has(difficulty))     return res.status(400).json({ ok: false, error: 'Invalid difficulty' });

    const safeTitle = sanitizeText(String(title)).slice(0, 100);
    const safeDesc  = sanitizeText(String(description)).slice(0, 600);
    const safeTime  = sanitizeText(String(time_to_results)).slice(0, 32);

    // Server-side PII check
    if (hasPii(safeTitle) || hasPii(safeDesc)) {
      return res.status(422).json({ ok: false, error: 'Content contains personal or financial information. Please revise.' });
    }

    if (safeTitle.length < 10 || safeDesc.length < 40) {
      return res.status(400).json({ ok: false, error: 'Title must be >= 10 chars, description >= 40 chars.' });
    }

    db.prepare(`
      INSERT INTO community_strategies
        (contributor_profile_id, title, description, category, tier, difficulty, time_to_results)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(user.profile_id, safeTitle, safeDesc, category, tier, difficulty, safeTime);

    // Award XP for sharing (fire-and-forget in-process; full XP system handled by xpRoutes)
    try {
      db.prepare('UPDATE profiles SET xp = xp + 100, wealth_coins = wealth_coins + 10 WHERE id = ?')
        .run(user.profile_id);
    } catch { /* non-critical */ }

    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error('[CommunityRoutes] POST /strategies error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── POST /api/community/strategies/:id/upvote ───────────────────────────────

router.post('/strategies/:id/upvote', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const user       = req.user!;
    const strategyId = req.params.id;

    // Idempotent toggle
    const existing = db.prepare(
      'SELECT id FROM strategy_upvotes WHERE profile_id = ? AND strategy_id = ?'
    ).get(user.profile_id, strategyId);

    if (existing) {
      db.prepare('DELETE FROM strategy_upvotes WHERE profile_id = ? AND strategy_id = ?')
        .run(user.profile_id, strategyId);
      db.prepare('UPDATE community_strategies SET upvotes = MAX(0, upvotes - 1) WHERE id = ?')
        .run(strategyId);
      return res.json({ ok: true, action: 'removed' });
    }

    db.prepare('INSERT INTO strategy_upvotes (profile_id, strategy_id) VALUES (?, ?)').run(user.profile_id, strategyId);
    db.prepare('UPDATE community_strategies SET upvotes = upvotes + 1 WHERE id = ?').run(strategyId);
    return res.json({ ok: true, action: 'added' });
  } catch (err) {
    console.error('[CommunityRoutes] POST /strategies/:id/upvote error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── GET /api/community/saved ─────────────────────────────────────────────────

router.get('/saved', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const user = req.user!;
    const saved = db.prepare(`
      SELECT
        ss.id,
        ss.strategy_id,
        ss.status,
        ss.score_before,
        ss.score_after,
        ss.started_at,
        ss.completed_at,
        s.title,
        s.category,
        s.tier,
        s.difficulty,
        s.time_to_results,
        s.avg_score_improvement
      FROM saved_strategies ss
      JOIN community_strategies s ON s.id = ss.strategy_id
      WHERE ss.profile_id = ?
      ORDER BY ss.created_at DESC
    `).all(user.profile_id);

    return res.json({ ok: true, data: saved });
  } catch (err) {
    console.error('[CommunityRoutes] GET /saved error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── POST /api/community/saved ────────────────────────────────────────────────

router.post('/saved', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const user       = req.user!;
    const { strategy_id } = req.body;
    if (!strategy_id) return res.status(400).json({ ok: false, error: 'strategy_id required' });

    // Verify strategy exists
    const strategy = db.prepare('SELECT id FROM community_strategies WHERE id = ? AND is_active = 1').get(strategy_id);
    if (!strategy) return res.status(404).json({ ok: false, error: 'Strategy not found' });

    // Idempotent
    const existing = db.prepare('SELECT id FROM saved_strategies WHERE profile_id = ? AND strategy_id = ?').get(user.profile_id, strategy_id);
    if (existing) return res.status(409).json({ ok: false, error: 'Already saved' });

    db.prepare(`
      INSERT INTO saved_strategies (profile_id, strategy_id, status) VALUES (?, ?, 'not_started')
    `).run(user.profile_id, strategy_id);

    // Increment adoption count
    db.prepare('UPDATE community_strategies SET adoption_count = adoption_count + 1 WHERE id = ?').run(strategy_id);

    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error('[CommunityRoutes] POST /saved error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── PATCH /api/community/saved/:id ──────────────────────────────────────────

const VALID_STATUSES = new Set(['not_started', 'in_progress', 'completed']);

router.patch('/saved/:id', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const user    = req.user!;
    const savedId = req.params.id;
    const { status, score_before, score_after } = req.body;

    // Verify ownership
    const existing = db.prepare('SELECT id, profile_id FROM saved_strategies WHERE id = ?').get(savedId) as { id: string; profile_id: string } | undefined;
    if (!existing || existing.profile_id !== user.profile_id) {
      return res.status(403).json({ ok: false, error: 'Not found or access denied' });
    }

    const updates: Record<string, unknown> = {};
    if (status && VALID_STATUSES.has(status)) {
      updates.status = status;
      if (status === 'in_progress') updates.started_at   = new Date().toISOString();
      if (status === 'completed')   updates.completed_at = new Date().toISOString();
    }
    if (score_before !== undefined && Number.isFinite(Number(score_before))) {
      updates.score_before = Math.max(0, Math.min(850, Math.floor(Number(score_before))));
    }
    if (score_after !== undefined && Number.isFinite(Number(score_after))) {
      updates.score_after = Math.max(0, Math.min(850, Math.floor(Number(score_after))));
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid fields to update' });
    }

    const setClauses = Object.keys(updates).map((k) => `${k} = ?`).join(', ');
    db.prepare(`UPDATE saved_strategies SET ${setClauses} WHERE id = ?`)
      .run(...Object.values(updates), savedId);

    return res.json({ ok: true });
  } catch (err) {
    console.error('[CommunityRoutes] PATCH /saved/:id error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── DELETE /api/community/saved/:id ─────────────────────────────────────────

router.delete('/saved/:id', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const user    = req.user!;
    const savedId = req.params.id;

    const existing = db.prepare('SELECT id, profile_id, strategy_id FROM saved_strategies WHERE id = ?').get(savedId) as { id: string; profile_id: string; strategy_id: string } | undefined;
    if (!existing || existing.profile_id !== user.profile_id) {
      return res.status(403).json({ ok: false, error: 'Not found or access denied' });
    }

    db.prepare('DELETE FROM saved_strategies WHERE id = ?').run(savedId);
    // Decrement adoption count
    db.prepare('UPDATE community_strategies SET adoption_count = MAX(0, adoption_count - 1) WHERE id = ?').run(existing.strategy_id);

    return res.json({ ok: true });
  } catch (err) {
    console.error('[CommunityRoutes] DELETE /saved/:id error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── GET /api/community/challenges ───────────────────────────────────────────

router.get('/challenges', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const user       = req.user!;
    const challenges = db.prepare(`
      SELECT c.*,
        CASE WHEN cp.profile_id IS NOT NULL THEN 1 ELSE 0 END AS is_joined,
        cp.progress
      FROM community_challenges c
      LEFT JOIN challenge_participants cp ON cp.challenge_id = c.id AND cp.profile_id = ?
      WHERE c.is_active = 1
      ORDER BY c.participant_count DESC
    `).all(user.profile_id);

    return res.json({ ok: true, data: challenges });
  } catch (err) {
    console.error('[CommunityRoutes] GET /challenges error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── POST /api/community/challenges/:id/join ─────────────────────────────────

router.post('/challenges/:id/join', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const user        = req.user!;
    const challengeId = req.params.id;

    const existing = db.prepare('SELECT id FROM challenge_participants WHERE profile_id = ? AND challenge_id = ?').get(user.profile_id, challengeId);
    if (existing) return res.status(409).json({ ok: false, error: 'Already joined' });

    db.prepare('INSERT INTO challenge_participants (profile_id, challenge_id) VALUES (?, ?)').run(user.profile_id, challengeId);
    db.prepare('UPDATE community_challenges SET participant_count = participant_count + 1 WHERE id = ?').run(challengeId);

    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error('[CommunityRoutes] POST /challenges/:id/join error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// ─── DELETE /api/community/challenges/:id/join ───────────────────────────────

router.delete('/challenges/:id/join', (req: Request, res: Response) => {
  try {
    if (juniorCheck(req, res)) return;

    const user        = req.user!;
    const challengeId = req.params.id;

    const existing = db.prepare('SELECT id FROM challenge_participants WHERE profile_id = ? AND challenge_id = ?').get(user.profile_id, challengeId);
    if (!existing) return res.status(404).json({ ok: false, error: 'Not joined' });

    db.prepare('DELETE FROM challenge_participants WHERE profile_id = ? AND challenge_id = ?').run(user.profile_id, challengeId);
    db.prepare('UPDATE community_challenges SET participant_count = MAX(0, participant_count - 1) WHERE id = ?').run(challengeId);

    return res.json({ ok: true });
  } catch (err) {
    console.error('[CommunityRoutes] DELETE /challenges/:id/join error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

export default router;
