# Phase 6 — Tier-Based Investment Intelligence

**Status:** ❌ NOT STARTED
**Estimated time:** Weeks 14–18
**Depends on:** Phase 2 (Wealth Score tiers), Phase 5 (Community data)

---

## Objective

Build the Investment Intelligence engine — a dynamic, tier-matched system that surfaces the Top-10 most relevant investments and strategies for each user's exact wealth tier, incorporating community performance data and AI matching.

---

## Components to Build

### 6.1 — Investment Intelligence Dashboard
`src/components/investments/IntelligenceDashboard.tsx`

Main screen with:
- Current tier's Top-10 list (prominent)
- "One Tier Up Preview" — teaser of next tier's top moves
- Match Score sidebar showing which current recommendations best fit this specific user
- Community performance stats: "X WealthUp users in your tier tried this"
- Last updated timestamp

### 6.2 — Tier Investment Data (Static Seed)
`src/config/tierInvestments.ts`

Seed all 50 investments from the roadmap (10 per tier) as static data. Each entry:

```typescript
interface TierInvestment {
  id: string
  tier: 'red' | 'bronze' | 'silver' | 'gold' | 'platinum_diamond'
  rank: number            // 1–10
  title: string
  description: string
  whyThisTier: string
  avgReturn: string       // "4–5.2% APY" or "~10% historical"
  riskLevel: 'none' | 'very_low' | 'low' | 'low_medium' | 'medium' | 'high' | 'very_high'
  minCapital: number | null   // null = no minimum
  timeHorizon: 'immediate' | 'short' | 'medium' | 'long'  // < 1yr / 1-3yr / 3-10yr / 10yr+
  category: 'savings' | 'retirement' | 'market' | 'real_estate' | 'business' | 'protection' | 'tax' | 'crypto' | 'alternative' | 'estate'
  isPassiveIncome: boolean
  communityAdoptionCount: number   // seeded with realistic numbers
  communityAvgScoreImpact: number  // seeded average
  disclaimer: string               // REQUIRED on every investment
}
```

### 6.3 — Investment Card Component
`src/components/investments/InvestmentCard.tsx`

```
┌─────────────────────────────────────┐
│ #1  High-Yield Savings Account  🥉  │  ← rank + tier badge
│                                     │
│ "Guaranteed return, FDIC insured,   │
│  emergency fund vehicle."           │
│                                     │
│ Match Score: ████████░░ 82%        │  ← personalized
│                                     │
│ Avg Return: 4–5.2% APY    Risk: ✅  │
│ 2,847 users tried this → +18 pts   │  ← community data
│                                     │
│ [Save]  [Learn More]  [I Did This]  │
└─────────────────────────────────────┘
```

Each card includes the required disclaimer (smaller text at bottom).

### 6.4 — Match Score Calculator
`src/utils/matchScore.ts`

Calculates 0–100 relevance score for each investment recommendation:

```typescript
function calculateMatchScore(
  investment: TierInvestment,
  profile: {
    tier: string
    existingPillars: PillarType[]
    liquidSavings: number
    monthlyIncome: number
    debtToIncome: number
    hasCrypto: boolean
    taxVehicleUtilization: number
    isBusinessOwner: boolean
  }
): number

// Factors:
//  +30 if investment's tier exactly matches user's tier
//  +20 if investment category addresses user's weakest Wealth Score dimension
//  +20 if investment would add a new income pillar type the user doesn't have
//  +15 if user has the minimum capital available
//  -20 if user already has this investment type
//  -15 if risk level is too high for user's risk score
```

### 6.5 — "I Did This" Tracking
`src/components/investments/InvestmentTracker.tsx`

When a user taps "I Did This" on an investment card:
- Modal: "When did you start? What was your Wealth Score at the time?"
- Saves to user_investments table
- Sets a reminder to check back in 30/60/90 days
- After check-back: "How is it going? Has your score improved?"
- Data feeds back to community aggregate stats (anonymized)

```typescript
// DB table
user_investments: {
  id: uuid PRIMARY KEY
  profile_id: uuid
  investment_id: string
  started_at: date
  score_at_start: number
  status: 'active' | 'paused' | 'exited'
  score_at_review: number NULLABLE
  review_date: date NULLABLE
  notes: string NULLABLE
}
```

### 6.6 — Disclaimer System
`src/components/investments/Disclaimer.tsx`

Required on every investment card and screen:

> "WealthUp provides financial education and general information, not personalized investment advice. Past performance is not indicative of future results. All investments carry risk, including loss of principal. Consult a licensed financial advisor before making investment decisions. [Find a CFP →]"

Disclaimer must be:
- Always visible (not behind a click)
- Readable font size (min 12px equivalent)
- Linked to a CFP referral CTA

---

## Acceptance Criteria

- [ ] All 50 seeded investments appear in correct tier groups
- [ ] Match Score correctly re-ranks recommendations based on user's actual profile data
- [ ] "I Did This" flow saves to DB and sets a review reminder
- [ ] Disclaimer is visible on every investment card — not hidden or collapsed
- [ ] One Tier Up preview is visible but clearly labeled as aspirational
- [ ] `npm run build` passes, zero TypeScript errors

---

## Legal Note

**This feature requires careful wording throughout.** WealthUp is an education and information platform, not a registered investment advisor (RIA). Every piece of investment content must:
1. Be framed as "what other users are doing" or "general financial education"
2. Never say "you should invest in X" — say "many users at your tier are exploring X"
3. Always have the disclaimer visible
4. Always offer a "talk to a professional" path

---

## PM Requirements (Added from PM Audit — March 2026)

> *These sections were added during the PM Plugin Audit to address gaps in user stories, success metrics, non-goals, and open questions.*

### A. Non-Goals

- **Non-Goal:** Actual trade execution or brokerage account integration. **Reason:** WealthUp is educational, not a fintech platform. Execution requires broker partnerships, regulatory compliance, and custody. If demand emerges, we recommend users export data to Fidelity/Vanguard/Schwab.
- **Non-Goal:** Real-time price data for investments. **Reason:** Real-time feeds require expensive vendor subscriptions (Bloomberg, Alpha Vantage). Seeded recommendations with quarterly updates are sufficient for education. Upgrade to live data in future monetization.
- **Non-Goal:** Algorithmic portfolio management or Robo-advisor features. **Reason:** Requires RIA registration, fiduciary duty, and legal liability. WealthUp remains education-only. Full Robo-advisor deferred to future standalone product.
- **Non-Goal:** Tax-loss harvesting automation. **Reason:** Requires account integration + tax event tracking across accounts. Deferred to Phase 8 (cloud integration + Plaid). Current phase is informational only ("consider harvesting in your [asset type]").
- **Non-Goal:** Real-time dynamic recommendations based on market moves. **Reason:** Requires daily data refresh, market monitoring, and regulatory disclaimers. Keep recommendations static per tier, updated quarterly by research team.

### B. User Stories

**Story 1:** As a Bronze-tier user with $3K in liquid savings, I want to open the Intelligence Dashboard and see 10 relevant investments for my tier so that I have a clear next step to grow my money.
- **Acceptance:** Dashboard loads and shows "Top 10 Bronze-Tier Investments" sorted by match score. User's liquid savings ($3K) are sufficient for at least 6 of the 10 recommended items. Each card shows min capital, avg return, risk level, and disclaimer.
- **Edge case:** User has $1K savings, below minimums for 7 of 10 recommendations. UI should highlight "achievable with current savings" and suggest "save $2K more to unlock" for others.

**Story 2:** As a Silver-tier user exploring dividend investing, I want to mark "I Did This" on an index fund recommendation so that the app celebrates my action and reminds me to check progress in 30 days.
- **Acceptance:** "I Did This" modal asks "When did you start? (Today / Last week / Earlier)" and "What was your Wealth Score at the time? ($X)" User selects, modal confirms "Great! We'll remind you in 30 days to check your progress." Notification set.
- **Edge case:** User marks "I Did This" but invests a tiny amount ($10 test). Should UI acknowledge this or only count "meaningful" amounts? Default: all amounts tracked, no minimum.

**Story 3:** As a Gold-tier Hustle Parent, I want to see that the recommendations in my tier are different from Bronze tier's so that I feel my progress is recognized and my next moves are more sophisticated.
- **Acceptance:** View Gold tier's top 10 (e.g., "Commercial Real Estate Syndication" appears, "High-Yield Savings" is gone). Tap "One Tier Up" to see Platinum content as preview (locked, aspirational). Gold's recommendations reflect higher risk tolerance, higher capital requirements, and more advanced vehicles.
- **Edge case:** User views two tiers in a row — UI should clearly label "Gold Tier" vs. "Platinum Preview" so they don't confuse aspirational with current.

**Story 4:** As a Young Adult earning $32K/year, I want to ask the AI Coach what my first investment step should be and get directed to a tier-appropriate recommendation so that I feel confident about my first move.
- **Acceptance:** Coach chat receives "What should I invest in?" → Coach responds "You're at the start of your journey! For your tier, I'd explore a high-yield savings account for an emergency fund first. It's recommended by users in your tier and offers peace of mind. [View recommendation]" Link directs to HYSA card in Intelligence Dashboard.
- **Edge case:** User asks "Should I buy crypto?" Coach should frame educationally ("Many users are exploring crypto; here's what you should understand before starting") with risk disclaimer and "talk to a pro" link.

**Story 5:** As a Business Owner, I want to compare two investment options (S-Corp contribution vs. Solo 401k) and save the comparison so that I can review later with my CPA.
- **Acceptance:** Investment card has "Compare" button. User selects two cards. Comparison view shows side-by-side: Avg Return, Risk, Min Capital, Tax advantages, Community adoption. "Save comparison" button exports as PDF or saves to user's notes.
- **Edge case:** Comparison of S-Corp (not a traditional investment, more entity strategy) vs. 401k (retirement account) — they're different categories. Comparison should still allow it but clarify "These serve different purposes; talk to a professional."

**Story 6:** As a Couple at Silver tier with 3 income pillars, I want to see 30/60/90-day check-in reminders for investments I've tracked so that I stay engaged without forgetting.
- **Acceptance:** Investment Tracker shows "You started this 31 days ago. How's it going?" with link to "30-day check-in." Check-in captures "Score now: $X" and "Notes: [optional]." Data feeds to investment card's "community_avg_score_impact" over time.
- **Edge case:** User checks in late (day 45 for 30-day investment) — should still accept the check-in and slot it into "30ish day" bucket for averaging.

### C. Success Metrics

| Metric | Definition | Baseline | Target (90 days post-launch) | Data Source |
|--------|------------|----------|-----------------------------|----|
| **Intelligence Dashboard Open Rate** | % of active users per week who visit IntelligenceDashboard | 0% | 31% | `intelligence_dashboard_opened` / weekly active users |
| **"I Did This" Click Rate** | % of investment card views that result in "I Did This" button click | 0% | 11% | `investment_tracked` / `investment_card_viewed` |
| **Investment Card View-to-Track Ratio** | Avg investments viewed per user before tracking one | 0 | 8.3 (mean) | `investment_viewed` / `investment_tracked` per user |
| **Cross-Tier Curiosity Rate** | % of users who view One Tier Up content at least once | 0% | 27% | `one_tier_up_viewed` / MAU |
| **30/60/90-Day Check-in Completion Rate** | % of investments tracked that receive ≥1 check-in within 100 days | 0% | 14% | `investment_checkin_completed` / `investment_tracked` |

### D. Open Questions

| Question | Impact if Wrong | Owner | Status |
|----------|-----------------|-------|--------|
| Should investment recommendations include suitability warnings based on user's risk profile? | Current disclaimer is generic; if risk-personalized: more relevant but adds liability. If generic: protects WealthUp but feels impersonal. Need legal review. | Legal + Product | OPEN |
| Should tier-based recommendations be dynamic (evolving with user's score) or static (fixed at signup tier)? | If dynamic: reflects current tier, but users might be confused by changing recommendations. If static: stable expectations but outdated if user climbs quickly. Current spec is static; confirm intent. | Product | OPEN |
| How do we keep 50 seeded investments current as market conditions change? | If quarterly manual update: labor-intensive. If annual: becomes stale. If never updated: recommendations age. Need process + owner. | Product + Ops | OPEN |
| Who has authority to update, remove, or add investment recommendations? | If product team only: slow iteration. If community can suggest: quality control issues. If CFP-only: slower but more credible. Current spec is seed-only; is this ongoing? | Product | OPEN |
| What happens if a recommended investment becomes illegal or delisted (e.g., regulatory change to a crypto asset)? | If left in place: misleading. If removed silently: user confusion ("where did my investment go?"). Need automated detection + user notification flow. | Eng + Legal | OPEN |
| Should "I Did This" investment tracking count only if user actually buys, or also if they research/review? | If strict (purchase only): real signal but hard to verify. If loose (research): easier but inflates adoption. Current spec implies purchase; clarify. | Product | OPEN |

### E. Competitive Framing

Empower shows investment allocation across your accounts, but offers zero educational guidance on what to invest in. Wealthfront and Betterment are full Robo-advisors with trade execution, but they cost 0.25% in AUM fees and require $500K+ for meaningful portfolios. YNAB and Monarch Money have no investment guidance — they focus on budgeting and don't educate on wealth-building vehicles.

WealthUp's Investment Intelligence is uniquely positioned: it's not a Robo-advisor (no execution, no fees), but it's far more personalized than generic financial blogs. By tier-matching recommendations and tracking real community adoption and score impact, WealthUp turns investment education into a social, validated learning experience. No competitor offers "see what your tier is actually doing" + "track your result against the community average." This creates a feedback loop that Empower/YNAB lack and that Robo-advisors can't match because they're algorithmic-only. The result is investable intelligence, not just information.
