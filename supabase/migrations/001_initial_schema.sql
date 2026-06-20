-- ═══════════════════════════════════════════════════════════════════════════════
-- WealthUp — Initial Postgres Schema
-- Migration: 001_initial_schema
--
-- Converts SQLite schema to Postgres with:
--   • Native UUID primary keys (gen_random_uuid())
--   • TIMESTAMPTZ instead of TEXT for dates
--   • BOOLEAN instead of INTEGER 0/1
--   • JSONB instead of TEXT for structured data
--   • Proper enums via CHECK constraints (Supabase-friendly)
--   • Comprehensive indexes for query performance
--   • Community tables (previously missing from SQLite migrations)
--
-- SECURITY NOTE: RLS policies are in a separate migration (002_rls_policies.sql)
-- ═══════════════════════════════════════════════════════════════════════════════

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────────
-- Households
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS households (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at      TIMESTAMPTZ NOT NULL    DEFAULT now(),
  household_type  TEXT        NOT NULL    CHECK (household_type IN ('single','couple','family','multi_gen','business')),
  name            TEXT        NOT NULL,
  pin_hash        TEXT        NOT NULL    DEFAULT '',   -- Empty when using Supabase Auth (cloud mode)
  pin_salt        TEXT        NOT NULL    DEFAULT '',   -- Empty when using Supabase Auth (cloud mode)
  wealth_score    REAL        NOT NULL    DEFAULT 0,
  xp              INTEGER     NOT NULL    DEFAULT 0,
  level           INTEGER     NOT NULL    DEFAULT 1,
  wealth_coins    INTEGER     NOT NULL    DEFAULT 0
);

-- ─────────────────────────────────────────────
-- Profiles (members within a household)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id         UUID        NOT NULL    REFERENCES households(id) ON DELETE CASCADE,
  auth_user_id         UUID        UNIQUE,     -- Links to Supabase auth.users (nullable during migration)
  role                 TEXT        NOT NULL    CHECK (role IN ('admin','viewer','contributor','junior')),
  profile_type         TEXT        NOT NULL    CHECK (profile_type IN ('adult','child','grandparent')),
  display_name         TEXT        NOT NULL,
  avatar_character     TEXT        NOT NULL    DEFAULT 'default',
  avatar_tier_skin     TEXT        NOT NULL    DEFAULT 'starter',
  avatar_accessories   JSONB       NOT NULL    DEFAULT '{}',
  wealth_score         REAL        NOT NULL    DEFAULT 0,
  xp                   INTEGER     NOT NULL    DEFAULT 0,
  level                INTEGER     NOT NULL    DEFAULT 1,
  wealth_coins         INTEGER     NOT NULL    DEFAULT 0,
  created_at           TIMESTAMPTZ NOT NULL    DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_household ON profiles(household_id);
CREATE INDEX IF NOT EXISTS idx_profiles_auth_user ON profiles(auth_user_id) WHERE auth_user_id IS NOT NULL;

-- ─────────────────────────────────────────────
-- Income Pillars
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pillars (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id       UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  type             TEXT        NOT NULL    CHECK (type IN (
    'employment','freelance','rental','dividends','interest',
    'royalties','crypto_yield','business','pension','other'
  )),
  name             TEXT        NOT NULL,
  monthly_amount   REAL        NOT NULL    DEFAULT 0,
  is_passive       BOOLEAN     NOT NULL    DEFAULT false,
  created_at       TIMESTAMPTZ NOT NULL    DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pillars_profile ON pillars(profile_id);

-- ─────────────────────────────────────────────
-- Financial Accounts
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS accounts (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id       UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  type             TEXT        NOT NULL    CHECK (type IN (
    'checking','savings','investment','retirement','crypto','real_estate','other'
  )),
  institution      TEXT        NOT NULL,
  nickname         TEXT        NOT NULL,
  balance          REAL        NOT NULL    DEFAULT 0,
  currency         TEXT        NOT NULL    DEFAULT 'USD',
  is_asset         BOOLEAN     NOT NULL    DEFAULT true,
  plaid_account_id TEXT,                    -- Plaid integration link
  last_synced      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL    DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_accounts_profile ON accounts(profile_id);
CREATE INDEX IF NOT EXISTS idx_accounts_plaid   ON accounts(plaid_account_id) WHERE plaid_account_id IS NOT NULL;

-- ─────────────────────────────────────────────
-- Transactions
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id    UUID        NOT NULL    REFERENCES accounts(id) ON DELETE CASCADE,
  profile_id    UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  amount        REAL        NOT NULL,     -- negative=expense, positive=income
  category      TEXT        NOT NULL,
  description   TEXT        NOT NULL,
  date          DATE        NOT NULL,
  is_recurring  BOOLEAN     NOT NULL    DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL    DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_profile ON transactions(profile_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_account ON transactions(account_id);

-- ─────────────────────────────────────────────
-- Goals
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS goals (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id     UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  name           TEXT        NOT NULL,
  target_amount  REAL        NOT NULL,
  current_amount REAL        NOT NULL    DEFAULT 0,
  target_date    DATE,
  category       TEXT        NOT NULL,
  status         TEXT        NOT NULL    DEFAULT 'active' CHECK (status IN ('active','completed','paused')),
  created_at     TIMESTAMPTZ NOT NULL    DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_goals_profile ON goals(profile_id);

-- ─────────────────────────────────────────────
-- Tax Vehicles
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tax_vehicles (
  id                        UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id                UUID    NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  type                      TEXT    NOT NULL    CHECK (type IN (
    '401k','roth_ira','traditional_ira','hsa','529','solo_401k','sep_ira','ugma_utma','other'
  )),
  institution               TEXT    NOT NULL,
  annual_contribution_limit  REAL    NOT NULL,
  ytd_contribution          REAL    NOT NULL    DEFAULT 0,
  balance                   REAL    NOT NULL    DEFAULT 0,
  year                      INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tax_vehicles_profile ON tax_vehicles(profile_id);

-- ─────────────────────────────────────────────
-- Crypto Wallets (PUBLIC addresses ONLY)
-- SECURITY: Private keys are NEVER stored.
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS crypto_wallets (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id      UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  chain           TEXT        NOT NULL    CHECK (chain IN (
    'bitcoin','ethereum','solana','polygon','bnb','avalanche','other'
  )),
  wallet_address  TEXT        NOT NULL,     -- PUBLIC address ONLY
  nickname        TEXT        NOT NULL,
  balance_native  REAL        NOT NULL    DEFAULT 0,
  balance_usd     REAL        NOT NULL    DEFAULT 0,
  last_synced     TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_crypto_wallets_profile ON crypto_wallets(profile_id);

-- ─────────────────────────────────────────────
-- XP Events (Gamification)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS xp_events (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id   UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  event_type   TEXT        NOT NULL,
  xp_earned    INTEGER     NOT NULL,
  coins_earned INTEGER     NOT NULL    DEFAULT 0,
  description  TEXT        NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL    DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_xp_events_profile ON xp_events(profile_id, created_at DESC);

-- ─────────────────────────────────────────────
-- Badges (Earned)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS badges (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id    TEXT        NOT NULL,
  earned_at   TIMESTAMPTZ NOT NULL    DEFAULT now(),
  UNIQUE(profile_id, badge_id)          -- One badge per profile
);

CREATE INDEX IF NOT EXISTS idx_badges_profile ON badges(profile_id);

-- ─────────────────────────────────────────────
-- Coach Messages (AI Wealth Coach)
-- SECURITY: No PII, no raw financials in content.
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coach_messages (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id   UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  role         TEXT        NOT NULL    CHECK (role IN ('user', 'assistant')),
  content      TEXT        NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL    DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coach_messages_profile ON coach_messages(profile_id, created_at DESC);

-- ─────────────────────────────────────────────
-- Referrals
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS referrals (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code        TEXT        NOT NULL,
  referrer_profile_id  UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  referee_email        TEXT,
  status               TEXT        NOT NULL    DEFAULT 'pending' CHECK (status IN ('pending','completed','expired')),
  xp_awarded           INTEGER     NOT NULL    DEFAULT 0,
  created_at           TIMESTAMPTZ NOT NULL    DEFAULT now(),
  completed_at         TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_profile_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_referrals_code ON referrals(referral_code);

-- ─────────────────────────────────────────────
-- User Saved Investments
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_saved_investments (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id    UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  investment_id TEXT        NOT NULL,     -- References client-side tierInvestments seed
  saved_at      TIMESTAMPTZ NOT NULL    DEFAULT now(),
  UNIQUE(profile_id, investment_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_investments_profile ON user_saved_investments(profile_id);

-- ─────────────────────────────────────────────
-- User Tracked Investments ("I Did This")
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_investments (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id       UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  investment_id    TEXT        NOT NULL,
  started_at       TIMESTAMPTZ NOT NULL,
  score_at_start   REAL        NOT NULL,
  status           TEXT        NOT NULL    DEFAULT 'active' CHECK (status IN ('active','paused','exited')),
  score_at_review  REAL,
  review_date      TIMESTAMPTZ,
  notes            TEXT
);

CREATE INDEX IF NOT EXISTS idx_user_investments_profile ON user_investments(profile_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- Community Hub Tables (Phase 5 — previously missing from SQLite migrations)
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────
-- Community Strategies
-- PRIVACY: contributor_profile_id is NEVER exposed to other users.
-- Only avatar_character + wealth_tier are shown via JOINs.
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS community_strategies (
  id                      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  contributor_profile_id  UUID        REFERENCES profiles(id) ON DELETE SET NULL,  -- null = seeded content
  title                   TEXT        NOT NULL,
  description             TEXT        NOT NULL,
  category                TEXT        NOT NULL    CHECK (category IN ('tax','pillar','investment','savings','debt','crypto','protection')),
  tier                    TEXT        NOT NULL    CHECK (tier IN ('starter','builder','investor','gold','platinum','diamond')),
  difficulty              TEXT        NOT NULL    CHECK (difficulty IN ('easy','medium','hard')),
  time_to_results         TEXT        NOT NULL,
  is_verified             BOOLEAN     NOT NULL    DEFAULT false,
  upvotes                 INTEGER     NOT NULL    DEFAULT 0,
  adoption_count          INTEGER     NOT NULL    DEFAULT 0,
  avg_score_improvement   REAL,
  created_at              TIMESTAMPTZ NOT NULL    DEFAULT now(),
  is_active               BOOLEAN     NOT NULL    DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_strategies_tier_category ON community_strategies(tier, category) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_strategies_trending ON community_strategies((upvotes + adoption_count) DESC) WHERE is_active = true;

-- ─────────────────────────────────────────────
-- Strategy Upvotes (toggle per user)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS strategy_upvotes (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  strategy_id UUID        NOT NULL    REFERENCES community_strategies(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL    DEFAULT now(),
  UNIQUE(profile_id, strategy_id)
);

-- ─────────────────────────────────────────────
-- Saved Strategies (User's Action Plan)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS saved_strategies (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id    UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  strategy_id   UUID        NOT NULL    REFERENCES community_strategies(id) ON DELETE CASCADE,
  status        TEXT        NOT NULL    DEFAULT 'not_started' CHECK (status IN ('not_started','in_progress','completed')),
  score_before  REAL,
  score_after   REAL,
  started_at    TIMESTAMPTZ,
  completed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL    DEFAULT now(),
  UNIQUE(profile_id, strategy_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_strategies_profile ON saved_strategies(profile_id, created_at DESC);

-- ─────────────────────────────────────────────
-- Community Challenges
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS community_challenges (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title             TEXT        NOT NULL,
  description       TEXT        NOT NULL,
  tier              TEXT        NOT NULL,     -- 'all' or specific tier
  duration_days     INTEGER     NOT NULL,
  participant_count INTEGER     NOT NULL    DEFAULT 0,
  category          TEXT        NOT NULL    CHECK (category IN ('tax','pillar','investment','savings','debt','crypto','protection')),
  starts_at         TIMESTAMPTZ NOT NULL,
  ends_at           TIMESTAMPTZ NOT NULL,
  is_active         BOOLEAN     NOT NULL    DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_challenges_active ON community_challenges(is_active) WHERE is_active = true;

-- ─────────────────────────────────────────────
-- Challenge Participants
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS challenge_participants (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id    UUID        NOT NULL    REFERENCES profiles(id) ON DELETE CASCADE,
  challenge_id  UUID        NOT NULL    REFERENCES community_challenges(id) ON DELETE CASCADE,
  joined_at     TIMESTAMPTZ NOT NULL    DEFAULT now(),
  progress      REAL        NOT NULL    DEFAULT 0,  -- 0–100
  UNIQUE(profile_id, challenge_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- Helper function: Get household_id for the current user's profile
-- Used by RLS policies to enforce household-level data isolation.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION get_user_household_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT household_id
  FROM profiles
  WHERE auth_user_id = auth.uid()
  LIMIT 1;
$$;

-- Helper: Get current user's profile_id
CREATE OR REPLACE FUNCTION get_user_profile_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT id
  FROM profiles
  WHERE auth_user_id = auth.uid()
  LIMIT 1;
$$;

-- Helper: Check if current user's profile is a junior/child
CREATE OR REPLACE FUNCTION is_junior_profile()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    (SELECT profile_type = 'child'
     FROM profiles
     WHERE auth_user_id = auth.uid()
     LIMIT 1),
    true  -- Default to restricted if no profile found
  );
$$;
