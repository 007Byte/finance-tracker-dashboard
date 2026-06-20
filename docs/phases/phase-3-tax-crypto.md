# Phase 3 — Tax Strategy Hub + Crypto & Digital Assets

**Status:** ❌ NOT STARTED
**Estimated time:** Weeks 6–10
**Depends on:** Phase 0 (DB), Phase 2 (Wealth Score — tax efficiency score feeds into it)

---

## Objective

Build the Tax Strategy Hub (tax vehicles, entity guidance, compliance tools) and the Crypto portfolio tracker (wallets, exchange data, cost basis, tax reports). Both feed into the Wealth Score's Tax Efficiency dimension.

---

## TAX STRATEGY HUB

### 3.1 — Tax Vehicle Dashboard
`src/components/tax/TaxVehicleDashboard.tsx`

Display all tax-advantaged accounts for the current profile with:
- Vehicle type badge (401k, Roth IRA, HSA, 529, etc.)
- 2025 annual contribution limit (hardcoded per type, updatable via config)
- YTD contributions (from tax_vehicles table)
- Remaining room = limit - YTD
- Progress bar: YTD / limit
- Color coding: green (on track), amber (behind), red (at limit/over)
- "Add Vehicle" button
- "Max Out" quick action button — sets YTD to limit and notes the date

**Tax Vehicle Limits Config** (`src/config/taxLimits.ts`):
```typescript
export const TAX_LIMITS_2025 = {
  '401k': 23500,
  'roth_ira': 7000,
  'traditional_ira': 7000,
  'hsa_individual': 4300,
  'hsa_family': 8550,
  '529': null,           // state-specific, user-entered
  'solo_401k': 70000,
  'sep_ira': null,       // 25% of net self-employment income
  'ugma_utma': null,     // no limit
} as const
```

### 3.2 — Tax Efficiency Score Component
`src/components/tax/TaxEfficiencyScore.tsx`

Sub-score that feeds into Wealth Score (10% weight):
```
Tax Efficiency Score (0–100) =
  (vehicles actively contributed to / vehicles available for profile type) × 40
  + (average utilization % across all vehicles) × 40
  + (has entity structure if self-employed) × 20
```

### 3.3 — Entity Type Advisor
`src/components/tax/EntityAdvisor.tsx`

Multi-step guided questionnaire:
1. Do you have self-employment income? (Y/N)
2. Annual self-employment income range ($0–$40k / $40k–$80k / $80k–$150k / $150k+)
3. Do you have employees? (Y/N)
4. Primary reason: liability protection / tax savings / both
5. Do you own rental properties? (Y/N)

**Output**: Recommendation card showing:
- Recommended structure (Sole Prop / LLC / S-Corp / C-Corp)
- Estimated annual tax savings at their income level
- Next steps checklist with links to state filing resources
- "Talk to a CPA" CTA

### 3.4 — Beneficiary Audit Tool
`src/components/tax/BeneficiaryAudit.tsx`

Checklist of all account types that require beneficiary designations:
- 401(k) / 403(b)
- IRA (Traditional / Roth)
- Life Insurance policies
- Bank accounts (POD — Payable on Death)
- Investment accounts (TOD — Transfer on Death)
- 529 plans

For each: "Is beneficiary designated?" toggle + last-reviewed date.
Alert badge if any are missing or older than 2 years.

### 3.5 — Tax Calendar
`src/components/tax/TaxCalendar.tsx`

Key tax dates displayed in a timeline format:
- January 15: Q4 estimated tax due
- January 31: W-2s / 1099s must be sent
- April 15: Tax Day (personal returns due) + Q1 estimated tax
- June 15: Q2 estimated tax due
- September 15: Q3 estimated tax due
- October 15: Extended return deadline
- December 31: Last day for tax year contributions, loss harvesting

Each event: title, date, countdown, action button.

### 3.6 — Year-End Tax Optimizer
`src/components/tax/YearEndOptimizer.tsx`

Show only in November and December. Checklist:
- Max out 401(k) contributions
- Max out IRA contributions
- Max out HSA contributions
- Review portfolio for tax-loss harvesting opportunities
- Make any final charitable contributions (for itemizers)
- Review estimated tax payments (avoid underpayment penalty)
- Consider Roth conversion if in lower tax bracket this year

---

## CRYPTO & DIGITAL ASSETS

### 3.7 — Crypto Portfolio Dashboard
`src/components/crypto/CryptoDashboard.tsx`

- Total crypto value in USD
- % of net worth in crypto (with risk warning if > 10%)
- Holdings breakdown: table with coin, quantity, current price, total value, 24h change
- Wallets list: each wallet with chain icon, address (truncated), balance
- Exchange connections list
- Chart: crypto value over time

### 3.8 — Add Wallet Modal
`src/components/crypto/AddWalletModal.tsx`

Fields:
- Chain selection (Bitcoin, Ethereum, Solana, Polygon, BNB, Avalanche, Other)
- Wallet address (public only)
- Nickname
- Manual balance input (automatic sync is Phase 4+ with API keys)

**Security note in UI:** "We only store your public wallet address. Your private key and seed phrase are never required or stored."

### 3.9 — Crypto as Income Pillar
Auto-detection hook: `src/hooks/useCryptoYield.ts`

If a wallet has staking rewards or a user manually adds yield income:
- Auto-creates or updates the `crypto_yield` income pillar
- Monthly yield amount feeds into the pillar chart
- Labeled as "Passive" income type

### 3.10 — Cost Basis Tracker
`src/components/crypto/CostBasisTracker.tsx`

Manual entry (automatic with exchange APIs in future):
- Add acquisition: date, coin, quantity, price paid, exchange/wallet
- Method selection: FIFO / LIFO / Specific ID
- Displays: cost basis, current value, unrealized gain/loss, holding period
- Short-term vs long-term gain classification (< 1 year = short, ≥ 1 year = long)

### 3.11 — Crypto Tax Report
`src/components/crypto/CryptoTaxReport.tsx`

- Summary: total realized gains (short-term), total realized gains (long-term), total losses
- Transaction table: date, coin, amount sold, proceeds, cost basis, gain/loss, term
- Export button: CSV export formatted for Form 8949
- "Send to CPA" button: generates clean PDF summary (placeholder for PDF skill)

---

## Acceptance Criteria

- [ ] Tax Vehicle Dashboard shows all vehicle types with correct 2025 limits
- [ ] Tax Efficiency Score calculates correctly and updates the Wealth Score
- [ ] Entity Advisor produces a recommendation for all input combinations
- [ ] Beneficiary Audit shows clear visual status for all account types
- [ ] Adding a crypto wallet persists to DB and appears in net worth calculation
- [ ] Cost basis tracker correctly calculates gain/loss for FIFO method
- [ ] Crypto tax report CSV exports correctly formatted data
- [ ] All crypto wallet addresses are stored as-is (no encryption needed — they're public)
- [ ] Private key is never requested anywhere in the UI
- [ ] `npm run build` passes, zero TypeScript errors

---

## Agent Prompts for This Phase

**Architect Agent:**
> "Read CLAUDE.md and docs/phases/phase-3-tax-crypto.md. Map out how the Tax Efficiency Score feeds into the Wealth Score calculator from Phase 2. Identify all props and data flows. Produce a plan document."

**Builder Agent (Tax Hub):**
> "Read CLAUDE.md and phase-3-tax-crypto.md. Build sections 3.1 through 3.4 (Tax Vehicle Dashboard, Tax Efficiency Score, Entity Advisor, Beneficiary Audit). Wire the Tax Efficiency Score into the wealthScore.ts calculator."

**Builder Agent (Crypto):**
> "Read CLAUDE.md and phase-3-tax-crypto.md. Build sections 3.7 through 3.10 (Crypto Dashboard, Add Wallet Modal, Cost Basis Tracker). Security requirement: the UI must prominently state that private keys are never required. Never add a private key input field anywhere."

**Security Reviewer:**
> "Read CLAUDE.md security rules and all files created in Phase 3. Specifically check: (1) no private key input fields exist, (2) wallet addresses stored as plain text (OK — they're public), (3) no API keys hardcoded, (4) all form inputs are sanitized."

---

## PM Requirements (Added from PM Audit — March 2026)

> *These sections were added during the PM Plugin Audit to address gaps in user stories, success metrics, non-goals, and open questions.*

### A. Non-Goals

- **Non-Goal:** Real-time cryptocurrency price feeds from exchange APIs. **Reason:** Phase 3 uses static/manual balance entry. Real-time pricing and automatic wallet sync via APIs (Alchemy, Moralis) come in Phase 4+ (data integrations).
- **Non-Goal:** Automated tax filing or e-file capability. **Reason:** Phase 3 educates users on tax vehicles and calculates gains/losses. Actual filing integration (IRS e-services) is out of scope and regulatory-heavy; deferred to Phase 6+.
- **Non-Goal:** State-level tax optimization. **Reason:** Phase 3 focuses on federal tax strategy only. State-specific deductions and credit optimization are Phase 6+ (advanced tax planning).
- **Non-Goal:** Full DeFi protocol tracking (staking, yield farming, LP tokens). **Reason:** Phase 3 covers simple wallets and coin holdings. Complex DeFi tax tracking (impermanent loss, yield calculations) deferred to Phase 5+.

### B. User Stories

**Story 1:** As a **freelancer (Hustle Parent, 35–45, self-employed)**, I want to learn whether I should form an LLC or S-Corp so that I can make an informed decision about my business structure and tax efficiency.
- **Acceptance:** User accesses Entity Advisor, answers 5-step questionnaire (self-employment income $50k/year, no employees, wants tax savings). Recommendation appears: "S-Corp (estimated tax savings: $4,200/year). Next steps: consult a CPA, file Form 2553 with IRS." Link to state filing resources provided.
- **Edge case:** User earns $25k in self-employment income with no employees. Recommendation: "Sole Proprietorship (simplest, no additional tax savings from entity formation). Revisit if income grows above $40k."

**Story 2:** As a **parent saving for college**, I want to see how much I can contribute to a 529 this year and receive a reminder when the deadline is so that I maximize my contribution.
- **Acceptance:** TaxVehicleDashboard shows 529 card with: "Annual contribution room: $18,000. Contributed YTD: $0. Remaining: $18,000." A "Max Out" button allows one-click set to $18,000. TaxCalendar displays "Dec 31: Last day for 2025 529 contributions" with countdown.
- **Edge case:** User has contributed $12,000. Card shows green progress bar (67% utilized) with message "On track" and a prompt to add $6,000 more before year-end.

**Story 3:** As a **self-employed user**, I want to know my unused HSA contribution room so that I don't accidentally overspend and incur penalties.
- **Acceptance:** TaxVehicleDashboard shows HSA card: "HSA Individual Limit: $4,300. Contributed YTD: $1,500. Remaining: $2,800." A warning appears if user has contributed >50% by mid-year ("On pace to exceed limit"). UI clarifies "Individual vs. Family: Check your plan enrollment."
- **Edge case:** User is unsure if their plan is individual or family coverage. A link opens a modal explaining the difference with estimated limits for each ($4,300 individual vs. $8,550 family).

**Story 4:** As a **crypto investor (DINK tech couple, early adopter)**, I want to add my Bitcoin wallet and see its balance reflected in my net worth so that I can track my full portfolio in one place.
- **Acceptance:** User clicks "Add Wallet" in Crypto Dashboard. Selects "Bitcoin" chain, enters wallet address, gives it nickname "Main Wallet." Manually enters balance (e.g., 0.5 BTC). Balance appears in Holdings table and is included in net worth calculation. A security note appears: "We only store your public address. Your private key is never required or stored."
- **Edge case:** User enters an invalid wallet address. Form validation returns: "Bitcoin address format incorrect. Must be 26–35 characters." User cannot proceed until corrected.

**Story 5:** As a **highly self-employed business owner**, I want to understand my Tax Efficiency Score and see what it would improve if I add more tax vehicles so that I prioritize which accounts to open.
- **Acceptance:** User is in 0% tax efficiency (employment only, no tax vehicles). TaxEfficiencyScore component shows: "Score: 0/100. Available vehicles for you: 7 (401k, Roth IRA, HSA, Solo 401k, SEP IRA, S-Corp, etc.). To reach 50: open and contribute to 3 vehicles."
- **Edge case:** User maxes out Solo 401k ($70k), Roth IRA ($7k), and HSA ($4,300). Tax Efficiency Score jumps to 78/100. Message: "Excellent vehicle utilization. You're in the top 15% for tax efficiency."

**Story 6:** As a **crypto trader (Young Adult, 24–28, active trader)**, I want to track my cost basis and automatically calculate short-term vs long-term gains so that I report taxes correctly and plan sales strategically.
- **Acceptance:** User adds acquisition: 1 BTC at $20k on May 1, 2024. Selects FIFO method. Later, adds sale: 0.5 BTC at $60k on Nov 1, 2024. Cost Basis Tracker shows: "Gain: $20k. Term: Short-term (held <1 year). Short-term gains taxed as ordinary income." CSV export lists date, coin, quantity, proceeds, cost basis, gain, holding period.
- **Edge case:** User adds two acquisitions of the same coin at different prices. Tracker shows: "Using FIFO: oldest purchase ($20k) sold first, newer purchase ($30k) remains." If user switches to LIFO, cost basis recalculates correctly.

### C. Success Metrics

| Metric | Definition | Baseline | Target (90 days post-launch) | Data Source |
|---|---|---|---|---|
| Tax Vehicle Connection Rate | % of users adding ≥ 1 tax vehicle (401k, IRA, HSA, 529, etc.) | 0 | ≥ 35% of users (higher for self-employed, lower for W2) | DB: tax_vehicles created |
| Entity Advisor Completion Rate | % of self-employed users who complete the Entity Advisor questionnaire | 0 | ≥ 25% of self-employed users (voluntary engagement) | Analytics: entity_advisor_completed |
| Tax Efficiency Score Adoption | % of users viewing their Tax Efficiency Score at least once | 0 | ≥ 40% of active users (indication of awareness) | Analytics: tax_efficiency_viewed |
| Crypto Wallet Addition Rate | % of users adding ≥ 1 crypto wallet | 0 | ≥ 8% of users (crypto adoption varies; tech-forward households higher) | DB: crypto_wallets created |
| Tax Report Export Rate | % of users exporting Crypto Tax Report (CSV) or saving for CPA | 0 | ≥ 5% of crypto users (seasonal spike in Q1 tax season) | Analytics: crypto_tax_report_exported |

### D. Open Questions

| Question | Impact if Wrong | Owner | Status |
|---|---|---|---|
| Should HSA show Individual vs. Family limit separately, or assume user knows their plan? | If show separately: added UI complexity, better clarity. If assume knowledge: simpler but users may overshoot and incur penalties. | Product + UX | OPEN |
| Should Entity Advisor require users to "consult a CPA" before final recommendation, or is self-service sufficient? | If require consult: slows user adoption, adds friction. If self-service: faster adoption but risk of incorrect decisions. | Legal + Product | OPEN |
| Should crypto wallets support real-time balance sync (requires API key entry)? | If yes: convenience + accuracy, but user must share API keys (security risk). If no: manual entry only, simpler but user burden. | Engineering + Security | OPEN |
| Who updates IRS contribution limits annually (2025→2026)? Manual or automated? | If manual: requires annual code update (error-prone). If automated: requires external data source integration (added complexity). | Engineering | OPEN |
| Should the app detect and warn when user has BOTH employer 401k AND Solo 401k (contribution limit sharing)? | If yes: prevents overspending, complex logic. If no: user responsibility, simpler but potential audit risk. | Product + Tax | OPEN |
| For cost basis tracking, should we auto-calculate using current market price, or manual entry only? | If auto-calculate: requires price API (additional third-party dependency). If manual: user must know current price (friction). | Engineering | OPEN |

### E. Competitive Framing

YNAB has zero tax tools; Empower offers basic tax projections; Monarch Money skips taxes entirely. **WealthUp's Tax Strategy Hub is the only wealth platform combining tax education (vehicles, entity advisor), compliance tracking (beneficiary audit, calendar), and crypto tax reporting in one interface.**

This is significant because:

1. **Entity Advisor is unique.** No competitor offers structure guidance. Solo entrepreneurs use generic online tools (lawyerly, expensive) or consultant services (costly). WealthUp gives them a fast, affordable recommendation based on their income and goals.

2. **Beneficiary Audit is a gap-filler.** Every financial institution has beneficiary forms scattered across accounts. Nobody consolidates this. Families often don't realize they've named ex-spouses or deceased relatives as beneficiaries. WealthUp's checklist surfaces this risk in one place.

3. **Crypto Tax Reporting is non-negotiable in 2026.** With Form 8949 (capital gains) and new crypto reporting requirements, self-traders need clean cost basis tracking. Competitors either ignore crypto or partner with third-party services (Koinly, ZenLedger). WealthUp's built-in tracking, FIFO/LIFO methods, and CSV export position us as the first *all-in-one household finance app* that covers crypto taxes end-to-end.

This appeals to our target user (First-Gen Builder, DINK tech couple, business owner) who values simplicity, control, and avoiding CPAs for routine tasks.
