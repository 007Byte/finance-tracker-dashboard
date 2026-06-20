# WealthUp — Data Plugin Audit Report
**Date:** 2026-03-06
**Auditor:** All 7 Data Plugins (data-exploration, data-validation, statistical-analysis, data-visualization, interactive-dashboard-builder, sql-queries, data-context-extractor)
**Scope:** Full codebase — financial data layer, chart components, database schema, scoring engine, dashboard architecture
**Status:** Report only. No code changes made.

---

## Executive Summary

| Plugin | Findings | Critical | High | Medium | Low |
|--------|----------|----------|------|--------|-----|
| data-exploration | 14 | 1 | 4 | 6 | 3 |
| data-validation | 9 | 0 | 4 | 3 | 2 |
| statistical-analysis | 8 | 0 | 3 | 4 | 1 |
| data-visualization | 11 | 0 | 3 | 5 | 3 |
| interactive-dashboard-builder | 9 | 0 | 2 | 5 | 2 |
| sql-queries | 12 | 0 | 5 | 5 | 2 |
| data-context-extractor | 6 | 0 | 1 | 3 | 2 |
| **TOTAL** | **69** | **1** | **22** | **31** | **15** |

---

## Plugin 1: data-exploration — Dataset Structure & Quality Audit

### Schema Overview (19 tables audited)

| Table | Grain | PK | Key Issues |
|-------|-------|----|------------|
| households | 1 per family unit | UUID | wealth_score duplicated from profiles |
| profiles | 1 per member | UUID | wealth_score duplicated from households |
| transactions | 1 per transaction | UUID | category has no CHECK constraint |
| accounts | 1 per financial account | UUID | no multi-currency exchange rate |
| pillars | 1 per income stream | UUID | no deactivation/end-date column |
| goals | 1 per financial goal | UUID | no milestone/checkpoint table |
| tax_vehicles | 1 per vehicle per year | UUID | no year uniqueness constraint per profile+type |
| community_strategies | 1 per strategy | UUID | avg_score_improvement nullable, no validation |
| xp_events | 1 per XP action | UUID | event_type is free-text, no CHECK constraint |
| badges | 1 per badge per profile | UUID | only earned state, no progress column |

### DE-1 🔴 CRITICAL — Duplicate Primary Key in Transaction Dataset
**File:** `src/components/Transactions.tsx`, lines 83 and 36
**Finding:** Two distinct transactions both have `id: 36` (Monthly Rent Jul 2024 and Jan 2025). This is a PK collision. If transactions were synced to the DB, the second upsert would overwrite the first.
```
{ id: 36, date: '2024-07-05' }   ← collision
{ id: 36, date: '2025-01-05' }   ← collision
```
**Impact:** Silent data loss on DB sync. Row 1 (July 2024 rent) would be overwritten by row 2.
**Fix:** Renumber sequential IDs; switch to UUID generation on creation.

### DE-2 🔴 HIGH — $0 Income Months in Dashboard.tsx Cash Flow Chart Not Fixed
**File:** `src/components/Dashboard.tsx`, lines 28–46
**Finding:** The `data` array in Dashboard.tsx (distinct from `monthly2025` in AnnualFinancialOverview) still contains months with `income: 0` for Jan, Feb, Apr, May, Jun, Jul, Sep 2025. The prior Finance Audit session fixed AnnualFinancialOverview.tsx but Dashboard.tsx was not updated.
```
{ name: 'Jan 2025', income: 0, expenses: 3054.60 }  ← incorrect
{ name: 'Feb 2025', income: 0, expenses: 2557.65 }  ← incorrect
```
**Impact:** The main Dashboard cash flow chart shows 7 months of zero income creating false recession appearance. The area chart looks dramatically wrong to users.
**Fix:** Populate recurring monthly income (VA Pay = $3,831.50/mo, Annuity = $255.17/mo estimated) for the missing months.

### DE-3 🔴 HIGH — Future Months Shown as Historical Data in Dashboard
**File:** `src/components/Dashboard.tsx`, lines 41–46
**Finding:** The `data` array extends to Jun 2026 with projected income values ($8,600, $9,100, $9,800) presented identically to historical data. The chart renders these as confirmed actuals with no visual differentiation.
```
{ name: 'Apr 2026', income: 8600.00, expenses: 5421.90 }  ← FUTURE projection
{ name: 'May 2026', income: 9100.00, expenses: 5687.45 }  ← FUTURE projection
```
**Impact:** Users (and investors reviewing the app) cannot distinguish historical actuals from forecasts. Misleading financial presentation.
**Fix:** Add a `isForecast: boolean` flag per row; render forecast months with dashed lines and a "Projected" legend entry.

### DE-4 🔴 HIGH — No Category Constraint on Transactions Table
**File:** `supabase/migrations/001_initial_schema.sql`, line 108
**Finding:** `transactions.category TEXT NOT NULL` has no CHECK constraint. The application uses 15+ category values but nothing enforces consistency at the DB level.
```sql
category TEXT NOT NULL  -- no CHECK constraint
```
**Impact:** Different spellings ("Dining Out" vs "dining_out" vs "Food & Dining") will create phantom categories in any category-based query. Aggregate reports will silently under-count.
**Fix:** Add `CHECK (category IN ('Income', 'Housing', 'Groceries', 'Dining Out', ...))` or create a `categories` reference table with FK.

### DE-5 🔴 HIGH — Sparse `amountPHP` Field Without Null Handling
**File:** `src/components/Transactions.tsx`, Transaction interface
**Finding:** `amountPHP?: number` is optional. Income transactions have no PHP value (undefined). The UI renders `PhilippinePeso` icon but `amountPHP` is undefined for ~40% of rows with no graceful fallback.
**Impact:** Users toggling the PHP view see blank/undefined values for income rows. Confusing UX.
**Fix:** Add `amountPHP: null` explicitly with `N/A` display for rows where FX conversion doesn't apply.

### DE-6 🟡 MEDIUM — Inconsistent Date Formats Across Components
**File:** Multiple
**Finding:** Three different date formats in use simultaneously:
- `Transactions.tsx`: `'YYYY-MM-DD'` ISO format (`'2025-03-01'`)
- `Dashboard.tsx` recentTransactions: `'Mon D YYYY'` format (`'Jan 1 2026'`)
- `Dashboard.tsx` data array: `'Mon YYYY'` format (`'Jan 2025'`)

**Impact:** Any code that parses dates from multiple sources will break. Client-side filtering by date range across components is impossible without separate parsers.
**Fix:** Standardize all date strings to ISO 8601 (`YYYY-MM-DD`). Use a shared `formatDisplayDate()` utility for rendering.

### DE-7 🟡 MEDIUM — No Score History Table in Database Schema
**File:** `supabase/migrations/001_initial_schema.sql`
**Finding:** `mockData.ts` contains 37+ months of `scoreHistory` entries (Jan 2023 – Mar 2026) but there is no `score_history` or `wealth_score_history` table in any migration. Score history cannot be persisted.
**Impact:** Score trend visualization (ScoreHistory component) is forever stuck on mock data. Real users cannot see their score trajectory.
**Fix:** Add `score_history` table: `(id UUID, profile_id UUID, score REAL, tier TEXT, calculated_at TIMESTAMPTZ, inputs JSONB)`.

### DE-8 🟡 MEDIUM — No Soft Delete on Key Tables
**File:** `supabase/migrations/001_initial_schema.sql`
**Finding:** No `deleted_at`, `is_deleted`, or `archived_at` columns on `pillars`, `accounts`, `goals`, or `transactions`. All deletes are hard deletes.
**Impact:** Deleting a pillar destroys the historical score context for that income stream. Cannot reconstruct "what was the user's score when they had 4 pillars vs 3."
**Fix:** Add `deleted_at TIMESTAMPTZ DEFAULT NULL` to pillars, accounts, goals tables. Filter `WHERE deleted_at IS NULL` in all queries.

### DE-9 🟡 MEDIUM — Tax Vehicles Have No Year Uniqueness Constraint
**File:** `supabase/migrations/001_initial_schema.sql`, lines 137–150
**Finding:** A user could insert two 401k records for the same year with different contribution amounts. No uniqueness constraint prevents `(profile_id, type, year)` duplicates.
**Impact:** Tax utilization calculation sums all YTD contributions — duplicates would double-count and produce inflated utilization ratios.
**Fix:** Add `UNIQUE(profile_id, type, year)` constraint to `tax_vehicles`.

### DE-10 🟡 MEDIUM — XP Event Type is Free-Text String
**File:** `supabase/migrations/001_initial_schema.sql`, line 178
**Finding:** `xp_events.event_type TEXT NOT NULL` has no CHECK constraint. The gamification system uses ~12 known event types but nothing enforces this.
**Impact:** Typos in event types ("connect_acount" vs "connect_account") silently create orphaned event categories, breaking XP analytics and leaderboards.
**Fix:** Add `CHECK (event_type IN ('connect_account', 'add_pillar', 'hit_savings_goal', ...))`.

### DE-11 🟡 MEDIUM — Market Data Has No Timestamp / Staleness Indicator
**File:** `src/components/WealthManagement.tsx`, lines 45–57
**Finding:** `marketMovers` array contains stock prices (TSLA $185.20, AAPL $178.45, etc.) with no `lastUpdated` or `asOf` field. UI renders prices as current with no staleness warning.
**Impact:** Users may make financial decisions based on outdated prices. The prices appear to be from late 2023/early 2024 based on the values.
**Fix:** Add `asOf: string` field to each MarketMover; display "Prices as of [date] — delayed" disclaimer.

### DE-12 🟢 LOW — `communityAdoptionCount` Uses Underscore in Numbers
**File:** `packages/shared/src/config/tierInvestments.ts`, line 53
**Finding:** `communityAdoptionCount: 8_421` uses numeric separators. While valid TypeScript/modern JS, older tooling may not handle these.
**Impact:** Minor tooling compatibility risk.
**Fix:** Use explicit integers (`8421`) or add a lint rule confirming target compatibility.

### DE-13 🟢 LOW — Missing `created_at` on `tax_vehicles` Table
**File:** `supabase/migrations/001_initial_schema.sql`
**Finding:** Unlike every other table, `tax_vehicles` has no `created_at` timestamp. Audit trails are incomplete.
**Fix:** Add `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`.

### DE-14 🟢 LOW — Performance Data in WealthManagement Has No Year Label
**File:** `src/components/WealthManagement.tsx`, lines 9–21
**Finding:** `performanceData` uses `month: 'Jan'` through `month: 'Dec'` with no year. The X-axis shows month abbreviations only.
**Impact:** Users cannot determine if the chart is 2025, 2024, or a trailing 12-month window.
**Fix:** Add year to month labels (`'Jan 2025'`) or add a subtitle/annotation.

---

## Plugin 2: data-validation — Pre-Delivery QA Checklist

### DV-1 🔴 HIGH — Dashboard KPI "Avg Monthly Income" Is Hardcoded and Wrong
**File:** `src/components/Dashboard.tsx`, line 158
**Finding:** KPI displays `$8,259` for "Avg Monthly Income" but this is a hardcoded literal. Cross-validation against the chart data:
- Income months: Mar $13,871 + Aug $10,496 + Oct $8,155 + Nov $8,155 + Dec $8,463 = $49,140
- Divide by 12 months = **$4,095** actual average (including zero months)
- Divide by 6 non-zero months = **$8,190** (non-zero month average)

The displayed `$8,259` matches neither formula. It's a manually typed approximation, not computed.
**Impact:** KPI is misleading. Any change to underlying data will not update the KPI.
**Fix:** Compute `avgMonthlyIncome = data.reduce((s, d) => s + d.income, 0) / data.filter(d => d.income > 0).length` (or divide by total months depending on desired semantics). Document which denominator is used.

### DV-2 🔴 HIGH — Dashboard KPI "Avg Monthly Expenses" Doesn't Match Chart Data
**File:** `src/components/Dashboard.tsx`, line 172
**Finding:** KPI displays `$2,958` for "Avg Monthly Expenses." Cross-validation:
- Actual 2025 expenses from the `data` array: 3054 + 2558 + 6605 + 450 + 225 + 225 + 547 + 398 + 3514 + 7350 + 5944 + 5173 = **$36,043**
- Divide by 12 = **$3,004** average
- If using only active expense months: still doesn't equal $2,958

The displayed value is inconsistent with the chart data.
**Impact:** Expense KPI and income KPI are both hardcoded approximations that will diverge from chart data.
**Fix:** Compute all KPIs dynamically from the shared `data` array.

### DV-3 🔴 HIGH — Sankey Leaf Nodes Don't Exhaust Parent Group Totals
**File:** `src/components/Analytics.tsx`, lines 63–81
**Finding:** Cross-validation of Sankey flow values:
- `lifestyle` group receives **$11,411** from income
- `lifestyle` → children: `transport $3,760` + `wellness $2,310` = **$6,070**
- **Unaccounted: $5,341** — Electronics ($780), Subscriptions ($890), Personal Care ($650), Fun/Vacation ($2,140) have no leaf node from lifestyle
- `living` group receives **$13,260** from income
- `living` → children: `housing $8,420` + `utilities $3,420` = **$11,840**
- **Unaccounted: $1,420**

**Impact:** Sankey diagram visually shows flows "disappearing" at the group level. Users correctly see $11,411 flowing into Lifestyle but only $6,070 flowing out to subcategories — implying $5,341 vanishes. D3-sankey handles this gracefully (it doesn't draw the missing outflows) but the node will appear unexpectedly sized.
**Fix:** Either add leaf nodes for all subcategories or split the group-level totals to only show what drills down.

### DV-4 🔴 HIGH — Savings Rate KPI Is Hardcoded ("27.8%")
**File:** `src/components/Dashboard.tsx`, line 187
**Finding:** The savings rate KPI value `"27.8%"` is a string literal. While the AnnualFinancialOverview was fixed to compute this dynamically, Dashboard.tsx still hardcodes it.
```tsx
<div className="text-2xl xl:text-3xl font-bold ...">27.8%</div>  // hardcoded
```
**Impact:** If underlying data changes, Dashboard KPI won't update. Two screens may show different savings rates.
**Fix:** Compute from `data` array: `(totalIncome - totalExpenses) / totalIncome * 100`.

### DV-5 🟡 MEDIUM — Category Spending Total Doesn't Reconcile to Expenses
**File:** `src/components/Dashboard.tsx`, line 49–60
**Finding:** `categoryData` sum: 8420 + 5830 + 4990 + 3760 + 3420 + 2310 + 2140 + 890 + 780 + 650 = **$33,190**. But 2025 total expenses from data array = ~$36,043. The **$2,853 gap** is unexplained. Either there are expense categories not represented in `categoryData`, or the two datasets are independently sourced.
**Impact:** The "Spending by Category" chart doesn't represent 100% of spending. Users are seeing a partial breakdown with no indication of what's missing.
**Fix:** Either add an "Other" category for the unallocated $2,853, or reconcile both datasets.

### DV-6 🟡 MEDIUM — KPI Change Percentages Are Hardcoded (+12.5%, +8.2%, etc.)
**File:** `src/components/Dashboard.tsx`, lines 138–201
**Finding:** All 5 KPI cards show period-over-period change badges (`+12.5%`, `+8.2%`, `-2.4%`, `+4.1%`, `+2.1%`) that are hardcoded string literals, not computed from data.
**Impact:** These percentages will never change regardless of underlying data. When Plaid is connected, the badges will be incorrect.
**Fix:** Compute each change % by comparing current period to prior period from the data array.

### DV-7 🟡 MEDIUM — Holdings Gain/Loss % Doesn't Cross-Validate to Gain/Loss $
**File:** `src/components/WealthManagement.tsx`, lines 62–83
**Finding:** Manual cross-validation of holdings:
- AAPL: `gain_loss: 1422.50`, `cost_basis: 7500.00` → 1422.50/7500 = **18.97%** ✅
- TSLA: `gain_loss: -796.00`, `cost_basis: 4500.00` → -796/4500 = **-17.69%** ✅
- VOO: `gain_loss: 4350.00`, `cost_basis: 38500.00` → 4350/38500 = **11.30%** ✅
- BTC: `gain_loss: 6500.00`, `cost_basis: 22000.00` → 6500/22000 = **29.55%** ✅

All pass cross-validation. The gain/loss figures are internally consistent. ✅

### DV-8 🟢 LOW — Budget Total Isn't Validated Against Savings Rate
**File:** `src/components/Budgets.tsx`
**Finding:** The Budgets screen shows planned spending but never validates total budgeted amount against the income/savings plan. A user could budget $10,000/month in expenses on $8,000 income without any warning.
**Fix:** Add a budget health indicator showing planned savings rate = `(income - total budgeted expenses) / income`.

### DV-9 🟢 LOW — Transaction Timestamp Includes No Timezone
**File:** `src/components/Transactions.tsx`
**Finding:** Transaction `date` field uses ISO date strings (`'2025-03-01'`) without timezone. When displayed to a user in the Philippines (UTC+8), a transaction that occurred at 11pm UTC on March 1 would display as March 2 in Manila time.
**Fix:** Use `TIMESTAMPTZ` in the DB; store and display in user's configured timezone.

---

## Plugin 3: statistical-analysis — Algorithm & Formula Review

### SA-1 🔴 HIGH — Monthly Debt Payment Estimation Has Systematic Bias
**File:** `packages/shared/src/hooks/useWealthScore.ts`, line 60
**Finding:** The hook estimates `monthlyDebtPayments = totalDebt * 0.012` (1.2%/month flat). Cross-validation against real-world payment rates:
- Mortgage (30yr, 7%): ~7.98% annual payment rate = 0.665%/month
- Auto loan (5yr, 6%): ~23.3% annual payment rate = 1.94%/month
- Student loan (10yr, 5%): ~12.7% annual = 1.06%/month
- Credit card (minimum): ~2.5-3.5%/month

The flat 1.2% **overestimates mortgage payments** (by ~80%) and **underestimates credit card minimums** (by ~50%). A user with $300K mortgage gets DTI inflated 80%, pushing them into a worse score tier than they deserve.
**Impact:** Systematic bias in DTI sub-score. Mortgage holders score worse than reality; credit card holders score better than reality.
**Fix:** Add `debtType: 'mortgage' | 'auto' | 'student' | 'credit_card' | 'personal'` to accounts schema. Use type-appropriate payment estimation: `mortgage * 0.006 + credit_card * 0.03 + auto * 0.02 + student * 0.01`.

### SA-2 🔴 HIGH — Investment Concentration Risk Axis Structurally Constrained (Never 1 or 5)
**File:** `packages/shared/src/utils/wealthScore.ts`, lines 309–311
**Finding:** The `investmentConcentration` risk axis computation:
```typescript
inputs.monthlyInvestments / Math.max(inputs.monthlyIncome, 1) < 0.02 ? 4 :
inputs.hasPassiveIncome ? 2 : 3;
```
This can only produce values {2, 3, 4}. It can never reach 1 (fully diversified) or 5 (critical). Compare to all other risk axes which span the full 1-5 range.
**Impact:** Overall risk rating is structurally skewed. A truly elite investor with 25%+ investment rate AND passive income still only gets risk level 2 for this axis. The Risk Panel understates investment risk for concentrated single-asset portfolios.
**Fix:** Expand the formula to use actual asset diversification data: `distinctAssetClasses > 4 ? 1 : distinctAssetClasses > 2 ? 2 : hasPassive ? 3 : monthlyInvestRate < 0.02 ? 4 : 5`.

### SA-3 🔴 HIGH — Income Score Can Never Reach 100 (Structural Ceiling)
**File:** `packages/shared/src/utils/wealthScore.ts`, lines 126–139
**Finding:** `calcIncomeScore` formula:
- `pillarBase = min(pillars, 5) * 16` → max = **80 pts** (with 5 pillars)
- `passiveBonus = min(passiveRatio * 50, 20)` → requires 40% passive for max bonus

Maximum achievable score = 80 + 20 = 100 BUT this requires SIMULTANEOUSLY having 5 pillars AND 40%+ passive income. With 4 pillars + 50% passive = 64 + 20 = 84. With 3 pillars + 100% passive = 48 + 20 = 68.

The score is effectively capped at ~84 for most realistic users with 3-4 pillars. The formula is underdisclosed to users: the Income Pillar gauge shows "n/5 pillars" implying 5 pillars = max score, but that's actually 80/100.
**Impact:** Users can never achieve 100% income score even with perfect income diversification unless they have exactly 5+ pillars AND 40%+ passive. The 20-pt passive bonus is extremely hard to obtain.
**Fix:** Document the formula clearly in the UI ("Score = pillar base + passive bonus"). Consider lowering the passive income threshold or using a 5-pillar + any-passive = 100 rule.

### SA-4 🟡 MEDIUM — Emergency Fund Edge Case Returns Arbitrary 50
**File:** `packages/shared/src/utils/wealthScore.ts`, line 165
**Finding:**
```typescript
if (inputs.monthlyExpenses <= 0) return inputs.liquidSavings > 0 ? 100 : 50;
```
A user with $0 monthly expenses (retired, or expenses not yet entered) AND liquid savings gets 100. A user with $0 expenses AND $0 savings gets 50. The 50 is arbitrary — why not 0? This edge case assigns a 50 out of 100 to a user who might genuinely have no savings.
**Fix:** Return `0` when both expenses and savings are 0 (incomplete data). Return `100` when expenses are 0 but savings exist. Add a data-completeness check before scoring.

### SA-5 🟡 MEDIUM — No Confidence Range on Wealth Score
**File:** `packages/shared/src/utils/wealthScore.ts`
**Finding:** The score is returned as a single integer (e.g., 728) but is computed from estimated inputs (`monthlyDebtPayments` estimated, `monthlyExpenses` passed in from external calculation). The score has an implicit margin of error.
**Impact:** Presenting "728" implies false precision. A range "715–740" would be more statistically appropriate and less gameable.
**Fix:** Return `scoreMin` and `scoreMax` alongside `total`, computed from ±10% variance on estimated inputs.

### SA-6 🟡 MEDIUM — No Moving Average on Score History
**File:** Score history components
**Finding:** Score history charts plot raw monthly scores without a moving average. Financial scores exhibit short-term noise (one bad month of spending can spike DTI). A 3-month trailing average would smooth noise and better represent wealth trajectory.
**Impact:** A user who had one unusual expense month sees a large dip in their score history that may be discouraging and statistically unrepresentative.
**Fix:** Compute `ma3 = (score[t] + score[t-1] + score[t-2]) / 3` and render as a secondary line in score history charts.

### SA-7 🟡 MEDIUM — Tax Score Is Linearly Proportional (Not Progressive)
**File:** `packages/shared/src/utils/wealthScore.ts`, line 215–217
**Finding:** `calcTaxScore = Math.round(taxVehicleUtilization * 100)`. This is perfectly linear: 50% utilization = 50 score, 90% = 90 score. But the value of marginal tax contributions is NOT linear — maxing out a 401k ($23,500) saves far more than the first $5,000 contribution at most income levels due to bracket effects.
**Impact:** Users get equal score credit for each contribution dollar regardless of bracket. High-income users (who benefit more from maxing) aren't incentivized disproportionately.
**Fix:** Consider a concave scoring curve: `min(100, utilization * 100 + 10 * sqrt(utilization * 100))` that front-loads rewards for early contributions but gives extra credit for maxing out.

### SA-8 🟢 LOW — Tier Boundary Effects Not Communicated
**File:** `packages/shared/src/utils/wealthScore.ts`, lines 98–108
**Finding:** Tier boundaries are sharp (549 = Silver "Investor", 550 = Gold "Wealth Creator"). A 1-point difference triggers tier change with substantially different UI treatment (different color, emoji, label, investment recommendations). This creates gameable cliffs.
**Impact:** Users may take financially suboptimal actions (e.g., borrowing to invest) just to cross a tier boundary.
**Fix:** Add a "buffer zone" concept: tier upgrades require staying above the boundary for 2+ consecutive months. Display projected tier if the user maintained current trajectory for 30 days.

---

## Plugin 4: data-visualization — Chart Design & Accessibility Audit

### VIZ-1 🔴 HIGH — Red/Green Color Scheme Fails Colorblind Accessibility (WCAG 1.4.1)
**File:** `src/components/Dashboard.tsx` and across all chart components
**Finding:** Income is encoded as green (#10b981), expenses as red (#ef4444), losses as red, gains as green throughout the app. This is the exact color pair that 8% of males are unable to distinguish (deuteranopia/protanopia).
**Impact:** Colorblind users cannot distinguish income from expense in the area chart, gain from loss in holdings, or budget status (over/under) in Budgets.
**Fix:** Add a secondary encoding: dashed vs solid lines for income/expense in charts; `+`/`-` prefix always visible (not just in tooltip); add hatching or opacity differences. Use blue/amber as the primary accessible pair (blue = income, amber = expense) as the app already uses these contextually elsewhere.

### VIZ-2 🔴 HIGH — Dashboard.tsx Area Chart Shows $0 Income Visually (Critical Misrepresentation)
**File:** `src/components/Dashboard.tsx`
**Finding:** (Related to DE-2) The area chart renders months with `income: 0` as a flat line at zero. This visually communicates "no income was earned" rather than "data was not recorded." For Jan, Feb, Apr–Jul, Sep 2025, the chart plunges to $0, creating a false picture of financial collapse.
**Impact:** Severely misleading financial chart. First impression for any demo user is disastrous.
**Fix:** Fix the underlying data (see DE-2) OR at minimum show a dashed interpolation between known data points to indicate data gaps.

### VIZ-3 🔴 HIGH — Budgets.tsx PieChart Has Too Many Segments (8+ groups)
**File:** `src/components/Budgets.tsx`
**Finding:** A `PieChart` is used to show spending distribution across budget groups. The chart has 8 distinct segments (Housing, Utilities, Food, Transportation, Health, Entertainment, Education, Savings). Per visualization best practices, pie charts should not be used with more than 6 segments, and never when exact proportions matter.
**Impact:** Users cannot meaningfully compare segment sizes. The middle-sized segments are particularly difficult to interpret.
**Fix:** Replace with a sorted horizontal bar chart (`BarChart` with `layout="vertical"`), same as the Dashboard spending chart. This is the more readable choice for 8+ categories.

### VIZ-4 🟡 MEDIUM — WealthManagement Performance Chart Y-axis Has No Year Labels
**File:** `src/components/WealthManagement.tsx`
**Finding:** X-axis uses short month names ('Jan' through 'Dec') without year context. (Related to DE-14)
**Fix:** Use `'Jan 2025'` format or add a chart title/subtitle with the year range.

### VIZ-5 🟡 MEDIUM — Analytics Sankey Dark Mode SVG Text May Not Render Correctly
**File:** `src/components/Analytics.tsx`, lines 347–364
**Finding:** Node labels use Tailwind's `dark:fill-slate-300` CSS class:
```tsx
className="text-xs font-medium fill-slate-700 dark:fill-slate-300 pointer-events-none"
```
Tailwind `dark:` variants applied to SVG `<text>` elements via `className` do not reliably work in all browser/Tailwind configurations. SVG `fill` is a presentation attribute, not a CSS property in some rendering contexts.
**Fix:** Use `style={{ fill: 'var(--text-primary)' }}` with a CSS variable defined in the theme, or use explicit `fill` values controlled by a `isDark ? '#CBD5E1' : '#334155'` inline conditional.

### VIZ-6 🟡 MEDIUM — Income Node Label in Sankey Is Positioned Incorrectly
**File:** `src/components/Analytics.tsx`, lines 347–352
**Finding:** The label positioning logic places all `income_source` category nodes with left-anchor text, and all other nodes with right-anchor text. However, the `income` (total) node has `category: 'income_total'` which is NOT `'income_source'`, so it gets right-anchored — but it's positioned in the left-center of the chart. The "Income" total label will overlap with outgoing links.
**Fix:** Change logic to: `isIncome || isTotal ? x - 8 (left anchor) : x + width + 8 (right anchor)`.

### VIZ-7 🟡 MEDIUM — Bar Charts Don't Show Data Labels (Force Hover for Values)
**File:** `src/components/Dashboard.tsx`, category bar chart
**Finding:** The spending category horizontal bar chart hides the X-axis (`hide` on XAxis) and provides values only via tooltip hover. Per visualization best practice, bar values should be directly labeled on or adjacent to each bar, especially for finance apps where exact amounts matter.
**Fix:** Add `<LabelList dataKey="value" position="right" formatter={(v) => '$' + v.toLocaleString()} />` to the Bar component.

### VIZ-8 🟡 MEDIUM — No Empty States for Chart Components
**File:** Multiple chart components
**Finding:** No chart component has an empty state design. For a new user with no holdings, no transactions, no pillars:
- WealthManagement performance chart renders empty container
- Dashboard category chart renders empty
- Score history renders no data

**Fix:** Add conditional rendering: `if (data.length === 0) return <EmptyChartState message="..." />` to each chart wrapper.

### VIZ-9 🟡 MEDIUM — Allocation Color Map Uses Tailwind Classes (Not Hex)
**File:** `src/components/WealthManagement.tsx`, lines 86–92
**Finding:**
```typescript
const assetClassColorMap: Record<string, string> = {
  Stocks: 'bg-cyan-400',    // Tailwind class, not hex
  Bonds: 'bg-blue-500',
  ETFs: 'bg-indigo-500',
```
These are Tailwind CSS class strings, not hex colors. They cannot be used in `style` attributes, SVG `fill`, or chart series colors. The color bars in the allocation list use `style={{ width: `${item.percentage}%` }}` but the color comes from the className — meaning the progress bar background color and the legend color are entirely disconnected from any chart series.
**Fix:** Convert to hex values: `Stocks: '#22d3ee'`, `Bonds: '#3b82f6'`, etc. Use these in both `className` resolution and as inline fill for charts.

### VIZ-10 🟢 LOW — Charts Lack "Data as of" Footer
**File:** All dashboard screens
**Finding:** Per interactive-dashboard-builder best practice, every financial dashboard should have a "Data as of [date]" indicator. No screen has this.
**Fix:** Add a footer to each chart card: `<p className="text-xs text-slate-400 mt-2">Data as of {new Date().toLocaleDateString()}</p>`

### VIZ-11 🟢 LOW — Recharts Tooltips Are Not Keyboard-Accessible
**File:** All components using Recharts
**Finding:** Recharts tooltips are mouse-hover triggered only. Tab key navigation does not trigger chart data display. Screen readers cannot access chart values.
**Fix:** Add `aria-label` attributes describing chart content. Provide a companion data table (collapsed by default, expandable) with the same data as the chart. Reference WCAG 1.3.1 (Info and Relationships).

---

## Plugin 5: interactive-dashboard-builder — Dashboard Architecture Audit

### IDB-1 🔴 HIGH — No Cross-Screen Data Context (Each Screen Is Isolated)
**File:** All dashboard components
**Finding:** Dashboard, Transactions, Budgets, WealthManagement, Analytics each maintain completely independent hardcoded data with no shared state. Selecting "Last 6 Months" on the Dashboard has no effect on Transactions, Budgets, or Analytics. Category names don't map between screens.
**Impact:** Users get inconsistent numbers across screens. The Overview shows $2,958 avg monthly expenses; Budgets shows different figures for the same categories. No global filter controls any screen.
**Fix:** Create a `DashboardContext` (or use the existing data access layer in `lib/api.ts`) that provides a shared `dateRange`, `activeProfile`, and `currency` state consumed by all screens.

### IDB-2 🔴 HIGH — No Drill-Down from Summary to Detail
**File:** `src/components/Dashboard.tsx`
**Finding:** The spending category bar chart shows "Housing: $8,420" but clicking it does nothing. Users cannot navigate to Transactions filtered by Housing. There is no drill-down link anywhere in the dashboard.
**Impact:** Users have no way to investigate why a category is high without manually filtering the Transactions screen.
**Fix:** Add `onClick` handlers to category bars and KPI cards that navigate to Transactions with appropriate filters pre-applied (e.g., `?category=Housing&year=2025`).

### IDB-3 🟡 MEDIUM — Sankey Has No Time Period Filter
**File:** `src/components/Analytics.tsx`
**Finding:** The Sankey diagram shows 2025 annual totals only. There is no way to view Q1 2025, trailing 12 months, or 2024 data. The `isEditing` mode only allows adding/removing custom flows, not changing the time period.
**Fix:** Add a year/period selector that recalculates Sankey flow values from the transaction dataset for the selected period.

### IDB-4 🟡 MEDIUM — No Budget vs Actuals Trend Chart
**File:** `src/components/Budgets.tsx`
**Finding:** Budgets shows a monthly snapshot (budgeted vs spent per category for the current month only). There is no multi-month trend showing "in which months did I overspend on Dining Out?" — a key question for financial coaching.
**Fix:** Add a secondary section: "Budget History" with a small multiples chart (one per category) showing budgeted vs spent for the trailing 6 months.

### IDB-5 🟡 MEDIUM — No Data Export on Non-Dashboard Screens
**File:** Multiple components
**Finding:** Only Dashboard.tsx has CSV export. WealthManagement (holdings export), Budgets (budget summary export), Analytics (Sankey data export), Goals (goals status export) all lack export functionality.
**Fix:** Add a consistent export button pattern to all data screens.

### IDB-6 🟡 MEDIUM — No URL-Based Filter State Persistence
**File:** `src/components/Transactions.tsx`
**Finding:** Transaction filters (search, category, date range) reset on navigation. There is no URL parameter persistence (`?search=rent&category=Housing`) — deep linking and browser back button are broken.
**Fix:** Sync filter state to URL query params using `useSearchParams` (React Router or similar).

### IDB-7 🟡 MEDIUM — KPI Cards Have No Period Context Label
**File:** `src/components/Dashboard.tsx`
**Finding:** KPI "2025 Net Savings" shows `$13,646` but the timeframe dropdown (Last 6M / This Year / All Time) affects only the chart, not the KPIs. When user selects "Last 6M," KPIs still show 2025 full-year figures.
**Fix:** Update KPI labels and values reactively when the timeframe filter changes.

### IDB-8 🟢 LOW — Holdings Table Is Not Sortable
**File:** `src/components/WealthManagement.tsx`
**Finding:** The holdings list is rendered in a fixed order (stocks → ETFs → bonds → crypto → REIT). Users cannot sort by gain/loss, value, or return %. Per interactive-dashboard-builder skill, data tables should support click-to-sort on all key columns.
**Fix:** Add column header click handlers with sort state: `sortBy: 'value' | 'gain_loss_pct' | 'symbol'`, toggling ascending/descending.

### IDB-9 🟢 LOW — No "Last Updated" Timestamp on Dashboard Sections
**File:** All dashboard screens
**Finding:** Per interactive-dashboard-builder best practice: every dashboard should have a footer with "Data as of [date]." No screen has this.
**Fix:** (See VIZ-10 — same fix applies here.)

---

## Plugin 6: sql-queries — Database Schema & Query Quality Audit

### SQL-1 🔴 HIGH — No Full-Text Search Index on transactions.description
**File:** `supabase/migrations/001_initial_schema.sql`
**Finding:** Users search transactions by description in the Transactions screen. The underlying query pattern is `WHERE description ILIKE '%search_term%'`. There is no GIN index for text search.
```sql
-- Missing:
CREATE INDEX idx_transactions_description_fts ON transactions USING GIN (to_tsvector('english', description));
```
**Impact:** Full-table scan on every search. With 10K+ transactions per user, this becomes unacceptably slow.
**Fix:** Add GIN tsvector index. Switch from ILIKE to `to_tsvector @@ to_tsquery` pattern in API queries.

### SQL-2 🔴 HIGH — Wealth Score Stored Redundantly in Two Tables
**File:** `supabase/migrations/001_initial_schema.sql`, lines 32 and 49
**Finding:** `households.wealth_score REAL DEFAULT 0` AND `profiles.wealth_score REAL DEFAULT 0` both exist. These must be kept in sync on every score update. There is no trigger or constraint enforcing this.
**Impact:** A sync failure leaves households showing stale score while profiles show current, or vice versa. The score is a derived value that should not be stored twice.
**Fix:** Remove `households.wealth_score`. Household score = `AVG(profile.wealth_score) WHERE household_id = X`. Compute via view or function, not denormalized storage.

### SQL-3 🔴 HIGH — No Score History Table
**File:** `supabase/migrations/001_initial_schema.sql`
**Finding:** (Related to DE-7) There is no `score_history` table. This means the score trend chart, which is a core product feature, has no persistence mechanism. The mock data has 37+ months of history that cannot be replicated for real users.
```sql
-- Missing table:
CREATE TABLE score_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  score REAL NOT NULL,
  tier TEXT NOT NULL,
  inputs JSONB,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_score_history_profile ON score_history(profile_id, calculated_at DESC);
```
**Impact:** Product feature (score trend) cannot work for real users. Must be remediated before launch.

### SQL-4 🔴 HIGH — Missing Composite Index for Category Analytics Query
**File:** `supabase/migrations/001_initial_schema.sql`, lines 113–115
**Finding:** The existing index `idx_transactions_profile` covers `(profile_id, date DESC)` which supports time-series queries. But category analytics (`GROUP BY category WHERE profile_id = ? AND date BETWEEN ?`) needs a separate composite index.
```sql
-- Missing:
CREATE INDEX idx_transactions_category_analytics ON transactions(profile_id, category, date DESC);
```
**Impact:** Category spending aggregations (used in Dashboard, Budgets, Analytics) will be slow table scans once real data grows.

### SQL-5 🔴 HIGH — No Audit Log for Financial Data Changes
**File:** `supabase/migrations/001_initial_schema.sql`
**Finding:** There is no `audit_log` table and no triggers logging changes to financially sensitive tables (`accounts`, `transactions`, `tax_vehicles`, `goals`). Financial apps require auditability.
```sql
-- Missing:
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  operation TEXT NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
  changed_by UUID,
  old_data JSONB,
  new_data JSONB,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```
**Impact:** No ability to detect unauthorized changes, reconstruct financial state at a point in time, or meet compliance audit requirements.

### SQL-6 🟡 MEDIUM — Tax Vehicles Missing Year+Type Uniqueness
**File:** `supabase/migrations/001_initial_schema.sql`
**Finding:** (Related to DE-9) A user can insert duplicate 401k records for the same year.
**Fix:** `UNIQUE(profile_id, type, year)` on `tax_vehicles`.

### SQL-7 🟡 MEDIUM — investment_id Foreign Key Is Text-Only (No Referential Integrity)
**File:** `supabase/migrations/001_initial_schema.sql`, lines 233–258
**Finding:** `user_saved_investments.investment_id TEXT` and `user_investments.investment_id TEXT` reference client-side `tierInvestments` seed IDs. There's no FK — any string value can be inserted.
```sql
investment_id TEXT NOT NULL,  -- references client-side seed, no FK
```
**Impact:** Orphaned investment records if seed IDs change. No constraint prevents "starter-99" (nonexistent tier investment) from being saved.
**Fix:** Create a `tier_investments` table seeded from `tierInvestments.ts` data, then add FK: `REFERENCES tier_investments(id)`.

### SQL-8 🟡 MEDIUM — Missing created_at on tax_vehicles
**File:** `supabase/migrations/001_initial_schema.sql`
**Finding:** (Related to DE-13) `tax_vehicles` has no timestamp. Cannot determine when vehicles were added or modified.
**Fix:** Add `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`.

### SQL-9 🟡 MEDIUM — accounts.currency Has No Validation
**File:** `supabase/migrations/001_initial_schema.sql`, line 90
**Finding:** `currency TEXT NOT NULL DEFAULT 'USD'` — no CHECK constraint. Any 3-letter string can be stored. Also, the schema has no exchange rate or conversion mechanism.
**Fix:** Add `CHECK (currency IN ('USD', 'PHP', 'EUR', 'GBP', 'JPY', 'SGD'))`. Add `exchange_rate_to_usd REAL` or a separate `exchange_rates` table for multi-currency net worth computation.

### SQL-10 🟡 MEDIUM — Functional Index on community_strategies Won't Auto-Update
**File:** `supabase/migrations/001_initial_schema.sql`, line 287
**Finding:**
```sql
CREATE INDEX idx_strategies_trending ON community_strategies((upvotes + adoption_count) DESC)
```
Postgres functional indexes on computed expressions do update automatically when the underlying columns change — this is actually correct behavior. However, the index expression must be used EXACTLY in queries for the optimizer to pick it up:
```sql
ORDER BY (upvotes + adoption_count) DESC  -- uses index
ORDER BY upvotes + adoption_count DESC    -- may not use index (parentheses required)
```
**Impact:** Trending queries that omit parentheses will fall back to table scan.
**Fix:** Document this in a comment on the index and ensure all trending queries use `ORDER BY (upvotes + adoption_count) DESC`.

### SQL-11 🟢 LOW — Missing Index for Pillar Queries by Type
**File:** `supabase/migrations/001_initial_schema.sql`
**Finding:** `idx_pillars_profile` covers `profile_id` only. Queries filtering by pillar type (e.g., "all passive income pillars") will scan all pillars for the profile.
**Fix:** Add `CREATE INDEX idx_pillars_profile_type ON pillars(profile_id, type)` and `CREATE INDEX idx_pillars_passive ON pillars(profile_id) WHERE is_passive = true`.

### SQL-12 🟢 LOW — referrals.referee_email Is Nullable and Unindexed
**File:** `supabase/migrations/001_initial_schema.sql`, line 222
**Finding:** `referee_email TEXT` is nullable with no index. Looking up referrals by email (`WHERE referee_email = ?`) will be a full scan.
**Fix:** Add partial index: `CREATE INDEX idx_referrals_email ON referrals(referee_email) WHERE referee_email IS NOT NULL`.

---

## Plugin 7: data-context-extractor — Data Dictionary & Entity Documentation

### DCE-1 🔴 HIGH — No Data Dictionary or Schema Documentation
**File:** Project-wide
**Finding:** There is no `docs/data/` directory or schema documentation. New developers joining the team have no reference for entity definitions, metric formulas, common query patterns, or known gotchas. The only documentation is in code comments scattered across files.
**Impact:** High onboarding friction. Analysts building reports (once Supabase is connected) will make errors without documented entity semantics.
**Fix:** Create `docs/data/DATA_DICTIONARY.md` (see template below in this report).

### DCE-2 🟡 MEDIUM — "Score" Term Is Ambiguous Across the Codebase
**File:** Multiple
**Finding:** The word "score" refers to:
1. `wealthScore` (0–850 composite, per profile)
2. `sub-scores` within wealthScore (0–100 per pillar: income, savings, etc.)
3. `matchScore` (investment match percentage in `matchScore.ts`)
4. `communityAvgScoreImpact` (expected Wealth Score improvement from a strategy)
5. `score_at_start`/`score_at_review` in user_investments (Wealth Score snapshots)

**Impact:** Without disambiguation, queries and reports conflate score types. "Avg score improvement" could mean match score or wealth score depending on context.
**Fix:** Establish naming convention: always prefix with domain: `wealthScore`, `matchScore`, `improvementScore`. Update DB column names accordingly.

### DCE-3 🟡 MEDIUM — Monthly Debt Payments: No DB Column, Estimated in Hook
**File:** `packages/shared/src/hooks/useWealthScore.ts`, line 60
**Finding:** `monthlyDebtPayments` is not stored anywhere in the database. It is estimated on-the-fly as `totalDebt * 0.012`. This is the most significant data gap in the entire score model — a critical score input has no real data source.
**Impact:** Any analyst looking at DTI data will be confused — there's no column to query. All DTI analysis is based on a flat-rate estimate, not actuals.
**Fix:** Add `monthly_payment REAL DEFAULT NULL` column to `accounts WHERE is_asset = false`. Surface in the account add/edit flow. Use actual value when available, fall back to estimate when NULL.

### DCE-4 🟡 MEDIUM — Two Tier Systems With Different Key Formats Coexist
**File:** Multiple
**Finding:**
- `wealthScore.ts` uses color-key tiers: `'red' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond'` (ScoreTier)
- `communitySeeds.ts` and `tierInvestments.ts` use label-key tiers: `'starter' | 'builder' | 'investor' | 'gold' | 'platinum' | 'diamond'`
- These two systems overlap at 'gold', 'platinum', 'diamond' but diverge at the low end ('red'/'bronze' vs 'starter'/'builder')

**Impact:** Any code joining score tier to community/investment tier must include a mapping table. Missing documentation on this mapping causes bugs.
**Fix:** Create a `TIER_MAPPING` constant that explicitly maps ScoreTier to WealthTier and vice versa. Document both systems in the data dictionary.

### DCE-5 🟢 LOW — WealthCoins Formula Undocumented Outside CLAUDE.md
**File:** CLAUDE.md (only documentation)
**Finding:** `WealthCoins = XP / 10` is documented only in CLAUDE.md. It's not in any code comment, type definition, or data dictionary. The `wealth_coins` column in DB stores the coin balance but has no comment explaining the formula.
**Fix:** Add SQL column comment: `COMMENT ON COLUMN profiles.wealth_coins IS '1 WealthCoin per 10 XP earned. Spendable in Avatar Marketplace.'`

### DCE-6 🟢 LOW — No Glossary for User-Facing Financial Terms
**File:** Project-wide
**Finding:** The app uses terms like "Wealth Score," "Income Pillars," "Emergency Fund Score," "Tax Efficiency," "DTI" that are not defined anywhere accessible to non-finance users. The AI Coach can answer these but there's no in-app glossary.
**Fix:** Create `src/data/glossary.ts` with `{ term: string, definition: string, learnMoreUrl: string }[]` and surface via an "?" tooltip pattern in the UI.

---

## Prioritized Implementation Punch-List

### 🔴 Critical / Launch Blockers
| ID | Finding | File(s) | Effort |
|----|---------|---------|--------|
| DE-1 | Duplicate transaction ID (id: 36) — PK collision | Transactions.tsx | XS |
| SQL-3 | No score_history table — core feature has no persistence | migrations | S |

### 🔴 High Priority (Before Beta)
| ID | Finding | File(s) | Effort |
|----|---------|---------|--------|
| DE-2 | $0 income months in Dashboard.tsx cash flow chart | Dashboard.tsx | XS |
| DE-3 | Future months shown as historical data | Dashboard.tsx | S |
| DE-4 | No category CHECK constraint on transactions table | migrations | XS |
| SA-1 | Debt payment estimation has systematic type bias | useWealthScore.ts | M |
| SA-2 | Investment concentration risk axis constrained to 2-4 | wealthScore.ts | S |
| SA-3 | Income score ceiling is ~84, not 100, for most users | wealthScore.ts + UI | S |
| DV-1 | Avg Monthly Income KPI is hardcoded and wrong | Dashboard.tsx | XS |
| DV-2 | Avg Monthly Expenses KPI is hardcoded and wrong | Dashboard.tsx | XS |
| DV-3 | Sankey leaf nodes don't exhaust parent totals | Analytics.tsx | S |
| DV-4 | Savings rate KPI is hardcoded ("27.8%") | Dashboard.tsx | XS |
| VIZ-1 | Red/green color scheme fails colorblind WCAG | All charts | M |
| VIZ-2 | Area chart shows $0 income months (same as DE-2) | Dashboard.tsx | (linked to DE-2) |
| VIZ-3 | PieChart with 8+ categories in Budgets | Budgets.tsx | S |
| IDB-1 | No cross-screen data context (isolated components) | All screens | L |
| IDB-2 | No drill-down from summary to transaction detail | Dashboard.tsx | M |
| SQL-1 | No FTS index on transactions.description | migrations | XS |
| SQL-2 | Wealth score stored redundantly in two tables | migrations | S |
| SQL-4 | Missing composite index for category analytics | migrations | XS |
| SQL-5 | No audit log for financial data changes | migrations | M |
| DCE-1 | No data dictionary/schema documentation | docs/data/ | M |
| DCE-3 | monthlyDebtPayments not stored in DB (estimated only) | accounts schema | M |

### 🟡 Medium Priority (Before GA)
| ID | Finding | File(s) | Effort |
|----|---------|---------|--------|
| DE-5 | Sparse amountPHP without null handling | Transactions.tsx | S |
| DE-6 | Inconsistent date formats across components | All | S |
| DE-7 | No score history table (same as SQL-3) | — | (linked) |
| DE-8 | No soft delete on key tables | migrations | S |
| DE-9 | Tax vehicle no year uniqueness constraint | migrations | XS |
| DE-10 | XP event_type free-text (no constraint) | migrations | XS |
| DE-11 | Market data has no staleness indicator | WealthManagement.tsx | XS |
| SA-4 | Emergency fund edge case returns arbitrary 50 | wealthScore.ts | XS |
| SA-5 | No confidence range on Wealth Score | wealthScore.ts | M |
| SA-6 | No moving average on score history | ScoreHistory components | S |
| SA-7 | Tax score is linear (not progressive) | wealthScore.ts | S |
| DV-5 | Category spending total doesn't reconcile to expenses | Dashboard.tsx | S |
| DV-6 | KPI change percentages are hardcoded | Dashboard.tsx | S |
| VIZ-4 | Performance chart has no year labels | WealthManagement.tsx | XS |
| VIZ-5 | Sankey dark mode SVG text may not render | Analytics.tsx | XS |
| VIZ-6 | Sankey income node label positioned incorrectly | Analytics.tsx | XS |
| VIZ-7 | Bar charts don't show data labels directly | Dashboard.tsx | XS |
| VIZ-8 | No empty states for chart components | All charts | S |
| VIZ-9 | Allocation color map uses Tailwind classes not hex | WealthManagement.tsx | XS |
| IDB-3 | Sankey has no time period filter | Analytics.tsx | M |
| IDB-4 | No budget vs actuals trend chart | Budgets.tsx | M |
| IDB-5 | No data export on non-Dashboard screens | Multiple | S |
| IDB-6 | No URL-based filter state persistence | Transactions.tsx | M |
| IDB-7 | KPI cards don't respond to timeframe filter | Dashboard.tsx | S |
| SQL-6 | Tax vehicles missing year+type uniqueness | migrations | XS |
| SQL-7 | investment_id has no referential integrity | migrations | M |
| SQL-8 | missing created_at on tax_vehicles | migrations | XS |
| SQL-9 | accounts.currency has no validation | migrations | XS |
| SQL-10 | Functional index parentheses documentation | migrations | XS |
| DCE-2 | "Score" term is ambiguous across codebase | Multiple | S |
| DCE-4 | Two tier systems with different key formats | Multiple | S |

### 🟢 Low Priority (Polish / Pre-Scale)
| ID | Finding | Effort |
|----|---------|--------|
| DE-12 | Numeric separator in communityAdoptionCount | XS |
| DE-13 | Missing created_at on tax_vehicles | XS |
| DE-14 | Performance data has no year label | XS |
| DV-7 | Holdings gain/loss % cross-validates correctly ✅ | — |
| DV-8 | Budget total not validated against savings rate | S |
| DV-9 | Transaction date has no timezone | M |
| SA-8 | Tier boundary effects not communicated | S |
| VIZ-10 | Charts lack "Data as of" footer | XS |
| VIZ-11 | Recharts tooltips not keyboard-accessible | M |
| IDB-8 | Holdings table not sortable | S |
| IDB-9 | No "Last Updated" timestamp | XS |
| SQL-11 | Missing index for pillar queries by type | XS |
| SQL-12 | referrals.referee_email unindexed | XS |
| DCE-5 | WealthCoins formula undocumented in schema | XS |
| DCE-6 | No in-app glossary for financial terms | M |

---

## Appendix A: Proposed Data Dictionary Skeleton

> To be created at `docs/data/DATA_DICTIONARY.md`

### Core Entity: Profile
- **Definition**: A single person within a household. One household has 1–9 profiles.
- **Primary Table**: `profiles`
- **PK**: `profiles.id UUID`
- **Key Relationships**: household (1:many), pillars (1:many), accounts (1:many), goals (1:many)
- **Standard Filter**: `WHERE deleted_at IS NULL` (post-soft-delete implementation)
- **Gotcha**: Junior profiles (`profile_type = 'child'` or `is_under_13 = true`) cannot access community features — always filter these out in community queries.

### Key Metric: Wealth Score
- **Definition**: Composite 0–850 score reflecting household financial health
- **Formula**: `income×0.25 + savings×0.20 + emergency×0.15 + debt×0.15 + investment×0.15 + tax×0.10` (each sub-score 0–100, multiplied by 8.5)
- **Source**: Computed client-side in `packages/shared/src/utils/wealthScore.ts`
- **Persistence**: `profiles.wealth_score` (denormalized snapshot); full history in `score_history` (proposed)
- **Gotcha**: `monthlyDebtPayments` is ESTIMATED (totalDebt × 0.012), not sourced from actual payment data. All DTI values are approximate.

### Key Metric: Tax Utilization
- **Definition**: Fraction of annual tax-advantaged contribution limits being used
- **Formula**: `SUM(ytd_contribution) / SUM(annual_contribution_limit)` across all `tax_vehicles` for current year
- **Range**: 0.0 (no contributions) to 1.0 (all limits maxed)
- **Gotcha**: Must filter `WHERE year = CURRENT_YEAR` — otherwise includes prior year stale data.

### Entity Disambiguation: ScoreTier vs WealthTier
| Score Range | ScoreTier (wealthScore.ts) | WealthTier (community/investment) |
|-------------|---------------------------|-----------------------------------|
| 0–199 | `'red'` | `'starter'` |
| 200–399 | `'bronze'` | `'builder'` |
| 400–549 | `'silver'` | `'investor'` |
| 550–699 | `'gold'` | `'gold'` |
| 700–799 | `'platinum'` | `'platinum'` |
| 800–850 | `'diamond'` | `'diamond'` |

### Standard Query Boilerplate
```sql
-- Safe user data query pattern (always include these guards):
SELECT t.*
FROM transactions t
JOIN accounts a ON t.account_id = a.id
WHERE t.profile_id = $profile_id
  AND t.date >= $start_date
  AND t.date <= $end_date
  -- AND a.deleted_at IS NULL   -- post-soft-delete
ORDER BY t.date DESC;

-- Category spending aggregate:
SELECT category, SUM(ABS(amount)) as total_spent
FROM transactions
WHERE profile_id = $profile_id
  AND amount < 0   -- expenses only
  AND date BETWEEN $start AND $end
GROUP BY category
ORDER BY total_spent DESC;

-- Tax utilization for current year:
SELECT
  CASE WHEN SUM(annual_contribution_limit) > 0
    THEN SUM(ytd_contribution)::REAL / SUM(annual_contribution_limit)
    ELSE 0 END AS utilization_ratio
FROM tax_vehicles
WHERE profile_id = $profile_id
  AND year = EXTRACT(YEAR FROM CURRENT_DATE);
```

---

*Report generated by 7 Data Plugins — data-exploration, data-validation, statistical-analysis, data-visualization, interactive-dashboard-builder, sql-queries, data-context-extractor*
*Do not implement without reviewing each finding for current build state.*
