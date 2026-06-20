/**
 * server/investments/investmentRoutes.ts
 * REST endpoints for Phase 6 Investment Intelligence.
 *
 * LEGAL: All investment content is framed as financial education.
 * No personalised investment advice is provided via these endpoints.
 *
 * Endpoints:
 *   GET    /api/investments/tier/:tier       — seed investments for a given wealth tier
 *   GET    /api/investments/saved            — user's saved investments
 *   POST   /api/investments/saved            — save an investment
 *   DELETE /api/investments/saved/:id        — unsave an investment
 *   GET    /api/investments/tracked          — user's "I Did This" tracked investments
 *   POST   /api/investments/tracked          — log "I Did This" for an investment
 *   PATCH  /api/investments/tracked/:id      — update status / log review score
 *   DELETE /api/investments/tracked/:id      — remove a tracked investment
 *   GET    /api/investments/summary          — aggregate stats for the dashboard header
 */

import { Router } from 'express';
import type { Request, Response } from 'express';
import crypto from 'crypto';
import db from '../db/client.js';
import { requireAuth } from '../auth/authMiddleware.js';

const router = Router();
router.use(requireAuth);

// ─── Valid tier names (server-authoritative) ───────────────────────────────────
const VALID_TIERS = new Set(['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond']);
const VALID_STATUSES = new Set(['active', 'paused', 'exited']);

// ─── DB helpers ────────────────────────────────────────────────────────────────
// Note: Investment seed data lives client-side in tierInvestments.ts.
// The server only manages user-specific rows (saved, tracked).

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/investments/tier/:tier
// Returns the seed investment IDs for a tier (client hydrates full data).
// Server confirms the requested tier is valid for this user's household.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/tier/:tier', (req: Request, res: Response) => {
  const { tier } = req.params;

  if (!VALID_TIERS.has(tier)) {
    return res.status(400).json({ ok: false, error: 'Invalid tier.' });
  }

  // Confirm profile exists in this household
  const profile = db.prepare(
    'SELECT id FROM profiles WHERE id = ? AND household_id = ?'
  ).get(req.user!.profile_id, req.user!.household_id);

  if (!profile) {
    return res.status(403).json({ ok: false, error: 'Profile not found.' });
  }

  // Return tier confirmation — client uses static seed data for content
  return res.json({
    ok: true,
    tier,
    profile_tier: tier,
    // IDs follow pattern: tier-1 through tier-10
    // platinum and diamond map to platinum_diamond-1 through platinum_diamond-10
    seed_tier_key: tier === 'platinum' || tier === 'diamond' ? 'platinum_diamond' : tier,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/investments/saved
// ─────────────────────────────────────────────────────────────────────────────
router.get('/saved', (req: Request, res: Response) => {
  const rows = db.prepare(
    `SELECT id, investment_id, saved_at
       FROM user_saved_investments
      WHERE profile_id = ?
      ORDER BY saved_at DESC`
  ).all(req.user!.profile_id) as { id: string; investment_id: string; saved_at: string }[];

  return res.json({ ok: true, saved: rows });
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/investments/saved
// Body: { investment_id: string }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/saved', (req: Request, res: Response) => {
  const { investment_id } = req.body as { investment_id?: string };

  if (!investment_id || typeof investment_id !== 'string') {
    return res.status(400).json({ ok: false, error: 'investment_id is required.' });
  }

  // investment_id must match pattern: tier-rank (e.g., "investor-3")
  if (!/^[a-z_]+-\d+$/.test(investment_id)) {
    return res.status(400).json({ ok: false, error: 'Invalid investment_id format.' });
  }

  // Check not already saved (idempotent upsert)
  const existing = db.prepare(
    'SELECT id FROM user_saved_investments WHERE profile_id = ? AND investment_id = ?'
  ).get(req.user!.profile_id, investment_id);

  if (existing) {
    return res.status(409).json({ ok: false, error: 'Investment already saved.' });
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO user_saved_investments (id, profile_id, investment_id, saved_at)
     VALUES (?, ?, ?, datetime('now'))`
  ).run(id, req.user!.profile_id, investment_id);

  return res.status(201).json({ ok: true, id });
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/investments/saved/:id
// ─────────────────────────────────────────────────────────────────────────────
router.delete('/saved/:id', (req: Request, res: Response) => {
  const { id } = req.params;

  const result = db.prepare(
    'DELETE FROM user_saved_investments WHERE id = ? AND profile_id = ?'
  ).run(id, req.user!.profile_id);

  if (result.changes === 0) {
    return res.status(404).json({ ok: false, error: 'Saved investment not found.' });
  }

  return res.json({ ok: true });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/investments/tracked
// ─────────────────────────────────────────────────────────────────────────────
router.get('/tracked', (req: Request, res: Response) => {
  const rows = db.prepare(
    `SELECT id, investment_id, started_at, score_at_start, status,
            score_at_review, review_date, notes
       FROM user_investments
      WHERE profile_id = ?
      ORDER BY started_at DESC`
  ).all(req.user!.profile_id);

  return res.json({ ok: true, tracked: rows });
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/investments/tracked
// Body: { investment_id, started_at, score_at_start, notes?, review_date? }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/tracked', (req: Request, res: Response) => {
  const { investment_id, started_at, score_at_start, notes, review_date } = req.body as {
    investment_id?: string;
    started_at?: string;
    score_at_start?: number;
    notes?: string;
    review_date?: string;
  };

  // Validation
  if (!investment_id || typeof investment_id !== 'string' || !/^[a-z_]+-\d+$/.test(investment_id)) {
    return res.status(400).json({ ok: false, error: 'Invalid investment_id.' });
  }
  if (!started_at || typeof started_at !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(started_at)) {
    return res.status(400).json({ ok: false, error: 'started_at must be a date string YYYY-MM-DD.' });
  }
  if (typeof score_at_start !== 'number' || score_at_start < 0 || score_at_start > 850) {
    return res.status(400).json({ ok: false, error: 'score_at_start must be 0–850.' });
  }

  const safeNotes = notes ? String(notes).trim().slice(0, 500) : null;

  // Idempotency: one tracked entry per investment per profile
  const existing = db.prepare(
    'SELECT id FROM user_investments WHERE profile_id = ? AND investment_id = ?'
  ).get(req.user!.profile_id, investment_id);

  if (existing) {
    return res.status(409).json({ ok: false, error: 'Investment already tracked.' });
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO user_investments
       (id, profile_id, investment_id, started_at, score_at_start, status, score_at_review, review_date, notes)
     VALUES (?, ?, ?, ?, ?, 'active', NULL, ?, ?)`
  ).run(id, req.user!.profile_id, investment_id, started_at, score_at_start, review_date ?? null, safeNotes);

  return res.status(201).json({ ok: true, id });
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/investments/tracked/:id
// Body: { status?, score_at_review?, notes? }
// ─────────────────────────────────────────────────────────────────────────────
router.patch('/tracked/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, score_at_review, notes } = req.body as {
    status?: string;
    score_at_review?: number;
    notes?: string;
  };

  // Verify ownership
  const entry = db.prepare(
    'SELECT id FROM user_investments WHERE id = ? AND profile_id = ?'
  ).get(id, req.user!.profile_id);

  if (!entry) {
    return res.status(404).json({ ok: false, error: 'Tracked investment not found.' });
  }

  // Validate fields
  if (status !== undefined && !VALID_STATUSES.has(status)) {
    return res.status(400).json({ ok: false, error: 'Invalid status. Must be active | paused | exited.' });
  }
  if (score_at_review !== undefined && (typeof score_at_review !== 'number' || score_at_review < 0 || score_at_review > 850)) {
    return res.status(400).json({ ok: false, error: 'score_at_review must be 0–850.' });
  }

  const safeNotes = notes !== undefined ? String(notes).trim().slice(0, 500) : undefined;

  // Build partial update
  const updates: string[] = [];
  const params: (string | number)[] = [];

  if (status !== undefined)           { updates.push('status = ?');            params.push(status); }
  if (score_at_review !== undefined)  { updates.push('score_at_review = ?');   params.push(score_at_review);
                                        updates.push("review_date = date('now')"); }
  if (safeNotes !== undefined)        { updates.push('notes = ?');             params.push(safeNotes); }

  if (updates.length === 0) {
    return res.status(400).json({ ok: false, error: 'No fields to update.' });
  }

  params.push(id);
  db.prepare(`UPDATE user_investments SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  return res.json({ ok: true });
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/investments/tracked/:id
// ─────────────────────────────────────────────────────────────────────────────
router.delete('/tracked/:id', (req: Request, res: Response) => {
  const result = db.prepare(
    'DELETE FROM user_investments WHERE id = ? AND profile_id = ?'
  ).run(req.params.id, req.user!.profile_id);

  if (result.changes === 0) {
    return res.status(404).json({ ok: false, error: 'Tracked investment not found.' });
  }

  return res.json({ ok: true });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/investments/summary
// Returns aggregate stats for the dashboard header.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/summary', (req: Request, res: Response) => {
  const profile_id = req.user!.profile_id;

  const savedCount = (db.prepare(
    'SELECT COUNT(*) as cnt FROM user_saved_investments WHERE profile_id = ?'
  ).get(profile_id) as { cnt: number }).cnt;

  const trackedCount = (db.prepare(
    "SELECT COUNT(*) as cnt FROM user_investments WHERE profile_id = ? AND status = 'active'"
  ).get(profile_id) as { cnt: number }).cnt;

  const avgImprovement = db.prepare(
    `SELECT AVG(score_at_review - score_at_start) as avg_improvement
       FROM user_investments
      WHERE profile_id = ? AND score_at_review IS NOT NULL`
  ).get(profile_id) as { avg_improvement: number | null };

  return res.json({
    ok: true,
    saved_count: savedCount,
    active_tracked: trackedCount,
    avg_score_improvement: avgImprovement.avg_improvement
      ? Math.round(avgImprovement.avg_improvement)
      : null,
  });
});

export default router;
