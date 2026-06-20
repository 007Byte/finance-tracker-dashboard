---
name: phase-gate
description: "Run a comprehensive phase gate verification before marking any WealthUp build phase as complete. Use this skill whenever completing a phase, finishing a feature, running a pre-merge check, doing a build verification, or when the user says 'phase gate', 'verify phase', 'sign off', 'is this phase done', 'run checks', 'pre-merge', or 'quality gate'. Also trigger when the user says 'are we ready to move on' or 'can we close this phase'. This skill ensures zero regressions, clean builds, passing tests, and security compliance before advancing."
---

# Phase Gate — WealthUp Build Verification

This skill runs a comprehensive quality gate before any WealthUp phase or feature is marked as complete. It enforces the project's zero-tolerance policy on build errors, test failures, and security violations.

## Why This Exists

WealthUp has a strict "no phase advances without sign-off" policy. Every phase needs passing TypeScript compilation, a green test suite, a clean production build, zero npm vulnerabilities, and a security scan. Skipping any of these has historically led to cascading issues in later phases. This gate catches problems before they compound.

## When to Run

- Before marking any phase (M-0 through M-6, or web phases) as complete
- Before creating a pull request
- After any significant refactor or dependency update
- When the user asks "are we ready to ship/merge/deploy"
- At the end of a development session as a final check

## The Gate Checklist

Run these checks in order. If any step fails, stop and fix before continuing.

### Step 1: TypeScript Compilation
```bash
npx tsc --noEmit 2>&1 | tail -20
```
**Pass criteria:** Zero errors. Warnings are acceptable but should be noted.
**If it fails:** Fix all type errors before proceeding. Never use `any` types as a workaround — find the proper type.

### Step 2: Lint Check
```bash
npm run lint 2>&1 | tail -20
```
**Pass criteria:** Zero errors. Warnings should be reviewed but don't block.
**If it fails:** Fix lint errors. Pay special attention to security-related rules (no-eval, no-implied-eval).

### Step 3: Test Suite
```bash
npm test -- --run 2>&1 | tail -30
```
**Pass criteria:** All tests passing. Zero skipped tests (unless explicitly documented with reason).
**If it fails:** Fix failing tests. Never delete a test to make the suite pass — fix the underlying issue.

### Step 4: Production Build
```bash
npm run build 2>&1 | tail -20
```
**Pass criteria:** Build completes successfully. Note the build time and bundle size.
**If it fails:** Fix build errors. Common issues: missing exports, circular dependencies, asset import failures.

### Step 5: Security Scan
```bash
npm audit 2>&1 | tail -20
npm run security:scan 2>&1 | tail -30
```
**Pass criteria:** Zero critical or high vulnerabilities. Medium findings should be documented in the security tracking table in CLAUDE.md.

### Step 6: Dependency Check
```bash
npm ls --depth=0 2>&1 | grep -i "ERR\|WARN\|missing" | head -10
```
**Pass criteria:** No missing or incompatible peer dependencies.

## Output Format

After running all checks, produce a summary in this format:

```
## Phase Gate Report — [Phase Name]
Date: [current date]

| Check | Result | Details |
|-------|--------|---------|
| TypeScript | PASS/FAIL | X errors, Y warnings |
| Lint | PASS/FAIL | X errors, Y warnings |
| Tests | PASS/FAIL | X/Y passing, Z skipped |
| Build | PASS/FAIL | Built in X.XXs |
| Security | PASS/FAIL | X critical, Y high, Z medium |
| Dependencies | PASS/FAIL | Notes |

**Verdict:** APPROVED / BLOCKED (reason)
```

## CLAUDE.md Update

If the gate passes, update the build status table in CLAUDE.md to reflect the completed phase. If it's a mobile phase, update the mobile migration status section. Always include the date of sign-off.

## What NOT To Do

- Never skip a check because "it was passing earlier"
- Never mark a phase complete if ANY check fails
- Never suppress warnings without documenting why
- Never run `npm audit fix --force` without reviewing what it changes
- Never delete failing tests to make the suite green
