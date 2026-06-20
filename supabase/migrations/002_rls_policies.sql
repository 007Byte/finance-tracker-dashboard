-- ═══════════════════════════════════════════════════════════════════════════════
-- WealthUp — Row-Level Security Policies
-- Migration: 002_rls_policies
--
-- PRINCIPLE: Users can only access data belonging to their own household.
-- All tables are locked down by default (RLS enabled, no public access).
-- Policies use helper functions from 001_initial_schema.sql.
--
-- SECURITY MODEL:
--   • household isolation: Users see only their household's data
--   • profile ownership: Users can only modify their own profile's data
--   • junior restrictions: Children cannot access community features
--   • admin privileges: Only admins can create/delete profiles
--   • community privacy: Strategy contributors are never exposed
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────
-- Enable RLS on ALL tables
-- ─────────────────────────────────────────────
ALTER TABLE households             ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE pillars                ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts               ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions           ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_vehicles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE crypto_wallets         ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_events              ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_messages         ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals              ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_saved_investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_investments       ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_strategies   ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_upvotes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_strategies       ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_challenges   ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_participants ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════════════════════════
-- HOUSEHOLDS — Members can read their own household
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE POLICY "households_select_own"
  ON households FOR SELECT
  USING (id = get_user_household_id());

CREATE POLICY "households_update_admin"
  ON households FOR UPDATE
  USING (
    id = get_user_household_id()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE auth_user_id = auth.uid() AND role = 'admin'
    )
  );

-- ═══════════════════════════════════════════════════════════════════════════════
-- PROFILES — Same household can read; only own profile can update
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE POLICY "profiles_select_household"
  ON profiles FOR SELECT
  USING (household_id = get_user_household_id());

CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  USING (auth_user_id = auth.uid());

CREATE POLICY "profiles_insert_admin"
  ON profiles FOR INSERT
  WITH CHECK (
    household_id = get_user_household_id()
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE auth_user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "profiles_delete_admin"
  ON profiles FOR DELETE
  USING (
    household_id = get_user_household_id()
    AND auth_user_id != auth.uid()  -- Cannot delete own profile
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE auth_user_id = auth.uid() AND role = 'admin'
    )
  );

-- ═══════════════════════════════════════════════════════════════════════════════
-- PROFILE-OWNED TABLES — Household isolation + profile ownership
-- Pattern: SELECT by household, INSERT/UPDATE/DELETE by profile ownership
-- ═══════════════════════════════════════════════════════════════════════════════

-- ── Pillars ──────────────────────────────────────────────────────────────────

CREATE POLICY "pillars_select_household"
  ON pillars FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE household_id = get_user_household_id()
  ));

CREATE POLICY "pillars_insert_own"
  ON pillars FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

CREATE POLICY "pillars_update_own"
  ON pillars FOR UPDATE
  USING (profile_id = get_user_profile_id());

CREATE POLICY "pillars_delete_own"
  ON pillars FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── Accounts ─────────────────────────────────────────────────────────────────

CREATE POLICY "accounts_select_household"
  ON accounts FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE household_id = get_user_household_id()
  ));

CREATE POLICY "accounts_insert_own"
  ON accounts FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

CREATE POLICY "accounts_update_own"
  ON accounts FOR UPDATE
  USING (profile_id = get_user_profile_id());

CREATE POLICY "accounts_delete_own"
  ON accounts FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── Transactions ─────────────────────────────────────────────────────────────

CREATE POLICY "transactions_select_household"
  ON transactions FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE household_id = get_user_household_id()
  ));

CREATE POLICY "transactions_insert_own"
  ON transactions FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

CREATE POLICY "transactions_update_own"
  ON transactions FOR UPDATE
  USING (profile_id = get_user_profile_id());

CREATE POLICY "transactions_delete_own"
  ON transactions FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── Goals ────────────────────────────────────────────────────────────────────

CREATE POLICY "goals_select_household"
  ON goals FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE household_id = get_user_household_id()
  ));

CREATE POLICY "goals_insert_own"
  ON goals FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

CREATE POLICY "goals_update_own"
  ON goals FOR UPDATE
  USING (profile_id = get_user_profile_id());

CREATE POLICY "goals_delete_own"
  ON goals FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── Tax Vehicles ─────────────────────────────────────────────────────────────

CREATE POLICY "tax_vehicles_select_household"
  ON tax_vehicles FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE household_id = get_user_household_id()
  ));

CREATE POLICY "tax_vehicles_insert_own"
  ON tax_vehicles FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

CREATE POLICY "tax_vehicles_update_own"
  ON tax_vehicles FOR UPDATE
  USING (profile_id = get_user_profile_id());

CREATE POLICY "tax_vehicles_delete_own"
  ON tax_vehicles FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── Crypto Wallets ───────────────────────────────────────────────────────────

CREATE POLICY "crypto_wallets_select_household"
  ON crypto_wallets FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE household_id = get_user_household_id()
  ));

CREATE POLICY "crypto_wallets_insert_own"
  ON crypto_wallets FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

CREATE POLICY "crypto_wallets_update_own"
  ON crypto_wallets FOR UPDATE
  USING (profile_id = get_user_profile_id());

CREATE POLICY "crypto_wallets_delete_own"
  ON crypto_wallets FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── XP Events ────────────────────────────────────────────────────────────────

CREATE POLICY "xp_events_select_household"
  ON xp_events FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE household_id = get_user_household_id()
  ));

CREATE POLICY "xp_events_insert_own"
  ON xp_events FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

-- XP events are append-only — no update or delete

-- ── Badges ───────────────────────────────────────────────────────────────────

CREATE POLICY "badges_select_household"
  ON badges FOR SELECT
  USING (profile_id IN (
    SELECT id FROM profiles WHERE household_id = get_user_household_id()
  ));

CREATE POLICY "badges_insert_own"
  ON badges FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

-- Badges are append-only — no update or delete

-- ── Coach Messages ───────────────────────────────────────────────────────────

CREATE POLICY "coach_messages_select_own"
  ON coach_messages FOR SELECT
  USING (profile_id = get_user_profile_id());

CREATE POLICY "coach_messages_insert_own"
  ON coach_messages FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

CREATE POLICY "coach_messages_delete_own"
  ON coach_messages FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── Referrals ────────────────────────────────────────────────────────────────

CREATE POLICY "referrals_select_own"
  ON referrals FOR SELECT
  USING (referrer_profile_id = get_user_profile_id());

CREATE POLICY "referrals_insert_own"
  ON referrals FOR INSERT
  WITH CHECK (referrer_profile_id = get_user_profile_id());

-- ── User Saved Investments ───────────────────────────────────────────────────

CREATE POLICY "saved_investments_select_own"
  ON user_saved_investments FOR SELECT
  USING (profile_id = get_user_profile_id());

CREATE POLICY "saved_investments_insert_own"
  ON user_saved_investments FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

CREATE POLICY "saved_investments_delete_own"
  ON user_saved_investments FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── User Tracked Investments ─────────────────────────────────────────────────

CREATE POLICY "user_investments_select_own"
  ON user_investments FOR SELECT
  USING (profile_id = get_user_profile_id());

CREATE POLICY "user_investments_insert_own"
  ON user_investments FOR INSERT
  WITH CHECK (profile_id = get_user_profile_id());

CREATE POLICY "user_investments_update_own"
  ON user_investments FOR UPDATE
  USING (profile_id = get_user_profile_id());

CREATE POLICY "user_investments_delete_own"
  ON user_investments FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ═══════════════════════════════════════════════════════════════════════════════
-- COMMUNITY TABLES — Special privacy rules
-- ═══════════════════════════════════════════════════════════════════════════════

-- ── Community Strategies ─────────────────────────────────────────────────────
-- Everyone (non-junior) can READ active strategies.
-- Only the contributor can see their own contributor_profile_id.
-- SELECT returns all active strategies but the view/function strips contributor info.

CREATE POLICY "strategies_select_active"
  ON community_strategies FOR SELECT
  USING (
    is_active = true
    AND NOT is_junior_profile()
  );

CREATE POLICY "strategies_insert_non_junior"
  ON community_strategies FOR INSERT
  WITH CHECK (
    NOT is_junior_profile()
    AND contributor_profile_id = get_user_profile_id()
  );

-- ── Strategy Upvotes ─────────────────────────────────────────────────────────

CREATE POLICY "upvotes_select_own"
  ON strategy_upvotes FOR SELECT
  USING (profile_id = get_user_profile_id());

CREATE POLICY "upvotes_insert_non_junior"
  ON strategy_upvotes FOR INSERT
  WITH CHECK (
    NOT is_junior_profile()
    AND profile_id = get_user_profile_id()
  );

CREATE POLICY "upvotes_delete_own"
  ON strategy_upvotes FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── Saved Strategies ─────────────────────────────────────────────────────────

CREATE POLICY "saved_strategies_select_own"
  ON saved_strategies FOR SELECT
  USING (profile_id = get_user_profile_id());

CREATE POLICY "saved_strategies_insert_non_junior"
  ON saved_strategies FOR INSERT
  WITH CHECK (
    NOT is_junior_profile()
    AND profile_id = get_user_profile_id()
  );

CREATE POLICY "saved_strategies_update_own"
  ON saved_strategies FOR UPDATE
  USING (profile_id = get_user_profile_id());

CREATE POLICY "saved_strategies_delete_own"
  ON saved_strategies FOR DELETE
  USING (profile_id = get_user_profile_id());

-- ── Community Challenges ─────────────────────────────────────────────────────
-- All non-junior users can see active challenges

CREATE POLICY "challenges_select_active"
  ON community_challenges FOR SELECT
  USING (
    is_active = true
    AND NOT is_junior_profile()
  );

-- ── Challenge Participants ───────────────────────────────────────────────────

CREATE POLICY "participants_select_own"
  ON challenge_participants FOR SELECT
  USING (profile_id = get_user_profile_id());

CREATE POLICY "participants_insert_non_junior"
  ON challenge_participants FOR INSERT
  WITH CHECK (
    NOT is_junior_profile()
    AND profile_id = get_user_profile_id()
  );

CREATE POLICY "participants_delete_own"
  ON challenge_participants FOR DELETE
  USING (profile_id = get_user_profile_id());
