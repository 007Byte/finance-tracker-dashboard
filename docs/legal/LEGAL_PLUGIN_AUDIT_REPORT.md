# Wealth In You (WIY) — Legal Plugin Audit Report

**Date:** 2026-03-06
**Auditor:** AI Legal Assistant (Cowork Legal Plugin Suite — 6 plugins)
**Product:** Wealth In You (WIY) v1.0 — Web + iOS/Android
**Status:** DRAFT — Review required by qualified legal counsel before action
**Scope:** Full audit applying all 6 legal plugins: Compliance · Legal Risk Assessment · Contract Review · NDA Triage · Canned Responses · Meeting Briefing

> **IMPORTANT:** This report is prepared by an AI assistant to identify gaps and prioritize actions. It does not constitute legal advice. All findings must be reviewed and validated by a licensed attorney before any decisions are made.

---

## Executive Summary

WIY has made meaningful progress on its legal foundation. A `LEGAL_RISK_ASSESSMENT_v1.md` and `TOS_PP_COUNSEL_BRIEF.md` were previously prepared, and the product's technical architecture includes strong security controls (AES-256, RLS, JWT, COPPA consent flow, investment disclaimers). However, this 6-plugin audit reveals **significant gaps between documented intent and implemented reality** — particularly in privacy compliance infrastructure, vendor contract execution, and operational readiness for common legal inquiries.

### Overall Legal Maturity: **C / 61%**

| Plugin | Area | Score | Grade |
|---|---|---|---|
| 1 · Compliance | GDPR/CCPA Data Practices | 55/100 | D+ |
| 2 · Legal Risk Assessment | Risk Register Coverage | 78/100 | C+ |
| 3 · Contract Review | Vendor Agreement Status | 40/100 | F |
| 4 · NDA Triage | Incoming NDA Readiness | 65/100 | D+ |
| 5 · Canned Responses | Common Inquiry Templates | 45/100 | F |
| 6 · Meeting Briefing | Legal Meeting Preparedness | 85/100 | B |
| **Overall** | | **61/100** | **C** |

### Top 5 Immediate Actions

| # | Action | Urgency | Risk if Ignored |
|---|---|---|---|
| 1 | Execute DPAs with Anthropic and Supabase | 🔴 Pre-launch blocker | GDPR/CCPA enforcement exposure; App Store rejection |
| 2 | Draft and publish Privacy Policy and ToS | 🔴 Pre-launch blocker | App Store rejection; FTC/CCPA/GDPR enforcement |
| 3 | Engage fintech/COPPA legal counsel | 🔴 Pre-launch blocker | COPPA (up to $51K/day), Investment Adviser Act, UPL |
| 4 | Build canned response templates for DSRs and common legal inquiries | 🟠 High | CCPA 45-day deadline risk; team will improvise badly under pressure |
| 5 | Create a vendor contract tracking register | 🟠 High | Unknown obligations; can't demonstrate compliance during due diligence |

---

## Plugin 1: Compliance (GDPR/CCPA)

**Score: 55/100 — D+**

### What This Plugin Examines

Data collection practices, lawful basis documentation, Data Processing Agreements (DPAs) with sub-processors, data subject rights workflows, and regulatory program completeness.

### WIY Data Collection Inventory

| Data Category | Examples | Sensitivity | GDPR Lawful Basis | CCPA Category |
|---|---|---|---|---|
| Account & Identity | Email, household type, profile type | Medium | Contract | Identifiers |
| Financial Profile | Income, savings rate, DTI, wealth score | **High** | Contract / Legitimate interests | Financial information |
| Investment Activity | Tier data, "I Did This" actions | **High** | Contract | Financial information |
| Tax Strategy | Entity type, 529/HSA usage, tax efficiency score | **High** | Contract | Financial information |
| Crypto | Wallet addresses, DeFi yield, cost basis | **High** | Contract | Financial information |
| Junior Profile Data | Child name/avatar, savings, 529 balance | **Critical** | Explicit consent (COPPA) | Sensitive — children |
| AI Coach Conversations | Aggregated financial summaries, coach Q&A | High | Contract / Legitimate interests | Professional/employment info |
| Gamification | XP, badges, levels, WealthCoins | Low | Contract | Commercial information |
| Community Strategies | Anonymous strategies (opt-in) | Low | Consent | N/A |
| Device & Analytics | App usage, OS, device identifiers | Low | Legitimate interests | Internet/electronic activity |

**Data transmitted to Anthropic API:** Aggregated summaries (tier, score bracket, pillar count) — confirmed by code review. No raw financial data, account numbers, or PII. ✅

### DPA Status — CRITICAL GAP

| Vendor | DPA Required? | DPA Executed? | Status |
|---|---|---|---|
| **Supabase** | Yes — stores all user financial data | ❌ Not executed | 🔴 Blocker |
| **Anthropic** | Yes — receives AI coach context | ❌ Not executed | 🔴 Blocker |
| **Plaid (planned)** | Yes — bank account linking | ❌ Not planned yet | 🟠 Pre-Plaid |
| **Apple App Store** | Yes — GDPR/CCPA data practice disclosure | ❌ Not submitted | 🔴 Blocker |
| **Google Play** | Yes — GDPR/CCPA data practice disclosure | ❌ Not submitted | 🔴 Blocker |

**Finding C-01 🔴:** No DPAs have been executed with any data processor. This is a GDPR Article 28 requirement and a CCPA contractual service provider requirement. Without executed DPAs, WIY cannot lawfully transfer European users' data to Supabase or Anthropic, and cannot claim CCPA service provider exemptions.

**Recommended Action:** Supabase offers a standard DPA (downloadable from their Trust Center — sign immediately). Anthropic's DPA availability should be confirmed with their enterprise team. Target: executed within 30 days.

### Data Subject Rights (DSR) Infrastructure

| Right | Required By | UI/Code Status | Ops Process Status |
|---|---|---|---|
| Right to Access (CCPA) | CCPA §1798.100 | ❌ No UI | ❌ No documented process |
| Right to Delete (CCPA/GDPR) | CCPA §1798.105, GDPR Art. 17 | ⚠️ Technically possible (Supabase RLS) but no UI | ❌ No documented process |
| Right to Correct (CPRA) | CPRA §1798.106 | ⚠️ Profile edit exists | ❌ No formal process |
| Right to Portability (GDPR) | GDPR Art. 20 | ❌ No export function | ❌ No documented process |
| Right to Opt Out of Sale | CCPA §1798.120 | ✅ WIY doesn't sell data | ✅ Easy — just confirm in PP |
| COPPA Deletion by Parent | COPPA 16 CFR §312.6 | ✅ Code references parental deletion | ⚠️ Contact mechanism not published |

**Finding C-02 🟠:** No self-service DSR workflow exists. CCPA requires responses within 45 days. GDPR requires responses within 30 days. Without a submission channel and documented process, WIY will fail the first DSR it receives. The engineering work for a "Download My Data" / "Delete My Account" flow is moderate — estimate 1–2 sprints.

### Data Retention

**Finding C-03 🟡:** No data retention schedule is documented or implemented. Supabase rows persist indefinitely. A documented retention schedule (active account: indefinite; after deletion request: 30-day purge; backup: 90-day decay) needs to be both documented and technically enforced.

### Privacy Program Completeness

| Item | Status |
|---|---|
| Privacy Policy published at stable URL | ❌ Missing |
| "Do Not Sell" mechanism (CCPA) | ⚠️ N/A (WIY doesn't sell) but must be stated |
| Cookie consent banner (web) | ❌ Missing — required for GDPR if analytics cookies used |
| Data mapping / processing inventory | ❌ Not documented |
| Annual privacy risk assessment | ❌ Not yet performed |
| COPPA consent flow implementation | ✅ Implemented (`AddProfileModal.tsx`, Migration 004) |
| COPPA consent timestamps stored | ✅ `coppa_consent_at` field in DB |

**Plugin 1 Summary — 3 Priority Fixes:**

1. Execute DPAs with Supabase and Anthropic immediately (C-01 🔴)
2. Build DSR submission channel + 45-day response process before launch (C-02 🟠)
3. Add data retention schedule to Privacy Policy and implement technical enforcement (C-03 🟡)

---

## Plugin 2: Legal Risk Assessment

**Score: 78/100 — C+**

### What This Plugin Examines

Applies a Severity × Likelihood framework (1–5 each; score = S×L) to assess all legal risk areas. GREEN (1–4) / YELLOW (5–9) / ORANGE (10–15) / RED (16–25).

### Risk Register — Current Status

The `LEGAL_RISK_ASSESSMENT_v1.md` document provides a solid 13-item risk register. This audit validates and extends it with 4 new findings not previously captured.

**Previously Identified Risks (Status Update):**

| ID | Risk | Original Score | Current Status | Updated Score |
|---|---|---|---|---|
| LR-01 | COPPA children's data | 🔴 16 | ⚠️ Partial — COPPA consent flow implemented (Migration 004) but counsel not engaged | 🟠 12 |
| LR-02 | Investment Adviser Act | 🟠 15 | ❌ Unchanged — securities counsel not retained, Match Score personalization still in place | 🟠 15 |
| LR-03 | Missing ToS + Privacy Policy | 🟠 12 | ❌ Unchanged — no documents published | 🟠 12 |
| LR-04 | CCPA/GDPR data compliance | 🟠 12 | ❌ Unchanged — no DPAs executed, no DSR workflow | 🟠 12 |
| LR-05 | Entity Advisor / UPL | 🟠 12 | ✅ FIXED — "estimated annual tax savings" dollar figures removed per TOS_PP_COUNSEL_BRIEF.md | 🟡 8 |
| LR-06 | Crypto regulatory risk | 🟠 12 | ✅ Partially addressed — crypto tax disclaimer added; no exchange API live | 🟡 9 |
| LR-07 | AI Coach liability | 🟡 9 | ✅ Partially addressed — clickwrap consent added to CoachChat; backend proxy pending | 🟡 6 |
| LR-08 | Community UGC harm | 🟡 9 | ✅ Partially addressed — UGC disclaimer added to StrategyCard | 🟡 6 |
| LR-09 | App Store compliance | 🟡 9 | ❌ Unchanged — Privacy Policy URL still required for submission | 🟡 9 |
| LR-10 | GLBA safeguards | 🟡 9 | ⚠️ Pre-Plaid — unchanged (Plaid integration not yet started) | 🟡 9 |
| LR-11 | WealthCoins virtual currency | 🟢 4 | ✅ Stable — no monetary value mechanics added | 🟢 4 |
| LR-12 | Referral program | 🟢 4 | ✅ Stable — rewards remain XP/cosmetic only | 🟢 4 |
| LR-13 | "Fortnite-style" IP reference | 🟢 4 | ⚠️ Reference still in CLAUDE.md — low priority but note | 🟢 4 |

**New Risks Identified by This Audit:**

| ID | Risk | Severity | Likelihood | Score | Level |
|---|---|---|---|---|---|
| LR-14 | Subscription pricing conflict — $9.99 vs $12/mo in marketing materials | 2 | 4 | 8 | 🟡 YELLOW |
| LR-15 | "Exclusive Anthropic partnership" claim in press kit — inaccurate, potential false advertising | 3 | 3 | 9 | 🟡 YELLOW |
| LR-16 | No vendor contract register — unknown obligations across data processors | 3 | 4 | 12 | 🟠 ORANGE |
| LR-17 | Monetization launch (Phase 10) — subscription billing introduces PCI-DSS scope | 4 | 3 | 12 | 🟠 ORANGE |

**Finding LR-14 🟡:** The brand voice audit identified a pricing conflict: STAKEHOLDER_COMMS_PACK.md references $12/mo while MONETIZATION_AND_ROADMAP.md shows $9.99/mo Pro tier. Publishing different prices creates false advertising risk under FTC Act Section 5 and state consumer protection statutes. Resolve the canonical price before any public materials reference it.

**Finding LR-15 🟡:** Press kit language referencing "exclusive partnership with Anthropic" is inaccurate — WIY uses the Anthropic API under standard developer terms. If users or investors rely on this claim when making decisions, it creates potential liability under state consumer protection and securities fraud frameworks. Remove or accurately reframe as "built using Anthropic's Claude API."

**Finding LR-16 🟠:** No vendor contract register exists. WIY cannot demonstrate during investor due diligence, partner negotiations, or regulatory review what contractual obligations it has with data processors and service providers. This is a low-effort fix (a simple tracking spreadsheet) with high due diligence value.

**Finding LR-17 🟠:** When Phase 10 monetization launches with Stripe or similar billing, WIY enters PCI-DSS scope. Using Stripe's standard hosted checkout (Stripe Checkout / Stripe Elements) minimizes scope to SAQ-A (simplest level), but PCI-DSS compliance documentation and quarterly network scans will be required for any subscription plan involving card-not-present transactions.

### Risk Register — Updated Summary

| Level | Prior Count | New Count | Trend |
|---|---|---|---|
| 🔴 RED | 1 (COPPA) | 0 | ↓ Improved (consent flow implemented) |
| 🟠 ORANGE | 5 | 6 (+LR-16, LR-17; LR-05/06/07/08 improved) | → Stable |
| 🟡 YELLOW | 4 | 6 (+LR-14, LR-15) | ↑ 2 new findings |
| 🟢 GREEN | 3 | 3 | → Stable |
| **Total** | **13** | **17** | +4 new findings |

**Plugin 2 Summary — Top 3 Updates:**

1. COPPA risk has improved (consent flow implemented) but counsel engagement remains outstanding — keep 🟠
2. LR-16 (no vendor contract register) and LR-17 (PCI-DSS at monetization launch) are new ORANGE findings
3. LR-14/15 (pricing conflict + Anthropic partnership claim) are new YELLOW findings needing immediate correction in marketing materials

---

## Plugin 3: Contract Review

**Score: 40/100 — F**

### What This Plugin Examines

Status of all vendor, platform, and partner agreements; deviation from standard negotiation positions; open issues; and contractual risk exposure.

### Vendor Agreement Inventory

| Vendor | Agreement Type | Status | Key Obligations | Risk Level |
|---|---|---|---|---|
| **Supabase** | Terms of Service + DPA | ⚠️ ToS accepted at sign-up; DPA not executed | Data processing, security, retention, EU data transfer | 🔴 |
| **Anthropic (Claude API)** | Usage Policy + API Terms | ⚠️ API terms accepted; DPA not executed | Prohibited uses, data handling, no training on API data | 🟠 |
| **Apple App Store** | Developer Program License Agreement | ✅ Accepted at enrollment | Guideline compliance, financial product disclosures, Privacy Policy URL required | 🟠 |
| **Google Play** | Developer Distribution Agreement | ✅ Accepted at enrollment | Financial services policy, Privacy Policy, advertising ID rules | 🟠 |
| **Plaid (planned)** | No agreement in place | ❌ Not started | Bank data access, GLBA compliance, no-storage rule | 🟠 |
| **Stripe (Phase 10 planned)** | No agreement in place | ❌ Not started | Payment processing, PCI-DSS, refund terms, dispute handling | 🟠 |
| **Alchemy / Moralis (planned)** | No agreement in place | ❌ Not started | Blockchain data access, rate limits, reliability SLA | 🟢 |

### Key Contractual Risk Areas

**Finding CR-01 🔴 — Supabase DPA Not Executed**

Supabase's ToS alone does not constitute a compliant Data Processing Agreement under GDPR Article 28 or a CCPA Service Provider Agreement. Without an executed DPA:

- WIY cannot lawfully process EU residents' data via Supabase
- WIY cannot claim CCPA "service provider" status for Supabase's data processing
- In the event of a Supabase breach, WIY bears full liability exposure without DPA protections

**Resolution:** Supabase provides a standard DPA in their Trust Center. Execute immediately. Estimated time: 1–2 hours.

**Finding CR-02 🟠 — Anthropic API Terms: No Explicit Data Processing Agreement**

Anthropic's standard API terms include data handling provisions (they do not train on API data by default), but a formal DPA may not be included in standard API terms. For GDPR compliance (if WIY ever serves EU users), a DPA with Anthropic is required.

**Resolution:** Contact Anthropic's enterprise team to obtain a DPA. If Anthropic's standard API terms include adequate GDPR provisions, obtain written confirmation and document it.

**Finding CR-03 🟠 — Apple / Google App Store Compliance Gaps**

Both app store agreements require:

- A published Privacy Policy URL (submitted in App Store Connect / Play Console) — **not yet available**
- Financial product category disclosures — **not yet prepared**
- For Apple: confirmation of encryption use (export compliance) — **L-3 finding from SAST report; flagged pre-submission**
- For Google: data safety section completion in Play Console — **not yet completed**

**Finding CR-04 🟠 — No Plaid Agreement Pre-Sprint**

The MONETIZATION_AND_ROADMAP.md designates Phase 9 as the Plaid integration sprint. Before any development begins, WIY must:

1. Apply for Plaid API access and execute their Plaid Developer Agreement
2. Obtain GLBA applicability opinion (Q-8 from TOS_PP_COUNSEL_BRIEF.md)
3. Execute Plaid's DPA

The Plaid agreement includes specific obligations around data use (account data may only be used for the consented purpose), no-storage rules for certain credentials, and end-user authorization requirements. Engineering must understand these constraints before building the integration.

**Finding CR-05 🟠 — Phase 10 Billing Infrastructure Has No Agreement in Place**

Stripe (or equivalent) requires developer agreement acceptance and platform review before going live with subscription billing. Payment processor onboarding takes 1–4 weeks including KYC verification of the business entity. Start the Stripe onboarding process no later than 8 weeks before the Phase 10 launch target.

### Standard Position Playbook (for Future Contract Negotiations)

When WIY begins negotiating enterprise, HR partner, or institutional contracts, use these standard positions:

| Clause | WIY Position | Acceptable Range | Red Line |
|---|---|---|---|
| Data Processing | Process only for stated purpose; no sub-processors without consent | Standard EU/CCPA DPA language | No blanket sub-processor rights |
| Liability Cap | 12 months of fees paid | 6–24 months | No unlimited liability |
| Indemnification | Mutual | Mutual or one-way for WIY's IP | No blanket indemnification for user behavior |
| Governing Law | Delaware | Any U.S. state | No foreign jurisdiction for U.S.-only contracts |
| IP Ownership | WIY owns all platform data aggregations | Negotiable on partner-contributed data | No assignment of WIY's proprietary score methodology |
| Termination for Convenience | 30-day notice, either party | 30–90 days | No lock-in beyond 12 months |
| Audit Rights | Standard annual audit | Limited to 1x/year with 30-day notice | No unilateral right to audit user data |

**Plugin 3 Summary — 3 Priority Fixes:**

1. Execute Supabase DPA immediately — 1–2 hours, zero cost (CR-01 🔴)
2. Prepare App Store privacy policy URL and data safety section before any submission (CR-03 🟠)
3. Begin Stripe and Plaid onboarding processes immediately — both have 2–4 week lead times (CR-04/05 🟠)

---

## Plugin 4: NDA Triage

**Score: 65/100 — D+**

### What This Plugin Examines

WIY's readiness to handle incoming NDAs from partners, investors, enterprise customers, and vendors — and the framework for triaging them appropriately.

### WIY's NDA Exposure Profile

As a pre-launch fintech platform, WIY will encounter NDAs in several contexts:

| Context | Frequency | Typical NDA Type | Risk Level |
|---|---|---|---|
| Investor meetings (seed/Series A) | High | Investor's standard NDA or mutual CDA | Low (investors rarely sue on NDAs) |
| HR / enterprise pilot partners | Medium | Enterprise NDA with broad scope | Medium |
| Financial data vendors (Plaid, Alchemy, etc.) | Low | Vendor-provided NDA | Low (standardized) |
| Press / media embargoes | Low | Simple one-way NDA | Low |
| Strategic partnerships (banks, credit unions) | Low | Complex mutual NDA with IP provisions | High |

### NDA Triage Framework — WIY Customized

**Tier 1 — GREEN (Standard Approval):** Approve with standard review if ALL of the following apply:

- [ ] Mutual obligations (not one-way against WIY)
- [ ] Confidentiality period ≤ 3 years (or perpetual for trade secrets only)
- [ ] Narrow definition of Confidential Information — excludes independently developed info, public domain
- [ ] No non-compete or non-solicitation provisions
- [ ] No IP assignment or work-for-hire language
- [ ] Governing law is a U.S. state (preferably Delaware)
- [ ] No automatic renewal without notice
- [ ] Standard carve-outs for legal compulsion and prior knowledge

**Tier 2 — YELLOW (Needs Review — 3 Business Days):** Flag for counsel review if ANY of:

- Residuals clause (allows use of remembered confidential info in future work)
- Confidentiality period > 3 years for operational information
- Broad definition of Confidential Information covering "ideas, concepts, or know-how"
- Non-compete provisions (even limited)
- IP provisions or "feedback" clauses that assign ideas shared during discussions to the other party
- Governing law outside the U.S.
- Asymmetric obligations favoring the other party significantly

**Tier 3 — RED (Full Legal Review Required):** Escalate to outside counsel if ANY of:

- Non-compete that would restrict WIY's product development
- IP assignment language covering WIY's proprietary score methodology or gamification system
- Unlimited liability for breach
- Data sharing obligations that conflict with WIY's Privacy Policy or CCPA/GDPR commitments
- Clauses that purport to restrict WIY's ability to work with other parties in the fintech space
- "Most Favored Nation" treatment requirements
- Injunctive relief provisions that waive bond requirements

**Finding NDA-01 🟡 — No Standard NDA Template Exists**

WIY does not have its own standard NDA template. Having a preferred form allows WIY to propose its own template (always preferable to reviewing theirs) and speeds up negotiations. Create a mutual NDA template and a one-way NDA template with legal counsel. Target: complete within 60 days.

**Finding NDA-02 🟡 — No NDA Tracking Register**

There is no log of NDAs executed. This creates a problem when:
- Responding to investor due diligence ("which parties have access to our confidential information?")
- Determining who has been told about unannounced features
- Understanding confidentiality obligations before sharing materials

Maintain a simple register: party name, date, type (mutual/one-way), expiry, subject matter. A spreadsheet suffices at this stage.

**Plugin 4 Summary — 2 Priority Fixes:**

1. Create standard mutual and one-way NDA templates with legal counsel (NDA-01 🟡)
2. Start NDA tracking register immediately — can be a simple spreadsheet (NDA-02 🟡)

---

## Plugin 5: Canned Responses

**Score: 45/100 — F**

### What This Plugin Examines

Whether WIY has documented, pre-approved responses to the most common legal inquiries it will receive. Absence of canned responses leads to inconsistent, slow, or legally problematic ad-hoc replies.

### Common Legal Inquiry Categories for WIY

**Category 1: Data Subject Requests (DSRs)**

**Finding CR5-01 🔴 — No DSR Templates Exist**

WIY will receive these requests the day it launches to real users. Without pre-drafted templates and a defined process, the team will either ignore requests (CCPA violation) or respond inconsistently (creates litigation risk).

**Template Stubs to Create:**

```
DSR-1: Right to Access (CCPA)
Subject: Your Data Request — Wealth In You
"We've received your request to access the personal information we hold about you.
We will respond within 45 days. We may request additional information to verify your identity.
Please expect a response by [date 45 days from today].
Questions? Contact privacy@wealthin.you."

DSR-2: Right to Delete (CCPA / GDPR)
Subject: Your Deletion Request — Wealth In You
"We've received your request to delete your personal information.
We will process this request within 45 days. Note that [specific categories of data] may be
retained as required by law or for fraud prevention purposes.
Once deletion is confirmed, your data will be purged from our active systems within 30 days
and from backups within 90 days."

DSR-3: Identity Verification Request (before processing)
"To protect your security, we need to verify your identity before processing this request.
Please reply from the email address associated with your WIY account and include
your account display name."
```

**Category 2: Privacy Inquiries — General**

**Finding CR5-02 🟠 — No Privacy Inquiry Templates**

User questions like "What data do you collect?", "Do you sell my data?", "Can I opt out of AI training?" need pre-drafted answers that are both accurate and legally sound.

Template stub for "Do you sell my data?":
> "Wealth In You does not sell your personal information to third parties, and we never have. We share data only with service providers (like our database host and AI API provider) strictly for the purpose of operating the app, under Data Processing Agreements that prohibit them from using it for any other purpose."

Template stub for "Is my financial data safe?":
> "Your data is encrypted with AES-256 at rest and TLS 1.3 in transit. All database tables have row-level security so only your household can access your data. We do not store bank login credentials or crypto private keys. For more detail, see our Privacy Policy at [URL]."

**Category 3: Investment Advice Inquiries**

**Finding CR5-03 🟠 — No Investment Disclaimer Escalation Template**

When users ask "Is this investment advice?", "Can I rely on this?", or "Why did my score drop if I followed your suggestion?", the team needs a pre-approved response that does not create legal admissions.

Template stub:
> "Wealth In You is a financial education and wealth-tracking platform, not a registered investment adviser. The information on our platform — including Wealth Scores, investment tier data, and AI Coach responses — is provided for general educational purposes only and does not constitute personalized investment advice. We recommend consulting a registered financial advisor (CFP or RIA) before making investment decisions. If you have feedback about a specific feature, you can reach us at support@wealthin.you."

**Category 4: COPPA / Parental Inquiries**

**Finding CR5-04 🟡 — COPPA Parental Contact Template Missing**

Parents may contact WIY to request access to or deletion of their child's data. This requires a specific, COPPA-compliant response process. Template stub:
> "If you are a parent or guardian seeking to review, correct, or delete information in a Junior Profile associated with your account, you can do so from within your account settings under [Profile Management → Junior Profiles]. If you need assistance or wish to request deletion by email, please contact privacy@wealthin.you with 'COPPA Request' in the subject line. We will respond within 30 days."

**Category 5: Media / Press Inquiries**

**Finding CR5-05 🟡 — No Press Inquiry Routing Template**

Press inquiries about the company, product, or technology sometimes carry legal implications (requests for comment on regulatory matters, data breach rumors, competitive claims). All press inquiries should be routed to a named contact. Template:
> "Thanks for reaching out to Wealth In You. For press and media inquiries, please contact [press@wealthin.you]. We respond to press inquiries within 2 business days."

**Category 6: Subpoena / Legal Process**

**Finding CR5-06 🟠 — No Legal Process Response Protocol**

When WIY receives a subpoena, court order, or law enforcement request (this happens to every SaaS company at scale), the team needs to know exactly what to do. Without a protocol, the team may either ignore it (contempt risk) or over-comply (privacy violation).

Response protocol elements needed:
- Route to outside counsel immediately
- Do not produce data without counsel review
- Do not notify user unless required or counsel advises
- Log receipt date and deadline
- If emergency disclosure (imminent harm), follow documented emergency procedure

**Plugin 5 Summary — Canned Response Build Plan**

| Priority | Template | Urgency |
|---|---|---|
| 1 | DSR Access, Deletion, Identity Verification | 🔴 Pre-launch |
| 2 | Privacy general Q&A ("Do you sell data?" / "Is it safe?") | 🔴 Pre-launch |
| 3 | Investment advice disclaimer escalation | 🟠 Pre-launch |
| 4 | Legal process / subpoena protocol | 🟠 Pre-launch |
| 5 | COPPA parental inquiry | 🟡 Pre-launch |
| 6 | Press inquiry routing | 🟡 Pre-launch |

---

## Plugin 6: Meeting Briefing

**Score: 85/100 — B**

### What This Plugin Examines

WIY's readiness to prepare for and execute meetings with legal relevance: investor meetings, regulatory inquiries, counsel briefings, and press interactions.

### Meeting Type Readiness Assessment

**Investor Meetings — STRONG**

WIY has well-prepared materials: STAKEHOLDER_COMMS_PACK.md (investor Q&A), MONETIZATION_AND_ROADMAP.md (financial projections), and LEGAL_RISK_ASSESSMENT_v1.md (risk disclosure). Investors will ask about:

- **Regulatory status of Investment Intelligence feature** — Have the securities counsel opinion letter (Q-1 from TOS_PP_COUNSEL_BRIEF.md) ready before any Series A
- **COPPA compliance** — Have the COPPA consent implementation summary ready to share
- **ToS / Privacy Policy status** — Target published before any investor due diligence begins

**Finding MB-01 🟡 — No Legal Disclosure Package for Investor Due Diligence**

Sophisticated investors (VCs, angels) will request a legal disclosure package. WIY should prepare a standard disclosure package that includes:
- Corporate formation documents (when entity is formed)
- Cap table
- IP assignment agreements from founders
- List of all pending legal risks (summarized from LEGAL_RISK_ASSESSMENT_v1.md)
- Data processing agreements (once executed)
- App store agreements

**Finding MB-02 🟡 — No Regulatory Meeting Playbook**

If WIY receives an inquiry from the SEC, FTC, state AG, or state bar association (UPL inquiry), there is no documented protocol. Essential elements:
- Who gets notified internally (Founders + outside counsel immediately)
- Do not respond to regulatory inquiries without counsel
- Preserve all communications from receipt date (litigation hold)
- Log inquiry date, agency, reference number, and deadline

**Investor Pitch Legal Talking Points — Pre-Approved**

The following points should be cleared by counsel for use in investor presentations:

```
✅ Approved framing:
"WIY is a financial education and wealth-tracking platform. We are not a registered investment
adviser, broker-dealer, or tax professional. All content is educational."

✅ On COPPA:
"Junior Profiles for children under 13 require parental consent, which we collect and timestamp
via a COPPA-compliant consent flow."

✅ On data security:
"We use AES-256 encryption at rest, TLS 1.3 in transit, and row-level security on all database
tables. We are targeting SOC 2 Type II certification in 2026."

❌ Do NOT say:
"We have an exclusive partnership with Anthropic." (Inaccurate — standard API terms)
"Our Wealth Score is like a credit score but for wealth." (Invites credit scoring law scrutiny)
"Our AI gives personalized financial advice." (Investment Adviser Act trigger)
```

**Counsel Briefing Preparation — Template**

When briefing outside counsel for the first time, prepare the following package (30-minute onboarding briefing recommended):

```
## WIY Counsel Briefing Package

### Business Summary (5 min)
- Product: Gamified wealth management platform (web + mobile)
- Stage: Pre-launch (App Store submission target: Q2 2026)
- Users: U.S. households, including families with children
- Revenue model: Freemium subscription ($9.99–$49.99/month)

### Priority Legal Questions (10 min)
1. Investment Adviser Act registration analysis for Investment Intelligence feature (Q-1)
2. COPPA compliance sufficiency review (Q-9)
3. ToS + Privacy Policy drafting scope
4. DPA execution with Supabase and Anthropic

### What's Already Done (5 min)
- AES-256 encryption + RLS + JWT (security architecture)
- COPPA consent flow with timestamps (Migration 004)
- Investment disclaimers on all investment content
- AI Coach disclaimer clickwrap acceptance
- Community UGC disclaimer on all strategy cards
- Tax dollar-figure estimates removed from Entity Advisor

### Open Issues (10 min)
- Review LEGAL_RISK_ASSESSMENT_v1.md (13 original items + 4 new items from this audit)
- Execute DPAs immediately
- Draft ToS + Privacy Policy
- Resolve Investment Adviser Act question before launch
```

**Plugin 6 Summary — 2 Priority Fixes:**

1. Prepare legal disclosure package for investor due diligence — once entity is formed (MB-01 🟡)
2. Document regulatory inquiry protocol with clear escalation path to outside counsel (MB-02 🟡)

---

## Consolidated Action Plan

### 🔴 Pre-Launch Blockers (Must complete before any real users)

| # | Action | Plugin | Owner | Effort |
|---|---|---|---|---|
| 1 | Execute Supabase DPA (download from Supabase Trust Center, sign) | C-01, CR-01 | Founders | 2 hrs |
| 2 | Obtain and execute Anthropic DPA or confirm API terms cover GDPR requirements | C-01, CR-02 | Founders | 1 day |
| 3 | Draft and publish Privacy Policy at stable URL | C-02, LR-03, CR-03 | Legal counsel | 2–3 weeks |
| 4 | Draft and publish Terms of Service at stable URL | LR-03, CR-03 | Legal counsel | 2–3 weeks |
| 5 | Engage fintech/COPPA legal counsel | LR-01, LR-02 | Founders | 1–2 weeks (to retain) |
| 6 | Build DSR submission channel + response process | C-02 | Engineering + Legal | 1 sprint |
| 7 | Create canned response templates (DSR, privacy Q&A, investment disclaimer) | CR5-01/02/03 | Legal | 1 week |

### 🟠 Pre-App Store Submission (Before any public launch)

| # | Action | Plugin | Owner | Effort |
|---|---|---|---|---|
| 8 | Correct pricing conflict ($9.99 vs $12/mo) across all materials | LR-14 | Product + Marketing | 1 day |
| 9 | Remove "exclusive Anthropic partnership" from press materials | LR-15 | Marketing | 1 day |
| 10 | Complete Google Play data safety section | CR-03 | Engineering | 4 hrs |
| 11 | Complete Apple App Store privacy nutrition label | CR-03 | Engineering | 4 hrs |
| 12 | Implement user data deletion flow (CCPA right to erasure) | C-02 | Engineering | 1 sprint |
| 13 | Add data retention schedule to Privacy Policy + implement technically | C-03 | Engineering + Legal | 1 sprint |

### 🟡 Within 60 Days of Launch

| # | Action | Plugin | Owner | Effort |
|---|---|---|---|---|
| 14 | Create vendor contract register | LR-16 | Legal | 2 hrs |
| 15 | Create NDA template (mutual + one-way) | NDA-01 | Legal counsel | 1 week |
| 16 | Start NDA tracking register | NDA-02 | Legal | 1 hr |
| 17 | Obtain securities counsel opinion on Investment Adviser Act status | LR-02 | Legal counsel | 4–8 weeks |
| 18 | Begin Stripe onboarding (KYC takes 2–4 weeks; needed for Phase 10) | CR-05, LR-17 | Founders + Engineering | 2 hrs to start |
| 19 | Begin Plaid API access application | CR-04 | Founders + Engineering | 2 hrs to start |
| 20 | Create legal disclosure package for investor due diligence | MB-01 | Legal | 1 week |
| 21 | Document regulatory inquiry escalation protocol | MB-02 | Legal + Founders | 2 hrs |
| 22 | Document legal process / subpoena response protocol | CR5-06 | Legal | 2 hrs |

---

## Strengths — What WIY Already Has Right

This audit found significant legal groundwork already in place. These are genuine strengths:

| Strength | Evidence |
|---|---|
| COPPA consent flow implemented | `AddProfileModal.tsx`, Migration 004, `coppa_consent_at` timestamp |
| Investment disclaimers on all investment cards | `InvestmentCard.tsx` — "Popular in your tier / Based on community activity" |
| AI Coach clickwrap consent at first launch | `CoachChat.tsx` — localStorage-gated consent modal |
| Tax dollar estimates removed | Entity Advisor no longer shows "estimated annual tax savings" figures |
| Crypto tax disclaimer | `CryptoTaxReport.tsx` — "Informational purposes only" footer |
| Community UGC disclaimer | `StrategyCard.tsx` — "Not professional financial advice. Results vary." |
| No private keys stored anywhere | Confirmed by code review — read-only wallet addresses only |
| "Find a CFP" CTA throughout investment features | Confirmed by code review |
| Junior Profile community block | `is_junior_profile()` SQL function gates Community Hub |
| Strong technical security architecture | AES-256, RLS (50+ policies), JWT, brute-force lockout, input validation |
| Existing legal documents drafted | `LEGAL_RISK_ASSESSMENT_v1.md` + `TOS_PP_COUNSEL_BRIEF.md` provide a solid brief for counsel |

---

## Plugin Score Methodology

Each plugin evaluated WIY on a 0–100 scale:

| Plugin | Criteria | Weight |
|---|---|---|
| Compliance | DPAs executed, DSR workflow, data retention, COPPA program | Documentation (40%) + Implementation (60%) |
| Legal Risk Assessment | Risk register coverage, mitigation status, new finding discovery | Coverage (50%) + Accuracy (50%) |
| Contract Review | Agreement inventory, DPA status, App Store compliance, upcoming integrations | Status (60%) + Completeness (40%) |
| NDA Triage | Triage framework, templates, tracking register | Framework (40%) + Operations (60%) |
| Canned Responses | Template library completeness, approval status, escalation paths | Existence (50%) + Quality (50%) |
| Meeting Briefing | Investor readiness, regulatory protocol, counsel briefing materials | Completeness (50%) + Accuracy (50%) |

---

## Next Legal Milestones

| Milestone | Target Date | Prerequisite |
|---|---|---|
| DPAs executed (Supabase + Anthropic) | Within 2 weeks | Founders initiate |
| Legal counsel retained | Within 3 weeks | Founders initiate |
| Privacy Policy + ToS published | 4–6 weeks | Counsel engagement |
| Canned response library complete | 4 weeks | Privacy Policy draft |
| DSR workflow live | 6 weeks | Engineering sprint |
| Securities counsel opinion received | 8–12 weeks | Counsel engagement |
| App Store submission ready | Before Q2 2026 launch target | All pre-launch blockers resolved |
| Stripe onboarding complete | Phase 10 – 8 weeks | Entity formation complete |

---

*Report prepared: 2026-03-06 using legal plugin suite (Compliance · Legal Risk Assessment · Contract Review · NDA Triage · Canned Responses · Meeting Briefing). Does not constitute legal advice. Review by licensed attorney required before taking any action. See also: `docs/legal/LEGAL_RISK_ASSESSMENT_v1.md` and `docs/legal/TOS_PP_COUNSEL_BRIEF.md`.*
