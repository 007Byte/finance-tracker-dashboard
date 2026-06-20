-- ═══════════════════════════════════════════════════════════════════════════════
-- Migration 004: COPPA Consent Fields + Auth Brute-Force Columns
--
-- Adds:
--   profiles.coppa_consent_at  — ISO timestamp when a parent/guardian gave
--                                 verifiable parental consent (COPPA).
--                                 NULL = consent not yet recorded (adult profiles
--                                 or profiles where the under-13 flow wasn't
--                                 presented).  NOT NULL for any is_under_13=TRUE.
--
--   profiles.is_under_13       — TRUE if the child profile was explicitly
--                                 flagged as under-13 during creation.
--                                 Drives COPPA-specific data restrictions:
--                                 - No community feature access
--                                 - No advertising data processing
--                                 - Parental consent required before any PII is
--                                   stored (enforced via AddProfileModal flow).
--
--   households.failed_attempts — Counter of consecutive failed PIN attempts.
--                                 Mirrors the SQLite schema so local ↔ cloud
--                                 behaviour is identical.
--
--   households.locked_until    — Lockout expiry timestamp.  NULL = not locked.
--
--   households.last_failed_at  — Timestamp of most recent failure, used for
--                                 exponential-decay reset logic.
--
-- Security context:
--   • COPPA (15 U.S.C. § 6501-6506): Verifiable parental consent required
--     before collecting personal information from children under 13.
--     coppa_consent_at provides the audit trail.
--   • Brute-force columns: L-2 finding in SAST_REPORT_PHASES_5_6_7_8.md.
--     Already implemented in SQLite/local mode; this migration brings Postgres
--     into parity so cloud deployments have identical lockout behaviour.
--
-- RLS: Existing RLS policy on `profiles` restricts rows to household members.
--   No new policies needed — the columns inherit the table policy.
--   For `households`, the existing UPDATE policy already restricts to the
--   household owner, so failed_attempts/locked_until are safe.
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────
-- 1. COPPA fields on profiles
-- ─────────────────────────────────────────────

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS coppa_consent_at  TIMESTAMPTZ  DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS is_under_13       BOOLEAN      NOT NULL DEFAULT FALSE;

-- Constraint: if is_under_13 is TRUE, coppa_consent_at must not be null.
-- This enforces at the DB layer that no under-13 profile can be saved without
-- a recorded consent timestamp.
ALTER TABLE profiles
  ADD CONSTRAINT chk_coppa_consent_required
    CHECK (
      is_under_13 = FALSE
      OR coppa_consent_at IS NOT NULL
    );

-- Index: quickly find all COPPA-covered profiles for compliance audits and
-- data-minimization runs.
CREATE INDEX IF NOT EXISTS idx_profiles_under_13
  ON profiles(household_id)
  WHERE is_under_13 = TRUE;

COMMENT ON COLUMN profiles.coppa_consent_at IS
  'COPPA: ISO timestamp when parent/guardian provided verifiable parental consent. Required (NOT NULL) when is_under_13 = TRUE. Stored for regulatory audit trail.';

COMMENT ON COLUMN profiles.is_under_13 IS
  'COPPA: Set TRUE when the creating user explicitly confirmed the child is under 13. Triggers data-minimisation rules and community feature lockout. Immutable after creation.';

-- ─────────────────────────────────────────────
-- 2. Brute-force protection columns on households
-- ─────────────────────────────────────────────
-- These mirror the SQLite schema used in local/express mode.
-- The cloud auth route (Supabase Auth) does not use PIN, but the
-- express server connects to Supabase Postgres in cloud mode, so
-- these columns must exist for the auth route to function correctly.

ALTER TABLE households
  ADD COLUMN IF NOT EXISTS failed_attempts  INTEGER      NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS locked_until     TIMESTAMPTZ  DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS last_failed_at   TIMESTAMPTZ  DEFAULT NULL;

-- Index: lockout checks on every login — make them fast.
CREATE INDEX IF NOT EXISTS idx_households_locked_until
  ON households(locked_until)
  WHERE locked_until IS NOT NULL;

COMMENT ON COLUMN households.failed_attempts IS
  'L-2 (brute-force): Consecutive failed PIN attempts. Reset to 0 on successful login. Triggers lockout at MAX_ATTEMPTS (5) per authRoutes.ts.';

COMMENT ON COLUMN households.locked_until IS
  'L-2 (brute-force): Lockout expiry. NULL = not locked. Set to now() + LOCKOUT_MINUTES when failed_attempts reaches MAX_ATTEMPTS. Decays per DECAY_HOURS logic in authRoutes.ts.';

COMMENT ON COLUMN households.last_failed_at IS
  'L-2 (brute-force): Timestamp of most recent failed PIN attempt. Used by the 1-hour decay logic to auto-reset failed_attempts after a cooling-off period.';

-- ─────────────────────────────────────────────
-- 3. Data minimisation helper function
-- ─────────────────────────────────────────────
-- Returns TRUE if a profile is subject to COPPA data-minimisation rules.
-- Used by RLS policies and application code to gate community features.

CREATE OR REPLACE FUNCTION is_coppa_protected(profile_id UUID)
  RETURNS BOOLEAN
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_under_13 FROM profiles WHERE id = profile_id),
    FALSE
  );
$$;

COMMENT ON FUNCTION is_coppa_protected(UUID) IS
  'Returns TRUE if the profile is flagged is_under_13=TRUE. Used to gate community features and data-sharing pathways for COPPA compliance.';
