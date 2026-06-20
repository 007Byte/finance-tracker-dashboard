# WealthUp — Claude Project Context

> **Read this file completely before writing any code, suggesting any architecture, or responding to any task.**
> This is the single source of truth for the WealthUp project.

---

## 🎯 Product Vision

WealthUp is a gamified wealth management platform that gives every family — from a first-generation saver to a mid-sized business owner — access to the same financial intelligence used by institutional investors. Inspired by Rich Dad Poor Dad, it combines:

- **Wealth Score** (0–850, like a credit score but for building wealth)
- **Income Pillars** (visual tracker of income stream diversification)
- **Tax Strategy Hub** (tax-advantaged vehicles, entity structures, asset protection)
- **Crypto & Digital Assets** (wallet tracking, DeFi yield, tax reporting)
- **Community Hub** (tier-filtered trending strategies, what's working for real users)
- **Tier-Based Investment Intelligence** (Top-10 investments per wealth tier)
- **Avatar & Identity System** (gamified cosmetics tied to financial milestones)
- **Family Profiles** (Single, Couple, Family, Multi-Gen, Kids, Grandparents)
- **Bank-Grade Security** (AES-256, biometric auth, SOC 2 target)
- **AI Wealth Coach** (Claude-powered via Anthropic SDK, contextualized to each household)

The product gamifies wealth-building: levels, XP, badges, WealthCoins, shareable Wealth Cards, and a community that celebrates real financial progress.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS v4, Vite 6 |
| Charts | Recharts, D3, D3-Sankey |
| Animation | Motion (Framer Motion v12) |
| Icons | Lucide React |
| AI | @anthropic-ai/sdk (Claude) — replace @google/genai |
| Local DB | better-sqlite3 — installed |
| Cloud DB | @supabase/supabase-js v2.98 — installed (Postgres + Auth + RLS + Edge Functions) |
| Backend | Express.js (local), Supabase Edge Functions (cloud) |
| Styling utils | clsx, tailwind-merge |
| Build | Vite + TypeScript strict mode |

**AI Model Configuration:**
- Default coach model: `claude-sonnet-4-5-20250929` (fast, capable, cost-effective for chat)
- Complex reasoning tasks: `claude-opus-4-5-20251101` (reserve for score analysis, tax planning)
- Model is configured via `VITE_CLAUDE_MODEL` environment variable — never hardcoded
- API key via `VITE_ANTHROPIC_API_KEY` environment variable — never hardcoded

**Planned additions (not yet installed):**
- Plaid API (bank/investment account linking)
- Alchemy or Moralis (blockchain wallet data)
- Biometric + MFA (via Supabase Auth extensions)

---

## 📁 Project Structure

```
finance-tracker-dashboard/
├── CLAUDE.md                    ← You are here
├── src/
│   ├── App.tsx                  ← Main app, tab routing
│   ├── main.tsx
│   ├── index.css
│   ├── lib/                     ← Cloud infrastructure (Phase C)
│   │   ├── supabase.ts          ← Supabase client singleton (nullable)
│   │   ├── database.types.ts    ← Full DB types (19 tables)
│   │   └── api.ts               ← Unified data access layer (cloud/local)
│   ├── auth/
│   │   ├── AuthContext.tsx       ← Tri-mode auth (demo/cloud/local)
│   │   └── useAuth.ts           ← Re-export hook
│   └── components/
│       ├── ui/
│       │   └── Card.tsx         ← Shared Card + cn() utility
│       ├── Sidebar.tsx          ← Navigation
│       ├── Header.tsx           ← Top bar
│       ├── Dashboard.tsx        ← Overview (built, mock data)
│       ├── Transactions.tsx     ← Transaction list (built, mock data)
│       ├── Budgets.tsx          ← Budget tracking (built, mock data)
│       ├── WealthManagement.tsx ← Portfolio view (built, mock data)
│       ├── Goals.tsx            ← Goal tracking (built, mock data)
│       ├── CustomerAnalysis.tsx ← Stub
│       └── Analytics.tsx        ← Stub
├── supabase/                    ← Cloud infrastructure (Phase C)
│   ├── config.toml              ← Local dev config
│   ├── migrations/
│   │   ├── 001_initial_schema.sql    ← Full Postgres schema (19 tables)
│   │   ├── 002_rls_policies.sql      ← 50+ RLS policies
│   │   └── 003_seed_community.sql    ← 30 strategies + 5 challenges
│   └── functions/
│       ├── _shared/             ← CORS, admin client, PII check
│       ├── ai-coach/            ← Claude API proxy Edge Function
│       ├── xp-event/            ← Server-authoritative XP calculation
│       └── community-strategy/  ← Strategy submission + PII scan
├── docs/
│   ├── phases/                  ← Phase-by-phase build specs
│   │   ├── phase-0-security.md
│   │   ├── phase-1-profiles.md
│   │   ├── phase-2-wealth-score.md
│   │   ├── phase-3-tax-crypto.md
│   │   ├── phase-4-gamification.md
│   │   ├── phase-5-community.md
│   │   ├── phase-6-investments.md
│   │   └── phase-7-ai-sharing.md
│   └── decisions/               ← Architecture Decision Records (ADRs)
├── WealthUp_Product_Roadmap_v3.docx
└── package.json
```

---

## ✅ Current Build Status

| Phase | Status | Notes |
|---|---|---|
| Phase 0 — Security Architecture | ✅ COMPLETE | Auth gate, SQLite schema, JWT, AES-256, Privacy Mode |
| Phase 1 — Household Profiles | ✅ COMPLETE | ProfileContext, ProfileManager, JuniorDashboard, GrandparentDashboard, FamilyDashboard, profile switcher |
| Phase 2 — Wealth Score Engine | ✅ COMPLETE | wealthScore.ts, ScoreCard, ScoreBreakdown, IncomePillars, ScoreHistory, FamilyScore, RiskPanel, WealthScoreScreen, pillarRoutes |
| Phase 3 — Tax Hub + Crypto | ✅ COMPLETE | TaxVehicleDashboard, TaxEfficiencyScore, EntityAdvisor, BeneficiaryAudit, TaxCalendar, YearEndOptimizer, TaxHubScreen, CryptoDashboard, AddWalletModal, CostBasisTracker, CryptoTaxReport, CryptoScreen, taxRoutes, cryptoRoutes |
| Phase 4 — Gamification + Avatars | ✅ COMPLETE | xpEngine.ts, badges.ts, avatarTiers.ts, useGamification, XpProgressBar, LevelUpModal, BadgeGallery, DailyChallenge, GamificationScreen, AvatarComposer, CharacterSelect, Wardrobe, WealthCoinsStore, AvatarScreen, xpRoutes |
| Phase 5 — Community Hub | ✅ COMPLETE | communitySeeds.ts (30 strategies + 5 challenges), StrategyCard, TrendingFeed, TierView, ShareStrategyModal, ActionPlan, ChallengesHub, CommunityHub, communityRoutes |
| Phase 6 — Investment Intelligence | ✅ COMPLETE | tierInvestments.ts (50 seeded), matchScore.ts, Disclaimer, InvestmentCard, InvestmentTracker, IntelligenceDashboard, investmentRoutes |
| Phase 7 — AI Coach + Sharing | ✅ COMPLETE | aiPrompts.ts, aiCoach.ts (3-tier: mock/direct/proxy), useAiNudges, CoachChat (floating FAB), CoachScreen, WealthCard (Canvas PNG export), ScoreShareModal, AchievementShare, ReferralHub, SharingScreen, coachRoutes (backend proxy), DB migration 002 |
| Phase C — Cloud Migration | ✅ COMPLETE | Supabase v2.98, Postgres schema (19 tables), 50+ RLS policies, 3 Edge Functions (ai-coach, xp-event, community-strategy), tri-mode auth (demo/cloud/local), seed migration, unified data access layer |
| Existing UI Shell | ✅ BUILT | Dashboard, Transactions, Budgets, WealthManagement, Goals — all with mock data |

---

## 🔒 Security Requirements (NON-NEGOTIABLE)

These rules apply to **every single file you write**. Never compromise on these.

1. **No hardcoded credentials, API keys, or secrets** — ever. Use environment variables.
2. **All user data must be encrypted at rest** — AES-256. Plan for this from day one.
3. **All API calls use HTTPS / TLS 1.3** — no plain HTTP.
4. **Zero credential storage** — bank/exchange creds go through Plaid or read-only API keys only.
5. **Row-level security on all database tables** — users can only access their own data.
6. **JWT tokens for all authenticated routes** — short expiry, refresh token pattern.
7. **Input validation on every form and API endpoint** — sanitize everything.
8. **No PII in AI prompts** — pass aggregated summaries to Claude, never raw account numbers or transaction details.
9. **Crypto private keys NEVER stored** — read-only wallet addresses only.
10. **Children's data (Junior Profiles) gets extra protection** — data minimization, parental consent flows.

---

## 🎨 UI/UX Standards

- **Color system**: Emerald (#059669) = primary/positive. Slate-900 (#0F172A) = dark. Red (#DC2626) = danger/loss. Amber (#D97706) = warning/tax. Blue (#2563EB) = info/investment. Purple (#7C3AED) = crypto. Teal (#0D9488) = family. Indigo (#4338CA) = avatar/identity. Pink (#DB2777) = community.
- **Components**: Always use the `Card` component from `./ui/Card` for panels. Use `cn()` for conditional classnames.
- **Dark mode**: Every component must support dark mode. Use `dark:` Tailwind variants.
- **Responsive**: Mobile-first. Every screen must work at 375px, 768px, and 1280px+.
- **Animations**: Use `motion` (Framer Motion) for meaningful transitions. Keep them under 300ms.
- **Typography**: Font stack is system sans-serif via Tailwind defaults. Weights: 400 (body), 500 (medium), 600 (semibold), 700 (bold).
- **Empty states**: Every list/table needs a proper empty state design.
- **Loading states**: Every async operation needs a skeleton or spinner.
- **Error states**: Every async operation needs an error boundary or error message.

---

## 🏗 Architecture Patterns

### Component Structure
```typescript
// Always use this pattern for new components
import { useState } from 'react';
import { Card, cn } from './ui/Card';

interface ComponentNameProps {
  // Always define explicit prop types
}

export function ComponentName({ prop }: ComponentNameProps) {
  // State at the top
  // Derived values next
  // Event handlers next
  // Return JSX last
}
```

### Data Layer (Current: Mock → Target: SQLite → Cloud)
- All mock data lives in the component file for now
- When replacing mock data, create a `src/data/` folder with typed data models
- Use custom hooks (`useWealthScore`, `usePillars`, etc.) to abstract data fetching
- Never fetch data directly inside JSX

### File Naming
- Components: `PascalCase.tsx`
- Hooks: `camelCase.ts` prefixed with `use`
- Utils: `camelCase.ts`
- Types: `types.ts` per feature folder

### State Management
- Local state: `useState` / `useReducer`
- Shared state: React Context (create contexts in `src/context/`)
- Server state (future): TanStack Query

---

## 🧪 Testing Requirements

Every component and feature must have:
1. **Unit tests** — Vitest + React Testing Library (add to project)
2. **Type safety** — TypeScript strict mode, zero `any` types
3. **Console errors** — zero console errors or warnings in production build
4. **Accessibility** — semantic HTML, ARIA labels on interactive elements
5. **Build check** — `npm run build` must pass before considering any feature complete

**Test file convention**: `ComponentName.test.tsx` co-located with the component.

---

## 📐 The Wealth Score Formula

```
Wealth Score (0–850) =
  Income Diversification Score  × 0.25  (0–212.5 pts)
  + Savings Rate Score          × 0.20  (0–170 pts)
  + Emergency Fund Score        × 0.15  (0–127.5 pts)
  + Debt-to-Income Score        × 0.15  (0–127.5 pts)
  + Investment Activity Score   × 0.15  (0–127.5 pts)
  + Tax Efficiency Score        × 0.10  (0–85 pts)

Tiers:
  0–199    = Red (Starter)
  200–399  = Bronze (Builder)
  400–549  = Silver (Investor)
  550–699  = Gold (Wealth Creator)
  700–799  = Platinum (Elite)
  800–850  = Diamond (Legacy)
```

---

## 🏠 Household Profile Types

| Type | Key Features |
|---|---|
| Single | Solo wealth journey, individual score |
| Couple | Joint + individual scores, expense split view |
| Family | Kids' Junior Profiles, 529 tracking |
| Multi-Gen | Grandparent access, estate planning, legacy tracker |
| Business Owner | Personal + business P&L bridge |
| Kids (< 18) | Parent-managed, allowance, Junior Wealth Score |
| Young Adult (18–25) | Student loans, first job setup, credit building |

---

## 🎮 Gamification System

```
XP Sources:
  Connect an account          → 50 XP
  Add an income pillar        → 100 XP
  Hit a savings goal          → 150 XP
  Improve Wealth Score        → 25 XP per point
  Daily check-in streak       → 10 XP/day (×2 after 7 days, ×3 after 30)
  Complete a tax action       → 75 XP
  Add crypto wallet           → 50 XP
  Share a community strategy  → 100 XP
  Community strategy adopted  → 25 XP per adoption

Levels (XP thresholds):
  1 Starter       0 – 499 XP
  2 Builder       500 – 1,499 XP
  3 Climber       1,500 – 3,499 XP
  4 Investor      3,500 – 7,499 XP
  5 Wealth Creator 7,500 – 14,999 XP
  6 Elite         15,000 – 29,999 XP
  7 Diamond       30,000+ XP

WealthCoins: 1 WealthCoin earned per 10 XP. Spendable in Avatar Marketplace.
```

---

## 🌍 Community Privacy Rules

- Community identity = avatar + username ONLY. Never real name, photo, or financial figures.
- All community insights = aggregated anonymous data. Individual data never surfaced.
- Users must explicitly opt in to share anything to the community.
- Junior Profiles (under 18) cannot participate in community features.

---

## 📋 How to Work Phase by Phase

When starting a new phase:
1. Read `docs/phases/phase-N-name.md` for full requirements
2. Check `CLAUDE.md` build status table (update it when done)
3. Write the component(s) following architecture patterns above
4. Add types in `src/types/`
5. Create a custom hook in `src/hooks/` for data logic
6. Add to `App.tsx` routing
7. Write tests
8. Run `npm run build` and `npm run lint` — zero errors required
9. Update the build status table in this file

**Never move to the next phase until the current phase passes build and lint checks.**

---

## 🤖 Agent Roles (when spawning sub-agents)

| Agent Role | What It Does | Key Instruction |
|---|---|---|
| **Architect** | Plans component structure before writing code | "Read CLAUDE.md and phase spec, then write a detailed implementation plan. Do not write code yet." |
| **Builder** | Implements a specific component | "Read CLAUDE.md, phase spec, and architect plan. Build only the component listed. Follow all standards." |
| **CybersecurityAgent** | SAST scan + pentest coordination at end of every phase | "Read CLAUDE.md and docs/security/SECURITY_PLAYBOOK.md. Run the full SAST checklist on all new/modified files in this phase. Issue a Security Sign-Off or Security Block. Write your report to docs/security/SAST_REPORT_PHASE{N}_{NAME}.md. Do not write production code. Do not approve workarounds for Critical/High findings." |
| **Test Writer** | Writes tests for a component | "Read the component file. Write comprehensive Vitest + RTL tests. Cover happy path, edge cases, and accessibility." |
| **Integrator** | Connects a new component to the app | "Read App.tsx and Sidebar.tsx. Wire up the new component following existing patterns." |
| **Debugger** | Fixes broken builds or tests | "Run npm run build and npm run lint. Fix every error. Do not change logic, only fix errors." |

---

## 🛡 Security Sign-Off Status

> **Policy:** No phase may advance to production until it has a SAST sign-off. Critical or High findings block advancement.
> **Playbook:** `docs/security/SECURITY_PLAYBOOK.md`
> **Reports:** `docs/security/`
> **Quick scan:** `npm run security:scan`

| Phase | SAST Report | Pentest | Sign-Off | Open Findings |
|---|---|---|---|---|
| Phase 0 — Security Architecture | ✅ [Report](docs/security/SAST_REPORT_PHASE0_1.md) | N/A | ✅ **SIGNED OFF** | M-1 (Zod strict), M-2 (Redis rate limit) — pre-production |
| Phase 1 — Household Profiles | ✅ [Report](docs/security/SAST_REPORT_PHASE0_1.md) | N/A | ✅ **SIGNED OFF** | M-1, M-2 inherited |
| Phase 2 — Wealth Score Engine | ✅ [Report](docs/security/SAST_REPORT_PHASES_2_3_4.md) | ⏳ PT-1 | ✅ **SIGNED OFF** | None |
| Phase 3 — Tax Hub + Crypto | ✅ [Report](docs/security/SAST_REPORT_PHASES_2_3_4.md) | ⏳ PT-2 | ✅ **SIGNED OFF** | None |
| Phase 4 — Gamification + Avatars | ✅ [Report](docs/security/SAST_REPORT_PHASES_2_3_4.md) | ⏳ | ✅ **SIGNED OFF** | M-4 ✅ FIXED, M-5 ✅ FIXED |
| Phase 5 — Community Hub | ✅ [Report](docs/security/SAST_REPORT_PHASES_5_6_7_8.md) | ⏳ PT-3 | ✅ **SIGNED OFF** | M-6 sort allowlist ✅ FIXED |
| Phase 6 — Investment Intelligence | ✅ [Report](docs/security/SAST_REPORT_PHASES_5_6_7_8.md) | ⏳ Full Pentest | ✅ **SIGNED OFF** | None |
| Phase 7 — AI Coach + Sharing | ✅ [Report](docs/security/SAST_REPORT_PHASES_5_6_7_8.md) | ⏳ AI Security | ✅ **SIGNED OFF** | M-7 dangerouslyAllowBrowser ✅ FIXED |
| Phase M-6 — Mobile Polish & App Store | ✅ [Report](docs/security/SAST_REPORT_PHASE_M6.md) | N/A | ✅ **SIGNED OFF** | ~~M-8~~ ✅ FIXED, ~~M-9~~ ✅ FIXED, L-3 encryption decl — pre-submission |

### Tracked Medium Findings (Must Fix Pre-Production)
| ID | Finding | Phase Found | Target Fix |
|---|---|---|---|
| M-1 | ~~Add `.strict()` to all Zod schemas — reject unknown keys~~ | Phase 0 | ✅ FIXED |
| M-2 | Replace in-memory rate limiter with Redis-backed solution | Phase 0 | Phase 6 infra hardening |
| M-3 | ~~Migrate PIN hashing from HMAC-SHA256 to Argon2id~~ | Phase 0 | ✅ FIXED — argon2 installed, legacy auto-upgrade on login |
| M-8 | Remove camera permission from app.json before App Store submission — feature not yet shipped | Phase M-6 | Pre-App Store build |
| M-9 | ~~A11y backfill on M-2 screens (goals.tsx, wealth.tsx, transactions.tsx) — add accessibilityRole + accessibilityLabel~~ | Phase M-6 | ✅ FIXED |

---

---

## 📱 Mobile Migration Status (React Native / Expo)

> **Reference document:** `WealthUp_React_Native_Migration_Plan.docx` (20 pages, full migration plan)
> **Architecture:** Monorepo — `packages/shared/` + `apps/web/` + `apps/mobile/`
> **Framework:** Expo SDK 52 + React Native 0.76+ + Expo Router + NativeWind v4

| Phase | Status | Timeline | Notes |
|---|---|---|---|
| Phase M-0 — Monorepo Setup & Shared Package | ✅ COMPLETE | Weeks 1–2 | Turborepo + npm workspaces, packages/shared extracted, Expo shell in apps/mobile |
| Phase M-1 — Auth & Core Navigation | ✅ COMPLETE | Weeks 3–4 | Biometric AuthProvider (expo-secure-store + expo-local-authentication), auth guard, 5-tab navigator, UI primitives (Card, Button, Badge, Input, Modal), src/ shims |
| Phase M-2 — Dashboard & Financial Screens | ✅ COMPLETE | Weeks 5–7 | Dashboard, Transactions, Budgets, Goals, WealthManagement — all ported to RN (FlatList, pull-to-refresh, nav routing) |
| Phase M-3 — Wealth Score & Tax/Crypto | ✅ COMPLETE | Weeks 8–10 | Score tab (dial + breakdown + pillars + history + risk), Tax tab (vehicles + utilization), Crypto tab (wallets), full Profile tab |
| Phase M-4 — Gamification & Avatar | ✅ COMPLETE | Weeks 11–12 | Gamification screen (XP, badges, challenges), Avatar screen (characters, wardrobe), Profile nav links |
| Phase M-5 — AI Coach & Community | ✅ COMPLETE | Weeks 13–14 | Community tab (30 strategies, tier/category filters, share modal), AI Coach screen (full chat, quick prompts, demo mode), WealthCard share screen (tier-styled card, native share). Coach + Share linked from Score tab and Profile tab. |
| Phase M-6 — Polish, Testing & App Store | ✅ COMPLETE | Weeks 15–18 | iPad layouts ✅ · a11y pass ✅ · memo/perf ✅ · app.json ✅ · eas.json ✅ · expo-doctor (run pre-submission on EAS) |

### Pre-Mobile Punch List (Must Complete First)

| ID | Item | Priority | Status |
|---|---|---|---|
| M-2 | Replace in-memory rate limiter with Redis-backed solution | HIGH | ✅ FIXED — rate-limiter-flexible (RateLimiterMemory dev, Redis-ready prod) |
| L-1 | X-Forwarded-For header spoofing — add trusted proxy config | MEDIUM | ✅ FIXED — TRUST_PROXY env var controls Express trust proxy depth |
| L-2 | No per-account brute force protection — add login lockout | MEDIUM | ✅ FIXED — 5-attempt lockout, 15 min window, 1h decay, DB migration 003 |
| NEW | Secret rotation automation — document env var rotation | MEDIUM | ✅ FIXED — docs/security/SECRET_ROTATION_RUNBOOK.md created |
| NEW | Enable Supabase Auth email verification for cloud mode | MEDIUM | ✅ FIXED — supabase/config.toml commented, production instructions documented |

### Key Mobile Dependencies

| Package | Purpose |
|---|---|
| expo ~52.0 | Core SDK |
| expo-router ~4.0 | File-based navigation |
| react-native-reanimated ~3.16 | 60fps UI-thread animations |
| victory-native ~41.0 | Charts (replaces Recharts) |
| nativewind ~4.1 | Tailwind CSS for RN |
| expo-local-authentication ~14.0 | Biometrics |
| expo-secure-store ~14.0 | Encrypted storage |
| expo-haptics ~13.0 | Haptic feedback |
| lucide-react-native ~0.400 | Icons |

### Shared Package Contents (~18,000 LOC)

All business logic lives in `packages/shared/` and is imported by both web and mobile:
- `types/` — 30+ TypeScript interfaces
- `utils/` — wealthScore, xpEngine, matchScore, sanitize, validation, encryption (with platform adapter)
- `config/` — badges, avatarTiers, tierInvestments, aiPrompts, env (with platform adapter)
- `data/` — mockData, communitySeeds
- `services/` — aiCoach (with platform adapter), apiClient, logger
- `hooks/` — 12 custom hooks (useWealthScore, useGamification, usePillars, etc.)

### Platform Adapters Required

These files have browser-specific deps and need platform-specific implementations:
- `encryption.ts` — Web Crypto API → expo-crypto
- `env.ts` — import.meta.env → expo-constants
- `aiCoach.ts` — navigator.onLine → @react-native-community/netinfo
- `useOnlineStatus.ts` — window events → netinfo listener
- `AuthContext.tsx` — localStorage → expo-secure-store

---

## 🛠 Custom Skills (Project-Specific)

Located in `.claude/skills/` within the project directory:

| Skill | Purpose | When to Use |
|---|---|---|
| `phase-gate` | Runs TypeScript + tests + build + security checks | Before marking any phase complete |
| `mobile-screen-builder` | Creates RN screens following WealthUp patterns | When building any mobile screen |
| `security-scanner` | SAST checklist adapted for web + RN | Security audits, phase sign-offs |
| `session-handoff` | Updates CLAUDE.md + writes session log | End of every development session |

---

## 📋 Session Continuity

### Starting a New Session

Every new Claude session should:
1. Read this CLAUDE.md completely
2. Read the latest entry in `docs/sessions/session-log.md`
3. Pick up the first item from "Next 3 Priority Actions" in the session log
4. Begin work without asking questions (unless the action is ambiguous)

### Ending a Session

Use the `session-handoff` skill to:
1. Update the build status tables above
2. Append a session log entry to `docs/sessions/session-log.md`
3. List the next 3 priority actions for the following session

---

*Last updated: 2026-03-06 — Legal Plugin Audit complete (6-plugin: compliance + legal-risk-assessment + contract-review + nda-triage + canned-responses + meeting-briefing). Overall legal maturity: C (61/100). New file: docs/legal/LEGAL_PLUGIN_AUDIT_REPORT.md — covers all 17 risk items (13 original + 4 new: pricing conflict LR-14, Anthropic partnership claim LR-15, no vendor contract register LR-16, PCI-DSS at Phase 10 billing LR-17), DPA gaps (Supabase + Anthropic not executed — PRE-LAUNCH BLOCKER), DSR workflow missing, 6 canned response categories needed, NDA framework + templates needed. Top strength: COPPA consent flow implemented (Migration 004), investment disclaimers in place, AI Coach clickwrap consent added. Top urgent fixes: (1) Execute Supabase DPA immediately, (2) Draft Privacy Policy + ToS, (3) Engage fintech/COPPA counsel before any real-user beta. No code changes. Prior session: Brand Voice Plugin Audit complete. 1,665 tests passing, 0 failures, 0 TS errors, lint clean. Next priorities: (1) Execute Supabase DPA (2 hrs, zero cost), (2) Engage legal counsel, (3) Install analytics infrastructure (Mixpanel/PostHog). Legal Remediation Sprint also complete this session — 7 new docs: PRIVACY_POLICY_DRAFT.md · TERMS_OF_SERVICE_DRAFT.md · CANNED_RESPONSES_PLAYBOOK.md (17 templates, 6 categories) · NDA_MUTUAL_TEMPLATE.md · OPERATIONAL_PROTOCOLS.md (regulatory inquiry + data retention schedule + app store checklist) · WIY_Legal_Registers.xlsx (vendor contracts + NDA log + DPA execution checklist). Pricing conflict fixed in STAKEHOLDER_COMMS_PACK.md ($12→$9.99/mo). Anthropic "exclusive partnership" claim corrected. All docs are counsel-review drafts — not yet published or live.*
