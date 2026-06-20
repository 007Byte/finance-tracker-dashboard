/**
 * src/auth/bruteForce.test.ts
 *
 * Unit tests for the per-account brute-force lockout logic introduced in
 * server/auth/authRoutes.ts (L-2 security fix).
 *
 * These tests cover the pure state-machine logic extracted below —
 * no database or HTTP required.
 */

import { describe, it, expect } from 'vitest';

// ─── Mirror the constants from authRoutes.ts ──────────────────────────────────
const MAX_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;
const DECAY_HOURS = 1;

// ─── Pure logic helpers (mirroring authRoutes inline logic) ──────────────────

interface LockoutState {
  failedAttempts: number;
  lockedUntil: string | null;
  lastFailedAt: string | null;
}

/** Returns true if the account is currently locked (lockout has not expired). */
function isLocked(state: LockoutState, now: Date): boolean {
  if (!state.lockedUntil) return false;
  return now < new Date(state.lockedUntil);
}

/** Returns seconds until lockout expires, or 0 if not locked. */
function secondsUntilUnlock(state: LockoutState, now: Date): number {
  if (!state.lockedUntil) return 0;
  const lockedUntil = new Date(state.lockedUntil);
  if (now >= lockedUntil) return 0;
  return Math.ceil((lockedUntil.getTime() - now.getTime()) / 1000);
}

/** Returns true if the failed attempt counter should be decayed (too old). */
function shouldDecay(state: LockoutState, now: Date): boolean {
  if (!state.lastFailedAt || state.failedAttempts === 0) return false;
  const decayMs = DECAY_HOURS * 60 * 60 * 1000;
  return now.getTime() - new Date(state.lastFailedAt).getTime() > decayMs;
}

/** Returns the next state after a failed login attempt. */
function recordFailedAttempt(state: LockoutState, now: Date): LockoutState {
  const newAttempts = state.failedAttempts + 1;
  if (newAttempts >= MAX_ATTEMPTS) {
    const lockExpiry = new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000).toISOString();
    return { failedAttempts: newAttempts, lockedUntil: lockExpiry, lastFailedAt: now.toISOString() };
  }
  return { failedAttempts: newAttempts, lockedUntil: null, lastFailedAt: now.toISOString() };
}

/** Returns the reset state after a successful login. */
function resetOnSuccess(): LockoutState {
  return { failedAttempts: 0, lockedUntil: null, lastFailedAt: null };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('Brute-force lockout — isLocked()', () => {
  const now = new Date('2026-03-06T12:00:00Z');

  it('returns false when lockedUntil is null', () => {
    expect(isLocked({ failedAttempts: 0, lockedUntil: null, lastFailedAt: null }, now)).toBe(false);
  });

  it('returns true when now is before lockedUntil', () => {
    const future = new Date(now.getTime() + 10 * 60 * 1000).toISOString(); // 10 min later
    expect(isLocked({ failedAttempts: 5, lockedUntil: future, lastFailedAt: null }, now)).toBe(true);
  });

  it('returns false when lockedUntil has passed', () => {
    const past = new Date(now.getTime() - 1000).toISOString(); // 1 sec ago
    expect(isLocked({ failedAttempts: 5, lockedUntil: past, lastFailedAt: null }, now)).toBe(false);
  });

  it('returns false at the exact moment lockout expires', () => {
    const exact = now.toISOString();
    expect(isLocked({ failedAttempts: 5, lockedUntil: exact, lastFailedAt: null }, now)).toBe(false);
  });
});

describe('Brute-force lockout — secondsUntilUnlock()', () => {
  const now = new Date('2026-03-06T12:00:00Z');

  it('returns 0 when not locked', () => {
    expect(secondsUntilUnlock({ failedAttempts: 0, lockedUntil: null, lastFailedAt: null }, now)).toBe(0);
  });

  it('returns correct remaining seconds', () => {
    const future = new Date(now.getTime() + 5 * 60 * 1000).toISOString(); // 5 min
    expect(secondsUntilUnlock({ failedAttempts: 5, lockedUntil: future, lastFailedAt: null }, now)).toBe(300);
  });

  it('returns 0 when lockout has expired', () => {
    const past = new Date(now.getTime() - 1000).toISOString();
    expect(secondsUntilUnlock({ failedAttempts: 5, lockedUntil: past, lastFailedAt: null }, now)).toBe(0);
  });
});

describe('Brute-force lockout — recordFailedAttempt()', () => {
  const now = new Date('2026-03-06T12:00:00Z');
  const clean: LockoutState = { failedAttempts: 0, lockedUntil: null, lastFailedAt: null };

  it('increments attempt count without locking before MAX_ATTEMPTS', () => {
    let state = clean;
    for (let i = 1; i < MAX_ATTEMPTS; i++) {
      state = recordFailedAttempt(state, now);
      expect(state.failedAttempts).toBe(i);
      expect(state.lockedUntil).toBeNull();
    }
  });

  it('locks the account on the MAX_ATTEMPTS-th failure', () => {
    let state = clean;
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      state = recordFailedAttempt(state, now);
    }
    expect(state.failedAttempts).toBe(MAX_ATTEMPTS);
    expect(state.lockedUntil).not.toBeNull();
    expect(isLocked(state, now)).toBe(true);
  });

  it('sets lockout duration to LOCKOUT_MINUTES', () => {
    let state = clean;
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      state = recordFailedAttempt(state, now);
    }
    const lockedUntilMs = new Date(state.lockedUntil!).getTime();
    const expectedMs = now.getTime() + LOCKOUT_MINUTES * 60 * 1000;
    expect(lockedUntilMs).toBe(expectedMs);
  });

  it('sets lastFailedAt on every failed attempt', () => {
    const state = recordFailedAttempt(clean, now);
    expect(state.lastFailedAt).toBe(now.toISOString());
  });

  it('continues incrementing after MAX_ATTEMPTS (for audit trail)', () => {
    let state = clean;
    for (let i = 0; i < MAX_ATTEMPTS + 3; i++) {
      state = recordFailedAttempt(state, now);
    }
    expect(state.failedAttempts).toBe(MAX_ATTEMPTS + 3);
  });
});

describe('Brute-force lockout — resetOnSuccess()', () => {
  it('resets all fields to clean state', () => {
    const result = resetOnSuccess();
    expect(result.failedAttempts).toBe(0);
    expect(result.lockedUntil).toBeNull();
    expect(result.lastFailedAt).toBeNull();
  });
});

describe('Brute-force lockout — shouldDecay()', () => {
  it('returns false when lastFailedAt is null', () => {
    const now = new Date();
    expect(shouldDecay({ failedAttempts: 3, lockedUntil: null, lastFailedAt: null }, now)).toBe(false);
  });

  it('returns false when failed attempts is 0', () => {
    const now = new Date();
    const old = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
    expect(shouldDecay({ failedAttempts: 0, lockedUntil: null, lastFailedAt: old }, now)).toBe(false);
  });

  it('returns false when last failure was recent (within DECAY_HOURS)', () => {
    const now = new Date('2026-03-06T12:00:00Z');
    const recent = new Date(now.getTime() - 30 * 60 * 1000).toISOString(); // 30 min ago
    expect(shouldDecay({ failedAttempts: 3, lockedUntil: null, lastFailedAt: recent }, now)).toBe(false);
  });

  it('returns true when last failure was older than DECAY_HOURS', () => {
    const now = new Date('2026-03-06T12:00:00Z');
    const old = new Date(now.getTime() - (DECAY_HOURS + 0.1) * 60 * 60 * 1000).toISOString();
    expect(shouldDecay({ failedAttempts: 3, lockedUntil: null, lastFailedAt: old }, now)).toBe(true);
  });

  it('returns false at exactly the decay boundary', () => {
    const now = new Date('2026-03-06T12:00:00Z');
    const boundary = new Date(now.getTime() - DECAY_HOURS * 60 * 60 * 1000).toISOString();
    // Exactly at boundary — NOT yet past decay window
    expect(shouldDecay({ failedAttempts: 3, lockedUntil: null, lastFailedAt: boundary }, now)).toBe(false);
  });
});

describe('Brute-force lockout — full attack simulation', () => {
  it('locks after 5 attempts and unlocks after 15 minutes', () => {
    const t0 = new Date('2026-03-06T12:00:00Z');
    let state: LockoutState = { failedAttempts: 0, lockedUntil: null, lastFailedAt: null };

    // Simulate 5 failed attempts
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      state = recordFailedAttempt(state, t0);
    }
    expect(isLocked(state, t0)).toBe(true);

    // Still locked 14 minutes later
    const t14 = new Date(t0.getTime() + 14 * 60 * 1000);
    expect(isLocked(state, t14)).toBe(true);
    expect(secondsUntilUnlock(state, t14)).toBeGreaterThan(0);

    // Unlocked exactly at 15 minutes
    const t15 = new Date(t0.getTime() + LOCKOUT_MINUTES * 60 * 1000);
    expect(isLocked(state, t15)).toBe(false);
    expect(secondsUntilUnlock(state, t15)).toBe(0);
  });

  it('resets cleanly on successful login after lockout expires', () => {
    const t0 = new Date('2026-03-06T12:00:00Z');
    let state: LockoutState = { failedAttempts: 0, lockedUntil: null, lastFailedAt: null };

    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      state = recordFailedAttempt(state, t0);
    }

    // After lockout expires, successful login resets state
    state = resetOnSuccess();
    expect(state.failedAttempts).toBe(0);
    expect(state.lockedUntil).toBeNull();
    expect(state.lastFailedAt).toBeNull();
  });

  it('slow-burn attack: attempts decayed by inactivity', () => {
    const t0 = new Date('2026-03-06T12:00:00Z');
    let state: LockoutState = { failedAttempts: 0, lockedUntil: null, lastFailedAt: null };

    // 4 attempts over time — never triggers lockout
    for (let i = 0; i < MAX_ATTEMPTS - 1; i++) {
      state = recordFailedAttempt(state, t0);
    }
    expect(state.failedAttempts).toBe(MAX_ATTEMPTS - 1);
    expect(isLocked(state, t0)).toBe(false);

    // Over 1 hour passes with no activity → decay
    const t1h = new Date(t0.getTime() + (DECAY_HOURS + 0.5) * 60 * 60 * 1000);
    expect(shouldDecay(state, t1h)).toBe(true);
    // After decay reset, a new attempt starts from 1 (not 5)
    state = { ...state, failedAttempts: 0, lastFailedAt: null };
    state = recordFailedAttempt(state, t1h);
    expect(state.failedAttempts).toBe(1);
    expect(isLocked(state, t1h)).toBe(false);
  });
});
