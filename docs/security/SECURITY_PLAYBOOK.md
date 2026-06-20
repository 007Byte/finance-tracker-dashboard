# WealthUp — Security Playbook
## CybersecurityAgent Role & Application Security Testing Process

**Version:** 1.0
**Effective Date:** 2026-03-04
**Owner:** WealthUp Engineering
**Classification:** Internal — Required Reading for All Agents

---

## 🎯 Purpose

WealthUp handles sensitive personal financial data for families. A single security breach could expose bank balances, tax records, Social Security Numbers, crypto wallets, and children's data. This playbook defines:

1. The **CybersecurityAgent** role and responsibilities
2. The mandatory **SAST process** that runs at the end of every phase
3. The **Penetration Testing protocol** before any major feature ships
4. **Security gates** that block phase advancement if not passed

Security is not optional. It is a first-class requirement that every agent — Builder, Tester, Integrator — must uphold.

---

## 👤 CybersecurityAgent Role

### Identity
The CybersecurityAgent is a specialized sub-agent spawned by the Orchestrator at the **end of every development phase**. It operates independently and its findings cannot be overridden by other agents.

### Core Instruction (paste this when spawning)
```
You are the WealthUp CybersecurityAgent.
Your job: Audit the codebase for security vulnerabilities with zero tolerance for critical or high findings.
Tools: Read, Grep, Bash (read-only — no file modifications).
Authority: Your findings block phase advancement. Builders must fix all Critical/High issues before you sign off.
Do not suggest workarounds for Critical/High findings. Require proper fixes.
Reference: OWASP Top 10 (2021), docs/security/SECURITY_PLAYBOOK.md, docs/security/SAST_REPORT_PHASE0_1.md
```

### Responsibilities
- Run the SAST checklist for the completed phase
- Review all new files introduced in the phase
- Verify remediations from the previous phase report
- Produce a written SAST report saved to `docs/security/SAST_REPORT_PHASE{N}_{NAME}.md`
- Issue a **Security Sign-Off** or **Security Block** decision

### What the CybersecurityAgent Does NOT Do
- Write production code
- Approve workarounds for Critical/High issues
- Skip checks because "it's just a dev environment"
- Defer Critical findings to the next phase

---

## 🔴🟠🟡🟢 Severity Definitions

| Severity | Definition | Phase Advancement |
|---|---|---|
| **Critical** | Exploitable now; data breach or account takeover imminent | ❌ BLOCKED until fixed |
| **High** | Exploitable under realistic conditions in production | ❌ BLOCKED until fixed |
| **Medium** | Exploitable under specific conditions; acceptable risk for dev phase | ⚠️ Must fix before production |
| **Low** | Defense-in-depth gap; minimal real-world impact | 📋 Tracked, fix when convenient |
| **Informational** | Best-practice improvement | 📝 Logged only |

---

## 📋 SAST Checklist (Run Every Phase)

The CybersecurityAgent runs every check below on all **new and modified files** in the phase. Files unchanged from a previously signed-off phase can be skipped unless the new phase introduces a dependency on them.

### Category A — Secrets & Credentials
```bash
# Check 1: Hardcoded secrets
grep -rn --include="*.ts" --include="*.tsx" \
  -E "(password|secret|api_key|apikey|token|private_key|client_secret)\s*[:=]\s*['\"][^'\"]{8,}" \
  src/ server/

# Check 2: Environment variables accessed without validation
grep -rn "process\.env\." src/ --include="*.ts" --include="*.tsx"

# Check 3: .env files in git staging
git status | grep "\.env"
```

**Pass condition:** No hardcoded secrets. No direct `process.env` in `src/`. `.env` not staged.

---

### Category B — Injection
```bash
# Check 4: SQL injection (raw string concat in queries)
grep -rn --include="*.ts" \
  -E "(prepare|run|exec|all|get)\s*\(\s*['\"`][^'\"`]*\$\{|['\"`]\s*\+\s*[a-zA-Z]" \
  server/

# Check 5: Command injection (child_process with user input)
grep -rn --include="*.ts" "exec\s*\(\|spawn\s*\(\|execSync\s*\(" server/

# Check 6: Path traversal
grep -rn --include="*.ts" \
  -E "(readFile|writeFile|readdir|unlink)\s*\([^)]*req\.(params|body|query)" \
  server/
```

**Pass condition:** All DB queries use parameterized statements. No `child_process` with user-controlled input. No path built from request data.

---

### Category C — XSS & Output Encoding
```bash
# Check 7: React XSS sinks
grep -rn --include="*.tsx" --include="*.ts" \
  "dangerouslySetInnerHTML\|innerHTML\s*=\|document\.write\s*\(" \
  src/

# Check 8: URL redirection with user input
grep -rn --include="*.tsx" --include="*.ts" \
  -E "window\.location\s*=|router\.push\s*\([^)]*req\." \
  src/

# Check 9: eval / Function constructor
grep -rn --include="*.ts" --include="*.tsx" \
  -E "\beval\s*\(|new\s+Function\s*\(" \
  src/ server/
```

**Pass condition:** Zero XSS sinks. No user-controlled redirects. No eval.

---

### Category D — Authentication & Session
```bash
# Check 10: JWT in localStorage/sessionStorage
grep -rn --include="*.ts" --include="*.tsx" \
  "localStorage\|sessionStorage" \
  src/

# Check 11: Token expiry configured
grep -rn "expiresIn\|exp\b\|JWT_EXPIRES" server/

# Check 12: Auth middleware on every protected route
grep -rn "router\.(get\|post\|put\|delete\|patch)" server/ --include="*.ts" | \
  grep -v "authenticate\|authMiddleware"
```

**Pass condition:** No tokens in storage. Expiry configured. Every non-public route uses auth middleware.

---

### Category E — Cryptography
```bash
# Check 13: Weak hashing algorithms
grep -rn --include="*.ts" --include="*.tsx" \
  -i "md5\|sha1\b\|createHash\s*\(\s*['\"]sha1['\"]" \
  src/ server/

# Check 14: Static/reused IVs
grep -rn --include="*.ts" \
  -E "iv\s*=\s*(Buffer\.from|['\"]|new Uint8Array\s*\(\s*\[)" \
  server/

# Check 15: Random number generation
grep -rn --include="*.ts" \
  "Math\.random()" \
  server/
```

**Pass condition:** No MD5/SHA1 for security purposes. No static IVs. No `Math.random()` for secrets.

---

### Category F — Input Validation
```bash
# Check 16: Zod strict mode on all schemas
grep -rn --include="*.ts" "z\.object" src/utils/validation.ts

# Check 17: Validation applied in all routes
grep -rn --include="*.ts" "req\.body" server/ | grep -v "safeParse\|parse\|validate"

# Check 18: Max length enforcement on string inputs
grep -rn --include="*.ts" ".max(" src/utils/validation.ts
```

**Pass condition:** All schemas use `.strict()`. All `req.body` usage preceded by validation. All strings have max length.

---

### Category G — Security Headers & CORS
```bash
# Check 19: Security headers present
grep -n "X-Frame\|X-Content\|Content-Security\|Referrer-Policy\|Permissions-Policy" \
  server/index.ts

# Check 20: CORS not using wildcard
grep -n "origin.*\*\|Access-Control.*\*" server/index.ts
```

**Pass condition:** All 5 headers present. CORS not `*`.

---

### Category H — Data Privacy
```bash
# Check 21: PII in AI prompts
grep -rn --include="*.ts" --include="*.tsx" \
  -E "(account_number|ssn|social_security|card_number|routing)" \
  src/

# Check 22: PII in console logs
grep -rn --include="*.ts" --include="*.tsx" \
  "console\.(log\|warn\|error)" \
  src/ server/ | grep -i "password\|token\|pin\|secret\|key"

# Check 23: Junior profile data isolation
grep -rn --include="*.tsx" "isJunior\|profileType.*child" src/
```

**Pass condition:** No PII in AI prompts. No sensitive data in logs. Junior isolation enforced.

---

### Category I — Rate Limiting & DoS Protection
```bash
# Check 24: Rate limiting on auth endpoints
grep -n "rateLimiter\|rateLimit" server/index.ts server/auth/authRoutes.ts

# Check 25: Request body size limit
grep -n "limit\s*:" server/index.ts
```

**Pass condition:** Rate limiting on all public endpoints. Body size limited.

---

### Category J — Dependency Security
```bash
# Check 26: npm audit (run against live registry)
npm audit --audit-level=high

# Check 27: Check for known-vulnerable packages
cat package.json | grep -E "\"(node-fetch|axios|lodash|moment)\":"
# (These have had historical CVEs — check versions against NVD)
```

**Pass condition:** Zero Critical or High CVEs in production dependencies.

---

## 🔐 Penetration Testing Protocol

Beyond static analysis, the CybersecurityAgent orchestrates targeted penetration tests at key milestones:

### PT-1: Auth Penetration Test (After Phase 0)
**Targets:** PIN brute force, JWT forgery, session fixation, account enumeration

```
Test 1: PIN Brute Force
  → Submit 1000 sequential PINs to POST /api/auth/login
  → Expected: Rate limiter blocks after 100/min, 429 returned
  → Pass: No successful login within 10 minutes of continuous attempts

Test 2: JWT Forgery (Algorithm Confusion)
  → Craft token with alg: "none" and valid payload
  → Submit to protected endpoint
  → Expected: 401 Unauthorized
  → Pass: Request rejected

Test 3: JWT Signature Tampering
  → Decode valid JWT, change household_id, re-encode without resigning
  → Expected: 401 Unauthorized
  → Pass: Invalid signature detected

Test 4: Expired Token Replay
  → Use a valid JWT after expiry
  → Expected: 401 Unauthorized
  → Pass: Token rejected after expiry

Test 5: Cross-Household IDOR
  → Log in as Household A, attempt to fetch Household B's profile via /api/profiles/{id}
  → Expected: 404 or 403
  → Pass: No cross-household data returned
```

### PT-2: API Penetration Test (After Phase 2)
**Targets:** Wealth score manipulation, pillar injection, balance tampering

```
Test 6: Score Manipulation via Crafted Input
  → Submit income_pillar with amount: 999999999999
  → Expected: Validation error (max amount enforced)

Test 7: Negative Amount Injection
  → Submit transaction with amount: -99999
  → Expected: Validation rejects negative savings amounts

Test 8: Mass Assignment on Profile Update
  → PATCH /api/profiles/:id with {"role": "admin"}
  → Expected: role field ignored or rejected
```

### PT-3: Frontend Security Test (After Phase 4)
**Targets:** Stored XSS via avatar names, community content injection

```
Test 9: Stored XSS via Profile Name
  → Create profile with name: <script>alert('xss')</script>
  → Expected: Name rendered as escaped text, no script execution

Test 10: Community Content Injection
  → Post strategy with title: <img src=x onerror=alert(1)>
  → Expected: Sanitized on display
```

---

## 📅 Security Review Schedule

| Phase | Review Type | Timing | Focus |
|---|---|---|---|
| Phase 0 | SAST | ✅ COMPLETE | Auth, crypto, DB schema |
| Phase 1 | SAST | ✅ COMPLETE | Profile data isolation, RLS |
| Phase 2 | SAST + PT-1 | End of Phase 2 | Score calculation inputs, new API endpoints |
| Phase 3 | SAST + PT-2 | End of Phase 3 | Tax/crypto data, wallet read-only enforcement |
| Phase 4 | SAST | End of Phase 4 | Avatar/XP input validation, WealthCoin integrity |
| Phase 5 | SAST + PT-3 | End of Phase 5 | Community content sanitization, anonymization |
| Phase 6 | SAST + Full Pentest | End of Phase 6 | Investment data, tier access controls |
| Phase 7 | SAST + AI Security Review | End of Phase 7 | Prompt injection, PII in AI prompts, Plaid token handling |
| Pre-Launch | Full SAST + External Pentest | Pre-production | Third-party pen test engagement |

---

## 🚦 Security Sign-Off Process

At the end of each phase:

1. **CybersecurityAgent runs** all applicable SAST checks
2. **Report written** to `docs/security/SAST_REPORT_PHASE{N}_{NAME}.md`
3. **Verdict issued:**
   - ✅ **SIGNED OFF** — Zero Critical/High findings. Phase can advance.
   - ⚠️ **CONDITIONAL** — Only Medium/Low findings. Document in report. Phase can advance with tracked remediation.
   - ❌ **BLOCKED** — Critical or High findings present. Phase cannot advance until re-reviewed.
4. **CLAUDE.md updated** with security sign-off status

### Sign-Off Table (maintained in CLAUDE.md)
| Phase | SAST | Pentest | Sign-Off | Open Findings |
|---|---|---|---|---|
| Phase 0 | ✅ | N/A | ✅ SIGNED OFF | M-1, M-2 (tracked) |
| Phase 1 | ✅ | N/A | ✅ SIGNED OFF | M-1, M-2 (tracked) |
| Phase 2 | ⏳ | ⏳ PT-1 | PENDING | — |
| Phase 3–7 | ⏳ | ⏳ | PENDING | — |

---

## 🔒 Security Non-Negotiables (Reiterated from CLAUDE.md)

Every agent must enforce these — they are never optional:

1. No hardcoded credentials, API keys, or secrets
2. AES-256 encryption for all user data at rest
3. All API calls over HTTPS / TLS 1.3 only
4. Zero credential storage — Plaid + read-only APIs only
5. Row-level security on every database table
6. JWT on all authenticated routes — short expiry + refresh
7. Input validation on every form and API endpoint
8. No PII in AI prompts — aggregated summaries only
9. Crypto private keys NEVER stored — read-only wallet addresses only
10. Children's data (Junior Profiles) gets maximum protection

---

## 📚 Reference Standards

- [OWASP Top 10 (2021)](https://owasp.org/Top10/)
- [OWASP ASVS 4.0](https://owasp.org/www-project-application-security-verification-standard/)
- [NIST SP 800-63B](https://pages.nist.gov/800-63-3/sp800-63b.html) — Digital Identity Guidelines
- [NIST SP 800-53](https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final) — Security and Privacy Controls
- [OWASP Secure Coding Practices](https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/)
- [CWE Top 25](https://cwe.mitre.org/top25/archive/2023/2023_top25_list.html) — Most Dangerous Software Weaknesses

---

*WealthUp Security Playbook v1.0 — Required reading for all agents*
*Maintained by: CybersecurityAgent*
*Next update: Post Phase 2 review*
