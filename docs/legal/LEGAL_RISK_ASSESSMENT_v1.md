# WealthUp — Legal Risk Assessment v1.0

**Date:** 2026-03-06
**Assessor:** AI Legal Assistant (initial pass — must be reviewed by qualified legal counsel)
**Matter:** Pre-launch legal risk review of WealthUp v1.0 (web + iOS/Android mobile app)
**Status:** DRAFT — Requires review and sign-off by licensed attorney before use
**Privileged:** This document should be reviewed by legal counsel to determine whether attorney-client privilege applies.

> **IMPORTANT:** This assessment was prepared by an AI assistant to help identify and prioritize legal risks. It does not constitute legal advice and must be reviewed and validated by a licensed attorney before any action is taken or decisions are made in reliance on it. The risk ratings and recommendations are starting points for legal review, not final determinations.

---

## Executive Summary

WealthUp is a gamified wealth management platform that combines financial education, a proprietary "Wealth Score," investment intelligence, tax strategy tools, crypto tracking, AI coaching, and a community hub. The platform serves multiple household types including families with children.

This assessment identifies **13 legal risk areas** across 4 risk levels:

| Level | Count | Areas |
|---|---|---|
| 🔴 RED (Critical, 16-25) | 1 | COPPA / Children's Data |
| 🟠 ORANGE (High, 10-15) | 5 | Investment Adviser Act, Tax Practice, Privacy Policy/ToS, Data Privacy, Crypto Regulation |
| 🟡 YELLOW (Medium, 5-9) | 4 | AI Coach Liability, UGC/Community, App Store Compliance, GLBA |
| 🟢 GREEN (Low, 1-4) | 3 | WealthCoins, Referral Program, IP References |

**Immediate priorities before any public launch:**
1. Engage a licensed attorney with fintech/SEC regulatory experience
2. Conduct COPPA compliance review and implement parental consent flow (RED)
3. Determine whether Investment Adviser Act registration is required (ORANGE)
4. Draft and publish Terms of Service and Privacy Policy (ORANGE)

---

## Risk Register

| ID | Risk | Category | Severity | Likelihood | Score | Level |
|---|---|---|---|---|---|---|
| LR-01 | COPPA — children's data without verifiable parental consent | Data Privacy / Regulatory | 4 (High) | 4 (Likely) | 16 | 🔴 RED |
| LR-02 | Investment Adviser Act — unregistered investment advice | Securities / Regulatory | 5 (Critical) | 3 (Possible) | 15 | 🟠 ORANGE |
| LR-03 | Missing Terms of Service and Privacy Policy | Contract / Regulatory | 4 (High) | 3 (Possible) | 12 | 🟠 ORANGE |
| LR-04 | CCPA / GDPR — sensitive financial data without compliant privacy program | Data Privacy | 4 (High) | 3 (Possible) | 12 | 🟠 ORANGE |
| LR-05 | Tax advice / unauthorized practice — Entity Advisor and Year-End Optimizer | Regulatory / Professional | 4 (High) | 3 (Possible) | 12 | 🟠 ORANGE |
| LR-06 | Crypto regulatory risk — SEC, FinCEN, state MSB | Regulatory / Securities | 4 (High) | 3 (Possible) | 12 | 🟠 ORANGE |
| LR-07 | AI financial coach — liability for user reliance on AI guidance | Product Liability | 3 (Moderate) | 3 (Possible) | 9 | 🟡 YELLOW |
| LR-08 | Community hub UGC — user-generated financial strategies causing harm | Product Liability / IP | 3 (Moderate) | 3 (Possible) | 9 | 🟡 YELLOW |
| LR-09 | App Store / Google Play financial product compliance | Platform / Regulatory | 3 (Moderate) | 3 (Possible) | 9 | 🟡 YELLOW |
| LR-10 | GLBA — safeguards rule for non-public personal financial information | Data Privacy / Financial | 3 (Moderate) | 3 (Possible) | 9 | 🟡 YELLOW |
| LR-11 | WealthCoins — virtual currency / gambling characterization | Regulatory | 2 (Low) | 2 (Unlikely) | 4 | 🟢 GREEN |
| LR-12 | Referral program — compensated solicitation of securities | Securities | 2 (Low) | 2 (Unlikely) | 4 | 🟢 GREEN |
| LR-13 | IP risk — "Fortnite-style" branding reference | Intellectual Property | 2 (Low) | 2 (Unlikely) | 4 | 🟢 GREEN |

---

## Detailed Risk Assessments

---

### LR-01 — COPPA: Children's Data Without Verifiable Parental Consent

**Risk Level: 🔴 RED (Score: 16)**

#### Risk Description
WealthUp's "Junior Profile" feature collects personal and financial data about children (defined by the app as the "child" profile type). The Children's Online Privacy Protection Act (COPPA) imposes strict requirements on platforms that collect personal information from children under 13, including verifiable parental consent obtained before collection.

#### Background and Context
- Phase 1 (complete) implements Junior Profiles with a JuniorDashboard component, allowance tracking, chore tracking, and savings data
- GrandparentDashboard displays children's names, ages, savings balances, and 529 balances
- Children are added during household setup via the AddProfileModal with an age input field
- The CLAUDE.md security rules note "Children's data (Junior Profiles) gets extra protection — data minimization, parental consent flows" — but no COPPA consent flow is implemented or documented in any phase spec
- Code review confirms no COPPA consent gate, age verification flow, or parental consent collection UI exists in the current codebase

#### Severity Assessment: 4 (High)
COPPA violations carry FTC civil penalties of up to $51,744 per violation per day (as of 2023, adjusted periodically). The FTC has brought enforcement actions against app developers with significant penalties. App stores (Apple, Google) will reject or remove apps that violate COPPA. Reputational harm from a children's privacy violation would be severe for a consumer financial brand.

#### Likelihood Assessment: 4 (Likely)
Junior Profile functionality is fully built and shipped. No consent flow is implemented. If any child under 13 creates a profile (which the current flow permits without any age verification), COPPA is triggered and currently unsatisfied.

#### Contributing Factors
- No age verification or minimum age gate at registration
- No verifiable parental consent flow before data collection
- Children's data (names, ages, savings amounts, 529 data) stored in the same Supabase instance without COPPA-specific data handling
- Junior profiles can be created by any household admin without parental consent documentation

#### Mitigating Factors
- CLAUDE.md acknowledges the issue and flags it as a security requirement
- Community Hub is correctly blocked for Junior profiles (no community feature exposure)
- The app is not primarily marketed as a children's product

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Implement age gate — require parent to confirm child is under/over 13 and complete consent flow | High | Medium | Yes |
| Raise minimum age for independent profiles to 13+ and restrict Junior Profiles to those managed solely by adults with no data collection on the child's behalf | High | Low | Yes (interim) |
| Engage COPPA compliance counsel to design full consent and data handling program | High | Medium | Yes |
| Add "children aged 13 and under not permitted" disclaimer (incomplete — does not satisfy COPPA if minors are still reachable) | Low | Low | No (insufficient alone) |

#### Recommended Approach
1. Immediately engage COPPA-qualified counsel
2. As an interim measure, add a minimum age gate (13+) to independent profile creation with parent-only management of child data
3. For full compliance: implement a verifiable parental consent flow meeting FTC requirements (email plus) before any data is collected for a child under 13
4. Consult counsel on whether the "Junior Profile" data model requires COPPA operator status or whether a parental management model suffices

#### Residual Risk After Mitigation
ORANGE (8) — after implementing a COPPA-compliant consent flow and engaging counsel

#### Next Steps
1. Legal counsel engagement — Owner: Founders — Deadline: Before any beta testing involving children
2. Interim age gate implementation — Owner: Engineering — Deadline: Before public launch
3. Full COPPA compliance program design — Owner: Legal + Engineering — Deadline: 30 days post-counsel engagement

---

### LR-02 — Investment Adviser Act: Potential Unregistered Investment Adviser

**Risk Level: 🟠 ORANGE (Score: 15)**

#### Risk Description
WealthUp's Investment Intelligence feature (Phase 6) uses a proprietary "Match Score" algorithm to provide personalized, ranked investment recommendations to individual users. This may constitute providing personalized investment advice under the Investment Advisers Act of 1940 (and analogous state laws), which requires registration as an investment adviser or reliance on a recognized exemption.

#### Background and Context
- The Match Score calculates a 0–100 personalized relevance score for each investment recommendation using the user's specific profile data (tier, existing pillars, liquid savings, DTI, crypto status, tax utilization, etc.)
- The system produces a ranked list of the top 10 most relevant investments specifically for each user
- The feature includes framing such as "Your Top Match" and "82% match for your profile"
- The phase spec explicitly acknowledges: "WealthUp is an education and information platform, not a registered investment advisor (RIA). Every piece of investment content must be framed as 'what other users are doing' or 'general financial education'"
- Disclaimers are implemented (visible on all investment cards, per code review)
- However, the Match Score fundamentally personalizes recommendations — a factor courts and the SEC use to distinguish general education from investment advice

#### Severity Assessment: 5 (Critical)
SEC enforcement for unregistered investment advisers can result in disgorgement of all revenues, significant civil penalties, injunctions, and potential criminal referral. State enforcement is an additional parallel risk (40+ states have investment adviser statutes). Registration requirements may require restructuring the personalization features entirely if exemptions don't apply.

#### Likelihood Assessment: 3 (Possible)
The disclaimers and "educational framing" provide meaningful protection. However, the SEC's position is that disclaimers do not immunize a product from adviser status analysis — courts look to the substance of what the product does, not just how it labels itself. The Match Score's personalization, combined with the "I Did This" tracking and feedback loop, creates a stronger case for adviser characterization than pure general content would.

#### Contributing Factors
- Match Score explicitly personalizes recommendations to individual user profiles
- "One Tier Up Preview" — showing aspirational content framed as actionable next steps
- Investment Tracker ("I Did This") creates a behavioral record that looks like portfolio advice
- AI Coach can discuss investment options with users in a conversational format
- WealthUp collects compensation (app fees/subscriptions) from users who receive these recommendations

#### Mitigating Factors
- Disclaimers are implemented and visible on all investment content (confirmed by code review)
- Content is framed as community data: "X users at your tier tried this"
- "Find a CFP" CTA is present throughout
- The platform does not execute trades or hold assets
- The Match Score uses only broad categorical matching (tier, pillar type), not specific portfolio allocation advice

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Obtain SEC/state RIA registration | High (eliminates risk) | Very High | Consider for long-term |
| Restructure Match Score to remove individual personalization — show tier-level data only, not user-specific matching | High | Medium | Yes (interim) |
| Obtain legal opinion letter on investment adviser status | High | Medium | Yes (immediate) |
| Review and strengthen disclaimer language with counsel | Medium | Low | Yes |
| Ensure AI Coach never makes investment recommendations, only explains concepts | Medium | Low | Yes |

#### Recommended Approach
1. Obtain a written legal opinion from securities counsel on whether the Match Score and Investment Intelligence feature constitute investment advice under federal and applicable state law
2. Consider restructuring the Match Score to eliminate individual personalization until legal opinion is obtained
3. Strengthen disclaimers and ensure the AI Coach's prompt explicitly prohibits specific investment recommendations
4. Long-term: evaluate whether RIA registration or an exemption (e.g., the "publisher" exemption) is available

#### Residual Risk After Mitigation
YELLOW (9) — after obtaining legal opinion and restructuring personalization as recommended

#### Next Steps
1. Retain securities/fintech counsel for investment adviser status analysis — Owner: Founders — Deadline: 60 days
2. Consider removing/softening Match Score personalization pending opinion — Owner: Product + Engineering — Deadline: Before public launch
3. Review AI Coach system prompt for investment recommendation guardrails — Owner: Engineering — Deadline: Before public launch

---

### LR-03 — Missing Terms of Service and Privacy Policy

**Risk Level: 🟠 ORANGE (Score: 12)**

#### Risk Description
No Terms of Service (ToS) or Privacy Policy is visible in the WealthUp codebase, mobile app, or documentation. Both are legally required under CCPA (California), GDPR (EU/UK), App Store guidelines, Google Play policies, and general consumer protection law for any app that collects personal information.

#### Background and Context
- Code review of the entire `src/` directory and `apps/mobile/` confirms no ToS or Privacy Policy component, route, or link exists
- App Store submission requires a Privacy Policy URL before any app can be submitted
- CCPA requires a "do not sell or share my personal information" mechanism and privacy policy for businesses collecting California residents' personal data
- GDPR requires a privacy notice at or before point of data collection for EU/UK users
- The app collects significant personal and financial data

#### Severity Assessment: 4 (High)
Without a ToS, WealthUp cannot bind users to arbitration clauses, limitation of liability, or dispute resolution provisions — leaving it exposed to class action lawsuits. Without a Privacy Policy, the app will be rejected by both App Store and Google Play, CCPA/GDPR fines may apply, and the FTC's Section 5 authority over deceptive practices is engaged.

#### Likelihood Assessment: 3 (Possible)
The app cannot launch on App Store or Google Play without a Privacy Policy (App Store Connect requires the URL before submission). This is a near-certain blocker for App Store launch. CCPA enforcement for missing privacy policies is increasingly active.

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Engage legal counsel to draft tailored ToS and Privacy Policy | High | Medium | Yes |
| Use a privacy policy generator as interim measure (e.g., Termly, iubenda) while counsel drafts comprehensive versions | Medium (interim only) | Low | Yes (bridge only) |
| Add Privacy Policy URL to App Store Connect submission metadata | Low (metadata only — doesn't satisfy legal requirements) | Low | Yes (but not sufficient alone) |

#### Recommended Approach
1. Engage counsel to draft ToS and Privacy Policy tailored to WealthUp's data collection practices
2. As an interim bridge for App Store submission, use a generator tool to create initial versions
3. Ensure Privacy Policy specifically addresses: Plaid data, Anthropic AI data processing, crypto wallet data, children's data, and financial data retention
4. Publish both documents at a stable URL (e.g., wealthup.app/privacy, wealthup.app/terms) and link from app onboarding

#### Next Steps
1. Draft and publish Privacy Policy — Owner: Legal — Deadline: Before App Store submission
2. Draft and publish Terms of Service — Owner: Legal — Deadline: Before public launch
3. Add links to both documents in app onboarding flow — Owner: Engineering — Deadline: Before public launch

---

### LR-04 — CCPA / GDPR: Sensitive Financial Data Without Compliant Privacy Program

**Risk Level: 🟠 ORANGE (Score: 12)**

#### Risk Description
WealthUp collects sensitive personal financial information including income data, asset balances, debt levels, tax vehicle utilization, crypto holdings, and investment activity. This triggers obligations under the California Consumer Privacy Act (CCPA/CPRA), the EU General Data Protection Regulation (GDPR), and analogous state laws.

#### Background and Context
- The app collects income streams, savings rates, debt-to-income ratios, tax vehicle types and utilization, crypto wallet addresses, and wealth scores
- Data is transmitted to the Anthropic Claude API for AI coaching (aggregated summaries per the code, but still personal data triggering GDPR/CCPA processing obligations)
- Data is stored in Supabase (likely AWS-hosted — data residency questions for GDPR)
- Financial data is categorized as "sensitive personal information" under CCPA/CPRA and "special categories" or highly sensitive data under GDPR
- No Data Processing Agreement (DPA) with Anthropic or Supabase is documented
- No data retention policy is implemented or documented
- No user data deletion flow is implemented (though Supabase RLS enables it technically)

#### Severity Assessment: 4 (High)
CCPA/CPRA fines up to $7,500 per intentional violation. GDPR fines up to 4% of global annual turnover or €20M. FTC enforcement for deceptive or unfair data practices. Class action exposure under California's private right of action for data breaches.

#### Likelihood Assessment: 3 (Possible)
The security architecture is strong (AES-256, RLS, JWT), but the legal compliance layer (DPAs, retention policies, user rights workflows) appears absent. A regulatory inquiry or data subject access request would expose these gaps.

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Execute DPAs with Anthropic and Supabase | High | Low | Yes (immediate) |
| Implement data subject rights flows (access, deletion, portability) | High | Medium | Yes |
| Define and implement data retention and deletion schedules | High | Medium | Yes |
| Conduct data mapping / processing inventory | High | Medium | Yes |
| Engage privacy counsel to design CCPA/GDPR compliance program | High | Medium | Yes |

#### Next Steps
1. Execute DPAs with Anthropic and Supabase — Owner: Legal — Deadline: Before public launch
2. Implement user data deletion flow (CCPA/GDPR right to erasure) — Owner: Engineering — Deadline: Before public launch
3. Conduct data mapping exercise to document all data flows — Owner: Legal + Engineering — Deadline: 30 days post-counsel engagement

---

### LR-05 — Tax Practice / Unauthorized Practice of Law: Entity Advisor

**Risk Level: 🟠 ORANGE (Score: 12)**

#### Risk Description
The Tax Strategy Hub includes an Entity Type Advisor that provides specific business structure recommendations (Sole Prop / LLC / S-Corp / C-Corp) with "estimated annual tax savings at their income level." This may constitute the unauthorized practice of law (UPL) or unlicensed tax advice in jurisdictions that restrict such recommendations to licensed attorneys or CPAs.

#### Background and Context
- EntityAdvisor.tsx produces a "Recommendation card" with a recommended entity structure and "estimated annual tax savings"
- The Year-End Tax Optimizer provides specific action items including "Consider Roth conversion if in lower tax bracket this year" — which requires knowledge of the user's specific tax situation
- The Tax Calendar and beneficiary audit tool provide specific compliance guidance
- A "Talk to a CPA" CTA is present in the Entity Advisor (mitigating)
- Disclaimer is present: "This is educational guidance only. Consult a licensed CPA or tax attorney before forming any entity structure." (confirmed by code review — mitigating)

#### Severity Assessment: 4 (High)
State bar associations and state CPA boards have brought enforcement actions against software and online tools for UPL. Tax advice by unlicensed persons can expose the company to state enforcement, injunctions, and refund obligations. In extreme cases, principals can face personal liability.

#### Likelihood Assessment: 3 (Possible)
The disclaimers are in place and the recommendation is framed as educational. However, the specificity of the Entity Advisor (named entity types + dollar savings estimates) makes it more susceptible to UPL characterization than generic educational content.

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Remove specific entity type recommendations; replace with decision-tree framework that describes tradeoffs without recommending a specific structure | High | Medium | Yes |
| Remove "estimated annual tax savings" figures entirely | High | Low | Yes (immediate) |
| Obtain opinion letters from CPA/tax attorneys on permissibility in key states | Medium | Medium | Consider |
| Strengthen disclaimer to be more prominent and specific | Medium | Low | Yes |

#### Next Steps
1. Remove or soften "estimated annual tax savings" from Entity Advisor output — Owner: Engineering — Deadline: Before public launch
2. Consult tax/legal counsel on UPL exposure for Entity Advisor feature — Owner: Legal — Deadline: 60 days
3. Consider restructuring Entity Advisor output to educational tradeoffs rather than specific recommendations — Owner: Product — Deadline: Before public launch

---

### LR-06 — Crypto Regulatory Risk: SEC / FinCEN / State MSB Laws

**Risk Level: 🟠 ORANGE (Score: 12)**

#### Risk Description
WealthUp's crypto features — including portfolio tracking, cost basis calculation, Form 8949 CSV export, DeFi yield tracking, and crypto income pillar classification — touch on multiple areas of active regulatory scrutiny including SEC securities classification of crypto assets, FinCEN Bank Secrecy Act / AML requirements, and state money services business (MSB) licensing.

#### Background and Context
- CostBasisTracker.tsx and CryptoTaxReport.tsx generate data formatted for IRS Form 8949 (realized gains/losses)
- The crypto income pillar auto-classifies DeFi staking rewards as "passive income"
- Multiple chains are supported: Bitcoin, Ethereum, Solana, Polygon, BNB, Avalanche
- Exchange API connections are planned (future)
- Private keys are never stored (confirmed by code review — mitigating)
- The platform does not execute crypto transactions (mitigating)

#### Severity Assessment: 4 (High)
The SEC and CFTC are actively enforcing crypto regulations. Providing tax reporting tools that classify certain tokens as capital gains assets could create liability if those tokens are later deemed securities. FinCEN MSB registration requirements apply to certain businesses dealing in virtual currency. Penalties include substantial fines and potential criminal referral.

#### Likelihood Assessment: 3 (Possible)
WealthUp does not hold, transmit, or exchange crypto — it is a read-only tracking and reporting tool. This significantly reduces MSB risk. However, the Form 8949 export and tax classification features create regulatory surface area that warrants legal review.

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Obtain legal opinion on MSB classification for current feature set | High | Medium | Yes |
| Add disclaimer to crypto tax report: "This report is for informational purposes only. Consult a tax professional before filing." | Medium | Low | Yes |
| Remove Form 8949 CSV header/label from export (produce generic CSV, let user/CPA file correctly) | Medium | Low | Consider |
| Monitor SEC guidance and adjust token classification disclaimers accordingly | Medium | Ongoing | Yes |

#### Next Steps
1. Retain crypto-specialized counsel for regulatory classification opinion — Owner: Legal — Deadline: Before enabling live exchange API connections
2. Add tax report disclaimer to CryptoTaxReport.tsx — Owner: Engineering — Deadline: Before public launch
3. Monitor SEC crypto guidance updates quarterly — Owner: Legal — Ongoing

---

### LR-07 — AI Financial Coach: Liability for User Reliance on AI Guidance

**Risk Level: 🟡 YELLOW (Score: 9)**

#### Risk Description
WealthUp's AI Wealth Coach (powered by Claude / Anthropic SDK) provides personalized financial guidance in a conversational format. Users may rely on AI responses to make significant financial decisions, creating potential liability if guidance is incorrect, incomplete, or unsuitable for the user's specific circumstances.

#### Background and Context
- CoachChat.tsx and CoachScreen.tsx implement a full conversational AI coach
- System prompt instructs the AI: "You are NOT a licensed financial advisor and must always recommend consulting a professional"
- Disclaimers are visible: "Financial education only — not personalized investment advice" (confirmed by code review)
- AI receives aggregated context (tier, score, pillar count) but not raw financial data (per security requirements — mitigating)
- Proactive nudges trigger automatically on score changes and deadlines — users may not actively consent to receiving these
- API key is currently configured with `dangerouslyAllowBrowser: true` which exposes the key in the browser bundle (SAST finding M-7 — marked as FIXED in CLAUDE.md, but warranting legal awareness as it affects security posture)

#### Severity Assessment: 3 (Moderate)
If a user makes a poor financial decision based on AI guidance and suffers material harm, a lawsuit is possible. However, liability is limited by: clear disclaimers, absence of specific financial data in prompts, and the difficulty of proving causation between AI guidance and user harm.

#### Likelihood Assessment: 3 (Possible)
As AI use in financial contexts grows, so does consumer reliance on AI recommendations. Some users will inevitably over-rely on the coach despite disclaimers.

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Include AI disclaimer acceptance at first coach interaction (clickwrap) | High | Low | Yes |
| Move AI API calls to backend proxy (eliminates dangerouslyAllowBrowser, adds server-side safety layer) | High | Medium | Yes |
| Add topic guardrails: coach should refuse to recommend specific securities, tax strategies, or entity structures | High | Low | Yes |
| Include AI coaching scope and limitations in ToS | Medium | Low | Yes |

#### Next Steps
1. Add first-launch disclaimer acceptance for AI coach feature — Owner: Engineering — Deadline: Before public launch
2. Move Anthropic API calls to backend proxy — Owner: Engineering — Deadline: Before production launch
3. Review and harden AI Coach system prompt topic guardrails with counsel — Owner: Product + Legal — Deadline: 60 days

---

### LR-08 — Community Hub UGC: User-Generated Financial Strategies

**Risk Level: 🟡 YELLOW (Score: 9)**

#### Risk Description
The Community Hub allows users to share financial strategies that other users can adopt and follow. If a user follows a community strategy and suffers financial harm, WealthUp may face claims as the platform operator.

#### Background and Context
- ShareStrategyModal.tsx allows users to submit strategies anonymously
- A basic PII regex check is implemented (screens for phone numbers, emails, dollar amounts >$999)
- Strategies are displayed with adoption counts and "avg. Wealth Score improvement" statistics
- The "I Did This" feature creates a mechanism where users explicitly act on community strategies
- No human moderation or licensed professional review process is documented
- CFP-verified badge (`isVerified` field) exists in the data model but the verification process is not documented

#### Severity Assessment: 3 (Moderate)
If a fraudulent or harmful strategy is shared and widely adopted (e.g., a Ponzi-adjacent scheme framed as a wealth strategy), WealthUp could face regulatory scrutiny and civil claims. Section 230 immunity may be limited for financial advice platforms.

#### Likelihood Assessment: 3 (Possible)
At scale, bad actors will attempt to misuse the community feature. The anonymity of contributions (by design) reduces accountability.

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Add human moderation workflow for strategy submissions | High | Medium | Yes |
| Implement CFP verification process for "verified" badge and require all verified strategies to be reviewed | High | Medium | Yes |
| Add disclaimer to every strategy card | Medium | Low | Yes |
| Implement reporting mechanism for harmful strategies | Medium | Low | Yes |
| Define content policy in ToS prohibiting specific investment recommendations | Medium | Low | Yes |

#### Next Steps
1. Define community content policy and moderation workflow — Owner: Legal + Product — Deadline: Before community feature launch
2. Add visible disclaimer to all strategy cards: "Community strategies are not professional financial advice" — Owner: Engineering — Deadline: Before community feature launch
3. Implement user reporting mechanism for harmful strategies — Owner: Engineering — Deadline: Before community feature launch

---

### LR-09 — App Store / Google Play Financial Product Compliance

**Risk Level: 🟡 YELLOW (Score: 9)**

#### Risk Description
Apple App Store and Google Play have specific guidelines for financial apps, particularly those offering investment recommendations, trading, or financial management tools. WealthUp's investment intelligence and AI coaching features may trigger additional review requirements or require regulatory licensing disclosures.

#### Background and Context
- Apple App Store Review Guideline 5.2.4 and 3.1.4 address apps that facilitate financial instruments
- Google Play's Financial Services policy requires apps offering investment advice to be licensed or include specific disclosures
- App Store Financial Services category requires disclosure of all fees, risks, and regulatory status
- The L-3 finding from the SAST report (ITSAppUsesNonExemptEncryption) is already flagged as a pre-submission item

#### Severity Assessment: 3 (Moderate)
App rejection or post-launch removal would be a significant business disruption. Re-review cycles with Apple and Google can take weeks.

#### Likelihood Assessment: 3 (Possible)
Apple and Google have become more rigorous in reviewing financial apps, particularly those offering investment recommendations or wealth management features. The "Investment Intelligence" name and personalized recommendations may trigger additional scrutiny.

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Review App Store Financial Services guidelines with counsel before submission | High | Low | Yes |
| Add required regulatory disclosures to App Store listing metadata | High | Low | Yes |
| Ensure Privacy Policy URL is provided at submission | High | Low | Yes (critical for submission) |
| Consult App Store / Play Store specialist in advance of submission | Medium | Medium | Consider |

#### Next Steps
1. Review Apple App Store Review Guidelines §3.1.4 and §5.2.4 for financial product compliance — Owner: Legal + Product — Deadline: 30 days before submission
2. Prepare App Store metadata with required financial disclosures — Owner: Marketing + Legal — Deadline: Before submission
3. Confirm Privacy Policy URL is live and accessible — Owner: Legal — Deadline: Before submission

---

### LR-10 — GLBA: Gramm-Leach-Bliley Act Safeguards Rule

**Risk Level: 🟡 YELLOW (Score: 9)**

#### Risk Description
If WealthUp accesses bank and investment account data via Plaid (planned integration), it may qualify as a "financial institution" under the Gramm-Leach-Bliley Act (GLBA), triggering obligations including a written information security program (ISP), a privacy notice, and safeguards appropriate to the size and complexity of the business.

#### Background and Context
- Plaid API integration is planned (Phase roadmap) for bank and investment account linking
- The app collects "nonpublic personal financial information" (NPFI) as defined by GLBA from users
- An information security architecture is documented (AES-256, JWT, RLS) which partially satisfies GLBA safeguards
- No formal GLBA privacy notice or ISP is documented
- The FTC's GLBA Safeguards Rule was updated in 2023 with more prescriptive technical requirements

#### Severity Assessment: 3 (Moderate)
GLBA violations can result in FTC enforcement and civil liability. The updated Safeguards Rule requires specific technical and administrative controls that a startup may not yet have fully implemented.

#### Likelihood Assessment: 3 (Possible)
The risk is contingent on Plaid integration. If Plaid is connected, GLBA qualification is highly likely.

#### Mitigation Options

| Option | Effectiveness | Cost/Effort | Recommended? |
|---|---|---|---|
| Before enabling Plaid integration, obtain GLBA compliance assessment | High | Medium | Yes |
| Draft GLBA-compliant privacy notice and information security program | High | Medium | Yes |
| Conduct annual security risk assessments (required by updated Safeguards Rule) | High | Ongoing | Yes |

#### Next Steps
1. Obtain GLBA applicability opinion from financial regulatory counsel before enabling Plaid — Owner: Legal — Deadline: Before Plaid integration sprint
2. Draft information security program document based on existing security architecture — Owner: Legal + Engineering — Deadline: Before Plaid integration

---

### LR-11 — WealthCoins: Virtual Currency / Gambling Characterization

**Risk Level: 🟢 GREEN (Score: 4)**

#### Risk Description
WealthCoins are earned through in-app engagement and spent on cosmetic avatar items. This earn/spend mechanic could theoretically attract scrutiny under virtual currency regulations or gambling laws in certain jurisdictions if the coins acquired monetary value or were associated with chance-based mechanics.

#### Background and Context
- Code review confirms WealthCoins are earned only through defined financial engagement activities (connecting accounts, improving score, daily check-in)
- WealthCoins are spent only on cosmetic wardrobe items for avatars
- No real-money purchase of WealthCoins is implemented or planned
- No conversion of WealthCoins to real currency exists
- The earn mechanic is based entirely on user financial behavior, not chance

#### Severity Assessment: 2 (Low)
Risk is low because the coins have no monetary value, cannot be converted to currency, and are earned through deterministic behavior (not gambling).

#### Likelihood Assessment: 2 (Unlikely)
Regulators generally focus on virtual currencies with real-world monetary value or that enable gambling mechanics. WealthCoins do neither.

#### Recommended Action: Accept and monitor. Add language to ToS clarifying WealthCoins have no monetary value and are non-transferable.

---

### LR-12 — Referral Program: Compensated Solicitation Risk

**Risk Level: 🟢 GREEN (Score: 4)**

#### Risk Description
The referral program awards +250 XP and +25 WealthCoins for successful referrals. If WealthCoins were ever redeemable for monetary value, this could potentially be characterized as compensated solicitation of customers for a securities-related product.

#### Background and Context
- Referral rewards are purely in-app (XP and WealthCoins only)
- WealthCoins are cosmetic-only with no monetary value
- No referral commissions in real currency are paid
- Program is standard for consumer apps and is well within SEC no-action letter guidance for non-monetary referral programs

#### Recommended Action: Accept. Confirm in ToS that referral rewards have no monetary value. Monitor if WealthCoins gain any monetary dimension in future product roadmap.

---

### LR-13 — Intellectual Property: "Fortnite-Style" Branding Reference

**Risk Level: 🟢 GREEN (Score: 4)**

#### Risk Description
CLAUDE.md describes the avatar system as "Fortnite-style cosmetics tied to financial milestones." This is currently an internal architectural reference. If used in external marketing materials, it could attract trademark or trade dress claims from Epic Games.

#### Background and Context
- The reference appears only in CLAUDE.md (internal documentation)
- No "Fortnite" branding appears in user-facing UI components (confirmed by code review)
- The avatar system is an original design with no direct Fortnite visual copying

#### Recommended Action: Accept. Remove the "Fortnite-style" reference from CLAUDE.md and any other documentation that could become discoverable. Replace with neutral internal description (e.g., "cosmetic avatar customization system"). Ensure external marketing never references Fortnite.

---

## Summary Action Plan

### Immediate (Before Any Beta Testing with Real Users)

| Priority | Action | Owner | Risk IDs |
|---|---|---|---|
| 1 | Engage fintech/securities legal counsel | Founders | All |
| 2 | Engage COPPA-qualified privacy counsel | Founders | LR-01 |
| 3 | Add age gate and interim parental consent flow for Junior Profiles | Engineering | LR-01 |
| 4 | Move Anthropic API calls to backend proxy (remove dangerouslyAllowBrowser) | Engineering | LR-07 |
| 5 | Add first-launch AI coach disclaimer acceptance (clickwrap) | Engineering | LR-07 |

### Before Public Launch (App Store Submission)

| Priority | Action | Owner | Risk IDs |
|---|---|---|---|
| 6 | Draft and publish Privacy Policy | Legal | LR-03, LR-04 |
| 7 | Draft and publish Terms of Service | Legal | LR-03, LR-07, LR-08 |
| 8 | Execute DPAs with Anthropic and Supabase | Legal | LR-04 |
| 9 | Remove "estimated annual tax savings" from Entity Advisor | Engineering | LR-05 |
| 10 | Harden investment content framing — remove Match Score personalization pending legal opinion | Product / Engineering | LR-02 |
| 11 | Add disclaimers to community strategy cards | Engineering | LR-08 |
| 12 | Add crypto tax report disclaimer | Engineering | LR-06 |
| 13 | Review App Store financial product guidelines | Legal | LR-09 |

### Within 60 Days of Launch

| Priority | Action | Owner | Risk IDs |
|---|---|---|---|
| 14 | Obtain securities counsel opinion on Investment Adviser Act status | Legal | LR-02 |
| 15 | Implement user data deletion flow (CCPA right to erasure) | Engineering | LR-04 |
| 16 | Consult crypto regulatory counsel before enabling exchange APIs | Legal | LR-06 |
| 17 | Obtain GLBA applicability opinion before enabling Plaid | Legal | LR-10 |
| 18 | Design community content moderation workflow | Legal / Product | LR-08 |

---

## Existing Risk Mitigations (Strengths)

The following protections are already in place and represent a solid foundation for the legal compliance program:

- **Investment Disclaimers:** Visible, non-collapsible disclaimers on all investment cards and AI coach screens (confirmed by code review)
- **"Find a CFP" CTA:** Present throughout investment and AI coach features
- **Entity Advisor Disclaimer:** "Educational guidance only. Consult a licensed CPA or tax attorney." — present in the built component
- **AI Coach System Prompt:** Instructs Claude to disclaim licensed advisor status on every interaction
- **Crypto Private Key Policy:** Never requested or stored anywhere in the UI (confirmed by code review)
- **Community Anonymization:** Real names and financial figures are never surfaced in community views — avatar + tier only
- **Junior Profile Community Block:** Junior profiles cannot access Community Hub (confirmed by code review)
- **Security Architecture:** AES-256 encryption, RLS on all tables, JWT auth, input validation — strong technical security posture

---

## Recommended Legal Counsel Profiles

Given WealthUp's risk areas, the following counsel types are recommended:

1. **Fintech / Securities Regulatory Counsel** (Priority 1) — for Investment Adviser Act analysis, GLBA, and crypto regulatory questions. Look for firms with SEC enforcement defense experience and fintech startup clients.

2. **Privacy / COPPA Counsel** (Priority 1) — for COPPA compliance program design, CCPA/GDPR program implementation, and DPA negotiations.

3. **Consumer Protection / Financial Products Counsel** (Priority 2) — for ToS and Privacy Policy drafting, App Store compliance, and UGC liability.

---

*This assessment is prepared as an initial pass to identify and prioritize legal risk areas. It does not constitute legal advice. All findings should be reviewed and validated by qualified legal counsel before any decisions are made. Risk ratings reflect the assessor's judgment based on publicly available information about the WealthUp product and may change materially as additional facts are developed.*

*Prepared: 2026-03-06 | Next scheduled review: Prior to App Store submission or material product changes*
