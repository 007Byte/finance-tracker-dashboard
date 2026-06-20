-- WealthUp — Initial Database Schema
-- Migration: 001_initial
-- All IDs are UUIDs stored as TEXT.
-- All timestamps stored as ISO-8601 TEXT.

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ─────────────────────────────────────────────
-- Households
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS households (
  id              TEXT    PRIMARY KEY,
  created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  household_type  TEXT    NOT NULL CHECK(household_type IN ('single','couple','family','multi_gen','business')),
  name            TEXT    NOT NULL,
  pin_hash        TEXT    NOT NULL,
  pin_salt        TEXT    NOT NULL,
  wealth_score    REAL    NOT NULL DEFAULT 0,
  xp              INTEGER NOT NULL DEFAULT 0,
  level           INTEGER NOT NULL DEFAULT 1,
  wealth_coins    INTEGER NOT NULL DEFAULT 0
);

-- ─────────────────────────────────────────────
-- Profiles (members within a household)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id                   TEXT PRIMARY KEY,
  household_id         TEXT NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  role                 TEXT NOT NULL CHECK(role IN ('admin','viewer','contributor','junior')),
  profile_type         TEXT NOT NULL CHECK(profile_type IN ('adult','child','grandparent')),
  display_name         TEXT NOT NULL,   -- shown in community, NOT real name
  avatar_character     TEXT NOT NULL DEFAULT 'default',
  avatar_tier_skin     TEXT NOT NULL DEFAULT 'starter',
  avatar_accessories   TEXT NOT NULL DEFAULT '{}',  -- JSON
  wealth_score         REAL    NOT NULL DEFAULT 0,
  xp                   INTEGER NOT NULL DEFAULT 0,
  level                INTEGER NOT NULL DEFAULT 1,
  created_at           TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
-- Income Pillars
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pillars (
  id               TEXT PRIMARY KEY,
  profile_id       TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type             TEXT NOT NULL CHECK(type IN (
    'employment','freelance','rental','dividends','interest',
    'royalties','crypto_yield','business','pension','other'
  )),
  name             TEXT NOT NULL,
  monthly_amount   REAL NOT NULL DEFAULT 0,
  is_passive       INTEGER NOT NULL DEFAULT 0,  -- 0=false, 1=true
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
-- Financial Accounts
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS accounts (
  id               TEXT PRIMARY KEY,
  profile_id       TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type             TEXT NOT NULL CHECK(type IN (
    'checking','savings','investment','retirement','crypto','real_estate','other'
  )),
  institution      TEXT NOT NULL,
  nickname         TEXT NOT NULL,
  balance          REAL NOT NULL DEFAULT 0,
  currency         TEXT NOT NULL DEFAULT 'USD',
  is_asset         INTEGER NOT NULL DEFAULT 1,  -- 1=asset, 0=liability
  plaid_account_id TEXT,
  last_synced      TEXT,
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
-- Transactions
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
  id            TEXT PRIMARY KEY,
  account_id    TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  profile_id    TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount        REAL NOT NULL,  -- negative=expense, positive=income
  category      TEXT NOT NULL,
  description   TEXT NOT NULL,
  date          TEXT NOT NULL,
  is_recurring  INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
-- Goals
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS goals (
  id             TEXT PRIMARY KEY,
  profile_id     TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  target_amount  REAL NOT NULL,
  current_amount REAL NOT NULL DEFAULT 0,
  target_date    TEXT,
  category       TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','completed','paused')),
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
-- Tax Vehicles
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tax_vehicles (
  id                       TEXT PRIMARY KEY,
  profile_id               TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type                     TEXT NOT NULL CHECK(type IN (
    '401k','roth_ira','traditional_ira','hsa','529','solo_401k','sep_ira','ugma_utma','other'
  )),
  institution              TEXT NOT NULL,
  annual_contribution_limit REAL NOT NULL,
  ytd_contribution         REAL NOT NULL DEFAULT 0,
  balance                  REAL NOT NULL DEFAULT 0,
  year                     INTEGER NOT NULL
);

-- ─────────────────────────────────────────────
-- Crypto Wallets (PUBLIC addresses only)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS crypto_wallets (
  id              TEXT PRIMARY KEY,
  profile_id      TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  chain           TEXT NOT NULL CHECK(chain IN (
    'bitcoin','ethereum','solana','polygon','bnb','avalanche','other'
  )),
  wallet_address  TEXT NOT NULL,  -- PUBLIC address ONLY — private keys NEVER stored
  nickname        TEXT NOT NULL,
  balance_native  REAL NOT NULL DEFAULT 0,
  balance_usd     REAL NOT NULL DEFAULT 0,
  last_synced     TEXT
);

-- ─────────────────────────────────────────────
-- XP Events
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS xp_events (
  id           TEXT PRIMARY KEY,
  profile_id   TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event_type   TEXT NOT NULL,
  xp_earned    INTEGER NOT NULL,
  coins_earned INTEGER NOT NULL DEFAULT 0,
  description  TEXT NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
-- Badges
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS badges (
  id          TEXT PRIMARY KEY,
  profile_id  TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id    TEXT NOT NULL,
  earned_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─────────────────────────────────────────────
-- Schema Migrations Tracker
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS schema_migrations (
  version    TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO schema_migrations (version) VALUES ('001_initial');
