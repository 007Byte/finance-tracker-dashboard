/**
 * server/tax/taxRoutes.ts
 * REST API for Tax Vehicle CRUD.
 * All routes are authenticated and row-level secured to household_id.
 */

import { Router } from 'express';
import type { Request, Response } from 'express';
import crypto from 'crypto';
import db from '../db/client.js';
import { requireAuth } from '../auth/authMiddleware.js';
import { sanitizeDisplayName as sanitizeText, sanitizeAmount } from '../../src/utils/sanitize.js';
import { TaxVehicleSchema } from '../../src/utils/validation.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

type AuthUser = { household_id: string; profile_id: string };

// GET /api/tax-vehicles — list tax vehicles for a profile
router.get('/', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: AuthUser }).user;
    const profileId = (req.query.profile_id as string) ?? user.profile_id;

    // Verify profile belongs to this household (row-level security)
    const profile = db.prepare(
      'SELECT id FROM profiles WHERE id = ? AND household_id = ?'
    ).get(profileId, user.household_id);

    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    const vehicles = db.prepare(
      'SELECT * FROM tax_vehicles WHERE profile_id = ? ORDER BY type ASC'
    ).all(profileId);

    return res.json({ ok: true, data: vehicles });
  } catch (err) {
    console.error('[TaxRoutes] GET /api/tax-vehicles error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// POST /api/tax-vehicles — create a new tax vehicle
router.post('/', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: AuthUser }).user;

    const parsed = TaxVehicleSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, error: 'Validation failed', details: parsed.error.flatten() });
    }

    const { type, institution, annual_contribution_limit, ytd_contribution, balance, year } = parsed.data;
    const profileId = (req.body.profile_id as string) ?? user.profile_id;

    // Verify profile belongs to this household
    const profile = db.prepare(
      'SELECT id FROM profiles WHERE id = ? AND household_id = ?'
    ).get(profileId, user.household_id);

    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    const id = crypto.randomUUID();

    db.prepare(`
      INSERT INTO tax_vehicles
        (id, profile_id, type, institution, annual_contribution_limit, ytd_contribution, balance, year)
      VALUES
        (@id, @profile_id, @type, @institution, @annual_contribution_limit, @ytd_contribution, @balance, @year)
    `).run({
      id,
      profile_id:                profileId,
      type,
      institution:               sanitizeText(institution),
      annual_contribution_limit: sanitizeAmount(annual_contribution_limit),
      ytd_contribution:          sanitizeAmount(ytd_contribution ?? 0),
      balance:                   sanitizeAmount(balance ?? 0),
      year:                      year ?? new Date().getFullYear(),
    });

    const created = db.prepare('SELECT * FROM tax_vehicles WHERE id = ?').get(id);
    return res.status(201).json({ ok: true, data: created });
  } catch (err) {
    console.error('[TaxRoutes] POST /api/tax-vehicles error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// PATCH /api/tax-vehicles/:id — update a tax vehicle
router.patch('/:id', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: AuthUser }).user;
    const { id } = req.params;

    // Verify ownership via household join (row-level security)
    const existing = db.prepare(`
      SELECT tv.id FROM tax_vehicles tv
      JOIN profiles pr ON pr.id = tv.profile_id
      WHERE tv.id = ? AND pr.household_id = ?
    `).get(id, user.household_id);

    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Tax vehicle not found or access denied' });
    }

    const { institution, annual_contribution_limit, ytd_contribution, balance } = req.body;
    const updates: string[] = [];
    const params: Record<string, unknown> = { id };

    if (institution !== undefined) {
      updates.push('institution = @institution');
      params.institution = sanitizeText(institution as string);
    }
    if (annual_contribution_limit !== undefined) {
      updates.push('annual_contribution_limit = @annual_contribution_limit');
      params.annual_contribution_limit = sanitizeAmount(annual_contribution_limit as number);
    }
    if (ytd_contribution !== undefined) {
      updates.push('ytd_contribution = @ytd_contribution');
      params.ytd_contribution = sanitizeAmount(ytd_contribution as number);
    }
    if (balance !== undefined) {
      updates.push('balance = @balance');
      params.balance = sanitizeAmount(balance as number);
    }

    if (updates.length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid fields to update' });
    }

    db.prepare(`UPDATE tax_vehicles SET ${updates.join(', ')} WHERE id = @id`).run(params);
    const updated = db.prepare('SELECT * FROM tax_vehicles WHERE id = ?').get(id);
    return res.json({ ok: true, data: updated });
  } catch (err) {
    console.error('[TaxRoutes] PATCH /api/tax-vehicles error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// DELETE /api/tax-vehicles/:id — remove a tax vehicle
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: AuthUser }).user;
    const { id } = req.params;

    const existing = db.prepare(`
      SELECT tv.id FROM tax_vehicles tv
      JOIN profiles pr ON pr.id = tv.profile_id
      WHERE tv.id = ? AND pr.household_id = ?
    `).get(id, user.household_id);

    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Tax vehicle not found or access denied' });
    }

    db.prepare('DELETE FROM tax_vehicles WHERE id = ?').run(id);
    return res.json({ ok: true, data: { id } });
  } catch (err) {
    console.error('[TaxRoutes] DELETE /api/tax-vehicles error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

export default router;
