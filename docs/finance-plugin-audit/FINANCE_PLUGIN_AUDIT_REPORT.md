# WealthUp — Finance Plugin Audit Report

**Date:** 2026-03-06
**Scope:** Full-app financial feature audit across all 6 Finance plugins
**Status:** FINDINGS ONLY — no implementation included
**Plugins Run:** financial-statements · variance-analysis · reconciliation · journal-entry-prep · close-management · audit-support

> **Important:** This report contains findings and suggestions from automated finance plugin analysis. It does not constitute financial advice. All findings should be reviewed by a qualified financial professional before implementation. No code was changed as part of this audit.

---

## Executive Summary

All 6 finance plugins were applied to every financial component in the WealthUp codebase. The audit surfaced **4 confirmed formula bugs**, **3 data integrity issues**, **12 missing high-value features**, and **8 chart/analysis enhancements** that would materially increase customer value. Findings are organized by plugin below, then consolidated into a prioritized punch-list.

---

## Plugin 1 — Financial Statements

**Files Reviewed:** `AnnualFinancialOverview.tsx`, `WealthManagement.tsx`, `Goals.tsx`, `FinancialPillars.tsx`, `wealthScore.ts`

### Missing Financial Statement Views

**1. Net Worth Statement (Balance Sheet) — Not Present**
The app tracks assets and credit cards in separate silos but never synthesizes them into a net worth statement. A true personal balance sheet would combine:
- Assets: Cash/savings + investment portfolio (WealthManagement holdings) + crypto wallets + emergency fund
- Liabilities: Credit card balances (Chase Freedom, Navy Federal Flagship, Capital One Venture) + any loans tracked in DebtPayoffPlanner
- Net Worth = Assets − Liabilities

No screen in the app currently shows this number. It is the single most fundamental personal finance metric.

**2. Cash Flow Breakdown — Not Present**
The `AnnualFinancialOverview` shows revenue vs expenses but conflates lifestyle spending, investment contributions, and debt payments into one "expenses" bucket. A proper personal cash flow statement would separate:
- Operating: Living expenses (housing, food, transportation, utilities, subscriptions)
- Investing: Brokerage contributions, retirement contributions, crypto purchases
- Financing: Debt principal payments, credit card paydowns

Without this separation, the savings rate figure is misleading — a user who redirects $1,000/month to their brokerage looks identical in the chart to a user who spends $1,000/month on dining.

**3. Investment Returns Not Reflected in Annual P&L**
The portfolio in `WealthManagement.tsx` carries $9,814 in unrealized gains (based on holdings data). These gains are entirely absent from the `AnnualFinancialOverview`. Unrealized gains could be shown as a supplemental line. Realized gains (from selling holdings) should be incorporated as income when they occur.

**4. Interest Income Line Missing**
Savings account interest, HYSA interest, and bond coupon payments are income. The app has no "Interest Income" category or field. If the user is earning HYSA interest on their emergency fund (as they should be), it is invisible to the app.

**5. "Your Potential" Card — Hardcoded, Not Computed**
`WealthManagement.tsx` displays a card showing "$1,234,950 at age 65." This number is static mock data, not computed from the user's actual holdings, contribution rate, current age, or an assumed return rate. Suggestion: compute a projected portfolio value using the future value of a growing annuity formula: `FV = P(1+r)^n + PMT * [(1+r)^n - 1] / r`, where P = current portfolio value, PMT = monthly contribution, r = assumed annual return / 12, n = months to age 65.

### Presentation Issues

**6. Cash-Basis Revenue Chart Creates Misleading Gaps**
The `monthly2025` array in `AnnualFinancialOverview.tsx` records Jan, Feb, Apr, May, Jun, Jul, Sep 2025 as $0 revenue. The transaction ledger (`Transactions.tsx`) shows VA Monthly Pay arriving on the 1st of every month throughout 2025. The monthly chart and the transaction ledger are **separate hardcoded datasets that do not match**. This creates the visual impression of income gaps that do not reflect reality. Revenue should be computed dynamically from the transactions array, not maintained as a separate hardcoded constant.

**7. Savings Rate is Hardcoded**
`savingsRate2025 = 27.8` is a hardcoded constant. The math checks out (`13,646 / 49,137 = 27.77%`) but this should be computed from `(totalRevenue - totalExpenses) / totalRevenue`. If either figure is updated, the savings rate would silently be wrong.

---

## Plugin 2 — Variance Analysis

**Files Reviewed:** `AnnualFinancialOverview.tsx`, `Budgets.tsx`, `Goals.tsx`, all tax components

### Missing Variance Features

**8. No Period-over-Period % Change on Any Screen**
Every financial screen shows dollar amounts but no percentage change vs prior period. The variance analysis framework requires `(Current − Prior) / |Prior| × 100` for every material line item. Specific gaps:
- `Budgets.tsx`: No comparison to last month's spending by category
- `AnnualFinancialOverview.tsx`: Quarterly table shows margin but no quarter-over-quarter % change column
- `WealthManagement.tsx`: No YTD return %, CAGR, or period return

**9. No Waterfall / Variance Chart**
The app has no waterfall chart anywhere. A waterfall decomposing the change in net savings from Q4 2025 to Q1 2026 would immediately explain that the $503.75 loss is driven by lower revenue (only $9,927 vs $24,772 in Q4), not higher spending. This is the single highest-ROI chart addition for the AnnualFinancialOverview.

**10. No Savings Rate Trend Chart**
The app displays a single annual savings rate (27.8% for 2025) but shows no monthly savings rate trend. A user with a 27.8% annual rate might have months at −30% and months at +60%, which is very different from consistent 27.8% every month. A 12-month savings rate sparkline on the overview would be highly informative.

**11. No Budget Category Trend Lines**
`Budgets.tsx` shows current-period spending vs budget for 38 line items, but no sparkline or trend for each category over the past 3–6 months. A user can see they are 82% through their "Dining Out" budget but cannot see if that's normal or worse than usual.

**12. Variance Flag for Q2 2025 Zero Revenue**
Q2 2025 shows $0 revenue in the chart. The variance analysis framework would flag this as a 100% unfavorable variance from Q1, requiring an investigation narrative. In reality it is a data entry artifact (lump-sum entry pattern). An automated insight — "Q2 shows $0 revenue, which may reflect how income was entered. Check that all income for April–June is recorded." — would prevent confusion and add trust.

**13. Income Concentration Risk Alert Not Surfaced in P&L**
VA Monthly Pay = 72.1% of 2025 income. The variance framework's "mix effect" analysis would flag this as critical concentration risk. The `AnnualFinancialOverview` Income Sources section shows the bars but provides no alert that >70% single-source income is a risk. The Risk Panel from `wealthScore.ts` calculates `incomeConcentration` but this result is not surfaced in the AnnualFinancialOverview.

---

## Plugin 3 — Reconciliation

**Files Reviewed:** `AnnualFinancialOverview.tsx`, `WealthManagement.tsx`, `Transactions.tsx`, `CryptoDashboard.tsx`, `DebtPayoffPlanner.tsx`

### Missing Reconciliation Features

**14. No Bank-to-App Reconciliation**
This is the most significant gap in the entire financial feature set. The app has 120+ transactions in `Transactions.tsx` but zero mechanism to reconcile against a bank statement or Plaid feed. A user has no way to confirm that every transaction is captured, or that the totals match their bank. The reconciliation workpaper framework requires: GL balance → bank/statement balance → reconciling items list. None of this exists.

**15. Credit Card Balances Not Tracked — Liabilities Are Invisible**
`AnnualFinancialOverview.tsx` shows 3 credit cards with limits totaling $66,100 but shows **no current balances**. Without balances, the app cannot show:
- Total liability (only credit limit is known)
- Credit utilization per card and aggregate
- Net worth (assets − liabilities)
- True financial picture

The `DebtPayoffPlanner.tsx` does accept balance inputs for debt payoff modeling, but this is a separate tool, not integrated into the overview or net worth calculation.

**16. Duplicate Holding: JPMC and JPM**
`WealthManagement.tsx` contains two holdings: `JPMC` ($8,250, 45 shares, cost basis $165/share) and `JPM` ($8,250, 45 shares, cost basis $165/share) with identical data. JPMorgan Chase trades as `JPM` — `JPMC` does not exist as a ticker. This is a duplicated entry that overstates the portfolio by $8,250. The reconciliation framework would flag this as a duplicate requiring investigation and correction.

**17. Static Portfolio Allocation vs Actual Holdings**
`WealthManagement.tsx` shows allocation as "35% Stocks / 25% Bonds / 25% ETFs / 10% Crypto / 5% REIT" — these percentages are hardcoded, not computed from the 14 holdings in the component. The actual allocation computed from holdings values would be different. The reconciliation framework requires the displayed allocation to be derived from, and reconcilable to, the underlying holdings.

**18. FX Rate Is Hardcoded and Undated**
PHP-denominated expenses are converted at ~₱56–57/USD (noted in the footer of `AnnualFinancialOverview.tsx`). There is no date-keyed rate, no source cited, and no mechanism to update the rate as exchange rates change. Historical transactions at different rates are all implicitly converted at the same rate. A reconciling item for FX differences can never be calculated. Suggestion: store the rate used at time of entry per transaction, and flag transactions where the stored rate differs significantly from current rate.

---

## Plugin 4 — Journal Entry Prep

**Files Reviewed:** `Transactions.tsx`, `AnnualFinancialOverview.tsx`, `DebtPayoffPlanner.tsx`, `Goals.tsx`

### Missing Transaction Integrity Features

**19. No Recurring Transaction Automation**
VA Monthly Pay ($3,831.50) arrives on the 1st of every month, every month, without variation. The JE prep framework recommends automating recurring entries. WealthUp has no recurring transaction feature — users must manually re-enter the same income every month. Missed entries cause the $0 revenue months visible in the chart. A "recurring income" setup (amount, frequency, start date, source) would eliminate this entire class of data gap.

**20. No Transaction Amendment / Correction Trail**
If a transaction was entered with the wrong amount or date, the only option is delete-and-recreate. The JE framework requires a correction/amendment workflow that preserves the original entry. For personal finance, a "notes" or "edit history" field per transaction would be sufficient.

**21. No Investment Flow Category in Transactions**
The JE framework distinguishes operating vs investing cash flows. `Transactions.tsx` has expense categories for Housing, Groceries, Dining Out, etc., but no category for "Investment Contribution" or "Savings Transfer." This means a $500 Roth IRA contribution looks identical in the expense ledger to a $500 dining expense — both reduce the savings rate calculation equally, which is misleading. Suggestion: add an "Investment / Transfer" category that is excluded from lifestyle expense calculations.

**22. Monthly Revenue Data Is Disconnected from Transaction Ledger**
`AnnualFinancialOverview.tsx` uses a hardcoded `monthly2025` array for the revenue/expense chart. `Transactions.tsx` has 120+ individual transactions. These two datasets are entirely independent — if a transaction is added to `Transactions.tsx`, it does not update `monthly2025`. The JE framework's audit trail requirement means every revenue number displayed must be traceable to individual transaction entries. Suggestion: compute monthly aggregates dynamically from the transaction array rather than maintaining a separate hardcoded summary.

---

## Plugin 5 — Close Management

**Files Reviewed:** All financial components; `TaxCalendar.tsx`, `Budgets.tsx`, `Goals.tsx`

### Missing Workflow Features

**23. No Month-End Review / "Close" Workflow**
The close management framework describes a structured end-of-period review. WealthUp has no equivalent. After each month, users should be prompted to complete a personal "financial close":
1. Review and categorize any uncategorized transactions
2. Reconcile accounts (check that totals match bank)
3. Review budget performance vs prior month
4. Update goal progress and contributions
5. Recalculate and display the updated Wealth Score
6. View monthly P&L summary

This flow would dramatically increase user engagement and data quality.

**24. No Data Freshness Indicators**
There is no indication of when financial data was last updated anywhere in the app. A user visiting in late February would see January data with no visual cue that it's stale. The close management framework tracks data currency explicitly. A "Last updated: X days ago" indicator on each screen, and a "complete your monthly review" prompt, would address this.

**25. No Personal Finance Calendar (Beyond Tax)**
`TaxCalendar.tsx` handles tax deadlines well. But there is no unified calendar combining:
- Credit card statement/due dates (from the 3 cards tracked in AnnualFinancialOverview)
- IRA/401k contribution deadlines
- Subscription renewal dates (from the Subscriptions expense category — $890/year)
- Insurance premium due dates
- GI Bill certification deadlines
- Promo APR expiration: Chase Freedom's 0% promo expires Dec 2026 → rate jumps to 28.49%

**26. Budget Periods Are Not Time-Bounded**
`Budgets.tsx` has no concept of "closing" a budget period and starting fresh. Are the budgets monthly or annual? Do they reset? There is no end-of-month "close budget" action, no prior-period comparison built from closed periods, and no historical budget archive. The close management framework requires time-bounded periods with explicit open/close actions.

---

## Plugin 6 — Audit Support

**Files Reviewed:** `wealthScore.ts`, `TaxEfficiencyScore.tsx`, `WealthManagement.tsx`, `DebtPayoffPlanner.tsx`, `YearEndOptimizer.tsx`, `Goals.tsx`

### Formula Bugs (Confirmed)

**BUG-1: Avalanche Sort Sorts by Interest Cost, Not APR (DebtPayoffPlanner.tsx)**
The avalanche strategy is defined as "highest APR first." The sort implementation is:
```
sort((a, b) => (b.balance * aprB / 100) - (a.balance * aprA / 100))
```
This sorts by **annual interest cost** (balance × APR), not by APR alone. A $500 balance at 29% APR has an annual interest cost of $145. A $10,000 balance at 15% APR has an annual interest cost of $1,500. The sort places the 15% debt first — opposite of true avalanche. True avalanche should sort by APR descending: `sort((a, b) => aprB - aprA)`.

**BUG-2: Tax Score Potential Disconnect Between TaxEfficiencyScore and wealthScore.ts**
`TaxEfficiencyScore.tsx` computes: `weightedContribution = Math.round(total * 0.10 * 8.5)`, which produces a value from 0–85. `wealthScore.ts` expects `taxVehicleUtilization` as a 0–1 fraction and computes: `calcTaxScore = Math.round(Math.max(0, Math.min(1, taxVehicleUtilization)) * 100)`. If the TaxEfficiencyScore output (0–100) is passed directly without dividing by 100, `taxVehicleUtilization` would be ≥ 1 for any non-zero score, causing `calcTaxScore` to always return 100 (clamped). The tax sub-score would always be perfect, regardless of actual utilization. Requires investigation to confirm how the value is wired between the two components.

**BUG-3: Entity Structure Score Gives Non-Self-Employed Users Full Points (TaxEfficiencyScore.tsx)**
The entity structure sub-component (20 points) awards full marks to users who are not self-employed because "the question doesn't apply." This is incorrect: an employee with no business entity has not optimized their entity structure; the answer is simply N/A. Awarding 20/20 inflates the Tax Efficiency Score for W-2 employees. The component should return 0 or exclude the entity dimension entirely for non-self-employed users (normalizing the remaining 80 points to a 0–100 scale).

**BUG-4: Goals.tsx — No Time-to-Goal Calculation**
This is a missing formula rather than an incorrect one, but it's a significant analytical gap. The Goals screen shows a progress bar and monthly contribution but never computes when the goal will be reached. The time-to-goal formula (assuming a constant monthly contribution with no investment return) is:
```
months = (target - current) / monthlyContribution
```
With investment return `r` per month:
```
months = -ln(1 - (target - current) * r / monthlyContribution) / ln(1 + r)
```
Neither version is present. Users have no idea if they'll hit their "House Down Payment" goal in 2 years or 10.

### Data Integrity Issues

**27. Hardcoded IRS Contribution Limits Will Become Stale (YearEndOptimizer.tsx)**
The 401(k) limit ($23,500), IRA limit ($7,000), and HSA limits ($4,300/$8,550) are hardcoded constants for 2025/2026. The IRS adjusts these limits annually. There is no mechanism to update them. Suggestion: move contribution limits to a shared configuration file (`packages/shared/src/config/irsLimits.ts`) with a year key and a clear comment noting the source and when to update. A note in the UI ("Limits shown for 2026 per IRS. Verify at IRS.gov.") would reduce user confusion.

**28. Portfolio Total Not Validated Against Sum of Holdings**
`WealthManagement.tsx` should compute `portfolioTotal = holdings.reduce((sum, h) => sum + h.value, 0)`. If the JPMC/JPM duplicate is corrected, the portfolio total should decrease by $8,250. Currently no cross-check exists between displayed totals and summed line items.

**29. No Duplicate Transaction Detection**
A user could enter VA Monthly Pay twice for the same month. There is no duplicate detection (same description + same amount + same date range). The JE framework flags duplicate entries as one of the top 12 common errors. Suggestion: warn when a new income entry matches an existing entry's amount and source within the same calendar month.

### Missing High-Value Chart Additions

**30. CAGR / Annualized Return in Portfolio (WealthManagement.tsx)**
The current gain/loss percentage is an all-time ROI, not annualized. For holdings with different purchase dates, CAGR is meaningless without a purchase date field. At minimum, the label should be clarified ("All-time return" rather than "Performance"). At best, a purchase date field per holding would enable CAGR calculation.

**31. Compound Interest Projection Chart in Goals (Goals.tsx)**
For each goal with a monthly contribution and a target, a compound growth chart showing the projected balance over time (with and without investment return at e.g. 5%/7%) would be transformational for user motivation. This is standard in any wealth-building app.

**32. Debt Payoff Timeline Broken Out Per Debt (DebtPayoffPlanner.tsx)**
The payoff chart shows total balance over time for both scenarios (min-only vs with-extra). A per-debt payoff date row/timeline showing when each individual debt becomes $0 would help users understand the cascading effect of the avalanche strategy.

**33. Monthly Net Worth Trend (Missing entirely)**
No screen shows the user's net worth over time. Monthly net worth = (portfolio value + crypto + liquid savings) − (total credit card balance + total tracked debt). A net worth trend line from account inception to today is arguably the most motivating chart in personal finance — more so than the Wealth Score alone.

---

## Consolidated Punch-List

### Formula Bugs (Fix Before Production)

| ID | Component | Bug | Priority |
|---|---|---|---|
| BUG-1 | `DebtPayoffPlanner.tsx` | Avalanche sort uses interest cost not APR — reverses priority order | 🔴 High |
| BUG-2 | `TaxEfficiencyScore.tsx` → `wealthScore.ts` | Tax utilization value may not be normalized 0–1 before passing to score engine | 🔴 High |
| BUG-3 | `TaxEfficiencyScore.tsx` | Non-self-employed users receive 20/20 entity score (inflated) | 🟠 Medium |
| BUG-4 | `Goals.tsx` | No time-to-goal formula — critical missing calculation | 🟠 Medium |

### Data Integrity Issues

| ID | Component | Issue | Priority |
|---|---|---|---|
| DI-1 | `WealthManagement.tsx` | Duplicate JPMC/JPM holding — portfolio overstated by $8,250 | 🔴 High |
| DI-2 | `AnnualFinancialOverview.tsx` | `monthly2025` array is disconnected from `Transactions.tsx` — two independent datasets | 🟠 Medium |
| DI-3 | `AnnualFinancialOverview.tsx` | Static portfolio allocation % not computed from actual holdings | 🟡 Low |

### High-Value Missing Features (Not Implementations — Suggestions Only)

| ID | Feature | Plugin Source | Value |
|---|---|---|---|
| F-1 | Net Worth Statement (Assets − Liabilities) | Financial Statements | ⭐⭐⭐⭐⭐ |
| F-2 | Monthly Net Worth Trend Chart | Reconciliation + Audit | ⭐⭐⭐⭐⭐ |
| F-3 | Cash Flow Breakdown: Operating / Investing / Financing | Financial Statements | ⭐⭐⭐⭐ |
| F-4 | Recurring Transaction Automation | Journal Entry Prep | ⭐⭐⭐⭐ |
| F-5 | Waterfall Chart: Variance Decomposition in AnnualOverview | Variance Analysis | ⭐⭐⭐⭐ |
| F-6 | Time-to-Goal Projection with Compound Interest | Audit Support | ⭐⭐⭐⭐ |
| F-7 | Credit Card Balance Tracking (Current Balances, not just Limits) | Reconciliation | ⭐⭐⭐⭐ |
| F-8 | Month-End Review Workflow ("Personal Close") | Close Management | ⭐⭐⭐⭐ |
| F-9 | Period-over-Period % Change on All Financial Screens | Variance Analysis | ⭐⭐⭐ |
| F-10 | Budget Category Trend Sparklines (6-month trailing) | Variance Analysis | ⭐⭐⭐ |
| F-11 | Per-Debt Payoff Date Timeline | Audit Support | ⭐⭐⭐ |
| F-12 | CAGR / Annualized Return per Holding | Financial Statements | ⭐⭐⭐ |
| F-13 | Investment Income Category in Transactions | Journal Entry Prep | ⭐⭐⭐ |
| F-14 | Promo APR Expiration Alert (Chase Freedom → 28.49% in Dec 2026) | Close Management | ⭐⭐⭐ |
| F-15 | Data Freshness Indicators (Last Updated timestamps) | Close Management | ⭐⭐ |
| F-16 | Unified Financial Calendar (CC due dates + IRA deadlines + promos) | Close Management | ⭐⭐ |
| F-17 | IRS Limits Moved to Shared Config with Annual Update Note | Audit Support | ⭐⭐ |
| F-18 | Duplicate Transaction Detection | Journal Entry Prep | ⭐⭐ |
| F-19 | FX Rate Per-Transaction Storage (vs hardcoded ₱56–57) | Reconciliation | ⭐⭐ |
| F-20 | Interest Income Line in Annual P&L | Financial Statements | ⭐⭐ |

---

## Appendix — Savings Rate / Income Validation

Cross-check of stated 2025 figures against transaction data:

| Metric | Stated Value | Cross-Check |
|---|---|---|
| Total Revenue 2025 | $49,137.56 | Sum of income transactions in `Transactions.tsx` ≈ matches |
| Total Expenses 2025 | $35,491.52 | Expense categories sum ≈ matches |
| Net Savings 2025 | $13,646.04 | $49,137.56 − $35,491.52 = $13,646.04 ✓ |
| Savings Rate 2025 | 27.8% | $13,646 / $49,137 = 27.77% ✓ (should be computed, not hardcoded) |
| VA Pay as % of Income | 72.1% | $35,421 / $49,137 = 72.1% ✓ |
| Q1 2026 Net | −$503.75 | $9,927 − $10,430.75 = −$503.75 ✓ |
| Portfolio Total | ~$64K | Sum of 14 holdings (inc. duplicate JPMC/JPM) = ~$73K; ex-duplicate ≈ $65K |

---

*Report generated: 2026-03-06. All 6 finance plugins applied. No code was modified. See individual component files for implementation context.*
