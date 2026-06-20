# Wealth In You — Legal Operational Protocols

**Version:** 1.0
**Date:** 2026-03-06
**Owner:** Legal / Founders
**Review:** Quarterly, or after any incident, regulatory inquiry, or material product change

> This document contains three operational protocols: (1) Regulatory Inquiry Response, (2) Data Retention Schedule, and (3) App Store Compliance Checklist. All protocols require review by qualified legal counsel before use.

---

## Protocol 1 — Regulatory Inquiry & Subpoena Response

### Overview

WIY may receive formal inquiries from government agencies (SEC, FTC, state attorneys general, state bar associations, law enforcement, tax authorities) or formal legal process (subpoenas, court orders, civil investigative demands). This protocol ensures every such inquiry is handled correctly, consistently, and with counsel involvement.

**The cardinal rule: Never respond substantively to any regulatory inquiry or legal process without outside counsel review.**

---

### Trigger Events

This protocol is activated by receipt of any of the following:

| Document Type | Examples |
|---|---|
| Subpoena | Civil or criminal subpoena for documents or testimony |
| Court Order | Order compelling disclosure of data or appearance |
| Civil Investigative Demand (CID) | FTC, state AG investigation |
| Regulatory Inquiry | SEC, FINRA, state securities regulator inquiry letter |
| Law Enforcement Request | FBI, Secret Service, IRS, state police data requests |
| State Bar / CPA Board | Inquiry related to UPL or unlicensed tax practice claims |
| COPPA Enforcement | FTC child privacy inquiry |
| National Security Letter | FBI request (special handling — see Step 6) |

---

### Response Protocol — Step by Step

**STEP 1 — Receive and Acknowledge Receipt (Day 0)**

- Receive the document (email, postal mail, hand delivery)
- **Do not open or read** the full contents until Step 2 is complete
- Note: date received, delivery method, agency/party name, any visible deadline
- Acknowledge receipt to the sender with: *"We have received your correspondence and are reviewing it with counsel. We will respond within the required timeframe."*
- **Do not provide any substantive information or data at this step**

**STEP 2 — Notify Founders and Counsel (Day 0 — within 4 hours)**

- Contact all founders immediately (text + email)
- Contact outside counsel by phone — even if outside business hours
- Forward the inquiry document to counsel immediately
- **Do not discuss the inquiry contents with any non-founder employee or third party pending counsel review**

**STEP 3 — Implement Litigation Hold (Day 0)**

A litigation hold preserves all potentially relevant data and suspends normal data deletion processes. Activate as follows:

- Identify all data, documents, and communications that could be relevant to the inquiry
- Suspend all automated deletion processes for relevant data categories
- Notify any team members who may have relevant data (after counsel advises on scope)
- Document: hold activation date, scope, notified personnel

*Do not delete, move, or modify any potentially relevant data from the moment the inquiry is received, even if it would otherwise be subject to routine deletion.*

**STEP 4 — Counsel Analysis and Response Drafting (Day 1–14, depending on deadline)**

Counsel will:
- Assess the validity and scope of the inquiry
- Determine what data/information is required to be produced (if any)
- Draft or approve all response communications
- Advise on whether to seek a protective order or motion to quash (if applicable)
- Advise on whether and when to notify affected users (if required or appropriate)

**STEP 5 — Response (Per Counsel Instruction)**

- All responses are sent only after counsel review and approval
- All document productions are reviewed by counsel before delivery
- Produce only the minimum data responsive to the valid legal request

**STEP 6 — National Security Letters (Special Handling)**

National Security Letters (NSLs) typically include a non-disclosure order prohibiting disclosure of the letter's existence. If WIY receives an NSL:
- Immediately contact outside counsel
- Do not disclose the receipt of the NSL to anyone other than counsel and directly affected founders
- Counsel will advise on response obligations and any available legal challenges

**STEP 7 — Log and Close**

After the inquiry is resolved:
- Log in the Legal Matters Register (create in docs/legal/LEGAL_MATTERS_LOG.md)
- Entry should include: inquiry type, agency, receipt date, response date, outcome, data produced, counsel involved
- Update data retention holds as appropriate
- Conduct a post-inquiry review if the inquiry revealed a product or process gap

---

### Escalation Contacts

| Contact | Role | When to Contact |
|---|---|---|
| [Founder 1 Name] — [phone] | CEO / Signatory Authority | All regulatory inquiries |
| [Founder 2 Name] — [phone] | CTO / Data Custodian | Any inquiry involving user data |
| [Outside Counsel] — [phone/email] | Legal Counsel | All regulatory inquiries — same day |

---

### Common Scenarios

**"A user filed a complaint with the FTC about the AI Coach advice."**
→ Activate this protocol. Even if the user's complaint seems unfounded, the FTC inquiry (if one comes) needs counsel involvement. Preserve all AI Coach logs related to that user.

**"A state bar association sent a letter questioning whether the Entity Advisor constitutes UPL."**
→ Activate this protocol. This is a regulatory inquiry. Do not respond without counsel review. Provide counsel with access to the Entity Advisor feature and any disclaimers.

**"Law enforcement is asking for information about a specific user account."**
→ Activate this protocol. Law enforcement requests without a warrant or court order can be declined in most circumstances. Counsel must review the request before any data is produced.

---

---

## Protocol 2 — Data Retention Schedule

### Purpose

This schedule defines how long WIY retains each category of user data, and when and how it is deleted. A published and implemented retention schedule is required for CCPA/GDPR compliance and reduces WIY's liability exposure by limiting the volume of data that could be implicated in a breach or legal action.

---

### Retention Schedule

| Data Category | Retention Period | Deletion Trigger | Method |
|---|---|---|---|
| **Account & profile data** | Retained while account is active | Account deletion request or account termination | Hard delete from all active tables within 30 days |
| **Financial profile data** (income, savings, DTI, pillars) | Retained while account is active | Account deletion request | Hard delete within 30 days |
| **Wealth Score history** | Retained while account is active | Account deletion request | Hard delete within 30 days |
| **Gamification data** (XP, badges, levels, coins) | Retained while account is active | Account deletion request | Hard delete within 30 days |
| **AI Coach conversations** (if history enabled) | Retained while session history is enabled | User disables history, or account deletion | Hard delete within 30 days of deletion request |
| **Community strategies** (anonymized) | May be retained indefinitely in anonymized form | Never (no PII; data is already de-identified) | No deletion required (no PII link) |
| **Transaction logs / audit logs** | 12 months (rolling) | Automatic — rolling deletion | Automated daily purge of records >12 months |
| **Security logs** (login attempts, auth events) | 90 days (rolling) | Automatic | Automated daily purge of records >90 days |
| **Database backups** | 90 days | Automatic | Backup rotation — backups older than 90 days overwritten |
| **Data subject to active litigation hold** | Duration of hold | Hold lifted by counsel instruction | Manual deletion after hold is formally lifted |
| **COPPA consent records** | 3 years after child's account is closed OR child turns 13 + 3 years | Whichever is later | Manual deletion per schedule |
| **Payment/billing records** | 7 years (IRS / accounting requirements) | Automatically retained for statutory period | Financial records system |
| **Crash reports and error logs** | 30 days | Automatic | Automated rotation |

### Implementation Requirements

**Engineering tasks to implement this schedule (Phase 9 / Phase 10 sprint):**

| Task | Priority | Notes |
|---|---|---|
| Implement account deletion API that hard-deletes all active table rows | 🔴 Pre-launch | Must cover all 19 Supabase tables |
| Verify Supabase backup retention is configured to 90-day rotation | 🔴 Pre-launch | Check in Supabase Dashboard → Database → Backups |
| Set up automated log rotation (security logs: 90 days; audit logs: 12 months) | 🟠 Pre-launch | Can use Supabase scheduled Edge Functions or cron |
| Build "Download My Data" export function for CCPA portability | 🟠 Pre-launch | JSON export of all user-owned data |
| Add data retention policy to Privacy Policy (completed in PP draft) | 🟠 Pre-launch | Cross-reference this schedule |

---

### Data Deletion on Account Termination

When a user deletes their account (or WIY terminates an account):

1. **Immediately:** Lock account, prevent new data entry
2. **Within 24 hours:** Send confirmation email to user
3. **Within 30 days:**
   - Hard-delete all rows from: `users`, `profiles`, `wealth_score_history`, `income_pillars`, `investments`, `crypto_wallets`, `xp_events`, `badges`, `chat_messages`, `notifications`
   - Soft-delete community strategies (replace user_id with NULL; strategy content may be retained anonymized)
4. **Within 90 days:** Backups containing deleted user data are overwritten by backup rotation
5. **Log:** Record deletion completion date in deletion log for compliance audit trail

---

---

## Protocol 3 — App Store Compliance Checklist

### Purpose

Both the Apple App Store and Google Play Store have specific requirements for financial applications. This checklist ensures all requirements are met before any submission. A failed submission or post-launch removal would be a significant business disruption.

---

### Apple App Store — Pre-Submission Checklist

**Privacy and Legal Requirements:**

- [ ] **Privacy Policy URL** — Live, accessible URL published before submission (required — submission blocked without this). Target: wealthin.you/privacy
- [ ] **Terms of Service URL** — Live, accessible URL. Target: wealthin.you/terms
- [ ] **App Privacy "Nutrition Label"** completed in App Store Connect:
  - Data Used to Track You: [None — WIY does not use data for cross-app tracking — confirm with counsel]
  - Data Linked to You: Financial info (income data, savings data), Contact info (email), Usage data
  - Data Not Linked to You: Crash data, App performance data
- [ ] **Encryption Export Compliance:** Set `ITSAppUsesNonExemptEncryption = YES` in app's Info.plist. Complete the Encryption Export Compliance documentation in App Store Connect. (This is the L-3 finding from the SAST report — documented but not yet submitted)
- [ ] **COPPA / Children's Data:** If app falls under "Kids" category — it does not, but confirm with counsel. Standard review applies.

**Financial Product-Specific Requirements:**

- [ ] **Regulatory Status Disclosure** (App Store Review Guideline §3.1.4 / §5.2.4): Financial apps must disclose if they are regulated or not. Prepare app store listing description noting: "Wealth In You is a financial education platform. It is not a registered investment adviser, broker-dealer, CPA, or financial planner."
- [ ] **Investment Disclaimer visible in app:** Confirm disclaimers are visible on all investment-related screens before submission
- [ ] **No Guaranteed Returns:** Ensure no marketing copy or in-app copy implies guaranteed financial returns

**Technical Requirements:**

- [ ] App passes all App Store validation checks (no missing icons, launch screens, invalid bundles)
- [ ] Minimum iOS version set appropriately (recommend iOS 16+)
- [ ] All required permissions have usage description strings (camera, Face ID, etc.)
- [ ] Camera permission removed from app.json if camera feature not shipped (SAST finding M-8)
- [ ] No private API usage
- [ ] In-App Purchase (IAP) products created in App Store Connect for paid tiers (required before subscription purchase is available)
- [ ] `expo-doctor` run and all issues resolved

**Submission:**

- [ ] App Store Connect listing complete: name, subtitle, description, keywords, screenshots (iPhone 6.7", iPad)
- [ ] Privacy Policy URL entered in App Store Connect metadata
- [ ] Age rating completed (4+ for no objectionable content; confirm with counsel if 17+ financial product rating needed)

---

### Google Play Store — Pre-Submission Checklist

**Privacy and Legal Requirements:**

- [ ] **Privacy Policy URL** — Live URL added to Play Console store listing (required)
- [ ] **Data Safety Section** completed in Play Console → App Content → Data Safety:
  - Does the app collect or share any of the required data types? Yes — financial info, email
  - Select all data types collected: Email address, Financial info (income data, savings rate, investment info), App interactions, Crash logs
  - Confirm: No data sold to third parties
  - Confirm: User data encrypted in transit and at rest
  - Confirm: User can request data deletion
- [ ] **Financial Services Declaration:** Play Console → App Content → Financial Features. Declare: Not a money transmitter; not an investment adviser; educational platform only

**Policy Compliance:**

- [ ] **Financial Services Policy compliance:** Review current Google Play Financial Services policy before submission. Key requirements: Must disclose fee structures; must not make false claims about returns; must include all required regulatory information
- [ ] **Payments policy:** In-app subscription billing must use Google Play Billing Library (not direct Stripe for purchases on Android — platform rules). Confirm with Engineering.
- [ ] **Impersonation Policy:** Confirm no branding elements could be confused with real financial institutions

**Technical Requirements:**

- [ ] Target API level meets current Google Play requirements (minimum targetSdk per current Google policy)
- [ ] 64-bit compliance (required for all new apps)
- [ ] App signing configured in Play Console (upload key vs Play App Signing — recommend Play App Signing)

---

### Ongoing Compliance (Post-Launch)

| Action | Frequency | Owner |
|---|---|---|
| Review App Store Review Guidelines updates | Quarterly | Engineering / Legal |
| Review Google Play policy updates | Quarterly | Engineering / Legal |
| Update Privacy Nutrition Label if data practices change | Within 30 days of change | Engineering |
| Update Data Safety section if data practices change | Within 30 days of change | Engineering |
| Respond to App Store / Play Store policy violation notices | Within 5 business days | Founders + Legal |

---

*All protocols in this document are pre-publication drafts requiring qualified legal counsel review before use. Regulatory inquiry response in particular must be reviewed by counsel who can advise on WIY's specific legal situation.*

*Document version: 1.0 | Date: 2026-03-06 | Next review: 2026-06-06 or after any incident*
