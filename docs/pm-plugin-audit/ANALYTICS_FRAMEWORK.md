# WealthUp Analytics Framework & OKR Document

> **Ownership:** Product Management
> **Created:** 2026-03-06
> **Status:** Active — Q2 2026 Target
> **Audience:** Leadership, Product Team, Data Analytics, Engineering

---

## Executive Summary

WealthUp currently has zero production analytics infrastructure and no defined North Star metric. This document establishes:

1. **North Star Metric:** Wealth Score improvement (primary measure of product value)
2. **L1 Metrics Framework:** 25+ metrics across Acquisition, Activation, Retention, Engagement, Monetization
3. **Q2 2026 OKRs:** 4 strategic objectives with 3 key results each
4. **Product Event Schema:** 40+ events covering all user journeys
5. **Acquisition Funnel:** 8-stage funnel from awareness to power user
6. **Analytics Stack Recommendation:** Mixpanel + Supabase (for data integration)
7. **Dashboard Design:** 3 operational dashboards for leadership, product, and community teams

**Target:** By Q2 2026 end, every user action is tracked, all dashboards are live, and OKR progress is measurable weekly.

---

## 1. North Star Metric

### Definition: Wealth Score Improvement Per Active User

**Primary North Star:** Median Wealth Score improvement among monthly active users (MAU) over 30-day rolling window.

**Why This Metric?**

The entire WealthUp product is designed to help users build wealth systematically. Unlike engagement metrics (DAU, session length), which can be gamed with notifications and dark patterns, Wealth Score improvement directly measures *financial progress* — the outcome the product promises.

A user's Wealth Score improves when they:
- Add income pillars (diversification)
- Increase savings rate
- Build emergency fund
- Reduce debt
- Invest more actively
- Improve tax efficiency

This metric:
- Aligns all teams around user outcomes (not vanity metrics)
- Survives product pivots (works across all profile types and age groups)
- Differentiates WealthUp from competitors (no competitor tracks wealth building this way)
- Drives retention naturally (improving score = habit formation)

### Calculation Method

```
Wealth Score Improvement (per user) =
  Median(Final Score - Initial Score) for users with 30+ day tenure
  where Initial Score = user's score 30 days ago
  and Final Score = user's score today

Measurement Window: Rolling 30-day window, aggregated daily

Null Handling:
  - New users (< 7 days) excluded
  - Users with no score update in window excluded
  - Users who deleted profiles excluded
```

### Current State (Baseline)

**0 points** — Pre-launch. No production data exists.

### Year 1 Target

**+45 points** median Wealth Score improvement per MAU

This translates to:
- Bronze tier users improving from 300→350 (entry-level progress)
- Gold tier users improving from 600→650 (wealth creator acceleration)
- Assumes 60% of MAU are active (use the product weekly)

### Supporting Metrics (Ladder)

To ensure North Star is healthy, track these alongside it:

| Metric | Definition | Year 1 Target |
|---|---|---|
| **MAU to North Star Calc** | % of MAU with ≥1 score update in 30d window | ≥ 60% |
| **Score Positive Movement** | % of MAU with score improving (not declining) | ≥ 50% |
| **Score Movement Velocity** | Avg days between score recalculations per user | ≤ 14 days |
| **Tier Distribution Shift** | % of users moving to higher tiers in 12 months | ≥ 35% |

---

## 2. L1 Metrics Framework

### 2.1 Acquisition Metrics

| Metric | Definition | Calculation | Data Source | Y1 Target |
|---|---|---|---|---|
| **New Signups (Monthly)** | Unique new user accounts created | COUNT(user_id) WHERE created_at IN [month] | auth.users | 5,000 |
| **Signup Conversion Rate** | % of site visitors who sign up | Signups / Sessions | auth + event log | 2.5% |
| **Customer Acquisition Cost (CAC)** | Blended cost per new user | Total Marketing Spend / New Signups | finance system | <$15 |
| **Channel Attribution** | % signups by channel | % by utm_source | event log | — |
| **Viral Coefficient** | Referrals per active user | Referral conversions / Referrers | referrals table | 0.15 |
| **Organic vs Paid** | % signups from organic (word of mouth, SEO) | Count(organic) / Total Signups | utm tracking | ≥ 40% |

### 2.2 Activation Metrics

| Metric | Definition | Calculation | Data Source | Y1 Target |
|---|---|---|---|---|
| **Profile Setup Completion Rate** | % of signups who complete onboarding (profile type + household info) | Complete / Signups | user_profiles table | 75% |
| **First Wealth Score Completion** | % of signups who calculate first score | COUNT(score_history) WHERE created_at <= signup + 7d | score_history table | 60% |
| **Time-to-First-Score** | Median days from signup to first score calculation | PERCENTILE_CONT(0.5) of (score_date - signup_date) | score_history + auth | ≤ 2 days |
| **First Income Pillar Added** | % of signups who add ≥1 income stream | COUNT(pillars) > 0 | pillars table | 45% |
| **First Feature Interaction** | % of signups who click into ≥1 major feature (Tax, Crypto, Community, Gamification) | COUNT(*) WHERE feature_opened = true | event log | 70% |
| **Onboarding NPS** | Net Promoter Score from post-onboarding survey | (Promoters - Detractors) / Respondents | survey tool | ≥ 45 |

### 2.3 Retention Metrics

| Metric | Definition | Calculation | Data Source | Y1 Target |
|---|---|---|---|---|
| **D7 Retention** | % of users active 7+ days after signup | COUNT(active in [d1,d7]) / Cohort Size | event log | 40% |
| **D30 Retention** | % of users active in days 22–30 after signup | COUNT(active in [d22,d30]) / Cohort Size | event log | 25% |
| **D90 Retention** | % of users active in days 82–90 after signup | COUNT(active in [d82,d90]) / Cohort Size | event log | 15% |
| **Churn Rate (Monthly)** | % of MAU who become inactive (no event in 30d) | (MAU[month] - MAU[month+1]) / MAU[month] | event log | ≤ 8% |
| **DAU / MAU Ratio** | Stickiness: % of MAU active daily | AVG(DAU) / AVG(MAU) over month | event log | ≥ 18% |
| **Habit Formation (D7+ Streak)** | % of users with 7+ day active streak | COUNT(streak ≥ 7) / Total Users | event log | 20% |

### 2.4 Engagement Metrics

| Metric | Definition | Calculation | Data Source | Y1 Target |
|---|---|---|---|---|
| **Session Frequency** | Avg sessions per MAU per month | Total Sessions / MAU / 30 days | event log | 4.2 sessions/month |
| **Session Length** | Median session duration (min) | PERCENTILE_CONT(0.5) of session_duration | event log | ≥ 8 min |
| **Wealth Score Module Adoption** | % of MAU who view score ≥1x/month | COUNT(*) / MAU | score_viewed event | ≥ 60% |
| **Tax Hub Adoption** | % of MAU who open Tax Hub ≥1x/month | COUNT(*) / MAU | tax_hub_opened event | ≥ 25% |
| **Crypto Module Adoption** | % of MAU who add ≥1 wallet | COUNT(wallets > 0) / MAU | crypto table | ≥ 12% |
| **Community Hub Adoption** | % of MAU who view ≥1 strategy | COUNT(*) / MAU | community_viewed event | ≥ 40% |
| **AI Coach Adoption** | % of MAU who send ≥1 message | COUNT(messages > 0) / MAU | coach_message event | ≥ 22% |
| **Gamification Engagement** | % of MAU who earn XP in month | COUNT(xp_earned > 0) / MAU | xp_earned event | ≥ 55% |
| **Feature Depth Score** | Avg number of distinct features used per session | COUNT(unique features) / Sessions | event log | ≥ 1.8 features/session |
| **Return Rate (Weekly)** | % of DAU who return next week | COUNT(active[week2]) / COUNT(active[week1]) | event log | ≥ 45% |

### 2.5 Revenue Metrics (Future)

| Metric | Definition | Calculation | Data Source | Y1 Target |
|---|---|---|---|---|
| **Free-to-Paid Conversion** | % of free users who activate paid subscription | Paid Users / Free Users | subscriptions table | TBD @ launch |
| **Subscription Churn (Monthly)** | % of paid subscribers who cancel | Cancellations / Subscribers | subscriptions table | ≤ 5% |
| **LTV (Lifetime Value)** | Avg revenue per paying user over lifetime | Total Revenue / Cohort | revenue + customer table | TBD @ launch |
| **MRR (Monthly Recurring Revenue)** | Total predictable monthly revenue | SUM(active subscriptions × price) | subscriptions table | $50K+ by Q4 |
| **ARPU (Avg Revenue Per User)** | Monthly revenue per MAU (paid + free) | Total Revenue / MAU | revenue + user table | TBD @ launch |

---

## 3. OKR Framework — Q2 2026 (April–June 2026)

### Objective 1: Establish Product-Market Fit Signals

**Owner:** Head of Product
**Confidence:** High
**Timeline:** 2026-04-01 to 2026-06-30

| Key Result | Baseline | Target | Success Criteria |
|---|---|---|---|
| **KR1:** D30 Retention reaches 25% | 0% (pre-launch) | 25% | 25%+ cohort retention, measured weekly |
| **KR2:** Wealth Score Improvement North Star achieves +30 points median | 0 points | +30 points | Measured daily via dashboard, rolling 30d window |
| **KR3:** Feature Adoption breadth reaches 3.5 avg features per session | 0 features/session | 3.5 avg | Score, Pillars, Gamification, and ≥1 of (Tax, Crypto, Community, Coach) |

**Why These KRs?**
- KR1 (Retention) proves the product creates enough value to keep users coming back
- KR2 (North Star) proves the product is *effective* at building wealth
- KR3 (Breadth) proves users explore the full ecosystem and find value across multiple features

**Actions:**
- Launch pre-launch beta with 2,000 early adopters (sign up by April 5)
- Capture daily cohort metrics starting week 1
- Run weekly product sync to review adoption and unblock feature bugs
- Deploy 2–3 product iterations per week based on retention data

---

### Objective 2: Drive Activation Momentum (Onboarding → First Wealth Score)

**Owner:** Head of Product / Growth Lead
**Confidence:** Medium
**Timeline:** 2026-04-01 to 2026-06-30

| Key Result | Baseline | Target | Success Criteria |
|---|---|---|---|
| **KR1:** Profile Setup Completion reaches 75% | 0% | 75% | ≥75% of signups complete onboarding form |
| **KR2:** First Wealth Score Completion reaches 60% | 0% | 60% | ≥60% of signups calculate score within 7 days of signup |
| **KR3:** Time-to-First-Score improves to ≤2 days | ∞ (none yet) | ≤2 days median | 50%ile of users score within 2 days of signup |

**Why These KRs?**
- Onboarding completion is the single biggest driver of retention — if you don't set up your household, you'll churn
- First wealth score is the "aha!" moment — users see their current wealth position
- Speed matters — faster scoring = less time to abandon

**Actions:**
- A/B test onboarding flows (auto-fill with demo data vs. manual entry)
- Simplify profile setup to 3 screens max (type → household info → first income pillar)
- Add pre-filled wealth score estimate on profile creation (to reduce friction to first score)
- Run activation Slack notifications: "Calculate your Wealth Score in 60 seconds"

---

### Objective 3: Build Habit Formation (Daily/Weekly Engagement)

**Owner:** Head of Product / Gamification Lead
**Confidence:** Medium
**Timeline:** 2026-04-01 to 2026-06-30

| Key Result | Baseline | Target | Success Criteria |
|---|---|---|---|
| **KR1:** DAU/MAU Ratio (Stickiness) reaches 18% | 0% | 18% | ≥18% of MAU active daily (at Q2 end) |
| **KR2:** 7+ Day Active Streak reaches 20% | 0% | 20% | ≥20% of all users achieve 7+ consecutive daily visits |
| **KR3:** Session Frequency averages 4.2 sessions per month | 0 | 4.2 sessions/month | Avg MAU returns 4.2× per month |

**Why These KRs?**
- DAU/MAU measures if your product has become a habit (not just a one-time calculator)
- Streaks drive community engagement and XP accumulation
- Session frequency = time-on-app = engagement depth

**Actions:**
- Launch Daily Challenge system (unlock 10 XP/day for login, bonus for 7+ day streaks)
- Send push notifications at optimal times (Tuesday–Thursday, 10am local time)
- Create "Wealth Check-In" feature: 30-second daily status (on track? over? under budget?)
- Tier bonus system: 2× XP multiplier for 7+ day streaks, 3× for 30+ day streaks

---

### Objective 4: Grow Community-Driven Engagement (Sharing & Strategy Adoption)

**Owner:** Community Lead / Growth
**Confidence:** Medium-Low
**Timeline:** 2026-04-01 to 2026-06-30

| Key Result | Baseline | Target | Success Criteria |
|---|---|---|---|
| **KR1:** Community Hub Adoption reaches 40% of MAU | 0% | 40% | ≥40% of MAU view ≥1 strategy in month |
| **KR2:** Strategy Adoption (users acting on community strategies) reaches 12% | 0% | 12% | ≥12% of MAU adopt ≥1 community strategy (action_plan_created) |
| **KR3:** Wealth Card Shares reach 500 total by Q2 end | 0 | 500 | Users share 500+ wealth cards (iOS/Android/web) |

**Why These KRs?**
- Community is a loop: see strategies → feel inspired → create action plan → improve score → share success
- Strategies provide social proof (lower trust barriers for new users)
- Sharing drives referrals and word-of-mouth CAC

**Actions:**
- Seed 30+ curated, tier-appropriate strategies on day 1 (existing communitySeeds.ts)
- Prompt users to share Wealth Card on score improvement ≥10 points (Share modal)
- Create referral incentive: +100 XP + +1 WealthCoin for referral signup + onboarding completion
- Run weekly "Featured Strategy" email highlighting top-adopted strategies

---

## 4. Product Event Schema (40+ Events)

All events follow standard format:

```typescript
{
  "event_name": "snake_case",
  "user_id": "uuid",
  "session_id": "uuid",
  "timestamp": "2026-04-15T10:30:00Z",
  "properties": {
    "profile_type": "single|couple|family|multi_gen|business_owner|junior|young_adult",
    "wealth_tier": "red|bronze|silver|gold|platinum|diamond",
    // ... feature-specific properties
  }
}
```

### 4.1 Authentication Events

| Event | Properties | Trigger |
|---|---|---|
| `user_signup` | auth_method (email, google, apple), referrer_id, utm_source, utm_campaign | User completes signup form |
| `user_login` | auth_method, is_first_login, session_duration_prev_days | User logs in (web or mobile) |
| `user_logout` | session_duration_secs | User clicks "Log Out" |
| `user_session_expire` | session_age_secs, inactivity_secs | Session expires (>24h or 30m inactivity) |
| `user_delete_account` | reason_selected, session_count, days_active | User deletes profile (full data removal) |
| `biometric_auth_attempt` | auth_type (fingerprint, face), success, error_code | User uses biometric login (mobile) |

### 4.2 Onboarding Events

| Event | Properties | Trigger |
|---|---|---|
| `onboarding_started` | profile_type_selected, step_1_duration_secs | User enters profile selection |
| `onboarding_wizard_step_complete` | step (1–5), step_name, time_on_step_secs, skipped | User completes any onboarding step |
| `profile_created` | profile_type, household_size, annual_income_bucket, initial_tier | User submits household info |
| `first_income_pillar_added` | pillar_type, monthly_amount | User adds first income stream during onboarding |
| `onboarding_wizard_abandoned` | last_step_completed, abandonment_page | User quits wizard before completion |
| `first_wealth_score_calculated` | initial_score, score_tier, time_to_score_secs | Wealth Score calculated for first time |

### 4.3 Wealth Score Events

| Event | Properties | Trigger |
|---|---|---|
| `wealth_score_viewed` | current_score, previous_score, score_tier, score_change_points | User opens Score tab/screen |
| `wealth_score_improved` | new_score, old_score, improvement_points, days_since_last_calc | Score recalculated with improvement ≥5 points |
| `wealth_score_declined` | new_score, old_score, decline_points | Score recalculated with decline ≥5 points |
| `score_breakdown_expanded` | breakdown_component (pillars, formula, history) | User clicks "View Breakdown" or expands pillar details |
| `pillar_added` | pillar_type, monthly_amount, pillar_category (salary, side, investment, etc.) | User adds income pillar |
| `pillar_updated` | pillar_id, old_amount, new_amount, change_percent | User edits existing pillar |
| `pillar_deleted` | pillar_id, pillar_type, deleted_amount | User removes income pillar |
| `score_history_viewed` | history_range (7d, 30d, 90d, 1y), chart_type | User views score trend chart |
| `family_score_compared` | num_profiles_compared, highest_score, lowest_score | Couple/Family user views joint score |
| `risk_assessment_viewed` | risk_level, risk_score | User views risk panel (debt, emergency fund, etc.) |

### 4.4 Tax Hub Events

| Event | Properties | Trigger |
|---|---|---|
| `tax_hub_opened` | entry_point (nav, coach_nudge, dashboard_link), profile_type | User navigates to Tax Hub |
| `tax_vehicle_viewed` | vehicle_name (401k, SEP-IRA, HSA, S-Corp, etc.), vehicle_id | User views tax vehicle details |
| `tax_vehicle_max_out_action` | vehicle_name, max_contribution_2026, current_contribution, shortfall | User clicks "Max This Out" on vehicle |
| `tax_efficiency_score_viewed` | current_score, components (entity_structure, retirement_contrib, etc.) | User views Tax Efficiency Score |
| `entity_advisor_started` | business_structure (sole_prop, partnership, llc, s_corp, c_corp) | User opens Entity Advisor |
| `entity_recommendation_viewed` | recommended_entity, match_score, formation_cost_estimate | User sees entity recommendation |
| `beneficiary_audit_completed` | num_accounts_audited, accounts_missing_beneficiary, total_coverage_percent | User completes beneficiary audit |
| `tax_calendar_event_created` | event_type (q_est_tax, w2_deadline, 1099_deadline, etc.), event_date | User creates/snoozes tax calendar event |
| `year_end_optimizer_used` | tax_savings_estimate_dollars, actions_recommended | User launches year-end optimization report |

### 4.5 Crypto Events

| Event | Properties | Trigger |
|---|---|---|
| `crypto_module_opened` | entry_point, profile_type | User navigates to Crypto section |
| `wallet_added` | wallet_address (hashed), blockchain (ethereum, bitcoin, polygon, etc.), wallet_label | User adds cryptocurrency wallet |
| `wallet_deleted` | wallet_address (hashed), num_transactions | User removes wallet |
| `cost_basis_entry_added` | num_entries_total, cost_basis_total_usd, acquisition_method (purchase, gift, airdrop) | User adds cost-basis entry |
| `tax_report_generated` | report_year, num_transactions, realized_gains_usd, realized_losses_usd | User generates crypto tax report |
| `tax_report_exported` | export_format (pdf, csv), num_records | User exports tax report |

### 4.6 Gamification Events

| Event | Properties | Trigger |
|---|---|---|
| `xp_earned` | action_type (connect_account, add_pillar, goal_hit, tax_action, share_strategy, etc.), xp_amount, total_xp_after | User completes XP-earning action |
| `level_up` | new_level, total_xp, level_name (Starter, Builder, Climber, etc.) | User advances to next level |
| `badge_earned` | badge_id, badge_name, trigger_condition | User earns achievement badge |
| `daily_challenge_viewed` | challenge_id, challenge_type (check_in, improve_pillar, etc.), xp_reward | User opens Daily Challenge |
| `daily_challenge_completed` | challenge_id, time_to_complete_secs, xp_earned | User completes daily challenge |
| `streak_milestone_reached` | streak_length (7, 14, 30, 90 days), streak_xp_multiplier | User achieves streak milestone (auto-awarded) |
| `avatar_customization_started` | entry_point (wardrobe, marketplace, profile tab) | User opens Avatar Customizer |
| `avatar_equipped` | cosmetic_id, cosmetic_type (skin, hair, outfit, accessory), cost_wealthcoins | User equips avatar cosmetic |
| `wealthcoins_spent` | amount_spent, wealthcoins_remaining, items_purchased | User spends WealthCoins on cosmetics |
| `wealthcoins_earned` | amount_earned, source (xp_conversion, bonus, etc.), total_wealthcoins | User earns new WealthCoins |

### 4.7 Community Events

| Event | Properties | Trigger |
|---|---|---|
| `community_hub_opened` | entry_point (nav, dashboard, coach nudge), filter_applied (tier, category) | User navigates to Community Hub |
| `strategy_viewed` | strategy_id, strategy_title, author_tier (anonymized), category | User reads strategy card |
| `strategy_adopted` | strategy_id, strategy_title, user_tier, action_plan_created_at | User clicks "I'm Doing This" → action_plan created |
| `strategy_shared` | strategy_id, share_channel (email, sms, facebook, twitter, clipboard) | User shares strategy to external channel |
| `challenge_joined` | challenge_id, challenge_name, participant_count | User enrolls in weekly challenge |
| `challenge_completed` | challenge_id, completion_date, xp_earned, badge_earned | User finishes challenge (verification) |
| `action_plan_updated` | action_plan_id, step_num, step_completed, progress_percent | User updates action plan progress |
| `community_filter_applied` | filter_type (by_wealth_tier, by_category, trending, most_adopted) | User filters strategies by attribute |

### 4.8 AI Coach Events

| Event | Properties | Trigger |
|---|---|---|
| `coach_opened` | entry_point (floating_fab, coach_tab, nudge_notification), mode (chat, quick_prompts) | User opens AI Coach |
| `coach_message_sent` | message_length, message_category (question, action_request, feedback), model_used | User sends message to coach |
| `coach_message_received` | response_length, response_category, response_sentiment (helpful, unclear, irrelevant) | Coach responds to user |
| `coach_nudge_received` | nudge_type (improve_score, tax_action, streak_reminder, etc.), nudge_trigger | System sends contextual nudge |
| `coach_nudge_acted_on` | nudge_id, action_taken (clicked_link, opened_feature, dismissed) | User responds to nudge |
| `coach_quick_prompt_used` | prompt_category (wealth_score_tips, tax_planning, investment, budget, etc.) | User selects quick prompt |
| `coach_demo_mode_toggled` | demo_enabled | User enables/disables demo chat mode |

### 4.9 Investment Intelligence Events

| Event | Properties | Trigger |
|---|---|---|
| `investment_intelligence_opened` | entry_point, user_tier | User navigates to Investment Intelligence |
| `investment_card_viewed` | investment_id, investment_name, investment_category (stock, etf, crypto, real_estate), match_score | User views investment details |
| `investment_recommendation_matched` | investment_id, match_score, num_matched_investments | System calculates investment match |
| `i_did_this_clicked` | investment_id, investment_name, added_to_portfolio | User marks investment as owned |
| `investment_tracked` | investment_id, quantity, purchase_price, entry_date | User adds investment to tracking |
| `tier_investments_viewed` | user_tier, tier_name, num_investments_displayed, num_viewed | User views tier-appropriate investment top-10 |

### 4.10 Sharing & Referral Events

| Event | Properties | Trigger |
|---|---|---|
| `wealth_card_generated` | current_score, current_tier, improvements_on_card, card_format (png, pdf) | User generates shareable Wealth Card |
| `wealth_card_shared` | share_channel (email, sms, social, clipboard), share_count, card_id | User shares Wealth Card externally |
| `achievement_shared` | achievement_type (level_up, badge, streak, score_milestone), share_channel | User shares achievement to social |
| `referral_link_generated` | referrer_id, referral_code, share_method | User generates referral link |
| **`referral_link_clicked`** | referrer_id, referral_code, new_user_id | New user clicks referral link (attribution) |
| `referral_signup_completed` | referrer_id, referral_code, new_user_profile_type | New user from referral completes onboarding |
| `referral_bonus_claimed` | referrer_id, bonus_xp, bonus_wealthcoins, referral_count_total | Referrer claims reward for conversion |
| `sharing_screen_opened` | entry_point (score_improved, level_up, badge_earned, profile_tab) | User opens sharing hub |

### 4.11 Session & System Events

| Event | Properties | Trigger |
|---|---|---|
| `session_started` | user_id, session_id, platform (web, ios_app, android_app), app_version, device_type | User opens app/loads web |
| `session_ended` | session_id, session_duration_secs, feature_count_unique | User closes app/logs out |
| `page_viewed` | page_name (dashboard, score, tax, crypto, community, coach, etc.), page_load_time_ms | User navigates to page/screen |
| `feature_error` | feature_name, error_code, error_message (sanitized, no PII), user_action | Feature throws error (caught exception) |
| `app_crash` | stack_trace (sanitized), app_version, platform, user_action_before_crash | App crashes (fatal exception) |
| `offline_mode_triggered` | cause (no_internet, timeout), feature_affected | User loses connectivity |

---

## 5. User Acquisition Funnel

### Funnel Stages & Conversion Targets

```
Stage 1: Awareness (Website Visitor)
├─ 100% baseline (1,000 unique visitors/week target)
│
Stage 2: Signup Initiation (Email Entry)
├─ Conversion: 4% (40 email signups/week)
├─ Key Metric: Signup page bounce rate ≤ 25%
│ Key Barrier: Value prop unclear, security concerns
│
Stage 3: Account Created (Email Verified)
├─ Conversion: 85% of Step 2 (34 verified signups/week)
├─ Key Metric: Email verification rate
│ Key Barrier: Email typos, spam folder, verification delay
│
Stage 4: Profile Setup Complete (Onboarding Wizard Done)
├─ Conversion: 75% of Step 3 (26 profiles/week)
├─ Key Metric: Onboarding completion rate
│ Key Barrier: Too many questions, unclear purpose, friction
│
Stage 5: First Wealth Score Calculated
├─ Conversion: 60% of Step 4 (16 scores/week)
├─ Key Metric: Score completion within 7 days
│ Key Barrier: Manual data entry, unclear benefit, dropout
│
Stage 6: First Income Pillar Added
├─ Conversion: 45% of Step 5 (7 pillars/week)
├─ Key Metric: Pillar adoption rate
│ Key Barrier: Redundancy (just scored), complexity
│
Stage 7: First Goal Set OR First Tax/Crypto Action
├─ Conversion: 50% of Step 6 (4 engaged/week)
├─ Key Metric: Feature adoption breadth
│ Key Barrier: Goal unclear value, tax complexity
│
Stage 8: Habit Formation (D7+ Return)
├─ Conversion: 40% of Step 7 (2 power users/week)
├─ Key Metric: D7 Retention, session frequency
│ Key Barrier: Lack of routine nudges, no daily reason to return
│
```

### Funnel Conversion Summary

| Stage | Conversion Target | Cumulative % | Weekly Target (1K awareness) | Key Actions |
|---|---|---|---|---|
| Awareness → Signup | 4% | 4% | 40 | Improve landing page messaging, run paid ads |
| Signup → Verified | 85% | 3.4% | 34 | Reduce email verification friction, auto-login post-verify |
| Verified → Profile Setup | 75% | 2.55% | 26 | Simplify onboarding, auto-fill demo data, show progress bar |
| Profile → First Score | 60% | 1.53% | 15 | Move score calculation into onboarding wizard (pre-fill income) |
| Score → Pillar Added | 45% | 0.69% | 7 | Show pillar value upfront, offer "add sample pillar" option |
| Pillar → Goal/Feature | 50% | 0.34% | 3 | Nudge: "Set a savings goal" or "View tax strategies" |
| Feature → Power User (D7) | 40% | 0.14% | 1.4 | Daily challenges, push notifications, habit loop |

### Year 1 Conversion Targets

| Metric | Baseline | Year 1 Target | Notes |
|---|---|---|---|
| **Awareness (Monthly Visitors)** | — | 50K | Organic + paid channel mix |
| **Signups (Monthly)** | 0 | 5,000 | ~1.25K/week, 2,000 in April, ramp through Q2/Q3 |
| **Verified Profiles** | 0 | 4,250 | 85% email verification rate |
| **Activated (First Score)** | 0 | 1,500 | 35% of signups reach first score |
| **Power Users (D7+)** | 0 | 400 | 27% of activated, habit formation |
| **MAU (Monthly Recurrence)** | 0 | 2,500 | ~50% of monthly signups return |
| **Blended CAC** | — | $12 | Budget: $60K / 5K signups |

---

## 6. Analytics Infrastructure Recommendation

### Option A: Mixpanel (Recommended)

**What it is:** Behavioral analytics SaaS, event-based tracking, real-time dashboards.

**Cost:** $1,200/month (10M events) → $4,800/month (50M events at scale)

**Setup Time:** 2 weeks (SDK integration + dashboard config)

**Pros:**
- Real-time event ingestion (< 1 min latency)
- Cohort analysis out-of-box (D7, D30 retention auto-calculated)
- Funnel analysis drag-and-drop
- Retention curves and user journeys built-in
- Mobile + web SDKs fully featured
- Integrates with Segment, Salesforce, Slack

**Cons:**
- Higher cost at scale
- Data retention limited (24 months on some tiers)
- Requires Mixpanel-specific event schema

**Best For:** Early-stage SaaS that needs insights *fast* and doesn't mind paying for convenience.

---

### Option B: PostHog (Open Source / Self-Hosted)

**What it is:** Open-source analytics, self-hosted or cloud, event-based.

**Cost:** $0 self-hosted (AWS EC2 $50/month) OR $450/month cloud (5M events)

**Setup Time:** 4 weeks (self-host complexity) or 1 week (cloud)

**Pros:**
- Fully open-source (no vendor lock-in)
- Own your data (self-hosted option)
- Includes feature flags, A/B testing, session recording
- SQL-based queries (write custom analytics)
- Cheaper at high volume (self-hosted)
- Strong community

**Cons:**
- Self-hosted requires DevOps maintenance
- Steeper learning curve (SQL queries)
- Fewer integrations vs. Mixpanel
- Smaller ecosystem

**Best For:** Engineering-heavy teams that want control and cost savings.

---

### Option C: Segment → Amplitude (Enterprise Stack)

**What it is:** Segment = data router (collects events from app, routes to multiple destinations). Amplitude = analytics warehouse.

**Cost:** Segment $250/month + Amplitude $1,200/month = $1,450/month + AWS data warehouse

**Setup Time:** 4 weeks (warehouse + transformations)

**Pros:**
- Most flexible (route data to any destination)
- Amplitude best-in-class for retention/cohort analysis
- Full data warehouse (own all raw data)
- Enterprise-grade support
- Integrates with almost any SaaS

**Cons:**
- Higher cost
- Higher complexity (multiple tools to manage)
- Slower setup
- Overkill for early-stage startup

**Best For:** Series B+ companies with multiple tools and data science teams.

---

### Recommendation: Mixpanel + Supabase Integration

**For WealthUp Q2 2026 launch, use Mixpanel + manual Supabase backup:**

1. **Primary Analytics:** Mixpanel
   - All 40+ events flow to Mixpanel (SDK)
   - Dashboards built in Mixpanel
   - Cost: ~$1,200/month for launch
   - 2-week setup, live by April 1

2. **Backup / Data Ownership:**
   - All events also logged to Supabase `analytics_events` table (via Edge Function)
   - Raw data stays in your database (compliance, ownership)
   - Weekly export to S3 for archival
   - Cost: Negligible (included in Supabase $100/month)

3. **Rationale:**
   - Mixpanel is fastest to production (pre-built cohort logic, retention curves)
   - Supabase gives you data ownership + custom queries
   - Cost is acceptable for Series A stage ($1.2K/month analytics)
   - Can migrate to PostHog / Segment later without data loss

**Timeline:**
- Week 1 (March 10–16): Integrate Mixpanel SDK + configure events schema
- Week 2 (March 17–23): Build 3 dashboards + test event flow
- Week 3–4 (March 24–April 6): Iterate dashboards, train team, dry-run with beta users

---

## 7. Dashboard Design

### Dashboard 1: Weekly Growth Dashboard (Leadership)

**Audience:** CEO, Head of Product, Head of Growth
**Update Frequency:** Daily (automated)
**Metrics Included:**

| Metric | Chart Type | Target | Notes |
|---|---|---|---|
| **MAU Trend (Last 12 weeks)** | Line chart | Growing weekly | Rolling 7-day average |
| **New Signups (Daily)** | Bar chart | ~150/week avg | Normalized for day-of-week |
| **D7 Retention (Cohorts)** | Table + trend | 40%+ | Week-over-week comparison |
| **D30 Retention (Cohorts)** | Table + trend | 25%+ | Cohort-by-cohort |
| **Churn Rate (Monthly)** | Gauge | ≤ 8% | Current month vs. trend |
| **North Star: Wealth Score Improvement** | Line chart | +30 points by Q2 end | 30-day rolling median |
| **Revenue (if monetized)** | KPI card | — | MRR, ARR projections |
| **Funnel Conversion Rates** | Funnel diagram | See Section 5 | Awareness → Signup → Profile → Score → Power User |

**Tools:** Mixpanel Dashboards (exportable to Slack daily)

**URL Structure:** `mixpanel.com/dashboards/wealthup-growth-leadership`

---

### Dashboard 2: Feature Adoption Dashboard (Product Team)

**Audience:** Product Manager, Engineers, Designers, Growth Lead
**Update Frequency:** Daily (automated)
**Metrics Included:**

| Metric | Chart Type | Drill-Down | Notes |
|---|---|---|---|
| **Wealth Score Module Adoption** | Gauge + Trend | By profile type, tier | % MAU viewing score ≥1x/month |
| **Tax Hub Adoption** | Gauge + Trend | By feature (vehicle view, entity advisor, beneficiary audit) | % MAU opening tax hub |
| **Crypto Module Adoption** | Gauge + Trend | By action (wallet added, tax report generated) | % with ≥1 wallet |
| **Community Hub Adoption** | Gauge + Trend | By action (view, adopt, share) | % viewing ≥1 strategy |
| **AI Coach Adoption** | Gauge + Trend | By message type (question, nudge response) | % sending ≥1 message |
| **Gamification Engagement** | Gauge + Trend | By action (xp earned, badge, streak) | % earning XP in month |
| **Feature Depth Score** | Histogram | By session | Avg unique features per session |
| **Drop-Off Heatmap** | Heatmap | By page (onboarding, score, tax, etc.) | Where users abandon |
| **Top User Journeys** | Sankey diagram | — | Most common feature sequences |

**Tools:** Mixpanel Funnels + Custom Segmentation

**URL Structure:** `mixpanel.com/dashboards/wealthup-feature-adoption`

---

### Dashboard 3: Community Health Dashboard (Community Lead / Moderator)

**Audience:** Community Manager, Growth Lead, Product (insights)
**Update Frequency:** Daily (automated)
**Metrics Included:**

| Metric | Chart Type | Target | Notes |
|---|---|---|---|
| **Strategies Submitted (Weekly)** | Bar chart | 2–3 new / week | Track cadence of community contributions |
| **Strategies Most Adopted** | Leaderboard | Top 5 | Sort by adoption count + trend |
| **Adoption Rate (% viewing → adopting)** | Funnel | ≥ 12% | Strategy view → action plan creation |
| **Challenge Completion Rate** | Gauge | ≥ 40% | % of joiners finishing weekly challenges |
| **Active Challenge Participants** | Number + Trend | ≥ 300 users | Rolling 7-day active in challenges |
| **Wealth Card Shares (Weekly)** | Bar chart | 50+ / week | Viral loop tracker |
| **Referral Conversions (Weekly)** | Number + Trend | 10+ per week | New users from referrals |
| **Community Sentiment (Optional)** | Word cloud | Positive tone | User feedback on strategies (NLU) |
| **Tier Distribution of Contributors** | Pie chart | Diverse tiers | Ensure all tiers contributing strategies |
| **New vs. Repeat Contributors** | Gauge | ≥ 40% new | Track contributor diversity |

**Tools:** Mixpanel Insights + Custom SQL (Supabase) for strategy-level metrics

**URL Structure:** `mixpanel.com/dashboards/wealthup-community-health`

---

## 8. Implementation Roadmap

### Phase 1: Event Schema & SDK (Week 1–2, March 10–23)

- [ ] Define final event schema (40+ events, property list)
- [ ] Install Mixpanel React SDK (`npm install mixpanel-browser`)
- [ ] Create `src/lib/analytics.ts` wrapper (typed event tracking)
- [ ] Tag all 40+ events in codebase (use wrapper everywhere)
- [ ] Create Supabase `analytics_events` table + Edge Function for backup
- [ ] Dry-run with local test user account

### Phase 2: Dashboard Configuration (Week 2–3, March 17–30)

- [ ] Create Mixpanel project + configure data validation rules
- [ ] Build 3 leadership dashboards in Mixpanel (export as PDFs)
- [ ] Create Slack integration: daily digest of key metrics
- [ ] Set up alerts: D7 retention < 35%, D30 < 20%, churn > 10%
- [ ] Test data flow end-to-end (generate test events, verify in Mixpanel)

### Phase 3: Beta User Tracking (Week 3–4, March 31–April 13)

- [ ] Invite 2,000 early-access beta users (April 1–5)
- [ ] Track all signups, onboarding, and feature usage
- [ ] Daily standup: review key metrics, identify drop-off points
- [ ] Iterate product based on retention data (weekly pushes)
- [ ] Prepare weekly reports for leadership (see dashboard templates)

### Phase 4: Launch Readiness (Week 4–5, April 14–30)

- [ ] All 3 dashboards live + automated Slack reports
- [ ] OKR trackers configured (KR1, KR2, KR3 metrics auto-updating)
- [ ] Weekly cadence: Monday product metrics review (1 hour)
- [ ] Monthly cohort analysis + trend review (with leadership)
- [ ] Post-launch, begin optimizing retention funnels

---

## 9. Appendix: Analytics Rollout Checklist

### Pre-Launch (By March 31)

- [ ] Mixpanel account created + SDK integrated
- [ ] All 40+ events instrumented (100% code coverage)
- [ ] 3 dashboards configured + tested
- [ ] Supabase analytics table + backup function live
- [ ] Team training complete (how to read dashboards, create segments)
- [ ] Alert rules configured for OKR KRs
- [ ] Slack integration live (daily digest)
- [ ] Event tracking unit tests written (`trackEvent()` function)

### Launch Day (April 1)

- [ ] Mixpanel dashboards public to leadership + product team
- [ ] First beta cohort (100 users) signing up
- [ ] Daily metrics reviewed in standup
- [ ] Product team monitoring drop-off points in real-time

### Week 1 Post-Launch (April 1–7)

- [ ] Analyze first 500 signups (cohort quality, activation rate)
- [ ] Identify top 3 retention blockers + prioritize fixes
- [ ] Weekly product iteration begins (2–3 pushes)
- [ ] OKR progress review (Week 1 vs. targets)

### Ongoing (Monthly)

- [ ] Cohort analysis + LTV modeling
- [ ] Feature adoption deep-dives (which features drive retention?)
- [ ] Segment analysis (are some profile types more engaged?)
- [ ] A/B test results (measure uplift from onboarding tests, email cadence, etc.)

---

## 10. Metrics Glossary & Definitions

**DAU:** Distinct users with ≥1 event in calendar day (UTC)

**MAU:** Distinct users with ≥1 event in calendar month (UTC)

**D7 Retention:** % of users with event in days 0–6 who also have event in days 7–13 (cohort-based)

**D30 Retention:** % of users with event in days 0–6 who also have event in days 22–30

**D90 Retention:** % of users with event in days 0–6 who also have event in days 82–90

**Churn Rate:** (MAU[month] - MAU[month+1]) / MAU[month], typically monthly

**DAU/MAU Ratio (Stickiness):** (avg DAU in month) / (avg MAU in month), higher = more engaged

**Session:** Distinct user + day + (session_id or 30-min timeout window)

**Session Frequency:** Total sessions / MAU / 30 (avg sessions per MAU per month)

**North Star (Wealth Score Improvement):** Median(final_score - initial_score) for users with ≥30d tenure

**Feature Adoption:** % of MAU with ≥1 event in specific feature module in month

**Funnel Conversion:** Users reaching stage N / users reaching stage N-1

**CAC (Customer Acquisition Cost):** Total marketing spend (month) / new signups (month)

**LTV (Lifetime Value):** Total revenue per user over customer lifetime (future metric)

---

## Sign-Off

| Role | Name | Date | Status |
|---|---|---|---|
| Head of Product | [TBD] | 2026-03-06 | Draft |
| Head of Growth | [TBD] | — | Pending |
| Head of Engineering | [TBD] | — | Pending |
| CEO | [TBD] | — | Pending |

---

**Document Version:** 1.0
**Last Updated:** 2026-03-06
**Next Review:** 2026-04-30 (Post-Launch Week 1)
