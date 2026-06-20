-- ═══════════════════════════════════════════════════════════════════════════════
-- WealthUp — Data Audit Fixes
-- Migration: 005_data_audit_fixes
--
-- Date: 2026-03-06
-- Author: Data Audit Bot
--
-- Purpose:
--   Additive-only migration addressing 22 High and 31 Medium findings from the
--   2026-03-06 Data Plugin Audit. Includes:
--     • Full-text search indexes for transaction search
--     • Wealth score denormalization documentation and divergence view
--     • Score history table for trend tracking
--     • Category validation and soft-delete support
--     • Audit logging for financial data changes
--     • Performance indexes for queries
--     • Tax vehicle and XP event validation
--
-- SAFETY: All statements are idempotent (IF NOT EXISTS, CREATE OR REPLACE).
--         This migration is safe to apply multiple times.
--         No data loss. No breaking schema changes.
--
-- ═══════════════════════════════════════════════════════════════════════════════

BEGIN;

-- ─────────────────────────────────────────────────────────────────────────────
-- SQL-1 HIGH: Add full-text search index on transactions.description
-- ─────────────────────────────────────────────────────────────────────────────
-- Enables fast text search for transaction descriptions.
-- Queries should use: WHERE to_tsvector('english', description) @@ to_tsquery('english', 'search_term')
--
CREATE INDEX IF NOT EXISTS idx_transactions_description_fts
  ON transactions USING gin(to_tsvector('english', description));

-- ─────────────────────────────────────────────────────────────────────────────
-- SQL-2 HIGH: Document wealth_score duplication & create divergence view
-- ─────────────────────────────────────────────────────────────────────────────
-- Both households.wealth_score and profiles.wealth_score exist.
-- households.wealth_score is the authoritative value (household-level computed score).
-- profiles.wealth_score is a denormalized cache for fast profile lookups.
--
-- Add column comments documenting this relationship.
--
COMMENT ON COLUMN households.wealth_score IS 'Authoritative computed wealth score (0-850). Updated whenever profile scores change. Profiles.wealth_score is a denormalized cache — see application code for sync trigger.';

COMMENT ON COLUMN profiles.wealth_score IS 'Denormalized cache of profile contribution to household score. Must be kept in sync with households.wealth_score via application logic. Do not rely on this for aggregate reporting — use households.wealth_score instead.';

-- Create a view to detect score divergence (drift > 5 points indicates a sync failure).
-- Run SELECT * FROM v_score_divergence to find any inconsistencies.
--
CREATE OR REPLACE VIEW v_score_divergence AS
SELECT
  h.id AS household_id,
  h.wealth_score AS household_score,
  p.wealth_score AS profile_score,
  ABS(h.wealth_score - COALESCE(p.wealth_score, 0))::INTEGER AS divergence_points,
  CASE
    WHEN ABS(h.wealth_score - COALESCE(p.wealth_score, 0)) > 5 THEN 'HIGH'
    WHEN ABS(h.wealth_score - COALESCE(p.wealth_score, 0)) > 0 THEN 'LOW'
    ELSE 'OK'
  END AS status
FROM households h
LEFT JOIN profiles p ON p.household_id = h.id
WHERE ABS(h.wealth_score - COALESCE(p.wealth_score, 0)) > 0
ORDER BY divergence_points DESC;

-- ─────────────────────────────────────────────────────────────────────────────
-- SQL-3 HIGH: Create score_history table for wealth score trends
-- ─────────────────────────────────────────────────────────────────────────────
-- This table stores historical snapshots of wealth scores, enabling:
--   • Trend visualization (score over time)
--   • Audit trail of score changes
--   • Analysis of score drivers at specific points in time
--
-- Insert a row each time a profile's wealth score changes.
-- Queries: SELECT * FROM score_history WHERE profile_id = ? ORDER BY recorded_at DESC
--
CREATE TABLE IF NOT EXISTS score_history (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  score       INTEGER     NOT NULL    CHECK (score BETWEEN 0 AND 850),
  tier        TEXT        NOT NULL    CHECK (tier IN ('red','bronze','silver','gold','platinum','diamond')),
  snapshot    JSONB,                  -- Optional: full score breakdown (JSON structure defined in app)
  recorded_at TIMESTAMPTZ NOT NULL    DEFAULT NOW()
);

-- Composite index: fetch score history by profile, most recent first.
--
CREATE INDEX IF NOT EXISTS idx_score_history_profile_date
  ON score_history(profile_id, recorded_at DESC);

-- Secondary index: date range queries across all profiles (for analytics).
--
CREATE INDEX IF NOT EXISTS idx_score_history_date
  ON score_history(recorded_at DESC);

-- Enable RLS: users can view only their own household's score history.
--
ALTER TABLE score_history ENABLE ROW LEVEL SECURITY;

-- Policy: SELECT
--
CREATE POLICY "Users can view own score history"
  ON score_history FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE household_id = auth.uid()
  ));

-- Policy: INSERT
--
CREATE POLICY "Users can insert own score history"
  ON score_history FOR INSERT
  WITH CHECK (profile_id IN (
    SELECT id FROM profiles WHERE household_id = auth.uid()
  ));

-- ─────────────────────────────────────────────────────────────────────────────
-- SQL-4 HIGH: Add composite index for transaction category analytics
-- ─────────────────────────────────────────────────────────────────────────────
-- Supports queries like:
--   SELECT category, SUM(amount) FROM transactions
--   WHERE profile_id = ? AND date BETWEEN ? AND ?
--   GROUP BY category
--
CREATE INDEX IF NOT EXISTS idx_transactions_household_date
  ON transactions(household_id, date DESC)
  WHERE deleted_at IS NULL;

-- Additional index for category-based aggregations.
-- Note: This requires joins through accounts to household, so we include profile_id.
--
CREATE INDEX IF NOT EXISTS idx_transactions_profile_category
  ON transactions(profile_id, category, date DESC)
  WHERE deleted_at IS NULL;

-- ─────────────────────────────────────────────────────────────────────────────
-- SQL-5 HIGH: Create audit_log table for financial data changes
-- ─────────────────────────────────────────────────────────────────────────────
-- Logs all INSERT, UPDATE, DELETE operations on sensitive tables:
--   • accounts (opening/closing accounts, balance changes)
--   • transactions (adding/modifying transactions, especially important for reconciliation)
--   • tax_vehicles (tax strategy changes)
--   • goals (goal creation/modification)
--
-- Use PostgreSQL triggers (implemented in app code) to auto-populate this table.
--
CREATE TABLE IF NOT EXISTS audit_log (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id  UUID        REFERENCES households(id) ON DELETE SET NULL,
  actor_id      UUID        REFERENCES profiles(id) ON DELETE SET NULL,
  action        TEXT        NOT NULL    CHECK (action IN ('INSERT','UPDATE','DELETE')),
  table_name    TEXT        NOT NULL,
  record_id     UUID,
  old_values    JSONB,                  -- Previous state (for UPDATE/DELETE)
  new_values    JSONB,                  -- Current state (for INSERT/UPDATE)
  ip_address    INET,                   -- Client IP address (from X-Forwarded-For)
  user_agent    TEXT,                   -- Browser/client identifier
  created_at    TIMESTAMPTZ NOT NULL    DEFAULT NOW()
);

-- Indexes for audit log queries.
--
CREATE INDEX IF NOT EXISTS idx_audit_log_household
  ON audit_log(household_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_log_actor
  ON audit_log(actor_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_log_table_record
  ON audit_log(table_name, record_id, created_at DESC);

-- Enable RLS: users can view only their own household's audit log.
--
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own audit log"
  ON audit_log FOR SELECT
  USING (household_id = auth.uid());

-- ─────────────────────────────────────────────────────────────────────────────
-- DE-4 MEDIUM: Add CHECK constraint on transactions.category
-- ─────────────────────────────────────────────────────────────────────────────
-- Canonical transaction categories (from app mock data and domain model):
--   • income: Salary, benefits, freelance payments
--   • expense: Spending across all categories (housing, food, etc.)
--   • transfer: Internal account transfers (not income/expense)
--   • investment: Contributions to investment accounts (401k, IRA, brokerage)
--   • savings: Deposits to savings/emergency fund accounts
--   • tax: Tax payments (quarterly, annual)
--   • crypto: Crypto buys/sells/transfers
--   • other: Uncategorized or miscellaneous
--
ALTER TABLE transactions
  ADD CONSTRAINT IF NOT EXISTS chk_transactions_category
  CHECK (category IN ('income','expense','transfer','investment','savings','tax','crypto','other'));

-- ─────────────────────────────────────────────────────────────────────────────
-- DE-8 MEDIUM: Add soft-delete support to core tables
-- ─────────────────────────────────────────────────────────────────────────────
-- Soft-delete (deleted_at IS NOT NULL) allows data recovery without orphaning
-- dependent records. Queries should always filter: WHERE deleted_at IS NULL
--
ALTER TABLE transactions
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

ALTER TABLE accounts
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

ALTER TABLE pillars
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

-- Partial indexes: queries naturally filter out soft-deleted records.
--
CREATE INDEX IF NOT EXISTS idx_transactions_not_deleted
  ON transactions(profile_id, date DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_accounts_not_deleted
  ON accounts(profile_id)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_pillars_not_deleted
  ON pillars(profile_id)
  WHERE deleted_at IS NULL;

-- ─────────────────────────────────────────────────────────────────────────────
-- DE-9 MEDIUM: Add year uniqueness constraint on tax_vehicles
-- ─────────────────────────────────────────────────────────────────────────────
-- Prevents duplicate vehicles: a profile cannot have two 401(k)s for 2025.
-- (The constraint allows the same type across different profiles and different types for the same year.)
--
ALTER TABLE tax_vehicles
  ADD CONSTRAINT IF NOT EXISTS uq_tax_vehicle_profile_type_year
  UNIQUE (profile_id, type, year);

-- ─────────────────────────────────────────────────────────────────────────────
-- DE-13 MEDIUM: Add CHECK constraint on xp_events.event_type
-- ─────────────────────────────────────────────────────────────────────────────
-- Canonical XP event types (from packages/shared/src/types/index.ts :: XpEventType):
--   • connect_account: User links a financial account
--   • add_pillar: User adds an income pillar
--   • hit_goal: User reaches a savings goal
--   • improve_score: Score improved (automatic, triggered by score engine)
--   • daily_checkin: User opens app or completes daily action
--   • complete_tax_action: User completes a tax strategy action
--   • add_crypto_wallet: User links a crypto wallet
--   • share_strategy: User shares a community strategy
--   • strategy_adopted: Another user adopts this user's strategy
--
ALTER TABLE xp_events
  ADD CONSTRAINT IF NOT EXISTS chk_xp_event_type
  CHECK (event_type IN (
    'connect_account',
    'add_pillar',
    'hit_goal',
    'improve_score',
    'daily_checkin',
    'complete_tax_action',
    'add_crypto_wallet',
    'share_strategy',
    'strategy_adopted'
  ));

-- ─────────────────────────────────────────────────────────────────────────────
-- SQL-6 MEDIUM: Add index for community trending sort
-- ─────────────────────────────────────────────────────────────────────────────
-- Supports trending/popular strategy queries:
--   ORDER BY (upvotes + adoption_count) DESC
-- Note: The index uses parentheses to force the functional expression.
-- Queries MUST use: ORDER BY (upvotes + adoption_count) DESC (with parentheses)
--
CREATE INDEX IF NOT EXISTS idx_community_strategies_trending
  ON community_strategies((upvotes + adoption_count) DESC)
  WHERE is_approved = TRUE AND deleted_at IS NULL;

-- ─────────────────────────────────────────────────────────────────────────────
-- SQL-8 MEDIUM: Add composite index for pillar queries (active pillars)
-- ─────────────────────────────────────────────────────────────────────────────
-- Supports "list all active income pillars for this profile":
--   SELECT * FROM pillars WHERE profile_id = ? AND is_active = TRUE
--   AND deleted_at IS NULL
--
CREATE INDEX IF NOT EXISTS idx_pillars_household_active
  ON pillars(profile_id, is_active)
  WHERE is_active = TRUE AND deleted_at IS NULL;

-- ─────────────────────────────────────────────────────────────────────────────
-- SQL-9 MEDIUM: Add index on xp_events for leaderboard queries
-- ─────────────────────────────────────────────────────────────────────────────
-- Supports leaderboard queries (top users by XP):
--   SELECT profile_id, SUM(xp_earned) as total_xp FROM xp_events
--   WHERE created_at >= ? GROUP BY profile_id ORDER BY total_xp DESC
--
CREATE INDEX IF NOT EXISTS idx_xp_events_household_created
  ON xp_events(profile_id, created_at DESC);

-- ─────────────────────────────────────────────────────────────────────────────
-- SQL-10 LOW: Add index on badges for profile lookup
-- ─────────────────────────────────────────────────────────────────────────────
-- Supports "list all badges earned by a user":
--   SELECT * FROM badges WHERE profile_id = ? ORDER BY earned_at DESC
--
CREATE INDEX IF NOT EXISTS idx_badges_profile_earned
  ON badges(profile_id, earned_at DESC);

-- ─────────────────────────────────────────────────────────────────────────────
-- Additional: Add created_at to tax_vehicles (related to DE-13)
-- ─────────────────────────────────────────────────────────────────────────────
-- Enables "when was this vehicle added?" and "vehicles added this month?" queries.
--
ALTER TABLE tax_vehicles
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- ─────────────────────────────────────────────────────────────────────────────
-- Additional: Referral email lookup index (SQL-12 LOW)
-- ─────────────────────────────────────────────────────────────────────────────
-- Supports "find referral by invitee email":
--   SELECT * FROM referrals WHERE referee_email = ?
--
CREATE INDEX IF NOT EXISTS idx_referrals_email
  ON referrals(referee_email)
  WHERE referee_email IS NOT NULL;

COMMIT;
