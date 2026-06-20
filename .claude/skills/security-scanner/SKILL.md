---
name: security-scanner
description: "Run a security scan on WealthUp code — covers both web and React Native. Use this skill whenever performing a security audit, SAST scan, vulnerability check, security review, or when the user says 'security scan', 'security check', 'SAST', 'vulnerability scan', 'pentest', 'security audit', 'is this secure', 'check for vulnerabilities', or 'run security'. Also trigger during phase gate sign-offs, before deployments, after adding new dependencies, or when reviewing auth/crypto/financial code. This skill adapts its checklist based on whether the target is web code, React Native code, shared business logic, or Supabase infrastructure."
---

# Security Scanner — WealthUp SAST & Vulnerability Checker

WealthUp handles financial data, crypto wallet addresses, and household information for families including children. Security is non-negotiable. This skill runs a comprehensive static analysis checklist adapted for both web and React Native targets.

## Scan Process

1. **Identify the target** — which files/phase are being scanned
2. **Determine the platform** — web, mobile, shared, or infrastructure
3. **Run automated checks** — grep-based pattern matching for known anti-patterns
4. **Run manual review** — read critical files for logic vulnerabilities
5. **Generate report** — findings with severity, evidence, and remediation

## Severity Levels

| Level | Definition | Action |
|-------|-----------|--------|
| CRITICAL | Exploitable vulnerability, data exposure, auth bypass | Block deployment. Fix immediately. |
| HIGH | Significant risk, weak crypto, missing auth checks | Block phase advancement. Fix before merge. |
| MEDIUM | Best practice violation, potential future risk | Track in CLAUDE.md. Fix pre-production. |
| LOW | Minor improvement, defense-in-depth enhancement | Note for future. Does not block. |
| INFO | Observation, suggestion | Optional. |

## Automated Checks

Run these grep-based checks against the target files. Each check includes the pattern, what it catches, and the expected result.

### Universal Checks (All Platforms)

```bash
# 1. Hardcoded secrets
grep -rn "ANTHROPIC_API_KEY\|SUPABASE.*=.*['\"]sk_\|password.*=.*['\"][^'\"]\{8,\}" --include="*.ts" --include="*.tsx" src/ | grep -v "\.env\|process\.env\|import\.meta\.env\|getEnv\|test\|mock\|example"

# 2. Console.log in production code (should use logger service)
grep -rn "console\.\(log\|debug\|info\)" --include="*.ts" --include="*.tsx" src/ | grep -v "test\|\.test\.\|__tests__\|node_modules"

# 3. Any type usage (TypeScript strict mode violation)
grep -rn ": any\b\|as any\b" --include="*.ts" --include="*.tsx" src/ | grep -v "test\|\.test\.\|node_modules"

# 4. Eval or Function constructor
grep -rn "eval(\|new Function(\|setTimeout(\s*['\"]" --include="*.ts" --include="*.tsx" src/

# 5. SQL injection vectors (raw string concatenation in queries)
grep -rn "query.*\`.*\${\|\.raw(\|sql\`.*\${" --include="*.ts" --include="*.tsx" src/ | grep -v "supabase\|\.rpc\|test"

# 6. PII in logs or AI prompts
grep -rn "ssn\|social.security\|account.number\|routing.number" --include="*.ts" --include="*.tsx" src/ | grep -vi "test\|mock\|type\|interface"
```

### Web-Specific Checks

```bash
# 7. XSS vectors (dangerouslySetInnerHTML)
grep -rn "dangerouslySetInnerHTML\|innerHTML" --include="*.tsx" --include="*.ts" src/

# 8. localStorage for sensitive data (should use encrypted storage)
grep -rn "localStorage\.\(set\|get\)Item.*\(token\|key\|secret\|password\|jwt\)" --include="*.ts" --include="*.tsx" src/

# 9. CORS wildcards
grep -rn "Access-Control-Allow-Origin.*\*\|cors({.*origin.*true\|origin: '\*'" --include="*.ts" src/

# 10. HTTP (not HTTPS) URLs
grep -rn "http://" --include="*.ts" --include="*.tsx" src/ | grep -v "localhost\|127\.0\.0\.1\|test\|mock\|example"
```

### React Native-Specific Checks

```bash
# 11. AsyncStorage for tokens (should use SecureStore)
grep -rn "AsyncStorage.*\(token\|jwt\|key\|secret\|password\|session\)" --include="*.ts" --include="*.tsx" app/ components/

# 12. Hardcoded API URLs (should use config)
grep -rn "https://.*\.supabase\.co\|https://api\.\|fetch(['\"]https" --include="*.ts" --include="*.tsx" app/ | grep -v "config\|env\|test"

# 13. Deep link validation (ensure params are sanitized)
grep -rn "useLocalSearchParams\|useGlobalSearchParams" --include="*.tsx" app/ | head -20
# Then verify each usage validates/sanitizes the params

# 14. Expo SecureStore key length (max 2048 bytes)
grep -rn "SecureStore\.\(setItemAsync\|getItemAsync\)" --include="*.ts" --include="*.tsx" app/

# 15. Push notification payload data (no PII)
grep -rn "schedulePushNotification\|Notifications\.schedule" --include="*.ts" --include="*.tsx" app/
```

### Supabase Infrastructure Checks

```bash
# 16. RLS bypass (service_role key in client code)
grep -rn "service_role\|supabaseAdmin\|createClient.*service" --include="*.ts" --include="*.tsx" src/ app/ | grep -v "supabase/functions\|edge-function\|test"

# 17. Missing RLS on tables (check migration files)
grep -rn "CREATE TABLE" supabase/migrations/ | while read line; do
  table=$(echo "$line" | grep -oP '(?<=TABLE )\w+')
  if ! grep -q "ALTER TABLE.*$table.*ENABLE ROW LEVEL SECURITY" supabase/migrations/*.sql; then
    echo "WARNING: $table may be missing RLS"
  fi
done

# 18. Supabase functions without auth check
grep -rL "authorization\|jwt\|user_id\|auth" supabase/functions/*/index.ts
```

## Manual Review Checklist

For files that pass automated checks, do a manual review of these critical areas:

### Authentication Flow
- [ ] JWT tokens have short expiry (< 1 hour for access tokens)
- [ ] Refresh token rotation is implemented
- [ ] Biometric auth fallback to device PIN (not app-level password)
- [ ] Failed login attempts are rate-limited
- [ ] Session invalidation on password change

### Data Handling
- [ ] Financial data encrypted at rest (AES-256-GCM)
- [ ] Crypto wallet addresses are read-only (no private keys stored)
- [ ] Junior Profile data has parental consent gates
- [ ] Community features only expose avatar + username
- [ ] AI Coach prompts contain aggregated data only, no raw PII

### API Security
- [ ] All Supabase Edge Functions validate JWT
- [ ] Rate limiting on AI coach endpoint
- [ ] Input validation with Zod on all user inputs
- [ ] Error messages don't leak internal details

### Mobile-Specific
- [ ] Certificate pinning considered for production
- [ ] Jailbreak/root detection considered
- [ ] Screenshot prevention on sensitive screens (balances)
- [ ] Clipboard cleared after copying sensitive data
- [ ] Biometric auth uses appropriate security level

## Report Format

Generate the report as markdown:

```markdown
# Security Scan Report — [Target]
Date: [current date]
Scanner: WealthUp Security Scanner
Target: [files/phase scanned]
Platform: [web/mobile/shared/infra]

## Summary
| Severity | Count |
|----------|-------|
| Critical | X |
| High | X |
| Medium | X |
| Low | X |

## Findings

### [S-XX] [Finding Title]
**Severity:** CRITICAL/HIGH/MEDIUM/LOW
**File:** path/to/file.ts:LINE
**Description:** What the vulnerability is and why it matters
**Evidence:** The specific code pattern found
**Remediation:** How to fix it
**Status:** OPEN / FIXED

## Conclusion
[SIGNED OFF / BLOCKED — reason]
```

## Reference Files

- `references/known-findings.md` — Previously identified findings and their status (loaded from CLAUDE.md security tables)
- `references/rn-security-patterns.md` — React Native-specific security best practices
