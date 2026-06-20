-- ─────────────────────────────────────────────
-- Migration 002: AI Coach + Sharing tables
-- Phase 7 — AI Wealth Coach + Social Sharing
-- ─────────────────────────────────────────────

-- Coach message history
-- NOTE: Only stores role + content. NO PII, no raw financials.
CREATE TABLE IF NOT EXISTS coach_messages (
  id           TEXT PRIMARY KEY,
  profile_id   TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role         TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
  content      TEXT NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_coach_messages_profile_created
  ON coach_messages(profile_id, created_at DESC);

-- Referral records
CREATE TABLE IF NOT EXISTS referrals (
  id                   TEXT PRIMARY KEY,
  referral_code        TEXT NOT NULL,
  referrer_profile_id  TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referee_email        TEXT,              -- Optional — may not be captured
  status               TEXT NOT NULL DEFAULT 'pending'
                         CHECK(status IN ('pending', 'completed', 'expired')),
  xp_awarded           INTEGER NOT NULL DEFAULT 0,
  created_at           TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at         TEXT
);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer
  ON referrals(referrer_profile_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_referrals_code
  ON referrals(referral_code);

-- User saved investments (if not already created by phase 6 migration)
CREATE TABLE IF NOT EXISTS user_saved_investments (
  id            TEXT PRIMARY KEY,
  profile_id    TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  investment_id TEXT NOT NULL,
  saved_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- User tracked investments (if not already created by phase 6 migration)
CREATE TABLE IF NOT EXISTS user_investments (
  id               TEXT PRIMARY KEY,
  profile_id       TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  investment_id    TEXT NOT NULL,
  started_at       TEXT NOT NULL,
  score_at_start   REAL NOT NULL,
  status           TEXT NOT NULL DEFAULT 'active'
                     CHECK(status IN ('active', 'paused', 'exited')),
  score_at_review  REAL,
  review_date      TEXT,
  notes            TEXT
);

INSERT OR IGNORE INTO schema_migrations (version) VALUES ('002_ai_coach_sharing');
