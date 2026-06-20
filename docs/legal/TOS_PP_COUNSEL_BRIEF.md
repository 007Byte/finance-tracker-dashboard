# WealthUp — Terms of Service & Privacy Policy: Counsel Brief

**Date:** 2026-03-06
**Prepared by:** AI Legal Assistant (initial pass)
**For:** Engaging outside counsel to draft ToS and Privacy Policy
**Status:** DRAFT — Review before sharing with counsel

> **IMPORTANT:** This brief is prepared by an AI assistant to help orient outside counsel. It is not legal advice. All clauses, disclosures, and compliance determinations must be drafted and validated by a licensed attorney.

---

## Purpose of This Brief

WealthUp is a fintech product approaching public launch. Before any user can access the product, two foundational legal documents must be in place:

1. **Terms of Service (ToS)** — the binding agreement between WealthUp and its users
2. **Privacy Policy (PP)** — the legally required disclosure of how user data is collected, processed, and protected

This brief provides counsel with:
- Product context and key regulatory touchpoints
- Required clause checklist derived from the LR-03 and LR-04 risk findings in `LEGAL_RISK_ASSESSMENT_v1.md`
- Open questions requiring legal determination
- Reference to already-implemented technical safeguards

---

## Product Summary for Counsel

WealthUp is a **gamified wealth management platform** (web + iOS/Android) that:

| Feature | Legal Implication |
|---|---|
| Wealth Score (0–850 proprietary score) | Must disclaim it is not a credit score or FICO score |
| AI Wealth Coach (Claude-powered) | Financial education only — not investment/tax/legal advice |
| Investment Intelligence (tier-based investment lists) | Must disclaim as community activity data, not personalized recommendations |
| Tax Strategy Hub (entity structures, 529s, HSAs) | Informational only — not tax advice, no CPA/EA/attorney-client relationship |
| Crypto Wallet Tracking & Tax Report | Informational only — not tax filing service, consult CPA |
| Community Hub (user-submitted strategies) | UGC disclaimer — user experiences, not professional advice |
| Junior Profiles (under-18 users) | COPPA compliance required for under-13 |
| Family / Multi-Gen Profiles | Multiple users per household, parental consent flows |
| XP, Levels, WealthCoins (cosmetic only) | WealthCoins are non-transferable, non-redeemable for cash — not a security |
| Referral Program | Does not pay for investment referrals — no cash per referred account |

**Jurisdiction:** U.S.-based. No EU/UK users in v1 (GDPR deferral possible but CCPA required for California users).

**Intended Launch:** Mobile (iOS + Android) + Web. App Store / Google Play distribution.

**Data Processors:** Supabase (Postgres + Auth), Anthropic (Claude AI coach via API proxy), future: Plaid (bank account linking), Alchemy/Moralis (blockchain data).

---

## Terms of Service — Required Clauses Checklist

### Section 1: Acceptance & Age Requirements
- [ ] Minimum age: 18 to create an account (parents/guardians create Junior Profiles for minors)
- [ ] Electronic acceptance mechanism (click-wrap or scroll-wrap) at account creation
- [ ] Reservation of right to modify ToS with notice
- [ ] Effective date and version tracking

### Section 2: Services Description
- [ ] Plain-language description of all features
- [ ] **Critical disclaimer:** WealthUp is a financial education and wealth-tracking tool, not a registered investment adviser, broker-dealer, CPA, EA, attorney, or financial planner
- [ ] Statement that Wealth Score is a proprietary educational tool, not a credit score
- [ ] Statement that AI Coach responses are educational, not personalized advice

### Section 3: Investment Disclaimer (IAA / SEC Risk)
- [ ] "Not investment advice" in clear, prominent language (not buried in footer)
- [ ] No content constitutes a recommendation to buy, sell, or hold any security
- [ ] Users should consult a registered investment adviser or broker-dealer for investment decisions
- [ ] Investment tier lists reflect aggregated community activity — not curated recommendations
- [ ] If registration exemption is pursued: include applicable exemption language (e.g., general financial education platform)

### Section 4: Tax Disclaimer (UPL Risk)
- [ ] All tax content is for general informational purposes only
- [ ] Does not constitute tax advice or create a professional-client relationship
- [ ] No representation that strategies are applicable to any specific user's tax situation
- [ ] Recommend consulting a licensed CPA, EA, or tax attorney

### Section 5: Crypto / Digital Assets Disclaimer
- [ ] Crypto tracking is informational; does not constitute financial, investment, or tax advice
- [ ] WealthUp does not custody, transmit, or exchange digital assets
- [ ] Users are responsible for their own tax compliance on crypto transactions
- [ ] Crypto tax report is informational only — not a substitute for professional tax preparation

### Section 6: AI-Generated Content
- [ ] AI Coach responses may be inaccurate, incomplete, or inapplicable to user's situation
- [ ] Users rely on AI responses at their own risk
- [ ] WealthUp does not warrant accuracy of AI-generated content
- [ ] First-launch consent acknowledgment (already implemented in code — see `CoachChat.tsx`)

### Section 7: Community / User-Generated Content
- [ ] Users retain ownership of submitted strategies; grant WealthUp a license to display
- [ ] WealthUp may remove content that violates community guidelines
- [ ] Community strategies are user experiences — not professional advice
- [ ] WealthUp not liable for harm from reliance on community strategies
- [ ] DMCA takedown procedure

### Section 8: Account Termination
- [ ] WealthUp may suspend/terminate accounts for ToS violations
- [ ] User data deletion policy on account closure (see Privacy Policy)

### Section 9: Limitation of Liability
- [ ] Cap on WealthUp's liability (typically fees paid in last 12 months)
- [ ] Exclusion of consequential, incidental, and punitive damages
- [ ] Exclusion for losses from reliance on financial content

### Section 10: Dispute Resolution
- [ ] Choice of law (recommend Delaware or jurisdiction of incorporation)
- [ ] Mandatory arbitration clause with class action waiver (discuss with counsel — some states restrict)
- [ ] Small claims court carve-out
- [ ] 30-day informal dispute resolution period before arbitration

### Section 11: Children / COPPA
- [ ] Children under 13 may only use WealthUp through a Junior Profile created by a parent/guardian
- [ ] Parent/guardian is the account holder for Junior Profiles
- [ ] Parent/guardian can delete child data at any time via account settings
- [ ] Reference COPPA consent flow (already implemented — see `AddProfileModal.tsx`)

### Section 12: WealthCoins / Virtual Items
- [ ] WealthCoins are virtual points with no monetary value
- [ ] WealthCoins are non-transferable, non-redeemable for cash, gift cards, or any real-world value
- [ ] WealthCoins may be forfeited on account termination
- [ ] No refunds for cosmetic items purchased with WealthCoins

---

## Privacy Policy — Required Disclosures Checklist

### Section 1: Effective Date & Scope
- [ ] Effective date (must update on every material change)
- [ ] What product(s) and services are covered
- [ ] Controller identity: WealthUp, Inc. (or applicable legal entity)

### Section 2: Information We Collect

**Account & Profile Data:**
- [ ] Name / display name, email, household type, profile type
- [ ] For Junior Profiles (under 13): parent/guardian name, date of consent, COPPA consent timestamp

**Financial Data:**
- [ ] Wealth Score inputs (income, savings rate, debt-to-income, etc.)
- [ ] Investment activity (user-entered or future Plaid-linked)
- [ ] Crypto wallet addresses (read-only, no private keys)
- [ ] Tax strategy usage and selections

**Usage Data:**
- [ ] XP events, levels, badges earned
- [ ] Community strategy views and submissions
- [ ] AI Coach conversation content (anonymized/aggregated for model improvement — must specify)
- [ ] App usage analytics

**Device Data:**
- [ ] Device identifiers, OS version, app version (standard mobile analytics)
- [ ] Biometric data: WealthUp does not store biometric data — device-level authentication only

### Section 3: How We Use Your Information
- [ ] Provide and improve the WealthUp service
- [ ] Personalize wealth score and tier assignment
- [ ] Operate AI Coach (data sent to Anthropic via API — anonymized summaries, not raw transactions)
- [ ] Display community content
- [ ] Send service notifications (no marketing without consent)
- [ ] Comply with legal obligations

### Section 4: Information Sharing

**Processors (must have DPAs):**
- [ ] **Supabase** — database hosting, authentication (GDPR/CCPA-compliant; DPA available)
- [ ] **Anthropic** — AI Coach API (coach context passed as anonymized financial summaries — no PII, no account numbers)
- [ ] **Future: Plaid** — bank account linking (OAuth, read-only, no credentials stored)
- [ ] **Future: Alchemy/Moralis** — blockchain data (public wallet addresses only)

**We do not sell personal information** (CCPA-required explicit statement)

**We do not share Junior Profile data** with any third party for advertising or analytics

### Section 5: COPPA / Children Under 13
- [ ] Parents can review, correct, or delete their child's data at any time
- [ ] How to submit a deletion request (must provide email/mechanism)
- [ ] What data is collected for Junior Profiles (minimal — display name, avatar, wallet tracking)
- [ ] No behavioral advertising for Junior Profiles
- [ ] COPPA consent timestamp and storage policy

### Section 6: CCPA Rights (California Residents)
- [ ] Right to know what personal information is collected
- [ ] Right to delete personal information
- [ ] Right to opt out of sale (Note: WealthUp does not sell — include "We do not sell" statement)
- [ ] Right to non-discrimination for exercising CCPA rights
- [ ] How to submit a request: [email address]
- [ ] Response timeline: 45 days (with 45-day extension if needed)

### Section 7: Data Security
- [ ] AES-256 encryption at rest
- [ ] TLS 1.3 in transit
- [ ] Row-level security on all database tables
- [ ] No storage of bank credentials or crypto private keys
- [ ] Biometric authentication (device-level, not stored by WealthUp)
- [ ] Security breach notification procedure

### Section 8: Data Retention
- [ ] Active account data: retained while account is active
- [ ] After deletion request: [X days] for data purge (30 days typical)
- [ ] Backup retention: [X days] after account deletion
- [ ] Community strategies: may remain anonymized after account deletion

### Section 9: Contact / Requests
- [ ] Privacy contact email (recommend privacy@wealthup.app or legal@wealthup.app)
- [ ] Postal address for CCPA requests (required)
- [ ] Response timeline commitments

---

## Open Legal Questions Requiring Determination

These are unresolved questions that require legal counsel to analyze and advise on:

| # | Question | Risk Area | Priority |
|---|---|---|---|
| Q-1 | Does WealthUp's Investment Intelligence feature (tier-based investment lists with match scores based on community activity) require registration as an Investment Adviser under the IAA? What exemption, if any, applies? | Securities | 🔴 Immediate |
| Q-2 | Does providing entity structure recommendations (LLC vs S-Corp, etc.) constitute the unauthorized practice of law in any state? What disclaimers are sufficient? | UPL | 🟠 Pre-launch |
| Q-3 | Is WealthUp's AI tax content (Year-End Optimizer, TaxEfficiencyScore) subject to IRS Circular 230? Does the informational disclaimer provide adequate protection? | Tax | 🟠 Pre-launch |
| Q-4 | Do any of WealthUp's crypto features (wallet tracking, DeFi yield tracking, Form 8949 CSV export) require registration as a Money Services Business (MSB) under FinCEN rules or as a money transmitter under state law? | Crypto | 🟠 Pre-launch |
| Q-5 | What is the correct legal entity structure for WealthUp? (LLC, Inc., etc.) What state to incorporate in? | Corporate | 🟠 Pre-launch |
| Q-6 | Is the mandatory arbitration / class action waiver clause enforceable given WealthUp's target user base (families, including lower-income users who may have CCPA or state consumer protection rights)? | Contract | 🟡 Pre-launch |
| Q-7 | Does WealthUp need a Money Services Business registration at the state level given any crypto features? | Crypto / MSB | 🟠 Pre-launch |
| Q-8 | What GLBA safeguards rule obligations apply if WealthUp integrates Plaid (bank account linking)? Is WealthUp a "financial institution" under GLBA? | Financial Privacy | 🟡 Pre-Plaid |
| Q-9 | Does WealthUp need a separate COPPA-compliant parental consent mechanism beyond the in-app flow? (e.g., email verification to parent, postal mail option for consent under age 13?) | COPPA | 🔴 Pre-launch |

---

## Technical Safeguards Already Implemented

Provide this table to counsel to demonstrate existing risk mitigations:

| Clause Area | Technical Implementation | File |
|---|---|---|
| COPPA consent recording | 3-step modal with checkbox, `coppa_consent_at` timestamp, DB migration 004 | `AddProfileModal.tsx`, migration 004 |
| Investment disclaimer | "Popular in your tier / Based on community activity" label | `InvestmentCard.tsx` |
| Tax savings — no dollar figures | "Consult a CPA for your specific figures" replacing dollar amount | `EntityAdvisor.tsx` |
| Crypto tax disclaimer | "Informational purposes only" footer on every report | `CryptoTaxReport.tsx` |
| AI coach first-launch consent | Clickwrap modal gated by localStorage key | `CoachChat.tsx` |
| Community UGC disclaimer | "Not professional financial advice. Results vary." on every strategy card | `StrategyCard.tsx` |
| No private keys stored | Read-only wallet addresses only in `crypto_wallets` table schema | Migration 001 |
| No bank credentials | Plaid-only flow planned (OAuth, read-only) | CLAUDE.md |
| AES-256 encryption | Implemented via `packages/shared/src/utils/encryption.ts` | encryption.ts |
| TLS 1.3 in transit | Enforced at server layer; Supabase enforces for cloud connections | server/index.ts |
| Row-level security | 50+ RLS policies covering all 19 tables | Migration 002 |
| Brute-force lockout | 5-attempt lockout, 15-min window, DB-backed | `authRoutes.ts`, Migration 004 |
| Junior community block | `is_junior_profile()` SQL function gates community INSERT/SELECT | Migration 001, 002 |

---

## Suggested Counsel Engagement Scope

When engaging outside counsel, suggest the following scope:

1. **Review and sign off on** the `LEGAL_RISK_ASSESSMENT_v1.md` findings
2. **Draft** Terms of Service incorporating all required clauses above
3. **Draft** Privacy Policy incorporating all required disclosures above
4. **Advise on** Q-1 (Investment Adviser Act registration analysis) — this is the highest-priority legal question
5. **Advise on** Q-4 (crypto MSB / FinCEN registration) before any public launch of crypto features
6. **Advise on** Q-9 (COPPA verifiable parental consent sufficiency of current implementation)
7. **Review and approve** all in-app disclaimers and consent flows before v1.0 ships
8. **Create** a data processing agreement (DPA) template for Supabase and Anthropic relationships

**Recommended firm profile:** Fintech / SEC regulatory experience; COPPA and California privacy law background preferred.

---

*Brief prepared: 2026-03-06. See `LEGAL_RISK_ASSESSMENT_v1.md` for full risk register and detailed findings.*
