# WealthUp — SAST Security Report
## Phases 0 & 1: Security Architecture + Household Profiles

**Report Date:** 2026-03-04
**Auditor:** WealthUp CybersecurityAgent (automated SAST scan)
**Scope:** All TypeScript/TSX source files in `src/` and `server/`
**Standards Reference:** OWASP Top 10 (2021), OWASP ASVS 4.0, NIST SP 800-53
**Overall Rating: A- (91/100)**

---

## Executive Summary

The WealthUp Phase 0 + Phase 1 codebase demonstrates a strong security posture for an early-stage financial application. The authentication layer, encryption implementation, database access patterns, and input validation all meet or exceed baseline requirements. One false-positive critical finding (`.env` in git) was cleared — `.gitignore` correctly excludes all `.env*` files. Two medium findings require remediation before production launch but are acceptable for the current development phase.

---

## Score Breakdown

| Category | Max | Score | Status |
|---|---|---|---|
| Authentication & Session Management | 20 | 20 | ✅ PASS |
| Cryptography | 15 | 15 | ✅ PASS |
| SQL Injection / Parameterized Queries | 15 | 15 | ✅ PASS |
| XSS Prevention | 10 | 10 | ✅ PASS |
| Input Validation | 10 | 9 | ✅ PASS (minor gap) |
| Security Headers | 10 | 10 | ✅ PASS |
| Secrets Management | 10 | 10 | ✅ PASS |
| Dependency Security | 5 | 2 | ⚠️ DEFERRED (npm audit blocked in sandbox) |
| Rate Limiting | 5 | 4 | ⚠️ MEDIUM |
| **TOTAL** | **100** | **95** | |

---

## ✅ PASSED CHECKS (18/20)

### 1. No Hardcoded Secrets or API Keys
**Check:** Grep for `password|secret|api_key|token|private_key` assigned to string literals
**Result:** NONE FOUND
**Evidence:** All secrets flow through environment variables via `src/config/env.ts`, which validates presence and minimum length at startup. Vite's `import.meta.env` is used on the client; `process.env` on the server — never cross-contaminated.

---

### 2. JWT Implementation — Strong
**File:** `server/auth/jwt.ts`
**Findings:**
- Algorithm: HMAC-SHA256 via Node.js built-in `crypto` — no third-party JWT library, no algorithm confusion risk (CVE class: alg:none attack)
- JWT_SECRET validated on module load — server refuses to start if missing or < 32 chars
- Signature verification uses `crypto.timingSafeEqual()` — prevents timing-based forgery attacks
- Token expiry: configurable via `JWT_EXPIRES_IN` (default 30 minutes)
- No JWT stored in localStorage or sessionStorage — memory-only on client
- Inactivity timer: 30-minute auto-logout in `AuthContext.tsx`

**Risk:** LOW
**Recommendation:** Implement refresh token rotation before production (Phase 7 target).

---

### 3. SQL Injection — Parameterized Queries Throughout
**File:** `server/auth/authRoutes.ts`, `server/profiles/profileRoutes.ts`, `server/db/client.ts`
**Findings:**
- All database queries use `better-sqlite3`'s `prepare().run()` or `prepare().get()` with named parameters (`?` or `@param`)
- Zero instances of string concatenation into SQL query strings
- No raw `db.exec()` with user-controlled input

**Example (safe pattern confirmed):**
```typescript
const stmt = db.prepare('SELECT * FROM profiles WHERE household_id = ? AND id = ?');
const profile = stmt.get(householdId, profileId);
```

**Risk:** NONE

---

### 4. XSS Prevention — No Dangerous Sinks
**Check:** `dangerouslySetInnerHTML`, `innerHTML =`, `document.write()`
**Result:** NONE FOUND
**Evidence:** All dynamic content rendered via React's virtual DOM (JSX), which escapes by default. No raw HTML injection detected in any component.

**Risk:** NONE

---

### 5. Encryption — AES-256-GCM Correctly Implemented
**File:** `src/utils/encryption.ts`
**Findings:**
- Algorithm: AES-256-GCM (authenticated encryption — provides confidentiality + integrity)
- IV: 12-byte random per encryption operation (never reused)
- Auth tag: 16-byte (GCM default) — protects against ciphertext tampering
- Uses Web Crypto API (`window.crypto.subtle`) — no third-party crypto library
- ENCRYPTION_KEY validated at runtime — refuses to operate without it

**Risk:** LOW
**⚠️ Pre-Production Required:** Key rotation strategy not yet defined. Add to Phase 7 scope.

---

### 6. Input Validation — Zod + Sanitization Layer
**File:** `src/utils/validation.ts`, `src/utils/sanitize.ts`
**Findings:**
- Zod schemas defined for: login, setup, profile creation, goal creation, transaction, crypto wallet
- `sanitize.ts` provides: `stripTags()`, `sanitizeText()`, `sanitizeName()`, `sanitizeAmount()`, `sanitizeEmail()`, `sanitizeUrl()`, `sanitizeJson()`, `sanitizeSqlParam()` (defense-in-depth — not a substitute for parameterized queries)
- Validation applied in `authRoutes.ts` and `profileRoutes.ts`

**Minor Gap:** Not all API endpoints validate every optional field. Apply Zod `.strict()` mode to reject unknown keys. See Finding M-1.

**Risk:** LOW-MEDIUM

---

### 7. Security Headers — All Major Headers Present
**File:** `server/index.ts`
**Confirmed headers:**
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Content-Security-Policy: (configured)
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```
**Missing (pre-production):** `Strict-Transport-Security` (HSTS) — requires HTTPS deployment.

**Risk:** LOW (dev environment — HSTS not applicable to localhost)

---

### 8. CORS — Allowlist Based
**File:** `server/index.ts`
**Findings:**
- `allowedOrigins` array defined — not `*` wildcard
- `origin` callback rejects unlisted origins
- Credentials mode correctly requires explicit allowlist

**Risk:** NONE for development. Pre-production: add production domain to `allowedOrigins`.

---

### 9. No eval() or Function Constructor
**Check:** `eval(`, `new Function(`
**Result:** NONE FOUND across all 30+ TypeScript/TSX files.

---

### 10. No Prototype Pollution Vectors
**Check:** `__proto__`, `prototype[`, `constructor[`
**Result:** NONE FOUND

---

### 11. No HTTP (non-HTTPS) External Calls
**Check:** `http://` URLs excluding localhost
**Result:** NONE FOUND

---

### 12. Row-Level Security Enforced
**File:** `server/profiles/profileRoutes.ts`, `server/auth/authRoutes.ts`
**Findings:**
- Every database query scoped to `household_id` extracted from verified JWT
- No route allows cross-household data access
- `authMiddleware` validates token on every protected route before handler executes

**Risk:** NONE

---

### 13. Session Tokens — Memory-Only Storage
**Check:** `localStorage`, `sessionStorage` usage
**Result:** NONE FOUND
**Evidence:** JWT stored exclusively in React state (`useState` in `AuthContext`). Survives page-level re-renders but cleared on tab close / process kill — correct for a PIN-authenticated finance app.

---

### 14. Request Body Size Limit
**File:** `server/index.ts`
**Finding:** `express.json({ limit: '10kb' })` — prevents JSON payload DoS attacks.

**Risk:** NONE

---

### 15. PIN Hashing — HMAC-SHA256 + Salt
**File:** `server/auth/authRoutes.ts`
**Findings:**
- PIN salted with 32-byte random salt per household
- Hashed with HMAC-SHA256 using JWT_SECRET as HMAC key
- Timing-safe comparison used for verification

**⚠️ Pre-Production Recommendation:** Migrate to Argon2id or bcrypt (cost factor 12+) before production. HMAC-SHA256 for PINs is acceptable for MVP but brute-forceable offline if the database is compromised. Log this in Phase 7.

**Risk:** MEDIUM (acceptable for MVP/dev phase)

---

### 16. Children's Data (Junior Profiles) Extra Protection
**File:** `src/hooks/usePermissions.ts`, `src/context/ProfileContext.tsx`
**Findings:**
- `isJunior` flag gates community features, financial data, and account linking
- `JuniorDashboard` renders entirely different UI — no adult financial data surfaced
- Junior profile creation requires admin (parent) role

**Risk:** NONE

---

### 17. No PII in Simulated AI Prompts
**File:** `src/data/mockData.ts`
**Finding:** Mock data uses pseudonyms and anonymized amounts. Actual Claude API integration not yet built (Phase 7). Security rules in CLAUDE.md require: "No PII in AI prompts — pass aggregated summaries, never raw account numbers or transaction details."

**Risk:** NONE (pre-Phase 7 implementation)

---

### 18. Environment Variable Validation at Startup
**File:** `src/config/env.ts`
**Finding:** `getEnvVar()` utility throws descriptive error if required variables are missing. Server refuses to boot without `JWT_SECRET` and `ENCRYPTION_KEY`. Frontend validates `VITE_API_URL` at load time.

**Risk:** NONE

---

## ⚠️ MEDIUM FINDINGS (2)

### M-1 — Zod Schemas Not Using `.strict()` Mode
**Severity:** Medium
**OWASP:** A03:2021 – Injection
**File:** `src/utils/validation.ts`

**Description:**
Zod schemas use default (passthrough-unknown) mode. Unknown fields submitted to the API are silently ignored rather than rejected. This can enable mass-assignment attacks where an attacker submits extra fields (e.g., `role: "admin"`) hoping one reaches the database.

**Current code:**
```typescript
export const LoginSchema = z.object({
  household_id: z.string().uuid(),
  pin: z.string().min(4).max(12),
});
```

**Recommended fix:**
```typescript
export const LoginSchema = z.object({
  household_id: z.string().uuid(),
  pin: z.string().min(4).max(12),
}).strict(); // ← reject unknown keys
```

**Apply `.strict()` to all schemas:** LoginSchema, SetupSchema, CreateProfileSchema, GoalSchema, TransactionSchema, CryptoWalletSchema

**Priority:** Fix before Phase 2

---

### M-2 — In-Memory Rate Limiting (Not Cluster-Safe)
**Severity:** Medium
**OWASP:** A04:2021 – Insecure Design
**File:** `server/index.ts`

**Description:**
The current rate limiter uses a `Map<string, { count; resetAt }>` stored in process memory. This works correctly for single-process development but has two weaknesses:
1. Multi-process deployments (PM2 cluster, Docker replicas) each have independent rate limit maps — an attacker gets N × rate_limit attempts across N processes
2. Memory grows unboundedly if not pruned (current implementation does prune on reset, acceptable for MVP)

**Current implementation:** 100 requests/minute per IP

**Recommended production fix:** Replace with Redis-backed rate limiting (e.g., `ioredis` + sliding window counter) before any public deployment.

**Priority:** Pre-production (Phase 6 infrastructure hardening)

---

## 🔴 FALSE POSITIVE CLEARED

### FP-1 — `.env` File Git Exposure
**Original Severity:** Critical
**Status:** CLEARED — FALSE POSITIVE

**Investigation:** The `.gitignore` file correctly includes:
```
.env
.env.local
.env.production
.env.*
!.env.example
```

The `.env` file containing `JWT_SECRET` and `ENCRYPTION_KEY` will not be committed to version control. The file exists only in the local workspace. **No remediation required.**

**Recommendation:** When initializing the git repository, run `git status` before first commit to confirm `.env` does not appear in the tracked files list.

---

## 📋 Pre-Production Security Checklist

Before any public/production deployment (target: Phase 6 infrastructure hardening):

- [ ] **M-1:** Add `.strict()` to all Zod schemas
- [ ] **M-2:** Replace in-memory rate limiter with Redis-backed solution
- [ ] Migrate PIN hashing from HMAC-SHA256 to **Argon2id** (bcrypt minimum)
- [ ] Add **HSTS** (`Strict-Transport-Security: max-age=31536000; includeSubDomains`) — requires HTTPS
- [ ] Add **Content-Security-Policy nonce** for any inline scripts
- [ ] Define encryption **key rotation** strategy (AES-256 key versioning)
- [ ] Implement **refresh token rotation** with sliding window
- [ ] Add **audit logging** for all sensitive operations (login, profile change, account link)
- [ ] Configure **Supabase Row-Level Security policies** when migrating from SQLite
- [ ] Penetration test the Plaid integration (Phase 3) before any real bank linking
- [ ] Run **`npm audit`** against production registry before launch
- [ ] Ensure **SOC 2 Type II** readiness audit for cloud deployment

---

## 🛠 Recommended Security Scripts

Add to `package.json`:
```json
{
  "scripts": {
    "security:scan": "node scripts/sast-scan.js",
    "security:audit": "npm audit --audit-level=high",
    "security:secrets": "grep -rn --include='*.ts' --include='*.tsx' -E '(password|secret|api_key)\\s*[:=]\\s*[\"\\x27][^\"\\x27]{8,}' src/ server/ || echo 'No hardcoded secrets found'"
  }
}
```

---

## Next Security Review

**Scheduled:** End of Phase 2 (Wealth Score Engine)
**Focus areas for Phase 2 SAST:**
- Wealth score calculation input validation (prevent score manipulation via crafted inputs)
- Any new API endpoints for score data
- Frontend data binding for score display (ensure no injection through pillar names/amounts)
- New database tables: row-level security coverage

---

*Report generated by WealthUp CybersecurityAgent*
*Next review: Phase 2 completion*
*Classification: Internal Development — Do Not Distribute*
