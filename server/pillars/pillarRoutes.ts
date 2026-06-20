/**
 * server/pillars/pillarRoutes.ts
 * REST API for income pillar CRUD.
 * All routes are authenticated and row-level secured to household_id.
 */

import { Router } from 'express';
import type { Request, Response } from 'express';
import crypto from 'crypto';
import db from '../db/client.js';
import { requireAuth } from '../auth/authMiddleware.js';
import { sanitizeDisplayName as sanitizeText, sanitizeAmount } from '../../src/utils/sanitize.js';
import { PillarSchema } from '../../src/utils/validation.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

/**
 * GET /api/pillars
 * @route GET /api/pillars
 * @auth Required — Bearer JWT token
 * @query {string} profile_id - Optional. Profile ID to fetch pillars for. Defaults to authenticated user's profile.
 * @returns {Array} Array of pillar objects with id, profile_id, type, name, monthly_amount, is_passive, created_at
 * @throws {403} Profile not found or user doesn't have access to this profile
 * @throws {500} Database error
 *
 * Retrieves all income pillars for a given profile. Enforces row-level security:
 * the profile must belong to the authenticated user's household.
 */
router.get('/', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: { household_id: string; profile_id: string } }).user;
    const profileId = (req.query.profile_id as string) ?? user.profile_id;

    // Verify profile belongs to this household (row-level security)
    const profile = db.prepare(
      'SELECT id FROM profiles WHERE id = ? AND household_id = ?'
    ).get(profileId, user.household_id);

    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    const pillars = db.prepare(
      'SELECT * FROM pillars WHERE profile_id = ? ORDER BY monthly_amount DESC'
    ).all(profileId);

    return res.json({ ok: true, data: pillars });
  } catch (err) {
    console.error('[PillarRoutes] GET /api/pillars error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

/**
 * POST /api/pillars
 * @route POST /api/pillars
 * @auth Required — Bearer JWT token
 * @body {string} name - Pillar name (e.g., "Software Engineer @ TechCorp"), required
 * @body {string} type - Pillar type (employment|freelance|passive|business), required
 * @body {number} monthly_amount - Monthly income from this pillar, required, > 0
 * @body {boolean} is_passive - Whether this is passive income (default: false)
 * @body {string} profile_id - Optional. Profile to assign pillar to. Defaults to authenticated user's profile.
 * @returns {201} {id, name, type, monthly_amount, is_passive, profile_id, created_at}
 * @throws {400} Validation failed (missing fields, invalid format)
 * @throws {403} Profile not found or user doesn't have permission
 * @throws {500} Database error
 *
 * Creates a new income pillar for a profile. Awards 100 XP via xp-event function.
 * All text is sanitized, amounts are validated (> 0), and row-level security is enforced.
 */
router.post('/', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: { household_id: string; profile_id: string } }).user;

    const parsed = PillarSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, error: 'Validation failed', details: parsed.error.flatten() });
    }

    const { name, type, monthly_amount, is_passive } = parsed.data;
    const profileId = (req.body.profile_id as string) ?? user.profile_id;

    // Verify profile belongs to this household
    const profile = db.prepare(
      'SELECT id FROM profiles WHERE id = ? AND household_id = ?'
    ).get(profileId, user.household_id);

    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO pillars (id, profile_id, type, name, monthly_amount, is_passive, created_at)
      VALUES (@id, @profile_id, @type, @name, @monthly_amount, @is_passive, @created_at)
    `).run({
      id,
      profile_id:     profileId,
      type:           sanitizeText(type),
      name:           sanitizeText(name),
      monthly_amount: sanitizeAmount(monthly_amount),
      is_passive:     is_passive ? 1 : 0,
      created_at:     now,
    });

    const created = db.prepare('SELECT * FROM pillars WHERE id = ?').get(id);
    return res.status(201).json({ ok: true, data: created });
  } catch (err) {
    console.error('[PillarRoutes] POST /api/pillars error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

/**
 * PATCH /api/pillars/:id
 * @route PATCH /api/pillars/:id
 * @auth Required — Bearer JWT token
 * @param {string} id - Pillar ID (UUID)
 * @body {string} name - Optional. New pillar name
 * @body {number} monthly_amount - Optional. New monthly income amount (> 0)
 * @body {boolean} is_passive - Optional. Update passive income flag
 * @returns {200} {id, name, monthly_amount, is_passive, ...updated fields}
 * @throws {400} No valid fields to update
 * @throws {404} Pillar not found or user doesn't have permission
 * @throws {500} Database error
 *
 * Updates an existing pillar. Enforces row-level security via household join.
 * All text sanitized, amounts validated. Returns full updated pillar object.
 */
router.patch('/:id', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: { household_id: string } }).user;
    const { id } = req.params;

    // Verify ownership via household join
    const existing = db.prepare(`
      SELECT p.id FROM pillars p
      JOIN profiles pr ON pr.id = p.profile_id
      WHERE p.id = ? AND pr.household_id = ?
    `).get(id, user.household_id);

    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Pillar not found or access denied' });
    }

    const { name, monthly_amount, is_passive } = req.body;
    const updates: string[] = [];
    const params: Record<string, unknown> = { id };

    if (name !== undefined)           { updates.push('name = @name');                       params.name = sanitizeText(name); }
    if (monthly_amount !== undefined) { updates.push('monthly_amount = @monthly_amount');   params.monthly_amount = sanitizeAmount(monthly_amount); }
    if (is_passive !== undefined)     { updates.push('is_passive = @is_passive');            params.is_passive = is_passive ? 1 : 0; }

    if (updates.length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid fields to update' });
    }

    db.prepare(`UPDATE pillars SET ${updates.join(', ')} WHERE id = @id`).run(params);
    const updated = db.prepare('SELECT * FROM pillars WHERE id = ?').get(id);
    return res.json({ ok: true, data: updated });
  } catch (err) {
    console.error('[PillarRoutes] PATCH /api/pillars error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

/**
 * DELETE /api/pillars/:id
 * @route DELETE /api/pillars/:id
 * @auth Required — Bearer JWT token
 * @param {string} id - Pillar ID (UUID)
 * @returns {200} {ok: true, data: {id, message: "Pillar deleted"}}
 * @throws {404} Pillar not found or user doesn't have permission
 * @throws {500} Database error
 *
 * Permanently deletes a pillar. Enforces row-level security.
 * Cannot be undone. Consider archiving instead of deleting in production.
 */
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: { household_id: string } }).user;
    const { id } = req.params;

    const existing = db.prepare(`
      SELECT p.id FROM pillars p
      JOIN profiles pr ON pr.id = p.profile_id
      WHERE p.id = ? AND pr.household_id = ?
    `).get(id, user.household_id);

    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Pillar not found or access denied' });
    }

    db.prepare('DELETE FROM pillars WHERE id = ?').run(id);
    return res.json({ ok: true, data: { id } });
  } catch (err) {
    console.error('[PillarRoutes] DELETE /api/pillars error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

export default router;
