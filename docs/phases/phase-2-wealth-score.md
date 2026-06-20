# Phase 2 — Wealth Score Engine

**Status:** ❌ NOT STARTED
**Priority:** CRITICAL — This is the platform's core differentiator and first "wow" moment
**Estimated time:** Weeks 4–7
**Depends on:** Phase 0 (DB), Phase 1 (Profiles)

---

## Objective

Build the Wealth Score calculation engine and its full UI — the score card, breakdown panel, history chart, and family score. This is the feature that makes a user say "I need this app."

---

## The Score Formula

```
Wealth Score (0–850) =
  incomeScore      × 0.25   → measures income pillar diversity
  savingsScore     × 0.20   → savings rate = (income - expenses) / income
  emergencyScore   × 0.15   → months of expenses covered by liquid savings
  debtScore        × 0.15   → debt-to-income ratio (lower = better)
  investmentScore  × 0.15   → % of income going to investments
  taxScore         × 0.10   → % of available tax vehicle room being used

Each sub-score is 0–100 before weighting.
Final score rounds to nearest integer, capped at 850.
```

## Tier Thresholds

| Score | Tier | Color | Emoji |
|---|---|---|---|
| 0–199 | Red / Starter | #DC2626 | 🔴 |
| 200–399 | Bronze / Builder | #D97706 | 🥉 |
| 400–549 | Silver / Investor | #64748B | 🥈 |
| 550–699 | Gold / Wealth Creator | #B45309 | 🥇 |
| 700–799 | Platinum / Elite | #7C3AED | 💎 |
| 800–850 | Diamond / Legacy | #0F172A | 👑 |

---

## Components to Build

### 2.1 — Score Calculator (Pure Logic)
`src/utils/wealthScore.ts`

```typescript
interface ScoreInputs {
  monthlyIncome: number
  monthlyExpenses: number
  liquidSavings: number        // emergency fund + HYSA
  totalDebt: number
  monthlyDebtPayments: number
  monthlyInvestments: number
  incomePillarCount: number
  hasPassiveIncome: boolean
  passiveIncomeAmount: number
  taxVehicleUtilization: number  // 0–1, % of available room being used
}

interface ScoreResult {
  total: number
  tier: 'red' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond'
  tierLabel: string
  tierColor: string
  breakdown: {
    income: { score: number; weighted: number; label: string; tip: string }
    savings: { score: number; weighted: number; label: string; tip: string }
    emergency: { score: number; weighted: number; label: string; tip: string }
    debt: { score: number; weighted: number; label: string; tip: string }
    investment: { score: number; weighted: number; label: string; tip: string }
    tax: { score: number; weighted: number; label: string; tip: string }
  }
  topTip: string    // single most impactful improvement
  pointsToNextTier: number
}

export function calculateWealthScore(inputs: ScoreInputs): ScoreResult
```

**This function must be pure — no side effects, fully unit-testable.**

### 2.2 — Score Card Component
`src/components/wealthscore/ScoreCard.tsx`

- Large animated score dial (0–850 arc, like a speedometer)
- Score number with tier color
- Tier badge with emoji and label
- "X points to next tier" progress bar
- Animated count-up on first display
- Score trend: up/down arrow with points change since last week
- Share button (placeholder for Phase 7)

### 2.3 — Score Breakdown Panel
`src/components/wealthscore/ScoreBreakdown.tsx`

- Six category cards, each showing:
  - Category name and icon
  - Sub-score bar (colored progress bar)
  - Weighted contribution to total
  - Single improvement tip
- "What would improve my score most?" CTA
- Expandable details per category

### 2.4 — Income Pillar Visualization
`src/components/wealthscore/IncomePillars.tsx`

- Animated vertical bar chart where each bar = one income pillar
- Bar height = monthly income amount from that source
- Bar color by pillar type (employment = blue, rental = teal, dividends = emerald, etc.)
- Total pillar count badge
- Passive vs. active income split indicator
- "Freedom Number" display: passive income / monthly expenses × 100 = freedom %
- "Add Pillar" button that opens AddPillarModal

### 2.5 — Add Pillar Modal
`src/components/wealthscore/AddPillarModal.tsx`

Fields:
- Pillar type (dropdown with all 10 types)
- Name / description
- Monthly amount
- Is it passive? (toggle)
- Start date

On save: immediately recalculates and animates the score change.

### 2.6 — Score History Chart
`src/components/wealthscore/ScoreHistory.tsx`

- Line chart (using Recharts AreaChart)
- X-axis: months
- Y-axis: Wealth Score
- Tier bands drawn as background fills (red zone, bronze zone, etc.)
- Hover tooltip: date, score, major event that week
- "You crossed into Bronze tier on March 15" milestone annotations

### 2.7 — Family Wealth Score
`src/components/wealthscore/FamilyScore.tsx`

- Combined household score = weighted average of all adult profile scores
- Mini score cards for each household member side by side
- "Household is pulling toward Gold" — direction indicator
- Family score history chart
- "Strongest pillar in your household" — surfaces the household's best category

### 2.8 — Risk Assessment Panel
`src/components/wealthscore/RiskPanel.tsx`

- Risk radar chart (D3 or Recharts RadarChart) with 5 axes:
  - Income Concentration Risk
  - Debt Burden Risk
  - Liquidity Risk
  - Crypto Concentration Risk
  - Investment Concentration Risk
- Each axis scored 1–5 (1 = low risk, 5 = high risk)
- Overall Risk Rating: Low / Medium / High / Critical
- Top 3 risk reduction actions

---

## Data Hooks

- `src/hooks/useWealthScore.ts` — calculates and caches current profile's score
- `src/hooks/useScoreHistory.ts` — returns score history data points
- `src/hooks/usePillars.ts` — CRUD for income pillars

---

## New Navigation Additions

Add "Wealth Score" as the primary nav item (replace or augment Dashboard). The Wealth Score screen should be the default landing page after login.

---

## Acceptance Criteria

- [ ] `calculateWealthScore()` is a pure function with 100% test coverage
- [ ] Score animates on first load (count-up from 0)
- [ ] Adding a pillar immediately recalculates and re-animates the score
- [ ] All 6 breakdown categories show actionable tips
- [ ] Risk panel shows correct color-coding (green = low risk, red = high risk)
- [ ] Family score is only visible to Admin role
- [ ] Score history stores data points and renders the trend chart
- [ ] Tier change triggers a celebration animation (confetti/glow)
- [ ] `npm run build` passes, zero TypeScript errors

---

## Agent Prompts for This Phase

**Architect Agent:**
> "Read CLAUDE.md and docs/phases/phase-2-wealth-score.md. Design the data flow from database → ScoreInputs → calculateWealthScore() → ScoreResult → UI components. Map out all props, context, and hook dependencies. Produce a plan document."

**Builder Agent (Score Engine):**
> "Read CLAUDE.md and phase-2-wealth-score.md. Build ONLY src/utils/wealthScore.ts — the pure calculation function described in section 2.1. Include JSDoc for every function. This function must have zero side effects."

**Test Writer (Score Engine):**
> "Read src/utils/wealthScore.ts. Write comprehensive Vitest unit tests covering: minimum score (all zeros), maximum score (perfect inputs), each tier boundary, each sub-score calculation, edge cases (zero income, 100% debt, etc.). Aim for 100% branch coverage."

**Builder Agent (Score UI):**
> "Read CLAUDE.md, phase-2-wealth-score.md, and src/utils/wealthScore.ts. Build ScoreCard.tsx and ScoreBreakdown.tsx. Use the useWealthScore hook (create a mock version if the hook isn't built yet). Follow all UI standards including dark mode and mobile responsiveness."

**Builder Agent (Pillars):**
> "Read CLAUDE.md and phase-2-wealth-score.md. Build IncomePillars.tsx, AddPillarModal.tsx, and the usePillars hook. When a pillar is added/removed/updated, the score must recalculate and the ScoreCard must re-render with an animation."

---

## PM Requirements (Added from PM Audit — March 2026)

> *These sections were added during the PM Plugin Audit to address gaps in user stories, success metrics, non-goals, and open questions.*

### A. Non-Goals

- **Non-Goal:** Automatic data pulling from external sources (banks, brokerages) in this phase. **Reason:** Phase 2 establishes manual wealth score calculation. Phase 4+ (data import) will integrate Plaid for bank data.
- **Non-Goal:** Employer 401(k) match calculations or automatic employer data ingestion. **Reason:** Requires external payroll integration; out of scope for Phase 2. Users manually enter their income and contributions.
- **Non-Goal:** Business income inclusion in the formula. **Reason:** Business income is complex (P&L, net self-employment income); Phase 2 focuses on personal income. Business Owner household type gets separate handling in Phase 3+.
- **Non-Goal:** Benchmarking against national/regional averages. **Reason:** Phase 2 is self-improvement focused, not comparative. Leaderboards and benchmarking come in Phase 5 (Community Hub).

### B. User Stories

**Story 1:** As a **first-time user (First-Gen Builder, 26–32)**, I want to calculate my first Wealth Score and see a clear path to improvement so that I understand where I stand and what actions matter most.
- **Acceptance:** On entering Wealth Score screen for first time, user sees "Calculate Your Score" CTA. After filling in basic inputs (income, expenses, savings balance), ScoreCard animates from 0 to their calculated score (e.g., 285/Brown/Builder). ScoreBreakdown shows the 6 categories with tips.
- **Edge case:** User has no investment accounts yet. The Investment sub-score shows 0 with a contextual tip: "Start investing even $100/month to boost this score."

**Story 2:** As a **user building toward the next tier**, I want to understand which pillar improvements would move my score the most so that I can prioritize my financial decisions.
- **Acceptance:** ScoreBreakdown shows "Points to Next Tier" (e.g., "25 points to Gold"). Clicking "What improves my score most?" reveals ranked actions: (1) Add rental income pillar (+45 pts), (2) Reduce debt by $5k (+15 pts), (3) Max out HSA (+10 pts). Each action shows the estimated score impact.
- **Edge case:** User is already at Diamond (max score 850). Instead of "next tier," message says "You've reached the highest tier!" with options to explore wealth-building milestones beyond score.

**Story 3:** As a **user with high savings rate but zero investments**, I want to receive a contextual coaching tip so that I understand the value of investing and see a next step.
- **Acceptance:** Wealth Score is 650+ (Gold tier) but Investment sub-score is 20/100 (low). ScoreBreakdown shows a coaching card: "You're an excellent saver. Next level: invest to grow your wealth faster. Try a Roth IRA." This tip is specific to their profile.
- **Edge case:** User is 65+ with no investment income (retired, intentionally risk-averse). Tip adjusts: "You've built strong savings. Consider a conservative allocation (e.g., 30% stocks, 70% bonds)."

**Story 4:** As a **user adding a new income pillar**, I want to watch my Wealth Score update in real-time with an animation so that I see the immediate impact of diversifying my income.
- **Acceptance:** User clicks "Add Pillar," selects "Freelance," enters $2k/month. On save, ScoreCard animates and re-renders. Score changes from 350 to 365 (+15). Confetti animation plays if user crosses a tier boundary.
- **Edge case:** User adds a passive income pillar (e.g., dividends $500/month). Income Diversification score increases; Freedom Number updates to show passive income progress toward financial freedom.

**Story 5:** As a **household admin (Couple, DINK, 32–40)**, I want to see a combined Family Wealth Score alongside individual scores so that I understand our household's overall financial health.
- **Acceptance:** Family Dashboard shows "Household Wealth Score: 605 (Gold)" as the weighted average of both partners' scores. Mini score cards for each partner appear below. Clicking one partner's card shows their individual breakdown.
- **Edge case:** One partner has a 750 (Platinum) score, the other 480 (Silver). Family score is 615 (Gold). The UI surfaces this gap with a note: "One partner is pulling ahead. Consider how to collaborate to raise the household score together."

**Story 6:** As a **user in Red tier** wanting to escape poverty, I want a simplified, hopeful message so that I don't feel defeated by a low score.
- **Acceptance:** For scores 0–199, ScoreCard shows tone: "You're at the starting line — this is where everyone begins. Three simple actions will move you to Bronze: (1) Add an income pillar, (2) Set aside $1k emergency fund, (3) Make a small investment." Each action is 1–2 sentences, actionable.
- **Edge case:** User has score 198 (about to reach Bronze). A progress bar shows "3 points to Bronze tier." Messaging shifts to "Almost there — one more pillar and you're in Bronze!"

### C. Success Metrics

| Metric | Definition | Baseline | Target (90 days post-launch) | Data Source |
|---|---|---|---|---|
| First Score Calculation Rate | % of users who calculate their first Wealth Score within first week | 0 | ≥ 75% calculate score by D7 | Analytics: wealthscore_calculated events |
| Average D30 Score Growth | Avg increase in Wealth Score from first calc to D30 | 0 | ≥ 30-point increase (e.g., 250 → 280) for active users | DB query: score history delta |
| Pillar Addition Rate | Avg number of income pillars added per user per week | 0 | ≥ 0.5 pillars/week (e.g., 1–2 new pillars per user in first month) | DB: pillar creation events |
| Score Breakdown Engagement | % of users who click "Expand Details" on ≥ 1 category in breakdown | 0 | ≥ 45% (indicates curiosity about sub-scores) | Analytics: breakdown_expanded events |
| Score Improvement Traction | % of users who improve score by ≥ 10 points within first 30 days | 0 | ≥ 50% (shows actionability of advice) | DB query: score improvement D30 |

### D. Open Questions

| Question | Impact if Wrong | Owner | Status |
|---|---|---|---|
| Should business income be included in Wealth Score for self-employed profiles? | If yes: formula becomes complex (P&L vs. net income ambiguity). If no: business owners see artificially low scores and may churn. | Product + Finance | OPEN |
| What is the scoring behavior for a user with $0 income, $0 savings, $0 investments? | If score is 0: feels harsh, discouraging. If score is "N/A": avoids comparison. If score is 100: false positive. | Product | OPEN |
| Should Wealth Score formula weights adjust by age/life stage (e.g., 25-year-old vs. 65-year-old)? | If yes: more personalized, but complex parameterization. If no: universal formula, simpler but less relevant for some life stages. | Product + Finance | OPEN |
| Can household type affect score formula weights (e.g., Single vs. Couple emphasis on emergency fund)? | If yes: adds customization, better relevance. If no: simpler formula, but may misalign with household realities. | Product | OPEN |
| How should the score handle edge cases (e.g., user with $0 income due to sabbatical)? | If include-as-is: score plummets unfairly. If pause calculation: removes motivation. If manual override: opens fraud risk. | Product | OPEN |

### E. Competitive Framing

Credit Karma dominates the "credit score as motivation" space (670–850 scale); Empower shows net worth as the primary metric; YNAB focuses on budget performance. **WealthUp's Wealth Score is unique: it's a 6-dimensional quality-of-wealth metric that rewards diversification, savings rate, debt management, and tax efficiency — not just income or net worth.**

This is critical differentiation. A high-income user with 0% investment activity, no emergency fund, and zero tax planning appears as high net worth in Empower but gets a Bronze/Silver score in WealthUp (motivation to improve). Conversely, a modest-income user with 5 income streams, 6-month emergency fund, and maxed tax vehicles gets a Gold score even at lower net worth.

Our **6-pillar formula + 6-tier system (Red/Bronze/Silver/Gold/Platinum/Diamond) is highly motivational**. Users see clear improvement pathways tied to *behaviors they control*, not just income. Combined with the Wealth Score's gamified tier progression (Red → Bronze → Silver → Gold) and integration with Family Wealth Score, this becomes the emotional core of the app — "building wealth together as a household" — which no competitor offers.
