# Phase 5 — Community Hub

**Status:** ❌ NOT STARTED
**Estimated time:** Weeks 11–16
**Depends on:** Phase 2 (Wealth Score tiers), Phase 4 (Avatar identity)

---

## Objective

Build the Community Hub — a tier-filtered social layer where users share what's working, see trending strategies, join challenges, and feel part of a movement around building real wealth. Privacy is paramount: all participation is anonymous by default.

---

## Key Design Principle

**Community identity = avatar + username ONLY.** No real names, no financial figures, no profile photos. A user's community presence is entirely their WealthUp persona.

---

## Components to Build

### 5.1 — Community Layout
`src/components/community/CommunityHub.tsx`

Main layout with tabs:
- **Trending** — live trending strategies feed
- **My Tier** — content filtered to current user's tier
- **One Tier Up** — aspirational preview of next tier's moves
- **Challenges** — active community challenges
- **My Contributions** — strategies the user has shared

### 5.2 — Trending Strategies Feed
`src/components/community/TrendingFeed.tsx`

Each strategy card shows:
- Strategy name and category icon (tax, pillar, investment, savings, etc.)
- Tier badge (which tier it's most common in)
- Adoption count: "2,847 users in your tier tried this"
- Avg. Wealth Score improvement: "+32 points avg. over 6 months"
- Difficulty rating: Easy / Medium / Hard
- Time to see results: "1 month" / "3–6 months" / "1+ year"
- Upvote count
- Save button (saves to user's Action Plan)
- "Try This" CTA

For MVP, seed with ~20 real strategies per tier pulled from the Tier Investment Tables in the roadmap. Community data will populate over time.

### 5.3 — Strategy Card Component
`src/components/community/StrategyCard.tsx`

Reusable card used throughout the community. Props:
```typescript
interface Strategy {
  id: string
  title: string
  description: string
  category: 'tax' | 'pillar' | 'investment' | 'savings' | 'debt' | 'crypto' | 'protection'
  tier: 'red' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond'
  adoptionCount: number
  avgScoreImprovement: number
  difficulty: 'easy' | 'medium' | 'hard'
  timeToResults: string
  upvotes: number
  isVerified: boolean   // CFP-verified strategies get a checkmark
  isSaved: boolean
  sharedByAvatar?: string   // anonymous avatar of contributor
  sharedByTier?: string
}
```

### 5.4 — Share a Strategy Modal
`src/components/community/ShareStrategyModal.tsx`

Fields:
- Strategy title
- Category selection
- Description: "What did you do? What happened to your score?"
- Tier it applies to
- Difficulty rating
- Before score (optional — from their actual score history)
- After score (optional)
- Anonymous confirmation: "Your real name and financial details will never be shown"

Submission: creates a community_strategies record with contributor_profile_id but only exposes avatar + tier to other users.

### 5.5 — Tier Views
`src/components/community/TierView.tsx`

Renders the Trending Feed filtered to a specific tier. The "One Tier Up" tab shows the next tier's content with a "This is what Gold users are doing — you need +X score to get here" header.

### 5.6 — Community Challenges
`src/components/community/ChallengesHub.tsx`

Active challenges list, each showing:
- Challenge name and description
- Tier target
- Duration (7 days / 30 days)
- Participant count
- Leaderboard (anonymous — shows tier + avatar only, no names)
- Join/Leave button
- Progress tracker for joined challenges

Seeded challenges to launch with:
1. "30-Day Emergency Fund Sprint" — Bronze tier
2. "First Income Pillar Challenge" — Red tier
3. "Max One Tax Vehicle This Month" — Silver tier
4. "Score 50 Points in 60 Days" — All tiers

### 5.7 — Action Plan
`src/components/community/ActionPlan.tsx`

User's personal list of saved community strategies:
- Saved strategies list
- Status per strategy: Not Started / In Progress / Completed
- "Track Results" — compare their score before and after
- Mark as completed + report actual score improvement (feeds back to community averages)

### 5.8 — DB Schema Additions

```typescript
// Community strategies (shared by users)
community_strategies: {
  id: uuid PRIMARY KEY
  contributor_profile_id: uuid FOREIGN KEY → profiles.id
  title: string
  description: string
  category: string
  tier: string
  difficulty: string
  time_to_results: string
  is_verified: boolean DEFAULT false
  upvotes: number DEFAULT 0
  adoption_count: number DEFAULT 0
  avg_score_improvement: number NULLABLE
  created_at: timestamp
  is_active: boolean DEFAULT true
}

// Saved strategies (user's action plan)
saved_strategies: {
  id: uuid PRIMARY KEY
  profile_id: uuid FOREIGN KEY → profiles.id
  strategy_id: uuid FOREIGN KEY → community_strategies.id
  status: 'not_started' | 'in_progress' | 'completed'
  score_before: number NULLABLE
  score_after: number NULLABLE
  started_at: timestamp NULLABLE
  completed_at: timestamp NULLABLE
}

// Challenge participation
challenge_participants: {
  id: uuid PRIMARY KEY
  profile_id: uuid FOREIGN KEY → profiles.id
  challenge_id: string
  joined_at: timestamp
  progress: number DEFAULT 0
  completed: boolean DEFAULT false
}
```

---

## Privacy Enforcement

The following must be enforced in every community component:
- Never render `profile.display_name` in community — use `profile.avatar_character` + tier only
- Never show financial figures in community views
- Junior profiles (type = 'child') cannot access CommunityHub at all — show age-gate screen
- All strategy descriptions are reviewed for PII before display (basic regex check for phone numbers, emails, dollar amounts above $999)

---

## Acceptance Criteria

- [ ] Community Hub is not accessible to Junior profiles
- [ ] No real names or financial figures appear anywhere in community views
- [ ] Trending Feed shows strategies with realistic seed data for all tiers
- [ ] Sharing a strategy correctly attributes anonymous avatar (not real name)
- [ ] Saved strategies appear in Action Plan with status tracking
- [ ] Community challenges show participant count and anonymous leaderboard
- [ ] One Tier Up view correctly shows next tier's content
- [ ] `npm run build` passes, zero TypeScript errors

---

## Agent Prompts for This Phase

**Architect Agent:**
> "Read CLAUDE.md and docs/phases/phase-5-community.md. Plan the full community data flow from DB → hooks → components. Pay special attention to the anonymization requirements — map out exactly where real profile data is stripped before being passed to community components."

**Builder Agent (Feed + Cards):**
> "Read CLAUDE.md and phase-5-community.md. Build TrendingFeed.tsx and StrategyCard.tsx. Seed the database with 5 realistic strategies per tier (30 total) based on the tier investment tables in the roadmap. These seed strategies should be marked as is_verified=true."

**Builder Agent (Sharing + Action Plan):**
> "Read CLAUDE.md and phase-5-community.md. Build ShareStrategyModal.tsx and ActionPlan.tsx. The share modal must clearly communicate to the user that their real identity is never shown. Implement the basic PII regex check before submission."

**Security Reviewer:**
> "Read CLAUDE.md security rules and all Phase 5 files. Verify: (1) Junior profiles cannot access community, (2) no real names or financial data exposed in community queries, (3) strategy descriptions are sanitized for PII, (4) community strategy submissions are validated and sanitized."

---

## PM Requirements (Added from PM Audit — March 2026)

> *These sections were added during the PM Plugin Audit to address gaps in user stories, success metrics, non-goals, and open questions.*

### A. Non-Goals

- **Non-Goal:** Direct messaging between users. **Reason:** Keeping community 100% anonymous and asynchronous avoids moderation overhead, prevents harassment, and simplifies privacy. If DM demand emerges, separate feature in Phase 7+.
- **Non-Goal:** Social media share of community strategies (Facebook, Twitter, etc.). **Reason:** WealthUp community is private and anonymous by design; public posting would expose user identity and violate tier-filtering contract. External sharing deferred to personal WealthCard shares (Phase 7).
- **Non-Goal:** Real-name profiles or user photos. **Reason:** Foundational to community anonymity. Real names + tier + wealth data = PII risk. Avatar + username only, always.
- **Non-Goal:** Paid promotions or sponsored strategies. **Reason:** Sponsored content would corrupt trust; all strategies are user-generated or CFP-verified (free), not ad-driven. Commercial partnerships deferred to roadmap review.
- **Non-Goal:** Community access for Junior profiles (under 18). **Reason:** Kids' profiles are parent-managed; allowing independent community participation adds parental supervision complexity and COPPA/GDPR child data handling. Junior community features deferred to when kids are 18+.

### B. User Stories

**Story 1:** As a Silver-tier user (early investor, $50k portfolio), I want to read a Gold-tier strategy about diversifying into real estate so that I feel motivated to save more and aspire to the next tier.
- **Acceptance:** "One Tier Up" tab shows real estate strategy with header "What Gold tier users are doing — you need +150 more wealth score to access this tier." Strategy fully readable, but "Try This" button shows motivational message ("Keep going! You're on track").
- **Edge case:** User jumps from Silver to Gold (major score improvement) — One Tier Up should now show Platinum content, and Silver content should appear in "My Tier" tab.

**Story 2:** As a Bronze-tier Hustle Parent (two income streams, trying to max her HSA), I want to share a tax strategy I discovered so that other users at my tier can benefit, and check back after a week to see how many people adopted it.
- **Acceptance:** Share modal accepts title ("Max HSA Before Age 60"), description, and category (tax). Strategy saves with contributor marked as anonymous (avatar + tier only). After 7 days, user can view "Your strategy was adopted by 12 users in your tier — avg score improved +8 points."
- **Edge case:** User edits their profile name after sharing — strategy still shows original anonymous avatar, not updated name.

**Story 3:** As a Young Adult (20, first time with real income), I want to join the "First Income Pillar Challenge" and complete it in 30 days so that I celebrate a financial milestone with others like me.
- **Acceptance:** Challenge card shows "Join this 30-day challenge with 847 others in Red/Bronze tiers." Join button adds user to participant count, sets progress tracker to 0%. User receives nudge reminders at days 7, 14, 21. Upon completion, leaderboard shows anonymous rank (e.g., "Rank 423 of 847") with avatar + tier display.
- **Edge case:** User joins, completes pillar on day 8, but challenge runs for 30 days — they should be able to see final leaderboard, and their rank/time locked in at completion.

**Story 4:** As a Business Owner (45, exploring tax efficiency), I want to save a community strategy to my Action Plan and track my progress against it for 3 months so that I know if it actually improved my score.
- **Acceptance:** Strategy card has "Save to Action Plan" button. Saved strategies appear in Action Plan tab with status "Not Started" → "In Progress" → "Completed". On completion, user can log "Before Score: 680 → After Score: 712" and see it reflected in strategy's aggregate "avg_score_improvement."
- **Edge case:** User completes strategy in month 2 but logs the result in month 6 — timestamp is when they logged, not when they completed. UI should clarify this.

**Story 5:** As a first-gen DIY investor, I want to share a strategy, but get rejected due to PII detected (phone number in description) so that I understand what's not allowed and resubmit it correctly.
- **Acceptance:** Share modal validates description for patterns (phone, email, dollar amounts >$999, zip codes). If PII detected, error message shows "Remove phone numbers and exact dollar amounts" with suggestion to re-write. User can edit and resubmit immediately.
- **Edge case:** User's description references "my $50K portfolio" — regex flags $50K. Should allow generic amount references like "$10-50K range" but flag specific accounts like "Account 1234567."

**Story 6:** As a Couple (both Gold tier, looking for inspiration), I want to see strategies adopted by other Gold users so that we feel less alone in our wealth-building path.
- **Acceptance:** "My Tier" tab shows 12–15 strategies per tier, sorted by adoption count. Each strategy shows adoption count ("2,847 users in your tier tried this"), avg score improvement, and difficulty. Upvote button allows thumbs-up if found helpful.
- **Edge case:** Couple has one profile viewing community — they see tier-appropriate content. If they had separate profiles, each would see their tier only (no cross-tier filtering issues).

### C. Success Metrics

| Metric | Definition | Baseline | Target (90 days post-launch) | Data Source |
|--------|------------|----------|-----------------------------|----|
| **Strategy Sharing Rate** | % of MAU who submit ≥1 community strategy in a 30-day rolling window | 0% | 12% | `strategy_submitted` event / MAU |
| **Strategy Adoption Rate** | % of displayed strategies that get saved to user's Action Plan within 7 days of viewing | 0% | 18% | `strategy_saved` / `strategy_viewed` |
| **Challenge Participation Rate** | % of MAU who join ≥1 active challenge and log completion within 60 days | 0% | 24% | `challenge_joined` + `challenge_completed` / MAU |
| **Action Plan Usage Rate** | % of users who save ≥1 strategy and mark it complete within 90 days | 0% | 17% | `strategy_marked_complete` / profiles with ≥1 saved |
| **Strategy Rejection Rate (PII)** | % of submissions flagged for PII and rejected before approval | 0% | <3% | `strategy_rejected_pii` / all submissions |

### D. Open Questions

| Question | Impact if Wrong | Owner | Status |
|----------|-----------------|-------|--------|
| How do we prevent gaming of adoption count (e.g., users adopting a strategy, abandoning it, re-adopting)? | If no controls: adoption count becomes meaningless. If strict (1 adopt per user per strategy): limits flexibility for users testing. Need clear definition of "adoption." | Product + Eng | OPEN |
| Should moderately adopted strategies (e.g., 50 uses) be auto-archived or kept forever? | If archived: community feed stays fresh but discourages edge cases. If kept: data gets noisy. What's the threshold? | Product | OPEN |
| How do we handle strategies that worked for one tier but may be inappropriate for another (e.g., high-risk crypto for Red tier users)? | If no tier enforcement: cross-tier visibility may lead users astray. If strict: discovery is limited. Current design filters by tier, but should "One Tier Up" show all strategies or only recommended ones? | Product | OPEN |
| What is the minimum quality bar for strategy approval before display in Trending? | If low bar (any text passes): low-quality content erodes trust. If high bar (human review): slow approval, bottleneck. Current spec says basic regex; do we need CFP review team? | Product | OPEN |
| Should we allow rating/commenting on strategies or only adoption counts? | If yes: engagement deeper, but moderation complexity increases. If no (adoption only): simpler, scalable, less toxic. Current spec is adoption-only; confirm intent. | Product | OPEN |
| How are community challenges created and retired? | If user-submitted: community creates them, but quality varies. If admin-curated: better control, but slower iteration. Current spec shows 4 seeded challenges; is this ongoing or one-time? | Product | OPEN |

### E. Competitive Framing

Reddit's r/personalfinance is the closest analog, but it's chaotic, Reddit-culture-driven (trolling, extreme ideologies), and has no wealth-tier filtering. Empower and Monarch Money have zero community features — they're solo finance apps. YNAB has community forums, but they're generic discussion boards, not strategy-sharing with adoption tracking and tier-filtering.

WealthUp is the first to combine five things: (1) **Tier-gating** so strategies are relevant to your situation, (2) **Anonymity + avatar identity** so you feel safe sharing and not judged, (3) **Adoption tracking** so you know if a strategy is crowd-tested, (4) **Score-impact reporting** so strategies are validated by outcomes, not opinions, and (5) **Challenge-driven engagement** so the community celebrates progress together. This creates a peer-to-peer wealth education network that's safer, more relevant, and more actionable than Reddit or generic forums.
