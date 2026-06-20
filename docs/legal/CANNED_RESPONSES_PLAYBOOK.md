# Wealth In You (WIY) — Canned Responses Playbook

**Version:** 1.0
**Date:** 2026-03-06
**Owner:** Legal / Customer Success
**Review Frequency:** Quarterly, or after any material product or policy change

> **IMPORTANT:** These templates are starting-point drafts prepared by an AI assistant. They must be reviewed and approved by qualified legal counsel before any template is used in a response to a real user, regulator, or third party. Do not use these templates verbatim until counsel has signed off. Responses involving actual legal process (subpoenas, regulatory inquiries) must be routed to outside counsel before any reply is sent.

---

## How to Use This Playbook

1. **Match the inquiry type** to one of the 6 categories below
2. **Check the escalation triggers** — if any apply, escalate before responding
3. **Select and customize the template** — replace all `[BRACKETED]` fields with real data
4. **Send from the designated address** for that category
5. **Log the inquiry and response** in the DSR/Inquiry Log (coming in Phase 10)
6. **Respond within the required timeframe** — CCPA: 45 days; GDPR: 30 days; DSR acknowledgment: same day

---

## Response Time SLA Summary

| Category | Required Response Time | Initial Acknowledgment |
|---|---|---|
| CCPA Data Subject Request | 45 days (one 45-day extension allowed with notice) | Same business day |
| GDPR Data Subject Request | 30 days (two-month extension with notice for complex requests) | Same business day |
| COPPA Parental Request | 30 days | Same business day |
| General Privacy Inquiry | 5 business days | 1 business day |
| Investment / Advice Inquiry | 3 business days | 1 business day |
| Legal Process (Subpoena, etc.) | Varies — route to counsel immediately | 1 business day (acknowledgment only; no substantive response without counsel) |

---

## Category 1 — Data Subject Requests (DSRs)

**Send from:** privacy@wealthin.you
**Route to counsel if:** Request involves litigation context, hostile tone, regulatory reference, or involves a minor's data

### 1A — Right to Access (CCPA / GDPR)

**Triggers:** "What data do you have on me?", "I want to see my information", "Data Subject Access Request", "DSAR", "CCPA access request"

**Acknowledgment (send same day):**

---

Subject: Your Data Access Request — Reference #[DSR-YYYY-MM-DD-001]

Hi [Name],

Thank you for reaching out to Wealth In You. We've received your request to access the personal information we hold about you under [California Consumer Privacy Act / GDPR — delete as applicable].

**Reference number:** [DSR-YYYY-MM-DD-001]
**Request received:** [Date]
**Expected response by:** [Date + 45 calendar days for CCPA / +30 calendar days for GDPR]

To protect your account security, we need to verify your identity before we can release any data. Please reply from the email address associated with your WIY account and confirm your account display name.

Once we've verified your identity, we'll provide a copy of the personal information we hold in a portable format.

If you have any questions, please reply to this email or contact us at privacy@wealthin.you.

Warm regards,
[Name]
Privacy Team, Wealth In You

---

**Data Response (send within 45 / 30 days after verification):**

---

Subject: Your Data Access Request — [DSR-YYYY-MM-DD-001] — Response

Hi [Name],

Following our identity verification, please find attached a copy of the personal information we hold about your WIY account.

**What's included:**
- Account profile data (household type, profile settings)
- Wealth Score inputs and score history
- Income pillar records
- Gamification data (XP, level, badges, WealthCoins)
- Community activity (if you've shared strategies — anonymous, no names)
- AI Coach session metadata (coach interactions are logged; specific content is not retained beyond your session unless you've enabled history)

**What's not included:**
- Bank login credentials — we do not and have never stored these
- Crypto private keys — we do not and have never stored these
- Real name in community views — your community identity is avatar + tier only

If you have questions about this data or would like to request corrections or deletion, please let us know.

Warm regards,
[Name]
Privacy Team, Wealth In You

---

### 1B — Right to Delete (CCPA / GDPR Article 17)

**Triggers:** "Delete my data", "Delete my account", "I want to be forgotten", "Right to erasure", "CCPA deletion request"

**Acknowledgment (send same day):**

---

Subject: Your Deletion Request — Reference #[DEL-YYYY-MM-DD-001]

Hi [Name],

We've received your request to delete your personal information from Wealth In You under [CCPA / GDPR — delete as applicable].

**Reference number:** [DEL-YYYY-MM-DD-001]
**Request received:** [Date]
**Expected completion by:** [Date + 45 days]

We'll process this request within 45 days. Please note:

- **Active account data** (profile, Wealth Score, transactions) will be permanently deleted
- **Backups** containing your data will be purged within 90 days
- **Community strategies** you've shared may remain in anonymized, aggregate form (as they contain no data that identifies you)
- **Data we're required to retain** for fraud prevention or legal compliance will be retained for the legally required period, but will be isolated and not used for any other purpose

Once deletion is complete, you'll receive a confirmation email.

Warm regards,
[Name]
Privacy Team, Wealth In You

---

### 1C — Right to Correct (CPRA)

**Triggers:** "My data is wrong", "Can you fix my information", "Right to correction"

---

Subject: Your Correction Request — Reference #[COR-YYYY-MM-DD-001]

Hi [Name],

Thank you for reaching out. To correct your personal information, please:

1. **Most data** (profile name, household type, income entries) can be corrected directly in the app under Settings → Account.
2. **If you're unable to make the correction in-app**, please reply to this email specifying:
   - What information is incorrect
   - What the correct information should be
   - Which section of the app displays the incorrect data

We'll process corrections within 45 days.

Warm regards,
[Name]
Privacy Team, Wealth In You

---

### 1D — Identity Verification (send before providing any DSR response)

---

Subject: Identity Verification Required — Data Request [DSR-YYYY-MM-DD-001]

Hi [Name],

To protect your privacy, we need to verify your identity before processing your data request.

Please reply from the email address associated with your WIY account and confirm:
1. Your account display name
2. The email address used to create your WIY account

Once verified, we'll proceed with your request within [45 / 30] days.

Warm regards,
[Name]
Privacy Team, Wealth In You

---

---

## Category 2 — General Privacy Inquiries

**Send from:** privacy@wealthin.you
**No escalation needed for standard inquiries. Escalate if:** regulatory agency, media, or legal reference

### 2A — "Do you sell my data?"

---

Wealth In You does not sell, rent, or share your personal information with third parties for their own marketing or advertising purposes — and we never have.

We share your data only with service providers who help us operate the app (like our database host and AI API provider), and only for the specific purpose of providing the WIY service. Each of these providers is bound by a Data Processing Agreement that prohibits them from using your data for any other purpose.

For full details, see our Privacy Policy at [URL].

---

### 2B — "Is my financial data safe?"

---

Your financial data is protected by several layers of security:

- **Encryption:** Your data is encrypted with AES-256 at rest and TLS 1.3 in transit — the same standards used by major financial institutions
- **Row-level security:** Our database is configured so that only your household account can access your data — no other user, including WIY team members, can see your financial details without explicit authorization
- **No stored credentials:** We never request or store bank login credentials or crypto private keys. Bank linking (coming soon via Plaid) uses OAuth — you authorize through your bank's own interface
- **Biometric authentication:** On mobile, your device's biometric (Face ID / fingerprint) adds a second layer of protection

We are working toward SOC 2 Type II certification and conduct regular security reviews.

If you have a specific security concern, please contact privacy@wealthin.you.

---

### 2C — "Is my AI conversation private?"

---

Your AI Coach conversations are private. Here's how it works:

The Coach receives aggregated, anonymized context about your financial situation — things like "a household earning in the $100K–$150K range, Silver tier, 28% savings rate" — but it never receives your name, account numbers, Social Security number, or specific transaction details.

Conversation content is used to provide you with coaching responses. We do not use your conversation data to train AI models. Anthropic, the company whose AI powers the Coach, does not train its models on API usage by default under their API terms.

For full details on what data the Coach receives and how it's stored, see our Privacy Policy at [URL].

---

### 2D — "What data do you collect about my child?"

_(Route to COPPA playbook — Category 4 below — if this involves a child under 13)_

---

Junior Profiles contain only the data necessary to provide a helpful experience: a display name (not the child's real name), avatar, and financial tracking data entered by you (the parent/guardian). We do not collect behavioral or marketing data about Junior Profile users. Junior Profiles cannot access community features and are not exposed to any advertising.

Parents and guardians can review, correct, or delete Junior Profile data at any time from within their account. If you'd like to submit a deletion request for a Junior Profile, please contact privacy@wealthin.you with "Junior Profile Request" in the subject line.

---

---

## Category 3 — Investment / Financial Advice Inquiries

**Send from:** support@wealthin.you
**Always use approved language.** Escalate to legal if: user claims financial harm, references a lawsuit, mentions regulatory complaint, or sends via legal counsel

### 3A — "Is this investment advice? Can I rely on this?"

---

Wealth In You is a **financial education and wealth-tracking platform**, not a registered investment adviser, broker-dealer, CPA, or financial planner.

The information on our platform — including Wealth Scores, investment tier data, community strategies, and AI Coach responses — is provided for **general educational purposes only**. It reflects aggregated data from the WIY community and general financial education principles. It does not take into account your complete financial situation, risk tolerance, tax circumstances, or investment objectives.

**We strongly recommend consulting a registered financial advisor (CFP or RIA) before making any investment decisions.**

If you have a question about a specific feature or experience, we're happy to help — please reply to this email with more detail.

---

### 3B — "My Wealth Score dropped. What did I do wrong?"

---

Your Wealth Score is a snapshot of six components of your financial trajectory — it goes up and down as your real financial situation changes.

If your score dropped, it's most likely because one or more of these components changed:
- **Income Diversification** — income streams were removed or decreased
- **Savings Rate** — spending increased relative to income
- **Emergency Fund** — balance dropped
- **Debt-to-Income** — new debt was added or income decreased
- **Investment Activity** — investment position changed
- **Tax Efficiency** — a tax vehicle expired or utilization decreased

The WIY app shows a breakdown of each component so you can see exactly where the change came from.

Your AI Coach can also walk you through what's driving your score — just ask: "Why did my Wealth Score drop?"

Remember: a score change is information, not a judgment. The score is designed to help you see your trajectory clearly so you can make better decisions.

---

### 3C — "Why did the AI Coach tell me to [do X]? Is that right for me?"

---

The AI Coach provides general financial education based on your Wealth Score tier and publicly available financial principles. It does not have access to your complete financial picture, tax returns, or specific circumstances.

A recommendation from the Coach that sounds compelling may or may not be the right move for your specific situation — that depends on factors the Coach cannot see.

**For any significant financial decision** — changing an investment allocation, forming a business entity, executing a tax strategy — we strongly encourage you to discuss it with a licensed financial advisor (CFP), CPA, or tax attorney.

If a Coach response seemed unclear, inaccurate, or not applicable to your situation, we'd appreciate your feedback at support@wealthin.you. Your reports help us improve the experience.

---

---

## Category 4 — COPPA / Parental Inquiries

**Send from:** privacy@wealthin.you
**Escalate to counsel if:** Parent threatens regulatory complaint, references FTC, or disputes data collection practices

### 4A — Parental access / deletion request for Junior Profile

---

Subject: Junior Profile Request — [REF-YYYY-MM-DD-001]

Hi [Parent/Guardian Name],

Thank you for reaching out regarding your child's Junior Profile.

**If you're able to manage the profile in-app:** Go to your account → Profiles → [Child's profile] → Manage. You can edit profile data or delete the Junior Profile from this screen.

**If you need assistance:**

To process your request by email, please confirm:
1. Your account email address (the parent/guardian account)
2. The display name of the Junior Profile
3. What you'd like us to do: **access, correct, or delete**

We'll complete your request within 30 days and send a confirmation.

We take children's privacy seriously. Junior Profiles are designed with data minimization in mind: they contain only a display name, avatar, and parent-entered financial education data. Junior Profiles cannot access community features or marketing.

Warm regards,
[Name]
Privacy Team, Wealth In You

---

### 4B — "How do I remove my child from WIY?"

---

You can remove a Junior Profile at any time from within your WIY account:

Settings → Profiles → [Child's profile name] → Delete Profile

This will permanently delete all data associated with the Junior Profile, including their score history, avatar, and any financial education data you entered.

If you'd prefer we handle the deletion on our end, email privacy@wealthin.you with "Junior Profile Deletion" in the subject line and include your account email and the profile display name.

---

---

## Category 5 — Press / Media Inquiries

**Send from:** press@wealthin.you
**Always route substantive press inquiries to founders before responding. Use the acknowledgment template only as the initial reply.**

### 5A — Initial acknowledgment (all press inquiries)

---

Subject: Re: [Their subject line]

Thank you for your interest in Wealth In You. We appreciate you reaching out.

For press and media inquiries, please contact our team at press@wealthin.you. We aim to respond to press inquiries within 2 business days.

If you're working on a deadline, please let us know and we'll do our best to accommodate your timeline.

Warm regards,
Press Team, Wealth In You

---

### 5B — "Are you registered as an investment adviser?"

_(This is a sensitive question — route to founders + counsel before answering)_

**Approved holding response:**

---

Wealth In You is a financial education and wealth-tracking platform. We believe all users deserve access to the same financial intelligence that institutional investors use — provided as education, not as personalized investment advice. We are not a registered investment adviser, broker-dealer, or financial planner.

For questions about our regulatory status or specific product features, please contact press@wealthin.you and we'll connect you with the appropriate person.

---

### 5C — "Comment on [competitor]"

**Approved policy:** No direct competitor commentary in press. Use this deflection:

---

We're focused on the 130 million US households who have been underserved by existing financial tools — and on building the best possible product for them. We'll let the product speak for itself and leave competitor comparisons to the analysts.

---

---

## Category 6 — Legal Process (Subpoenas, Court Orders, Law Enforcement)

**Send from:** legal@wealthin.you (or founders' email)
**ALWAYS route to outside counsel BEFORE sending any response or producing any data.**

> **Critical Protocol:** Upon receipt of any legal process (subpoena, court order, CID, regulatory inquiry, law enforcement request), do the following immediately:
> 1. **Do not respond** to the inquiry substantively (an acknowledgment of receipt only is acceptable)
> 2. **Do not produce data** without counsel review
> 3. **Contact outside counsel** within 4 business hours of receipt
> 4. **Preserve all data** referenced in the request immediately (litigation hold)
> 5. **Log** the receipt date, issuing authority, case/reference number, and deadline

### 6A — Acknowledgment of Receipt (send only after counsel is notified)

---

We have received your correspondence dated [Date]. We are reviewing this matter with counsel and will respond appropriately within the required timeframe.

[Company Name] | legal@wealthin.you

---

### 6B — Emergency Disclosure Protocol

In limited circumstances, law enforcement may request immediate disclosure without a formal order (e.g., imminent threat to life). In these cases:

1. **Verify the requestor** — call the agency's published number, not a number provided in the request
2. **Contact outside counsel** by phone immediately — even outside business hours
3. **Document everything**: requestor identity, verification steps, time, basis for disclosure
4. **Disclose only the minimum data** responsive to the specific threat
5. **Notify counsel** of any emergency disclosure within 2 hours of making it

---

---

## Escalation Contacts

| Situation | Contact | When |
|---|---|---|
| Any DSR from user mentioning lawsuit or attorney | Outside counsel | Before responding |
| Any regulatory inquiry (FTC, SEC, state AG, FTC) | Outside counsel + Founders | Immediately |
| Any subpoena or court order | Outside counsel | Immediately — 4-hour target |
| Press inquiry about regulatory status or legal issues | Founders + counsel | Before responding |
| COPPA complaint or threat | Outside counsel | Immediately |
| Any media or social media viral situation involving user data | Outside counsel + Founders | Immediately |

---

## Template Version History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | 2026-03-06 | AI Legal Assistant | Initial draft — 6 categories, 17 templates. Requires counsel review before use. |

---

*This playbook must be reviewed and approved by qualified legal counsel before any template is used in a live response. Review annually or after material product / policy changes.*
