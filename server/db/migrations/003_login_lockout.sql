-- Migration 003: Login lockout columns (L-2 security fix)
--
-- Adds per-account brute-force protection to the households table.
-- After MAX_LOGIN_ATTEMPTS (5) consecutive failures, the account is
-- locked for LOCKOUT_DURATION_MINUTES (15) minutes.
--
-- Columns:
--   failed_attempts  INTEGER  — consecutive failed login count (resets on success)
--   locked_until     TEXT     — ISO-8601 timestamp of when lockout expires (NULL = not locked)
--   last_failed_at   TEXT     — ISO-8601 timestamp of most recent failure (for decay logic)

ALTER TABLE households ADD COLUMN failed_attempts  INTEGER NOT NULL DEFAULT 0;
ALTER TABLE households ADD COLUMN locked_until     TEXT;
ALTER TABLE households ADD COLUMN last_failed_at   TEXT;
