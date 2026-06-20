/**
 * server/profiles/profileRoutes.ts
 * Profile CRUD endpoints.
 * All routes require auth. Row-level security: profiles only from authenticated household.
 *
 *   GET    /api/profiles              — list all profiles in household
 *   GET    /api/profiles/:id          — single profile
 *   POST   /api/profiles              — create new profile
 *   PUT    /api/profiles/:id          — update profile
 *   DELETE /api/profiles/:id          — delete profile (admin only, not self if last admin)
 */

import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import db from '../db/client.js';
import { requireAuth, requireRole } from '../auth/authMiddleware.js';
import { sanitizeDisplayName } from '../../src/utils/sanitize.js';

const router = Router();
router.use(requireAuth);

// ─── List all profiles in the authenticated household ─────────────────────────
router.get('/', (req: Request, res: Response) => {
  const profiles = db
    .prepare(`
      SELECT id, household_id, role, profile_type, display_name,
             avatar_character, avatar_tier_skin, avatar_accessories,
             wealth_score, xp, level, created_at
      FROM profiles
      WHERE household_id = ?
      ORDER BY created_at ASC
    `)
    .all(req.user!.household_id);

  // Parse JSON fields
  const parsed = profiles.map((p) => {
    const profile = p as Record<string, unknown>;
    try {
      profile.avatar_accessories = JSON.parse(profile.avatar_accessories as string);
    } catch {
      profile.avatar_accessories = {};
    }
    return profile;
  });

  res.json({ ok: true, data: parsed });
});

// ─── Single profile ───────────────────────────────────────────────────────────
router.get('/:id', (req: Request, res: Response) => {
  const profile = db
    .prepare(`
      SELECT id, household_id, role, profile_type, display_name,
             avatar_character, avatar_tier_skin, avatar_accessories,
             wealth_score, xp, level, created_at
      FROM profiles
      WHERE id = ? AND household_id = ?
    `)
    .get(req.params.id, req.user!.household_id) as Record<string, unknown> | undefined;

  if (!profile) {
    res.status(404).json({ ok: false, error: 'Profile not found' });
    return;
  }

  try {
    profile.avatar_accessories = JSON.parse(profile.avatar_accessories as string);
  } catch {
    profile.avatar_accessories = {};
  }

  res.json({ ok: true, data: profile });
});

// ─── Create new profile ───────────────────────────────────────────────────────
router.post('/', requireRole('admin'), (req: Request, res: Response) => {
  const { display_name, role, profile_type, avatar_character } = req.body as {
    display_name: string;
    role: string;
    profile_type: string;
    avatar_character?: string;
  };

  // Validation
  if (!display_name?.trim()) {
    res.status(400).json({ ok: false, error: 'Display name is required' });
    return;
  }

  const validRoles = ['admin', 'viewer', 'contributor', 'junior'];
  if (!validRoles.includes(role)) {
    res.status(400).json({ ok: false, error: 'Invalid role' });
    return;
  }

  const validTypes = ['adult', 'child', 'grandparent'];
  if (!validTypes.includes(profile_type)) {
    res.status(400).json({ ok: false, error: 'Invalid profile type' });
    return;
  }

  // Enforce: junior role must be child type
  if (role === 'junior' && profile_type !== 'child') {
    res.status(400).json({ ok: false, error: 'Junior role requires child profile type' });
    return;
  }

  const id = crypto.randomUUID();
  const cleanName = sanitizeDisplayName(display_name);

  db.prepare(`
    INSERT INTO profiles (id, household_id, role, profile_type, display_name, avatar_character)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.user!.household_id,
    role,
    profile_type,
    cleanName,
    avatar_character ?? 'default'
  );

  const created = db
    .prepare('SELECT * FROM profiles WHERE id = ?')
    .get(id) as Record<string, unknown>;

  try {
    created.avatar_accessories = JSON.parse(created.avatar_accessories as string);
  } catch {
    created.avatar_accessories = {};
  }

  res.status(201).json({ ok: true, data: created });
});

// ─── Update profile ───────────────────────────────────────────────────────────
router.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const currentUser = req.user!;

  // Can only edit own profile unless admin
  if (currentUser.profile_id !== id && currentUser.role !== 'admin') {
    res.status(403).json({ ok: false, error: 'You can only edit your own profile' });
    return;
  }

  // Verify profile belongs to household (row-level security)
  const existing = db
    .prepare('SELECT * FROM profiles WHERE id = ? AND household_id = ?')
    .get(id, currentUser.household_id) as Record<string, unknown> | undefined;

  if (!existing) {
    res.status(404).json({ ok: false, error: 'Profile not found' });
    return;
  }

  const allowed = ['display_name', 'avatar_character', 'avatar_tier_skin', 'avatar_accessories', 'role'];
  const updates: string[] = [];
  const values: unknown[] = [];

  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      // Non-admins cannot change their own role
      if (field === 'role' && currentUser.role !== 'admin') continue;

      const value =
        field === 'avatar_accessories'
          ? JSON.stringify(req.body[field])
          : field === 'display_name'
          ? sanitizeDisplayName(String(req.body[field]))
          : req.body[field];

      updates.push(`${field} = ?`);
      values.push(value);
    }
  }

  if (updates.length === 0) {
    res.status(400).json({ ok: false, error: 'No valid fields to update' });
    return;
  }

  values.push(id, currentUser.household_id);
  db.prepare(`UPDATE profiles SET ${updates.join(', ')} WHERE id = ? AND household_id = ?`).run(...values);

  const updated = db
    .prepare('SELECT * FROM profiles WHERE id = ?')
    .get(id) as Record<string, unknown>;

  try {
    updated.avatar_accessories = JSON.parse(updated.avatar_accessories as string);
  } catch {
    updated.avatar_accessories = {};
  }

  res.json({ ok: true, data: updated });
});

// ─── Delete profile ───────────────────────────────────────────────────────────
router.delete('/:id', requireRole('admin'), (req: Request, res: Response) => {
  const { id } = req.params;
  const currentUser = req.user!;

  // Cannot delete yourself
  if (currentUser.profile_id === id) {
    res.status(400).json({ ok: false, error: 'You cannot delete your own profile' });
    return;
  }

  // Verify belongs to household
  const existing = db
    .prepare('SELECT role FROM profiles WHERE id = ? AND household_id = ?')
    .get(id, currentUser.household_id) as { role: string } | undefined;

  if (!existing) {
    res.status(404).json({ ok: false, error: 'Profile not found' });
    return;
  }

  // Prevent deleting the last admin
  if (existing.role === 'admin') {
    const adminCount = (
      db
        .prepare(`SELECT COUNT(*) as count FROM profiles WHERE household_id = ? AND role = 'admin'`)
        .get(currentUser.household_id) as { count: number }
    ).count;

    if (adminCount <= 1) {
      res.status(400).json({ ok: false, error: 'Cannot delete the last admin profile' });
      return;
    }
  }

  db.prepare('DELETE FROM profiles WHERE id = ? AND household_id = ?').run(id, currentUser.household_id);
  res.json({ ok: true, data: { deleted: true } });
});

export default router;
