# WealthUp CI/CD Pipeline Setup Guide

This document explains the GitHub Actions workflows configured for the WealthUp project.

## Overview

The CI/CD pipeline consists of three main workflows:

1. **CI Pipeline** (`ci.yml`) — Runs on every push to main and PR
2. **PR Quality Gate** (`pr-check.yml`) — Provides detailed feedback on PRs
3. **Preview Deployment** (`deploy-preview.yml`) — Builds and deploys PR previews

## Workflows

### 1. CI Pipeline (`ci.yml`)

**Triggers:**
- Push to `main`
- Pull requests to `main`

**Jobs (run in parallel where possible):**

#### Lint (TypeScript Type Check)
- **Matrix:** Node 18.x and 20.x
- **Commands:**
  - `npm ci` — Install dependencies
  - `npm run lint` — Run TypeScript type checker with no-emit
- **Purpose:** Catch type errors early

#### Test Suite
- **Runs after:** Lint (passes)
- **Commands:**
  - `npm ci` — Install dependencies
  - `npm run test` — Run Vitest in single-run mode
  - `npm run test:coverage` — Generate coverage reports
- **Artifacts:** Uploads coverage data to Codecov (non-blocking)
- **Purpose:** Ensure all tests pass

#### Build
- **Matrix:** Node 18.x and 20.x
- **Commands:**
  - `npm ci` — Install dependencies
  - `npm run build` — Build with Vite
  - Verify `dist/` directory was created
- **Artifacts:** Uploads dist/ (only for Node 20.x, 1-day retention)
- **Environment variables:**
  - `VITE_CLAUDE_MODEL=claude-sonnet-4-5-20250929`
  - `VITE_ANTHROPIC_API_KEY=dummy_key_for_build_only` (build only, not real)
- **Purpose:** Ensure production build succeeds

#### Security Audit
- **Continues on error** (warnings don't block CI)
- **Commands:**
  - `npm audit --audit-level=moderate`
  - `npm run security:scan` (custom SAST checks)
  - Individual security checks: secrets, XSS, eval, storage
- **Purpose:** Detect known vulnerabilities and potential security issues

#### Quality Gate
- **Runs after:** All jobs complete
- **Checks:** Ensures lint, test, and build all passed
- **Purpose:** Provide clear pass/fail summary

### 2. PR Quality Gate (`pr-check.yml`)

**Triggers:**
- Pull request opened, synchronized, or reopened

**Jobs:**

#### Test & Build Check
- Runs lint, test, and build checks
- Captures test output and build status
- Outputs test summary for PR comment

#### Comment Results
- Posts a formatted comment on the PR with:
  - Test results (pass/fail)
  - Build results (pass/fail)
  - Quality checks summary
  - Pre-merge checklist
- Updates existing comment if present

#### Accessibility Check
- Provides reminders about accessibility compliance
- Lists items to verify:
  - Semantic HTML
  - ARIA labels
  - Keyboard navigation
  - Color contrast
  - Note: Full automated checks require lighthouse-ci setup

**PR Comment Example:**
```
## WealthUp CI/CD Results

### Test Results
- Status: ✅ Passed

### Build Check
- Status: ✅ Passed

### Quality Checks
- ✅ TypeScript strict mode
- ✅ No hardcoded secrets
- ✅ Security audit

### Checklist
Before merging, ensure:
- [ ] Tests pass
- [ ] Build succeeds
- [ ] No TypeScript errors
- [ ] Accessibility verified
- [ ] Reviewed by at least 1 team member
```

### 3. Preview Deployment (`deploy-preview.yml`)

**Triggers:**
- Pull request opened, synchronized, or reopened

**Jobs:**

#### Build for Preview
- Builds the project for preview deployment
- Uploads dist/ artifact (7-day retention)
- Creates build summary

#### Deploy to Preview Environment
- Posts a deployment comment on the PR
- Provides configuration instructions for:
  - Vercel
  - Netlify
  - GitHub Pages
  - Custom server
- Includes manual testing instructions

#### Build Failure Notification
- Posts failure comment if build fails
- Includes troubleshooting steps

## Configuration Instructions

### Step 1: Verify Workflows Are Active

Workflows are enabled by default when `.github/workflows/` is committed.

Check status:
```bash
# In repository settings
Settings → Actions → General → Allow all actions and reusable workflows
```

### Step 2: Configure Secrets (if needed)

For production deployments, add secrets to your GitHub repository:

```bash
# Settings → Secrets and variables → Actions → New repository secret
```

**Required secrets for production:**
- `ANTHROPIC_API_KEY` — For production AI Coach requests
- `DEPLOYMENT_TOKEN` — For Vercel/Netlify (if using)

**Not required for build/test:**
- Build and test use dummy API keys and environment variables

### Step 3: Configure Preview Deployment

Choose one of these options:

#### Option A: Vercel
1. Connect GitHub repo to Vercel
2. Enable "Deploy previews for pull requests"
3. Replace `deploy-preview.yml` placeholder with Vercel action

#### Option B: Netlify
1. Connect GitHub repo to Netlify
2. Enable "Deploy previews"
3. Update `deploy-preview.yml` to use Netlify action

#### Option C: GitHub Pages
1. Enable GitHub Pages in repo settings
2. Deploy from `gh-pages` branch
3. Update `deploy-preview.yml` workflow

#### Option D: Custom Server
1. Configure webhook endpoint in `deploy-preview.yml`
2. Add deployment secrets if needed
3. Implement receiving endpoint on your server

### Step 4: Add Required Dependencies (if missing)

If Vitest coverage is not working:
```bash
npm install --save-dev @vitest/coverage-v8
```

Then update package.json:
```json
"test:coverage": "vitest run --coverage"
```

### Step 5: Verify Workflow Runs

1. Push a test commit to a feature branch
2. Open a PR to `main`
3. Check Actions tab to verify workflows run
4. All checks should pass before merging

## Environment Variables

### Build-Time Variables

These are set during the build in CI:

```yaml
VITE_CLAUDE_MODEL: claude-sonnet-4-5-20250929
VITE_ANTHROPIC_API_KEY: dummy_key_for_build_only  # Build only, not real
```

For production, ensure your deployment platform:
1. Sets real `VITE_ANTHROPIC_API_KEY` before build
2. Configures other required environment variables
3. Never exposes secrets in build logs

### Runtime Variables

The app expects these at runtime:
- `VITE_CLAUDE_MODEL` — Claude model to use
- `VITE_ANTHROPIC_API_KEY` — Anthropic API key for AI features

## Security Considerations

### What the Workflows Check

1. **TypeScript Type Safety**
   - Strict mode enabled
   - No implicit `any` types
   - Catches type errors early

2. **Build Validation**
   - Ensures production build succeeds
   - Verifies output directory
   - Tests on multiple Node versions (18, 20)

3. **Test Coverage**
   - All tests must pass
   - Coverage reports generated (non-blocking)
   - Uploaded to Codecov

4. **Security Scans**
   - `npm audit` — Check known vulnerabilities
   - Custom SAST checks:
     - No hardcoded secrets
     - No XSS vulnerabilities (dangerouslySetInnerHTML)
     - No eval usage
     - No browser storage references
     - SQL injection patterns

### What It Doesn't Catch

These require manual review:
- Application logic bugs
- Accessibility violations (requires lighthouse-ci)
- Performance regressions
- Data privacy issues
- Business logic errors

## PR Checklist (from template)

Every PR should verify:

### Security
- [ ] No hardcoded secrets or credentials
- [ ] No sensitive data logged
- [ ] Input validation implemented
- [ ] No SQL injection vulnerabilities
- [ ] No XSS vulnerabilities
- [ ] Encryption used for sensitive data

### Testing
- [ ] Tests pass locally (`npm run test`)
- [ ] New tests for new functionality
- [ ] Edge cases covered
- [ ] Build succeeds (`npm run build`)
- [ ] No TypeScript errors (`npm run lint`)

### Accessibility
- [ ] Semantic HTML
- [ ] ARIA labels on interactive elements
- [ ] Keyboard navigation works
- [ ] Color contrast sufficient
- [ ] Screen reader compatible

### Code Quality
- [ ] Follows project conventions
- [ ] No unused imports/variables
- [ ] Comments for complex logic
- [ ] TypeScript types properly defined
- [ ] No `any` types without justification

## Local Development

Run CI checks locally before pushing:

```bash
# Type check
npm run lint

# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Build
npm run build

# Preview build locally
npm run preview

# Run security scans
npm run security:scan

# Run all checks (mimics CI)
npm run lint && npm run test && npm run build && npm run security:scan
```

## Troubleshooting

### Build fails with "Environment variable not found"

**Cause:** Missing environment variables in GitHub Actions

**Solution:**
1. Check the build step in the workflow
2. Ensure `VITE_CLAUDE_MODEL` and `VITE_ANTHROPIC_API_KEY` are set
3. For real API key, configure in GitHub Secrets

### Tests fail in CI but pass locally

**Cause:** Different Node version or environment differences

**Solution:**
1. Check matrix Node version in CI
2. Run locally with same Node version: `nvm use 20.x`
3. Clear node_modules: `rm -rf node_modules && npm ci`
4. Check for hardcoded paths or system-specific code

### Security scan shows warnings

**Cause:** Legitimate security concerns or false positives

**Solution:**
1. Review the finding in workflow logs
2. For false positives, update the regex in security scan scripts
3. For real issues, fix in code before merging
4. Critical/High findings block deployment

### Codecov upload fails

**Cause:** Coverage report not generated or network issue

**Solution:**
1. Ensure `npm run test:coverage` works locally
2. This is non-blocking, so builds continue
3. Codecov integration is optional

## Next Steps

1. **Customize for your deployment platform:**
   - Update `deploy-preview.yml` with Vercel/Netlify/GitHub Pages config
   - Add deployment secrets as needed

2. **Add Lighthouse CI (optional):**
   - For automated accessibility and performance checks
   - Install: `npm install --save-dev @lhci/cli@latest`

3. **Configure code coverage requirements (optional):**
   - Use Codecov to enforce minimum coverage % on PRs

4. **Set up branch protection rules:**
   - Settings → Branches → Branch protection rules
   - Require all checks to pass before merging
   - Require at least 1 review

## References

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Vitest Documentation](https://vitest.dev/)
- [TypeScript Strict Mode](https://www.typescriptlang.org/tsconfig#strict)
- [WealthUp CLAUDE.md](../CLAUDE.md) — Project architecture

## Support

For questions about the CI/CD setup:
1. Check the [WealthUp CLAUDE.md](../CLAUDE.md) for project standards
2. Review the [Security Playbook](../docs/security/SECURITY_PLAYBOOK.md)
3. Check workflow logs in Actions tab for specific errors

Last updated: 2026-03-05
