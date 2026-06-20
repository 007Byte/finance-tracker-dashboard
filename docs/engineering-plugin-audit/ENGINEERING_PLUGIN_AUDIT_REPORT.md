# WealthUp — Engineering Plugin Audit Report
**Date:** 2026-03-06
**Auditor:** All 6 Engineering Plugins (code-review, system-design, tech-debt, testing-strategy, documentation, incident-response)
**Scope:** Full codebase — architecture, code quality, test coverage, documentation, operational readiness
**Status:** Report only. No code changes made.

---

## Executive Summary

| Plugin | Findings | High | Medium | Low |
|--------|----------|------|--------|-----|
| code-review | 6 | 3 | 2 | 1 |
| system-design | 6 | 2 | 3 | 1 |
| tech-debt | 8 | 3 | 3 | 2 |
| testing-strategy | 7 | 3 | 3 | 1 |
| documentation | 7 | 2 | 3 | 2 |
| incident-response | 8 | 3 | 3 | 2 |
| **TOTAL** | **42** | **16** | **17** | **9** |

**Overall Assessment:** The WealthUp codebase is well-structured and demonstrates strong engineering discipline in security, auth, and business logic. The core scoring engine, shared package architecture, and auth layer are production-quality. The primary gaps are in operational readiness (observability, incident response tooling), end-to-end test coverage, typed routing, and documentation for external developers. None of the High findings are blockers for continued development, but all 3 High IR findings should be addressed before any real-user production deployment.

---

## Plugin 1: code-review — Security, Performance, Correctness, Maintainability

### Dimension Ratings

| Dimension | Rating | Notes |
|-----------|--------|-------|
| Security | ✅ **Strong** | No hardcoded secrets, JWT in memory, AES-256-GCM, RLS on all tables, proper CORS |
| Performance | 🟡 **Good** | Lazy loading screens, manual code chunking, one notable stack overflow risk |
| Correctness | 🟡 **Good** | TypeScript strict, comprehensive unit tests; two silent error swallows |
| Maintainability | 🟡 **Good** | Clean shared package, well-named, some routing and env brittleness |

### Findings

**CR-1 🔴 HIGH — Hardcoded localhost fallback in `aiCoach.ts`**
**File:** `packages/shared/src/services/aiCoach.ts`, line 180
```typescript
const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:3001';
```
**Finding:** If `VITE_API_BASE_URL` is missing in a production deployment, all AI Coach calls silently route to `http://localhost:3001` on the production server — a hard-to-diagnose failure. All other env vars are accessed through `packages/shared/src/config/env.ts` which has validation; this one bypasses it.
**Fix:** Import `API_BASE_URL` from `../config/env.js` (already used in `apiClient.ts`) instead of reading `import.meta.env` directly. Add `VITE_API_BASE_URL` to env validation in `env.ts`.

---

**CR-2 🔴 HIGH — `bytesToBase64` call stack risk on large payloads**
**File:** `packages/shared/src/utils/encryption.ts`, line 56
```typescript
function bytesToBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)); // ← spread on large array
}
```
**Finding:** `String.fromCharCode(...bytes)` spreads the entire Uint8Array as function arguments. JavaScript engines have a maximum call stack argument count (~65,535). For any encrypted value larger than ~64KB, this throws `RangeError: Maximum call stack size exceeded`. AES-GCM ciphertext for large strings (e.g., a long AI coach message) can easily exceed this.
**Fix:** Use a chunked loop: `let str = ''; for (let i = 0; i < bytes.length; i += 8192) str += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(str);`

---

**CR-3 🔴 HIGH — Express fallback functions have no timeout or retry**
**File:** `packages/shared/src/lib/api.ts`, lines 31–79
```typescript
async function expressGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, ...); // no timeout, no retry
```
**Finding:** `expressGet`, `expressPost`, `expressPatch`, `expressDelete` use raw `fetch` with no timeout, no retry, and no structured error types. The robust `apiClient.ts` (with 15s timeout, exponential backoff, `OfflineError`, `TimeoutError`, `ApiError`) exists but is not used by this layer. A hung server will hang the browser indefinitely. This is the fallback path for local mode — the path most individual developers use.
**Fix:** Replace the four private Express helpers with calls to `apiRequest()` from `apiClient.ts`, passing the appropriate `method`, `body`, and `token`.

---

**CR-4 🟡 MEDIUM — Silent `catch {}` swallows all errors in AuthContext**
**File:** `src/auth/AuthContext.tsx`, lines 140, 277, 398
```typescript
} catch {
  setIsFirstRun(true); // or setError('Unable to connect...')
}
```
**Finding:** Three catch blocks catch all errors and either set a generic message or silently ignore the error type. Network errors, JSON parse errors, Supabase errors, and unexpected runtime errors all produce the same UX. Impossible to diagnose auth failures from client-side logs.
**Fix:** Log the caught error at `warn` level via `logger.ts` before setting the error message. Example: `catch (err) { logger.warn('auth', 'Init failed', { err }); setIsFirstRun(true); }`

---

**CR-5 🟡 MEDIUM — App.tsx routing has no compile-time type safety**
**File:** `src/App.tsx`, lines 85–179
```typescript
const KNOWN_TABS = ['Wealth Score', 'Dashboard', ...]; // string[]
case 'Wealth Score': return <WealthScoreScreen />;
```
**Finding:** Tab routing is a `switch` on plain strings. TypeScript cannot catch: (a) a typo in a case label, (b) a new entry in `KNOWN_TABS` without a corresponding case, or (c) a component rename that leaves a case orphaned. The sidebar, header, and help screen all independently pass tab name strings — rename requires grep across all callers.
**Fix:** Define `type AppTab = typeof KNOWN_TABS[number]` and cast `activeTab` to `AppTab`. The switch will then produce a TS error if any known tab lacks a case (with `default: tabKey satisfies never`).

---

**CR-6 🟢 LOW — Client-side `RateLimiter` singleton resets on page refresh**
**File:** `packages/shared/src/services/aiCoach.ts`, lines 95–128
**Finding:** The `RateLimiter` is a module-level singleton tracking timestamps in a JavaScript array. A page refresh resets the rate limit counter to zero, allowing up to 20 messages immediately after every refresh. This provides UX feedback but is not a true rate limit. The server-side `authRateLimit` middleware in Express doesn't cover the `/api/coach` endpoint.
**Fix:** Apply `generalRateLimit` middleware to the `/api/coach` route in `server/index.ts`. The client limiter can remain as a UX optimization.

### Positives
- No hardcoded API keys or secrets anywhere in the codebase
- JWT stored in memory (never `localStorage`) — correct implementation
- AES-256-GCM with crypto.subtle — proper Web Crypto usage
- `argon2` for PIN hashing (not MD5/SHA1)
- All components use TypeScript strict mode with zero `any` types
- Rate limiting with `rate-limiter-flexible` (Redis-ready)
- Security headers correctly set in Express (CSP, HSTS, X-Frame-Options)
- `dangerouslySetInnerHTML` not used anywhere in the codebase

---

## Plugin 2: system-design — Architecture, Data Flow, API Contracts, Scale

### Architecture Overview (Actual)

```
Browser (React 19 + Vite)
  └─ Lazy-loaded screens (24 routes, string-switch)
  └─ packages/shared/ (business logic, hooks, services)
       └─ aiCoach.ts ──→ POST /api/coach ──→ Express
       └─ lib/api.ts ──→ GET/POST /api/* ──→ Express (local mode)
                     ──→ Supabase JS client (cloud mode)
  └─ AuthContext (tri-mode: demo / cloud / local)

Express (Node + SQLite / better-sqlite3)
  └─ 9 route groups (auth, profiles, pillars, tax, crypto, xp, community, investments, coach)
  └─ server/middleware/rateLimiter.ts (rate-limiter-flexible)
  └─ POST /api/coach ──→ Anthropic SDK (server-side key)

Supabase (Postgres + Auth + Edge Functions)
  └─ 3 Edge Functions: ai-coach, xp-event, community-strategy
  └─ 50+ RLS policies (per-household row isolation)
  └─ Migration 005 (score_history, audit_log, FTS index)
```

### Findings

**SD-1 🔴 HIGH — No URL router — no deep linking, no browser navigation**
**Finding:** The entire app uses a single React `useState('Wealth Score')` for navigation. There is no URL routing (React Router, TanStack Router, or browser History API). Consequences:
- Refreshing the page always goes back to Wealth Score
- Browser Back/Forward buttons do nothing
- Users cannot share a URL to a specific screen
- Session restore after logout goes to default, not where the user was
- Deep links from push notifications are impossible
- Progressive Web App navigation breaks expectations
**Fix:** Integrate `react-router-dom` v7 or TanStack Router. App.tsx's 24-tab switch maps cleanly to file-based routes. This is a sizeable refactor (2–3 days) but critical for any mobile-first or production use.

---

**SD-2 🔴 HIGH — Dual data access paths create silent divergence risk**
**File:** `packages/shared/src/lib/api.ts`
**Finding:** Every data entity (pillars, goals, wallets, tax vehicles, etc.) has TWO implementations: a Supabase path and an Express/SQLite path. Both must be kept in sync manually. Currently there is no test that verifies both paths return the same shape. A field added to the Supabase schema is silently absent in the Express response (and vice versa), discovered only at runtime.
**Specific gap found:** `fetchTransactions()` in `lib/api.ts` uses `.limit(limit)` in cloud mode but returns an unfiltered list in Express mode — different pagination behavior between modes.
**Fix:** Write mode-parity integration tests for each entity's fetch/create/update/delete. Long term: remove the Express fallback layer once Supabase is the only mode.

---

**SD-3 🟡 MEDIUM — `score_history` table has no write path**
**Finding:** Migration 005 (from the Data Audit) created the `score_history` table. However, `packages/shared/src/hooks/useWealthScore.ts` computes the score but never inserts a row. The `useScoreHistory` hook reads from `score_history` — currently it returns an empty array for all users in cloud mode. This means the Score History chart, tier progression, and "points to next tier" trending are all based on mock data only.
**Fix:** In `useWealthScore.ts`, after computing the score, call `supabase.from('score_history').insert({ profile_id, score: result.total, tier: result.tier, snapshot: inputs })` in cloud mode. Rate-limit writes (e.g., only insert if score changed by 5+ points or 24h have passed).

---

**SD-4 🟡 MEDIUM — AI Coach history is session-only (no persistence)**
**File:** `src/components/aicoach/CoachChat.tsx` (inferred from aiCoach service design)
**Finding:** The `history: CoachMessage[]` array is local React state. Every page refresh starts a new conversation with no memory of prior sessions. The `fetchCoachHistory()` function exists in `lib/api.ts` but is not wired to CoachChat's initialization. For a wealth coach, loss of conversation history degrades the product significantly — users must re-explain their situation every session.
**Fix:** On CoachChat mount, call `fetchCoachHistory()` to load prior messages. On each new message, call `POST /api/coach/history` to persist it (or use Supabase `coach_messages` table).

---

**SD-5 🟡 MEDIUM — `lib/api.ts` cloud mode sends unfiltered context to AI Edge Function**
**File:** `packages/shared/src/lib/api.ts`, lines 327–336
```typescript
export async function sendCoachMessage(message: string, context?: Record<string, unknown>) {
  if (isCloudEnabled()) {
    const { data, error } = await sb().functions.invoke('ai-coach', {
      body: { message, context }, // ← raw Record<string, unknown>
    });
```
**Finding:** The `context` parameter is typed as `Record<string, unknown>` — any object can be passed. The `services/aiCoach.ts` version correctly passes a typed `CoachContext` with only aggregated fields. The `lib/api.ts` cloud path has no field allowlist or PII check, potentially sending raw financial figures to the AI Edge Function in violation of the CLAUDE.md security rule: "No PII in AI prompts."
**Fix:** Import and use `CoachContext` type in `lib/api.ts` cloud path, and pass it through `buildSystemPrompt()` / the same sanitization layer used by `aiCoach.ts`.

---

**SD-6 🟢 LOW — No real-time sync between tabs or devices**
**Finding:** If a user has WealthUp open in two browser tabs and adds a transaction in one, the other tab's score and transaction list don't update. Supabase Realtime is available (the JS client supports `supabase.channel(...).on('postgres_changes', ...)`) but not wired up. At current stage this is acceptable, but it becomes confusing in multi-device or shared household scenarios.
**Fix (future):** Add a Supabase Realtime subscription in `useWealthScore` and `usePillars` hooks that refetches on `UPDATE` to the relevant tables. Low priority until multi-device use is confirmed.

---

## Plugin 3: tech-debt — Code, Architecture, Test, Dependency, Documentation, Infrastructure

### Tech Debt Inventory

| ID | Type | Item | Impact | Risk | Effort | Priority Score |
|----|------|------|--------|------|--------|----------------|
| TD-1 | Architecture | String-switch routing in App.tsx | 4 | 3 | 3 | **21** |
| TD-2 | Code | `lib/api.ts` Express helpers bypass apiClient.ts | 4 | 4 | 2 | **32** |
| TD-3 | Code | Direct `import.meta.env` in aiCoach.ts bypasses env.ts | 3 | 4 | 1 | **35** |
| TD-4 | Code | 71KB `mockData.ts` monolith | 2 | 2 | 3 | **12** |
| TD-5 | Architecture | `src/lib/api.ts` re-export shim adds indirection | 2 | 1 | 1 | **15** |
| TD-6 | Architecture | Tab navigation as plain strings throughout | 3 | 2 | 3 | **15** |
| TD-7 | Test | Edge Functions have zero test coverage | 4 | 3 | 3 | **21** |
| TD-8 | Code | `taxLimits.ts` and `irsLimits.ts` — two overlapping tax config files | 2 | 2 | 2 | **16** |

*(Priority = (Impact + Risk) × (6 − Effort); higher = more urgent)*

### Detailed Findings

**TD-3 🔴 HIGH — `import.meta.env` used directly in aiCoach.ts (bypasses env.ts)**
**File:** `packages/shared/src/services/aiCoach.ts`, line 180
**Finding:** Every other env var access in the shared package goes through `packages/shared/src/config/env.ts`, which validates required vars and throws a clear error if missing. `aiCoach.ts` reads `VITE_API_BASE_URL` directly, bypassing validation. This is the same root cause as CR-1 — but the tech debt angle is that it breaks the architectural contract: "all env access goes through `env.ts`."
**Effort:** S (1 line change + add var to env.ts validation)

---

**TD-2 🔴 HIGH — Express helpers in `lib/api.ts` duplicate `apiClient.ts` behavior without its robustness**
**Finding:** `expressGet`, `expressPost`, `expressPatch`, `expressDelete` are bespoke fetch wrappers lacking: timeout, exponential backoff, offline detection, structured error types (`OfflineError`, `TimeoutError`, `ApiError`), and logging. The codebase already has `apiClient.ts` that does all of this correctly. This is ~60 lines of code that should be deleted and replaced with 4 calls to `api.get()`, `api.post()`, etc.
**Effort:** M (refactor + test to verify parity)

---

**TD-1 🔴 HIGH — String-switch routing accumulates indefinitely**
**Finding:** App.tsx currently has 24 cases in the switch. Each new phase adds 2–4 more. At 30+ screens, this file will be 300+ lines of switch logic, unmaintainable and untyped. No route parameters (e.g., `/investments/:id`), no programmatic navigation, no breadcrumbs. The KNOWN_TABS constant is the only hint of structure.
**Effort:** L (2–3 days to integrate react-router-dom + update Sidebar + Header)

---

**TD-7 🔴 HIGH — Supabase Edge Functions have zero test coverage**
**Files:** `supabase/functions/ai-coach/`, `supabase/functions/xp-event/`, `supabase/functions/community-strategy/`
**Finding:** These three Edge Functions handle the most security-sensitive operations (AI key proxy, server-authoritative XP, PII-scanned community content) but have no tests whatsoever. `supabase functions serve` supports local testing with Deno. A bug in the XP calculation or PII scanner ships silently to production.
**Effort:** M (set up Deno test runner for Edge Functions, write ~30 tests total)

---

**TD-4 🟡 MEDIUM — 71KB `mockData.ts` monolith**
**File:** `packages/shared/src/data/mockData.ts` (71KB, 1,900+ lines)
**Finding:** All app mock data lives in one file. Import time is non-trivial; any change requires loading the entire file. Domain-specific data (transactions, goals, portfolios, gamification, score history) is interleaved. New developers struggle to find the right mock to modify.
**Effort:** M (split into domain-specific files in `data/` folder; update imports)

---

**TD-6 🟡 MEDIUM — Tab name strings are navigation API surface with no type safety**
**Finding:** `setActiveTab('AI Coach')` is called from: `src/App.tsx`, `src/components/Sidebar.tsx`, `src/components/Header.tsx`, `src/components/help/HelpScreen.tsx`, and the AI nudge system. Renaming a tab requires a codebase-wide string search. A typo silently renders the "Coming soon" stub. Fixing CR-5 (typed `AppTab`) resolves this partially, but the root cause is using strings as a navigation API.
**Effort:** S–M (define `AppTab` union type; cascade through all callers)

---

**TD-8 🟡 MEDIUM — Two overlapping tax configuration files**
**Files:** `packages/shared/src/config/taxLimits.ts` and `packages/shared/src/config/irsLimits.ts`
**Finding:** Two separate files export IRS contribution limits. `taxLimits.ts` appears to be the original; `irsLimits.ts` was added in the Finance Audit (F-17) as a dynamic config. It's unclear which one is authoritative — the tax components may be reading from different sources.
**Fix:** Audit which components import which file; consolidate to `irsLimits.ts` as the single source of IRS limits; deprecate `taxLimits.ts` with a re-export shim.

---

## Plugin 4: testing-strategy — Coverage, Test Types, Gaps

### Current Test Pyramid (Actual)

```
         E2E: 0 tests
      Integration: ~0 tests (server/ untested)
   Unit Tests: 1,655 tests (59 files)
```

### Coverage Assessment

| Area | Test Type | Coverage | Gap |
|------|-----------|----------|-----|
| `packages/shared/src/utils/` | Unit | ✅ Strong | — |
| `packages/shared/src/hooks/` | Unit | ✅ Strong | — |
| `packages/shared/src/services/` | Unit | ✅ Good | No real network call tests |
| `src/components/` (UI screens) | Smoke | 🟡 Partial | ~60% of screens have test files |
| `src/auth/` | Unit | ✅ Strong | No cloud mode integration test |
| `server/` (Express routes) | **None** | 🔴 **0%** | All routes untested |
| `supabase/functions/` | **None** | 🔴 **0%** | All edge functions untested |
| E2E (user journeys) | **None** | 🔴 **0%** | No Playwright/Cypress |
| Visual regression | **None** | 🔴 **0%** | Dark mode, responsive untested |

### Findings

**TS-1 🔴 HIGH — Zero E2E test coverage of critical user journeys**
**Finding:** The most important paths in the app — user onboarding → score computation → AI coach → investment recommendation — have no end-to-end test. Unit tests verify individual functions but cannot catch: (a) routing bugs, (b) auth flow regressions, (c) component integration failures, (d) real API contract mismatches.
**Recommended tool:** Playwright (lightweight, fast, supports both Chrome and Firefox)
**Priority paths to cover first:**
1. Setup → Login → Wealth Score screen renders
2. Add income pillar → Score updates
3. Send AI Coach message → Response renders
4. Community strategy → Share modal flow

---

**TS-2 🔴 HIGH — `server/` Express routes have 0% test coverage**
**Finding:** All 9 route groups (`authRoutes`, `pillarRoutes`, `taxRoutes`, `cryptoRoutes`, `xpRoutes`, `communityRoutes`, `investmentRoutes`, `coachRoutes`, `profileRoutes`) have zero tests. The server is the trusted backend handling PIN hashing (argon2), JWT signing, SQLite writes, and the AI API key proxy. Regressions here ship silently.
**Recommended approach:** Vitest + `supertest` for route-level integration tests against an in-memory SQLite DB (`:memory:`). Each route group should have: happy path, auth failure (401), validation failure (400), not-found (404).

---

**TS-3 🔴 HIGH — Supabase Edge Functions untested**
**Finding:** Identical to TD-7 from the tech debt perspective, but from a testing strategy lens: the `ai-coach` Edge Function is the production API key proxy — a bug here exposes the Anthropic key or leaks PII to logs. The `xp-event` function is server-authoritative XP calculation — a bug here means users can gain or lose XP incorrectly. Neither is tested.
**Recommended approach:** `supabase functions serve` + Deno test runner. Test: PII stripping, rate limiting, XP award amounts, error responses.

---

**TS-4 🟡 MEDIUM — `aiCoach.test.ts` makes 21 seconds of real async calls**
**File:** `src/services/aiCoach.test.ts` (21,231ms per test run)
**Finding:** The AI Coach tests run for 21 seconds in demo mode, simulating real async delays (`await new Promise(r => setTimeout(r, 800 + Math.random() * 600))`). This slows the entire `vitest run` by 21 seconds (out of 77s total — 27% of test runtime). These are unit tests that should mock the delay.
**Fix:** Mock the `setTimeout` in tests using Vitest's fake timers: `vi.useFakeTimers()`. The 21 tests would run in <100ms instead of 21,000ms.

---

**TS-5 🟡 MEDIUM — No visual regression testing**
**Finding:** WealthUp has a complex visual surface: dark mode, 24 screens, Recharts/D3/Sankey charts, Framer Motion transitions, responsive layouts (375px → 1280px+). None of this is tested visually. Dark mode bugs (like the SVG text color bug fixed in VIZ-5) can only be caught by manual review.
**Recommended approach:** Playwright's screenshot comparison (`expect(page).toHaveScreenshot()`). Covers: dark mode toggle, chart rendering, mobile breakpoints.

---

**TS-6 🟡 MEDIUM — No mutation testing to validate test effectiveness**
**Finding:** 1,655 passing tests is strong coverage in count, but does not guarantee the tests would catch regressions. Mutation testing (introducing deliberate bugs and checking if tests fail) reveals tests that always pass regardless of logic. The scoring formulas (SA-1 through SA-7 recently changed) are particularly at risk — tests may pass on correct AND incorrect implementations.
**Recommended tool:** Stryker Mutator (supports Vitest). Run on `wealthScore.ts` and `xpEngine.ts` as highest-value targets.

---

**TS-7 🟢 LOW — `useWealthScore.test.ts` has only 12 tests for a 95-line hook**
**File:** `src/hooks/useWealthScore.test.ts`
**Finding:** The hook that drives the entire scoring display has only 12 tests. It is the integration point between the pure `calculateWealthScore()` function and the React layer (profile loading, data transformation, cloud vs local mode switching). The tests do not cover: cloud mode data path, loading state, error state, or the score history write path (once added per SD-3).
**Fix:** Expand to cover cloud mode (mock Supabase), error states, and loading spinner behavior.

---

## Plugin 5: documentation — README, API Docs, Architecture, Runbooks

### Documentation Inventory

| Document | Status | Quality |
|----------|--------|---------|
| `CLAUDE.md` | ✅ Excellent | Session context, build status, phase specs, standards |
| `docs/phases/` | ✅ Good | 8 phase spec files |
| `docs/security/` | ✅ Good | SAST reports, security playbook, rotation runbook |
| `docs/sessions/` | ✅ Good | Session log maintained |
| `docs/data/DATA_DICTIONARY.md` | ✅ New | Created in Data Audit |
| `README.md` | 🔴 **Missing** | No developer README exists |
| `server/` JSDoc | 🟡 Sparse | Route handlers lack param/return docs |
| OpenAPI / Swagger | 🔴 **Missing** | No API contract documentation |
| Deployment runbook | 🔴 **Missing** | No instructions for dev → staging → prod |
| `.env.example` | 🟡 Exists | Variables listed but no descriptions |

### Findings

**DOC-1 🔴 HIGH — No `README.md` for the project**
**Finding:** A developer cloning this repository for the first time sees no README. Questions they cannot answer without reading all of CLAUDE.md: (a) How do I run this locally? (b) What env vars do I need? (c) How do I run tests? (d) What's the architecture? (e) How do I start the backend? The `package.json` `scripts` section is the only onboarding guide. CLAUDE.md is an AI session context file, not a developer README.
**Fix:** Create `README.md` at project root with: quick start (5 min), env setup, `npm run dev:all` explanation, test command, architecture diagram (1 paragraph), contributing guide.

---

**DOC-2 🔴 HIGH — No deployment runbook**
**Finding:** There is no documentation for how to deploy WealthUp. The `eas.json` (for mobile) and Supabase config exist, but there is no document answering: How do I deploy the web frontend? How do I set up the Express backend in production? How do I run migrations against the production Supabase instance? What env vars are required in each environment? How do I roll back a bad deployment?
**Fix:** Create `docs/operations/DEPLOYMENT_RUNBOOK.md` covering: environment setup, Supabase migration deploy, frontend build + host (Vercel/Netlify), backend deploy (Fly.io/Railway/EC2), environment variable checklist per env.

---

**DOC-3 🟡 MEDIUM — No API documentation for Express routes**
**Finding:** The Express server exposes ~40 API endpoints across 9 route groups. There is no OpenAPI spec, no Swagger UI, and no markdown API reference. The only way to understand an endpoint's request/response shape is to read the route handler source code. This blocks: frontend developers working on new features, mobile team integrating the native app, and future third-party integrations.
**Fix:** Either (a) add `swagger-jsdoc` + `swagger-ui-express` annotations to routes and serve at `/api/docs`, or (b) write `docs/api/API_REFERENCE.md` with a table of every endpoint, its method, auth requirement, request body, and response schema.

---

**DOC-4 🟡 MEDIUM — `.env.example` lists variables without descriptions**
**File:** `.env.example` (assumed to exist; if not, this is a separate HIGH finding)
**Finding:** Environment variable files typically just list keys (`VITE_API_BASE_URL=`) without explaining what each one does, where to get the value, or which are required vs optional. New developers are blocked until they trace each variable through the source code.
**Fix:** Add inline comments to `.env.example`:
```bash
# Anthropic API key — get from https://console.anthropic.com
# Required for AI Coach in non-demo mode
VITE_ANTHROPIC_API_KEY=

# Supabase project URL — found in Settings > API
# Leave empty to use local Express mode
VITE_SUPABASE_URL=
```

---

**DOC-5 🟡 MEDIUM — No Architecture Decision Records (ADRs)**
**Finding:** The `docs/decisions/` directory is referenced in `CLAUDE.md` but appears to be empty. Major decisions made during development — monorepo vs polyrepo, SQLite vs Supabase, tri-mode auth, string routing vs React Router, `better-sqlite3` vs `Drizzle` — are not documented as ADRs. Future developers (and Claude sessions) must reverse-engineer the rationale from code and phase docs.
**Fix:** Retroactively create ADRs for the 5–6 most consequential decisions. Use the MADR format (Markdown Architectural Decision Record).

---

**DOC-6 🟢 LOW — Edge Function inputs/outputs undocumented**
**Files:** `supabase/functions/ai-coach/`, `supabase/functions/xp-event/`, `supabase/functions/community-strategy/`
**Finding:** The three Edge Functions are the production API surface for cloud mode. Their request/response contracts are defined only implicitly in the call sites. There is no documentation of: required headers, request body schema, response shape, error codes, or rate limit behavior.
**Fix:** Add a `README.md` in each function directory documenting the contract. This would also block the TS-3 test gap.

---

**DOC-7 🟢 LOW — `server/` route handlers lack JSDoc**
**Finding:** Most route handlers have no JSDoc documenting their purpose, parameters, authentication requirement, or error responses. The high-quality commenting in `aiCoach.ts`, `wealthScore.ts`, and `apiClient.ts` does not extend to the server-side route layer.
**Fix:** Add JSDoc to the top of each route handler: `@route GET /api/pillars`, `@auth Bearer JWT required`, `@returns PillarRecord[]`.

---

## Plugin 6: incident-response — Observability, Alerting, Recovery

### Incident Readiness Assessment

| Area | Status | Gap |
|------|--------|-----|
| Error tracking | 🔴 **None** | No Sentry, Datadog, or Bugsnag |
| Log aggregation | 🔴 **None** | Console-only logs, no centralized ingestion |
| Health check endpoint | 🔴 **None** | No `/api/health` — load balancers can't probe |
| Alerting rules | 🔴 **None** | No thresholds defined for error rates |
| Feature flags | 🔴 **None** | No way to disable a feature without redeploy |
| Circuit breaker | 🟡 **Partial** | 30s request timeout only; no circuit breaker pattern |
| DB backup/recovery | 🟡 **Partial** | Supabase has automated backups; SQLite does not |
| Runbook for incidents | 🔴 **None** | No runbooks for any failure scenario |

### Severity Classification for WealthUp

| Level | Scenario |
|-------|----------|
| SEV1 | Auth down (no one can log in) · Supabase unavailable · Anthropic API down (AI Coach broken) |
| SEV2 | Score calculation wrong · Transaction data missing · Specific screen crashing |
| SEV3 | Charts not rendering · Dark mode broken · Community feed slow |
| SEV4 | Typos · Minor styling issues |

### Findings

**IR-1 🔴 HIGH — No error tracking service**
**Finding:** The codebase has an excellent `logger.ts` that writes structured logs to the console. But in production, console logs are ephemeral — they vanish when the process restarts. There is no integration with Sentry, Datadog, Bugsnag, or any error tracking service. When a user encounters an unhandled exception in production, there is no way to know it happened.
**Impact:** Every production bug is invisible until a user reports it. The `ErrorBoundary` in App.tsx catches errors but has no reporting path.
**Fix:** Integrate Sentry (free tier supports 5,000 errors/month): `npm install @sentry/react @sentry/node`. Initialize in `main.tsx` (frontend) and `server/index.ts` (backend). The `logger.ts` error level should forward to Sentry automatically.

---

**IR-2 🔴 HIGH — No health check endpoint**
**Finding:** The Express server has no `GET /api/health` (or `/health`) endpoint. Any load balancer, uptime monitor (UptimeRobot, Pingdom), or container orchestrator (Kubernetes, ECS) needs a health endpoint to: (a) confirm the server is running, (b) verify DB connectivity, (c) verify external service reachability (Supabase, Anthropic). Without it, a process crash goes undetected until users start complaining.
**Fix:** Add to `server/index.ts`:
```typescript
app.get('/api/health', async (_req, res) => {
  const checks = { server: 'ok', db: 'unknown', timestamp: new Date().toISOString() };
  try { db.prepare('SELECT 1').get(); checks.db = 'ok'; } catch { checks.db = 'error'; }
  const status = Object.values(checks).includes('error') ? 503 : 200;
  res.status(status).json(checks);
});
```

---

**IR-3 🔴 HIGH — No log aggregation — all logs ephemeral**
**Finding:** `services/logger.ts` writes to `console.log/warn/error`. In a production deployment (PM2, Docker, serverless), these logs are: (a) lost on restart, (b) mixed with all other console output, (c) not searchable, (d) not alertable. When diagnosing a production incident, there is no log history to query.
**Impact at scale:** "Why did 50 users get a score of 0 at 2pm?" is unanswerable without logs.
**Fix options:**
- **Lightweight (free):** Logtail (Better Stack) — `npm install @logtail/node`. Forward all `logger.error()` and `logger.warn()` calls to Logtail in production.
- **Self-hosted:** Add `winston` with a file transport + `logrotate`.
- **Cloud:** AWS CloudWatch Logs (if hosting on AWS) or Supabase log streaming.

---

**IR-4 🟡 MEDIUM — No circuit breaker for Anthropic or Supabase**
**File:** `server/aicoach/coachRoutes.ts`, `packages/shared/src/lib/api.ts`
**Finding:** The `apiClient.ts` has exponential backoff retry — which is good. But there is no circuit breaker: if Anthropic is returning 503s on every request, the server will retry all pending AI Coach requests indefinitely, consuming threads and memory. In a high-traffic scenario, a 60-second Anthropic outage cascades into a server-wide resource exhaustion (SEV1).
**Fix:** Use `opossum` circuit breaker library (or implement a simple counter-based breaker). After 5 consecutive failures, open the circuit for 60 seconds, returning `503 AI Coach temporarily unavailable` immediately.

---

**IR-5 🟡 MEDIUM — SQLite database has no backup strategy**
**Finding:** In local mode, all user data lives in a `better-sqlite3` file (likely `wealthup.db` in the project root or `server/db/`). There is no automated backup, no point-in-time recovery, and no documented recovery procedure. SQLite files are susceptible to corruption on improper shutdown. The Supabase instance has automated daily backups (Pro tier) — the local SQLite does not.
**Fix:** Add a scheduled backup script: `server/db/backup.ts` that copies the SQLite file to a timestamped backup directory daily. Document the restore procedure in `docs/operations/DEPLOYMENT_RUNBOOK.md`.

---

**IR-6 🟡 MEDIUM — No feature flags — every bug fix requires a full deploy**
**Finding:** If a bug is deployed in the AI Coach, the Investment Intelligence screen, or a tax calculation, the only mitigation is: (a) write a fix, (b) test it, (c) build it, (d) deploy it. There is no way to instantly disable a broken feature without code changes. For a financial app where a scoring bug could lead users to make bad decisions, this is a meaningful risk.
**Fix options:**
- **Lightweight:** Add a `FEATURE_FLAGS` object in `packages/shared/src/config/env.ts` sourced from env vars. Setting `VITE_FEATURE_AI_COACH=false` in the hosting dashboard instantly hides the AI Coach tab.
- **Full solution:** Integrate LaunchDarkly or Statsig (both have free tiers).

---

**IR-7 🟢 LOW — No defined incident response runbook**
**Finding:** Per the CLAUDE.md security requirements and the 8-phase build history, incidents will happen in production. There is no runbook for any failure scenario: Supabase down, Anthropic API key compromised, SQL injection attempt, a user reporting a score calculation discrepancy. The `docs/security/SECRET_ROTATION_RUNBOOK.md` exists (good!) but covers only secret rotation.
**Fix:** Create `docs/operations/INCIDENT_RUNBOOK.md` with:
- Who to page for SEV1 (owner/on-call)
- Step-by-step for top 5 incident types
- Rollback procedure (revert deploy, disable feature flag)
- Communication template for user-facing incidents

---

**IR-8 🟢 LOW — No uptime monitoring**
**Finding:** There is no external uptime monitor (UptimeRobot, BetterUptime, Pingdom) watching the production deployment. If the server crashes overnight, no one is alerted until morning. This is acceptable pre-launch but must be set up before real users onboard.
**Fix:** Create a free UptimeRobot account, point it at `/api/health` (once IR-2 is fixed), set alert to email/SMS on 5-minute downtime. 5 minutes to setup, catches all outages.

---

## Prioritized Implementation Punch-List

### Immediate (Pre-Production Blockers)

| ID | Finding | File(s) | Effort |
|----|---------|---------|--------|
| CR-1 | aiCoach.ts localhost fallback → use env.ts | `aiCoach.ts` | XS |
| TD-3 | Same as CR-1 — env.ts bypass | `aiCoach.ts`, `env.ts` | XS |
| IR-2 | Add `/api/health` endpoint | `server/index.ts` | S |
| SD-3 | Wire score_history write in useWealthScore | `useWealthScore.ts` | S |
| SD-5 | Apply CoachContext type to lib/api.ts cloud path | `lib/api.ts` | S |

### High Priority (First Sprint After Launch)

| ID | Finding | File(s) | Effort |
|----|---------|---------|--------|
| CR-2 | Fix bytesToBase64 call stack risk | `encryption.ts` | S |
| CR-3 | Replace Express helpers with apiClient.ts calls | `lib/api.ts` | M |
| TD-2 | Same as CR-3 | `lib/api.ts` | M |
| TS-2 | Add server/ route tests (supertest) | `server/` | M |
| TS-3 | Add Edge Function tests (Deno) | `supabase/functions/` | M |
| IR-1 | Integrate Sentry error tracking | `main.tsx`, `server/index.ts` | S |
| IR-3 | Add log aggregation (Logtail) | `logger.ts` | S |
| DOC-1 | Create `README.md` | root | S |
| DOC-2 | Create `DEPLOYMENT_RUNBOOK.md` | `docs/operations/` | M |

### Medium Priority (Roadmap)

| ID | Finding | File(s) | Effort |
|----|---------|---------|--------|
| SD-1 | Typed URL routing (React Router) | `App.tsx`, `Sidebar.tsx` | L |
| CR-5 | Typed `AppTab` routing | `App.tsx` | S |
| TS-1 | E2E tests (Playwright) | new | L |
| TS-4 | Mock aiCoach delays in tests | `aiCoach.test.ts` | S |
| IR-4 | Circuit breaker for Anthropic/Supabase | `coachRoutes.ts` | M |
| IR-5 | SQLite backup script | `server/db/backup.ts` | S |
| IR-6 | Feature flags via env vars | `env.ts`, `App.tsx` | M |
| SD-4 | Persist AI Coach conversation history | `CoachChat.tsx`, `api.ts` | M |
| DOC-3 | API documentation (OpenAPI or markdown) | `server/` | M |
| TD-8 | Consolidate taxLimits.ts + irsLimits.ts | config files | S |

### Low Priority (Backlog)

| ID | Finding | Effort |
|----|---------|--------|
| SD-6 | Supabase Realtime sync | L |
| TS-5 | Visual regression tests (Playwright screenshots) | M |
| TS-6 | Mutation testing (Stryker) | S |
| TD-4 | Split mockData.ts into domain files | M |
| DOC-4 | .env.example inline comments | XS |
| DOC-5 | Retroactive ADRs | M |
| DOC-6 | Edge Function README | S |
| DOC-7 | Server route JSDoc | S |
| IR-7 | Incident runbook | M |
| IR-8 | Uptime monitoring (UptimeRobot) | XS |

---

## Architecture Strengths (What's Working Well)

1. **Monorepo with `packages/shared/`** — Business logic cleanly separated from presentation; enables mobile + web sharing without duplication.
2. **Tri-mode auth** — Demo/cloud/local switching is elegantly implemented; single `AuthContext` interface works across all three.
3. **Security posture** — No hardcoded secrets, JWT in memory, AES-256-GCM, argon2 PIN hashing, 50+ RLS policies, rate limiting, security headers. Genuinely enterprise-grade for a solo/small-team project.
4. **Test suite depth (1,655 tests)** — The scoring engine, gamification, XP, tax efficiency, and auth systems are comprehensively unit-tested. The stress test and security hardening tests are particularly valuable.
5. **Code splitting** — 24 lazy-loaded screens keep initial bundle small. Manual chunk config (vendor-charts, vendor-motion, vendor-react-dom, vendor-icons) is exactly right.
6. **`apiClient.ts`** — Retry logic, exponential backoff, offline detection, structured error types, and logging are all production-quality. Most apps ship without half of this.
7. **`wealthScore.ts` purity** — The scoring engine is a pure function with no side effects — fully deterministic and testable. This is the right architectural choice for a financial calculation.

---

*Report generated: 2026-03-06 | 42 findings: 16 High / 17 Medium / 9 Low | No code changes made*
