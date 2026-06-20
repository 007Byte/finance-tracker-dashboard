# Phase 0 — Security Architecture & Data Foundation

**Status:** ❌ NOT STARTED
**Priority:** CRITICAL — Nothing else gets built until this phase is complete
**Estimated time:** Weeks 1–3
**Depends on:** Nothing (this is the foundation)

---

## Objective

Establish the security infrastructure, authentication system, and data model that every other phase will build on. No user data should be stored before this phase is complete.

---

## Components to Build

### 0.1 — Environment & Secrets Setup
- Create `.env.example` with all required environment variable keys (no values)
- Create `.gitignore` entry to block `.env` from ever being committed
- Create `src/config/env.ts` — typed environment variable accessor with validation on startup
- **Test:** App should fail to start with a clear error if required env vars are missing

### 0.2 — Database Schema (SQLite → Supabase-ready)
Create `src/db/schema.ts` with the following tables:

```typescript
// Households — the top-level container for all profiles
households: {
  id: uuid PRIMARY KEY
  created_at: timestamp
  household_type: 'single' | 'couple' | 'family' | 'multi_gen' | 'business'
  name: string
  wealth_score: number DEFAULT 0
  xp: number DEFAULT 0
  level: number DEFAULT 1
  wealth_coins: number DEFAULT 0
}

// Profiles — individual members within a household
profiles: {
  id: uuid PRIMARY KEY
  household_id: uuid FOREIGN KEY → households.id
  role: 'admin' | 'viewer' | 'contributor' | 'junior'
  profile_type: 'adult' | 'child' | 'grandparent'
  display_name: string         // NOT real name — shown in community
  avatar_character: string     // avatar selection
  avatar_tier_skin: string     // current tier skin applied
  avatar_accessories: json     // equipped cosmetics
  wealth_score: number DEFAULT 0
  xp: number DEFAULT 0
  level: number DEFAULT 1
  created_at: timestamp
}

// Income pillars per profile
pillars: {
  id: uuid PRIMARY KEY
  profile_id: uuid FOREIGN KEY → profiles.id
  type: 'employment' | 'freelance' | 'rental' | 'dividends' | 'interest' | 'royalties' | 'crypto_yield' | 'business' | 'pension' | 'other'
  name: string
  monthly_amount: number
  is_passive: boolean
  created_at: timestamp
}

// Financial accounts (bank, investment, crypto)
accounts: {
  id: uuid PRIMARY KEY
  profile_id: uuid FOREIGN KEY → profiles.id
  type: 'checking' | 'savings' | 'investment' | 'retirement' | 'crypto' | 'real_estate' | 'other'
  institution: string
  nickname: string
  balance: number
  currency: string DEFAULT 'USD'
  is_asset: boolean   // true = asset, false = liability
  plaid_account_id: string NULLABLE   // for future Plaid integration
  last_synced: timestamp NULLABLE
  created_at: timestamp
}

// Transactions
transactions: {
  id: uuid PRIMARY KEY
  account_id: uuid FOREIGN KEY → accounts.id
  profile_id: uuid FOREIGN KEY → profiles.id
  amount: number        // negative = expense, positive = income
  category: string
  description: string
  date: date
  is_recurring: boolean DEFAULT false
  created_at: timestamp
}

// Goals
goals: {
  id: uuid PRIMARY KEY
  profile_id: uuid FOREIGN KEY → profiles.id
  name: string
  target_amount: number
  current_amount: number DEFAULT 0
  target_date: date NULLABLE
  category: string
  status: 'active' | 'completed' | 'paused'
  created_at: timestamp
}

// Tax vehicles
tax_vehicles: {
  id: uuid PRIMARY KEY
  profile_id: uuid FOREIGN KEY → profiles.id
  type: '401k' | 'roth_ira' | 'traditional_ira' | 'hsa' | '529' | 'solo_401k' | 'sep_ira' | 'ugma_utma' | 'other'
  institution: string
  annual_contribution_limit: number
  ytd_contribution: number DEFAULT 0
  balance: number DEFAULT 0
  year: number
}

// Crypto wallets
crypto_wallets: {
  id: uuid PRIMARY KEY
  profile_id: uuid FOREIGN KEY → profiles.id
  chain: 'bitcoin' | 'ethereum' | 'solana' | 'polygon' | 'bnb' | 'avalanche' | 'other'
  wallet_address: string   // public address only — NEVER private key
  nickname: string
  balance_native: number
  balance_usd: number
  last_synced: timestamp NULLABLE
}

// XP / Achievement events
xp_events: {
  id: uuid PRIMARY KEY
  profile_id: uuid FOREIGN KEY → profiles.id
  event_type: string
  xp_earned: number
  coins_earned: number DEFAULT 0
  description: string
  created_at: timestamp
}

// Badges earned
badges: {
  id: uuid PRIMARY KEY
  profile_id: uuid FOREIGN KEY → profiles.id
  badge_id: string       // references badge definition
  earned_at: timestamp
}
```

### 0.3 — Database Initialization
- Create `src/db/init.ts` — initializes SQLite database, runs migrations
- Create `src/db/migrations/` folder for versioned schema changes
- Create `src/db/client.ts` — exports typed database client

### 0.4 — Authentication System (Local-first)
For Phase 0, implement a local PIN/password auth without cloud. Design it to be replaceable with Supabase Auth in Phase 1.

- `src/auth/AuthContext.tsx` — React context providing `currentHousehold`, `currentProfile`, `login()`, `logout()`
- `src/auth/useAuth.ts` — hook to access auth context
- `src/components/auth/LoginScreen.tsx` — PIN or password entry screen
- `src/components/auth/SetupScreen.tsx` — first-run household setup (household type, admin profile)
- JWT-style session token stored in memory (not localStorage — security requirement)
- Session auto-expires after 30 minutes of inactivity

### 0.5 — Privacy Mode
- `src/hooks/usePrivacyMode.ts` — global toggle, persists to localStorage
- `src/components/ui/PrivacyMask.tsx` — wrapper component that blurs content when privacy mode is on
- Add privacy toggle button to `Header.tsx`

### 0.6 — Security Utilities
- `src/utils/encryption.ts` — AES-256 encrypt/decrypt utilities using Web Crypto API
- `src/utils/sanitize.ts` — input sanitization helpers (strip HTML, SQL injection prevention)
- `src/utils/validation.ts` — Zod-based form validation schemas (install Zod)

---

## Acceptance Criteria

- [ ] App cannot be accessed without completing setup/login
- [ ] All database tables created with correct types and relationships
- [ ] Privacy mode blurs all financial figures with one click
- [ ] Auth context available throughout the app
- [ ] No hardcoded secrets anywhere in the codebase
- [ ] `npm run build` passes with zero errors
- [ ] `npm run lint` passes with zero errors
- [ ] All security utilities have unit tests

---

## Packages to Install

```bash
npm install zod @types/better-sqlite3
```

---

## Files to Create

```
src/
├── config/
│   └── env.ts
├── db/
│   ├── client.ts
│   ├── init.ts
│   ├── schema.ts
│   └── migrations/
│       └── 001_initial.ts
├── auth/
│   ├── AuthContext.tsx
│   └── useAuth.ts
├── types/
│   └── index.ts          ← All shared TypeScript types
├── utils/
│   ├── encryption.ts
│   ├── sanitize.ts
│   └── validation.ts
├── hooks/
│   └── usePrivacyMode.ts
└── components/
    ├── auth/
    │   ├── LoginScreen.tsx
    │   └── SetupScreen.tsx
    └── ui/
        └── PrivacyMask.tsx
```

---

## Agent Prompts for This Phase

**Architect Agent:**
> "Read CLAUDE.md and docs/phases/phase-0-security.md. Create a detailed implementation plan for the database schema and auth system. Identify any conflicts with the existing codebase. Do not write code yet — produce a plan document only."

**Builder Agent (DB):**
> "Read CLAUDE.md and docs/phases/phase-0-security.md. Implement only section 0.2 (Database Schema) and 0.3 (Database Initialization). Follow all security rules in CLAUDE.md. Create all files listed in the schema section."

**Builder Agent (Auth):**
> "Read CLAUDE.md and docs/phases/phase-0-security.md. The database is now set up. Implement section 0.4 (Authentication System). Wire up the AuthContext to App.tsx so that SetupScreen shows on first run and LoginScreen shows for returning users."

**Security Reviewer:**
> "Read CLAUDE.md security rules. Review every file created in Phase 0. List every security violation, missing validation, or insecure pattern. Be thorough — this is the security foundation of the entire app."

**Test Writer:**
> "Read CLAUDE.md and the Phase 0 files. Write Vitest unit tests for: src/utils/encryption.ts, src/utils/sanitize.ts, src/utils/validation.ts, and src/auth/useAuth.ts. Cover happy path, edge cases, and failure modes."

---

## PM Requirements (Added from PM Audit — March 2026)

> *These sections were added during the PM Plugin Audit to address gaps in user stories, success metrics, non-goals, and open questions.*

### A. Non-Goals

- **Non-Goal:** Cloud-based Supabase authentication in this phase. **Reason:** Phase 0 establishes local-first security; cloud auth migration happens in Phase C (Cloud Migration). Local auth must prove secure first.
- **Non-Goal:** Multi-factor authentication (biometrics, authenticator apps). **Reason:** MFA adds complexity; Phase 0 focuses on foundational auth. MFA roadmap is separate, planned for Phase 7+ (Advanced Auth).
- **Non-Goal:** Encrypt all database fields at rest. **Reason:** Storage cost + performance trade-off; Phase 0 encrypts only sensitive fields (SSNs, API keys). Full-database encryption deferred to Phase C.
- **Non-Goal:** Session persistence across browser close. **Reason:** Phase 0 prioritizes security (in-memory tokens); durable sessions with secure refresh tokens come in Phase C.

### B. User Stories

**Story 1:** As a **first-time user (First-Gen Builder, 25–32)**, I want to see a setup wizard on first launch so that I can quickly establish a secure household account without confusion.
- **Acceptance:** On app load, if no household exists, SetupScreen is shown. User can select household type, create admin profile with PIN, and reach the dashboard within 3 steps.
- **Edge case:** User closes the app mid-setup (step 2 of 5) and reopens. Setup wizard resumes at step 2, not reset to step 1.

**Story 2:** As a **returning user with an existing household**, I want to enter my PIN on the login screen so that only I can access my financial data.
- **Acceptance:** After setup, LoginScreen is shown on app load. Correct PIN grants access; incorrect PIN shows error message. After 3 failed attempts, a 30-second lockout is triggered.
- **Edge case:** User forgets PIN. A "Forgot PIN" link on LoginScreen explains how to reset (e.g., clear app data, re-run setup).

**Story 3:** As a **privacy-conscious user**, I want to toggle Privacy Mode on and off with one click so that I can hide all financial figures while sharing my screen in public.
- **Acceptance:** Privacy Mode toggle is visible in Header. When enabled, all account balances, transaction amounts, and Wealth Score numbers are blurred (masked). Toggle state persists across sessions.
- **Edge case:** User toggles Privacy Mode while viewing a detailed transaction. The transaction detail view also respects Privacy Mode and re-renders with blurred values.

**Story 4:** As a **security-aware household admin**, I want my session to auto-expire after 30 minutes of inactivity so that I don't accidentally leave the app logged in on a shared computer.
- **Acceptance:** After 30 minutes of no user interaction (no clicks, no scrolls), a session-expired modal appears. User must re-enter PIN to continue. Inactivity timer resets on any user action.
- **Edge case:** User has been on the app for 25 minutes, then closes the browser tab without logout. When they reopen the app 10 minutes later, they must re-login (in-memory token is cleared).

**Story 5:** As a **parent setting up a household**, I want to understand that I should NOT use my real legal name in the app so that my family's data remains pseudonymous in community features.
- **Acceptance:** During SetupScreen, a tooltip or info banner explains "Display Name (not real name — used in community features only)." Users see example display names (e.g., "Alex M.", "Family Finance Team").
- **Edge case:** User tries to enter "John Smith" as display name. A warning appears: "Consider using 'John S.' or a nickname to protect your privacy."

**Story 6:** As a **developer or security auditor**, I want to see that no API keys or secrets are hardcoded in the codebase so that I can approve the app for initial security sign-off.
- **Acceptance:** A full codebase grep for common secret patterns (API_KEY, SECRET, PASSWORD, hardcoded strings) returns zero results. All secrets are loaded from .env variables. A security checklist document confirms this.
- **Edge case:** A .env file is accidentally committed to git. CI/CD pre-commit hooks block the commit and alert the team.

### C. Success Metrics

| Metric | Definition | Baseline | Target (90 days post-launch) | Data Source |
|---|---|---|---|---|
| Setup Completion Rate | % of new users who complete SetupScreen and create a household | 0 | ≥ 85% complete setup within first session | Auth logs (successful household creation) |
| Login Success Rate | % of login attempts that succeed (correct PIN on first try) | 0 | ≥ 90% success rate (≤ 3 retries) | Auth logs (PIN validation events) |
| Privacy Mode Adoption | % of users who enable Privacy Mode at least once | 0 | ≥ 20% (voluntary adoption) | Analytics: Privacy Mode toggle events |
| Session Security | % of sessions that expire correctly after 30 min inactivity | 0 | 100% (all sessions enforced) | Auth logs: session timeout events |
| Zero Security Incidents | Count of unauthorized access attempts, data breaches, or credential leaks | 0 | 0 (30-day rolling window) | Security monitoring + audit logs |

### D. Open Questions

| Question | Impact if Wrong | Owner | Status |
|---|---|---|---|
| Should session tokens persist in localStorage or memory only? | If localStorage: tokens survive browser close (convenient but less secure). If memory: requires re-login after close (secure but friction). | Security Lead | OPEN |
| What is the minimum PIN length? (4 digits vs. 6 vs. alphanumeric?) | If too short (4 digits): only 10k combinations, vulnerable to brute force. If too long: user friction. | Product | OPEN |
| Should web biometrics (fingerprint/Face ID) be supported in Phase 0? | If yes: complex API (Web Authentication), better UX. If no: PIN only, simpler but less convenient for some users. | Product + Engineering | OPEN |
| What happens if a user loses their encryption key or forgets to back it up? | If unrecoverable: user data is permanently inaccessible. If recoverable: either we hold a backup (security trade-off) or provide account recovery flow (added complexity). | Security Lead | OPEN |
| Should we support social login (Google, Apple) or local-only auth in Phase 0? | If social: dependent on third-party services, added complexity. If local-only: complete control but no SSO. | Product | OPEN |

### E. Competitive Framing

Empower, YNAB, and Monarch all rely on third-party OAuth (Google, Apple, Plaid) for authentication, which centralizes risk and creates dependency on external services. WealthUp's **local-first, PIN-based auth with in-memory sessions** differentiates us by enabling offline-first operation and giving users full control over their credentials without third-party surveillance. This is especially valuable for users with privacy concerns or in regions where third-party services are restricted.

Additionally, our Privacy Mode feature (toggling all financial figures with one click) is *unique in the wealth-management category*. Competitors force users to manually hide screens or avoid screen-sharing entirely. WealthUp's Privacy Mode acknowledges the reality of shared devices and public spaces, giving users peace of mind that their financial data is visually masked at all times. This builds trust with security-conscious households and is a key differentiator for family use cases.
