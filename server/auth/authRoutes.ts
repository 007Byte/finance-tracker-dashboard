/**
 * server/auth/authRoutes.ts
 * Authentication API endpoints:
 *   POST /api/auth/setup   — First-run household + admin profile creation
 *   POST /api/auth/login   — PIN login, returns JWT
 *   POST /api/auth/logout  — Client-side token invalidation (stateless)
 *   GET  /api/auth/status  — Check if any household exists (first-run detection)
 *
 * Security:
 *   L-2 fix: Per-account brute-force lockout after MAX_ATTEMPTS consecutive
 *   failures. Account is locked for LOCKOUT_MINUTES minutes. Failed attempt
 *   count decays after DECAY_HOURS hours of no activity.
 */

import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import argon2 from 'argon2';
import db from '../db/client.js';
import { createToken } from './jwt.js';
import { requireAuth } from './authMiddleware.js';
import type { SetupPayload, LoginCredentials } from '../../src/types/index.js';

const router = Router();

// ─── Brute-Force Constants (L-2 Fix) ─────────────────────────────────────────
const MAX_ATTEMPTS = 5;         // lock after this many consecutive failures
const LOCKOUT_MINUTES = 15;     // lockout duration
const DECAY_HOURS = 1;          // reset failed_attempts if no failure in this window

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Hash a PIN using Argon2id (M-3 security fix — replaced HMAC-SHA256).
 * Argon2id is the recommended algorithm for password/PIN hashing:
 * memory-hard, resistant to GPU/ASIC attacks, and side-channel resistant.
 *
 * The salt parameter is embedded in the Argon2 output, but we still
 * store it separately for potential future migration.
 */
async function hashPin(pin: string): Promise<string> {
  return argon2.hash(pin, {
    type: argon2.argon2id,
    memoryCost: 65536,  // 64 MB
    timeCost: 3,        // 3 iterations
    parallelism: 4,     // 4 threads
  });
}

/**
 * Verify a PIN against an Argon2id hash.
 * Falls back to legacy HMAC-SHA256 for existing records.
 */
async function verifyPin(pin: string, storedHash: string, legacySalt: string): Promise<boolean> {
  // Argon2 hashes start with $argon2
  if (storedHash.startsWith('$argon2')) {
    return argon2.verify(storedHash, pin);
  }

  // Legacy fallback: HMAC-SHA256 for existing records pre-migration
  const legacyHash = crypto
    .createHmac('sha256', legacySalt)
    .update(pin)
    .digest('hex');

  const hashBuffer = Buffer.from(storedHash, 'hex');
  const expectedBuffer = Buffer.from(legacyHash, 'hex');
  return hashBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(hashBuffer, expectedBuffer);
}

function generateSalt(): string {
  return crypto.randomBytes(32).toString('hex');
}

function validatePin(pin: string): boolean {
  // PIN must be 4–12 digits or a password of 8–64 chars
  return /^\d{4,12}$/.test(pin) || /^.{8,64}$/.test(pin);
}

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/auth/status
 * Returns whether any household exists (used to show Setup vs Login screen).
 */
router.get('/status', (_req: Request, res: Response) => {
  const row = db.prepare('SELECT COUNT(*) as count FROM households').get() as { count: number };
  res.json({ ok: true, data: { has_household: row.count > 0 } });
});

/**
 * POST /api/auth/setup
 * First-run setup: creates household + admin profile.
 */
router.post('/setup', async (req: Request, res: Response) => {
  const { household_name, household_type, admin_display_name, pin } =
    req.body as SetupPayload;

  // Validation
  if (!household_name?.trim()) {
    res.status(400).json({ ok: false, error: 'Household name is required' });
    return;
  }
  if (!admin_display_name?.trim()) {
    res.status(400).json({ ok: false, error: 'Display name is required' });
    return;
  }
  if (!validatePin(pin)) {
    res.status(400).json({
      ok: false,
      error: 'PIN must be 4–12 digits or a password of 8–64 characters',
    });
    return;
  }

  const validTypes = ['single', 'couple', 'family', 'multi_gen', 'business'];
  if (!validTypes.includes(household_type)) {
    res.status(400).json({ ok: false, error: 'Invalid household type' });
    return;
  }

  // Check if a household already exists
  const existing = db
    .prepare('SELECT COUNT(*) as count FROM households')
    .get() as { count: number };
  if (existing.count > 0) {
    res.status(409).json({ ok: false, error: 'Household already set up. Use /login.' });
    return;
  }

  const householdId = generateId();
  const profileId = generateId();
  const salt = generateSalt(); // Kept for schema compatibility
  const pinHash = await hashPin(pin); // Now Argon2id

  const createHouseholdAndProfile = db.transaction(() => {
    db.prepare(`
      INSERT INTO households (id, household_type, name, pin_hash, pin_salt)
      VALUES (?, ?, ?, ?, ?)
    `).run(householdId, household_type, household_name.trim(), pinHash, salt);

    db.prepare(`
      INSERT INTO profiles (id, household_id, role, profile_type, display_name)
      VALUES (?, ?, 'admin', 'adult', ?)
    `).run(profileId, householdId, admin_display_name.trim());
  });

  createHouseholdAndProfile();

  const token = createToken(profileId, householdId, 'admin');

  res.status(201).json({
    ok: true,
    data: {
      token,
      household_id: householdId,
      profile_id: profileId,
      role: 'admin',
    },
  });
});

/**
 * POST /api/auth/login
 * Verifies PIN and returns JWT.
 *
 * L-2: Per-account brute-force lockout — after MAX_ATTEMPTS consecutive
 * failures the account is locked for LOCKOUT_MINUTES minutes. The failed
 * count is stored in SQLite so it survives server restarts and is
 * per-household (not just per-IP — the IP-level authRateLimit in
 * rateLimiter.ts provides the IP-level defence).
 */
router.post('/login', async (req: Request, res: Response) => {
  const { household_id, pin } = req.body as LoginCredentials;

  if (!household_id || !pin) {
    res.status(400).json({ ok: false, error: 'household_id and pin are required' });
    return;
  }

  type HouseholdRow = {
    id: string;
    pin_hash: string;
    pin_salt: string;
    failed_attempts: number;
    locked_until: string | null;
    last_failed_at: string | null;
  };

  const household = db
    .prepare(
      'SELECT id, pin_hash, pin_salt, failed_attempts, locked_until, last_failed_at FROM households WHERE id = ?'
    )
    .get(household_id) as HouseholdRow | undefined;

  // Always return the same error for both "not found" and "bad PIN"
  // to prevent user enumeration.
  if (!household) {
    res.status(401).json({ ok: false, error: 'Invalid credentials' });
    return;
  }

  const now = new Date();

  // ── Check account lockout ──────────────────────────────────────────────────
  if (household.locked_until) {
    const lockedUntil = new Date(household.locked_until);
    if (now < lockedUntil) {
      const secsRemaining = Math.ceil((lockedUntil.getTime() - now.getTime()) / 1000);
      res.setHeader('Retry-After', secsRemaining);
      res.status(429).json({
        ok: false,
        error: `Account locked due to too many failed attempts. Try again in ${Math.ceil(secsRemaining / 60)} minute(s).`,
      });
      return;
    }
    // Lockout expired — clear it
    db.prepare(
      'UPDATE households SET failed_attempts = 0, locked_until = NULL, last_failed_at = NULL WHERE id = ?'
    ).run(household_id);
    household.failed_attempts = 0;
    household.locked_until = null;
    household.last_failed_at = null;
  }

  // ── Decay stale failed_attempts ───────────────────────────────────────────
  // If last failure was > DECAY_HOURS ago, reset counter (prevents slow-burn attacks).
  if (household.last_failed_at) {
    const lastFailed = new Date(household.last_failed_at);
    const decayMs = DECAY_HOURS * 60 * 60 * 1000;
    if (now.getTime() - lastFailed.getTime() > decayMs) {
      db.prepare(
        'UPDATE households SET failed_attempts = 0, last_failed_at = NULL WHERE id = ?'
      ).run(household_id);
      household.failed_attempts = 0;
      household.last_failed_at = null;
    }
  }

  // ── Verify PIN ─────────────────────────────────────────────────────────────
  const isValid = await verifyPin(pin, household.pin_hash, household.pin_salt);

  if (!isValid) {
    const newAttempts = household.failed_attempts + 1;
    if (newAttempts >= MAX_ATTEMPTS) {
      // Lock the account
      const lockExpiry = new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000).toISOString();
      db.prepare(
        'UPDATE households SET failed_attempts = ?, locked_until = ?, last_failed_at = ? WHERE id = ?'
      ).run(newAttempts, lockExpiry, now.toISOString(), household_id);
      res.setHeader('Retry-After', LOCKOUT_MINUTES * 60);
      res.status(429).json({
        ok: false,
        error: `Account locked due to too many failed attempts. Try again in ${LOCKOUT_MINUTES} minute(s).`,
      });
    } else {
      // Record failure
      db.prepare(
        'UPDATE households SET failed_attempts = ?, last_failed_at = ? WHERE id = ?'
      ).run(newAttempts, now.toISOString(), household_id);
      res.status(401).json({ ok: false, error: 'Invalid credentials' });
    }
    return;
  }

  // ── Successful login ──────────────────────────────────────────────────────

  // Reset failed attempts on success
  db.prepare(
    'UPDATE households SET failed_attempts = 0, locked_until = NULL, last_failed_at = NULL WHERE id = ?'
  ).run(household_id);

  // If hash is legacy format, auto-upgrade to Argon2id on successful login
  if (!household.pin_hash.startsWith('$argon2')) {
    const upgradedHash = await hashPin(pin);
    db.prepare('UPDATE households SET pin_hash = ? WHERE id = ?')
      .run(upgradedHash, household_id);
  }

  // Get admin profile for this household
  const profile = db
    .prepare(`SELECT id, role FROM profiles WHERE household_id = ? AND role = 'admin' LIMIT 1`)
    .get(household_id) as { id: string; role: string } | undefined;

  if (!profile) {
    res.status(500).json({ ok: false, error: 'Profile not found' });
    return;
  }

  const token = createToken(profile.id, household_id, profile.role);

  res.json({
    ok: true,
    data: {
      token,
      household_id,
      profile_id: profile.id,
      role: profile.role,
    },
  });
});

/**
 * POST /api/auth/logout
 * Stateless — client discards the token. This endpoint is a no-op
 * but provides a consistent API surface for future server-side revocation.
 */
router.post('/logout', requireAuth, (_req: Request, res: Response) => {
  res.json({ ok: true, data: { message: 'Logged out successfully' } });
});

/**
 * GET /api/auth/me
 * Returns current authenticated user info.
 */
router.get('/me', requireAuth, (req: Request, res: Response) => {
  const profile = db
    .prepare(`
      SELECT p.id, p.display_name, p.role, p.profile_type, p.avatar_character,
             p.wealth_score, p.xp, p.level,
             h.name as household_name, h.household_type, h.wealth_coins
      FROM profiles p
      JOIN households h ON h.id = p.household_id
      WHERE p.id = ?
    `)
    .get(req.user!.profile_id) as Record<string, unknown> | undefined;

  if (!profile) {
    res.status(404).json({ ok: false, error: 'Profile not found' });
    return;
  }

  res.json({ ok: true, data: profile });
});

/**
 * GET /api/auth/household
 * Returns the single household's public info for the login screen.
 */
router.get('/household', (_req: Request, res: Response) => {
  const household = db
    .prepare('SELECT id, name, household_type FROM households LIMIT 1')
    .get() as { id: string; name: string; household_type: string } | undefined;

  if (!household) {
    res.status(404).json({ ok: false, error: 'No household found' });
    return;
  }

  res.json({ ok: true, data: household });
});

export default router;
