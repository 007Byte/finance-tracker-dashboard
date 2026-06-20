# Getting Started with WealthUp CI/CD Pipeline

This guide walks you through setting up and using the WealthUp CI/CD pipeline.

## Quick Start (5 minutes)

### 1. Commit the CI/CD Configuration

```bash
cd /path/to/finance-tracker-dashboard
git add .github/
git commit -m "chore: add ci/cd pipeline configuration"
git push origin main
```

### 2. Verify GitHub Actions is Enabled

Go to your GitHub repository:
```
Settings → Actions → General
```

Ensure "Allow all actions and reusable workflows" is selected.

### 3. Create a Test PR

```bash
git checkout -b test-ci
echo "# Test PR" >> README.md
git add README.md
git commit -m "test: verify ci pipeline"
git push origin test-ci
```

Open a PR on GitHub. You should see workflows running in the "Checks" section.

### 4. Monitor the Workflows

Click on the checks to view detailed logs:
- ✅ Lint (TypeScript type check)
- ✅ Test (Vitest)
- ✅ Build (Vite build)
- ✅ Security (npm audit + SAST)

Once all checks pass, you're ready to merge!

## Development Workflow

### Before Each Commit

Run these checks locally to catch issues early:

```bash
# Type check
npm run lint

# Run tests
npm run test

# Build verification
npm run build

# Security scan
npm run security:scan

# All at once (mimics CI)
npm run lint && npm run test && npm run build && npm run security:scan
```

### Creating a PR

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/my-feature
   ```

2. **Make your changes and commit:**
   ```bash
   git add .
   git commit -m "feat: add my feature"
   git push origin feature/my-feature
   ```

3. **Open a PR on GitHub:**
   - The PR template will be automatically applied
   - Fill out each section completely
   - Attach screenshots for UI changes

4. **Wait for CI to pass:**
   - All workflows must pass (lint, test, build, security)
   - A PR comment will appear with results
   - Address any failures before requesting review

5. **Request review:**
   - At least 1 team member must review
   - Address feedback and update your PR
   - Once approved, merge to main

### Typical PR Comment

The CI pipeline automatically comments on your PR:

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
- [ ] Tests pass ✅
- [ ] Build succeeds ✅
- [ ] No TypeScript errors ✅
- [ ] Accessibility verified
- [ ] Reviewed by at least 1 team member
```

## Troubleshooting Common Issues

### "My local build passes but CI fails"

**Step 1:** Match the Node version
```bash
nvm use 20.x
```

**Step 2:** Clean install dependencies
```bash
rm -rf node_modules package-lock.json
npm ci
```

**Step 3:** Run the same checks as CI
```bash
npm run lint
npm run test
npm run build
```

**Step 4:** Check the CI logs
- Go to Actions tab
- Find your failed workflow
- Expand the failed job for details

### "TypeScript errors in build but not locally"

**Cause:** Different compiler versions or Node versions

**Fix:**
```bash
npm ci  # Use exact versions from package-lock.json
npx tsc --version  # Check TypeScript version
npm run lint  # Run type check
```

### "Tests pass locally but fail in CI"

**Cause:** Environment differences, timing issues, or missing dependencies

**Possible fixes:**
```bash
# Use exact versions
npm ci

# Clear Jest/Vitest cache
npx vitest --clearCache

# Run tests sequentially (like CI)
npm run test

# Check for hardcoded paths or system-specific code
grep -r "process.cwd\|__dirname\|process.env.HOME" src/
```

### "Security scan found vulnerabilities"

**Step 1:** Review the finding
- Go to Actions tab
- Find the security scan job
- Read the error message

**Step 2:** Update vulnerable dependency
```bash
npm audit fix
npm audit fix --force  # Only if needed
npm ci
```

**Step 3:** Run tests and build
```bash
npm run test
npm run build
```

**Step 4:** Commit and push
```bash
git add package.json package-lock.json
git commit -m "fix: resolve security vulnerabilities"
git push
```

### "npm audit shows warnings but build passes"

This is fine. The security workflow continues on errors to allow review. However:
- **Critical/High:** Fix before production
- **Moderate:** Review and decide
- **Low:** Can usually be ignored

## Configuration (Optional)

### Set Up Branch Protection Rules

Require all checks to pass before merging:

1. Go to `Settings → Branches`
2. Click "Add rule"
3. Branch name pattern: `main`
4. Enable:
   - "Require status checks to pass before merging"
   - "Require branches to be up to date before merging"
   - "Require pull request reviews before merging" (1+ reviewers)
   - "Require code review from code owners"

### Add GitHub Secrets (For Production)

For production deployments, add these secrets:

1. Go to `Settings → Secrets and variables → Actions`
2. Click "New repository secret"
3. Add each required secret:

```
ANTHROPIC_API_KEY        # Your real API key
DEPLOYMENT_TOKEN         # For Vercel/Netlify
SLACK_WEBHOOK_URL        # For notifications (optional)
```

### Configure Preview Deployments

The `deploy-preview.yml` workflow is ready to deploy PR previews. Choose one:

#### Option A: Vercel
1. Sign up at [vercel.com](https://vercel.com)
2. Connect your GitHub repo
3. Enable "Deploy previews for pull requests"

#### Option B: Netlify
1. Sign up at [netlify.com](https://www.netlify.com)
2. Connect your GitHub repo
3. Enable branch deployments

#### Option C: GitHub Pages
1. Go to `Settings → Pages`
2. Select "Deploy from a branch"
3. Choose `gh-pages` branch

#### Option D: Custom Server
Edit `.github/workflows/deploy-production.yml` and implement your deployment.

## Daily Usage

### ✅ Typical Development Day

```bash
# Morning: Start new feature
git checkout -b feature/user-settings
code src/components/UserSettings.tsx

# During development: Run checks frequently
npm run test:watch  # Test in watch mode
npm run build  # Test production build

# Before committing
npm run lint
npm run test
npm run build
npm run security:scan

# Commit when satisfied
git add .
git commit -m "feat: add user settings page"
git push origin feature/user-settings

# Open PR on GitHub
# → Workflows run automatically
# → Review feedback in PR comment
# → Address feedback if needed
# → Get approval from team member
# → Merge to main
```

### ⏱️ Typical CI Times

- **Lint:** 30 seconds
- **Test:** 1-2 minutes
- **Build:** 1-2 minutes
- **Security:** 1-2 minutes
- **Total:** ~5 minutes

## Workflow Overview

### When You Push to `main`

1. **CI Pipeline runs** (ci.yml)
   - Lint, test, build, security checks
   - Takes ~5 minutes
   - All jobs must pass

2. **Security Scan runs** (security.yml, if triggered by push)
   - npm audit
   - SAST checks
   - Dependency analysis
   - Coverage report
   - Takes ~5 minutes

### When You Open a PR

1. **PR Check runs** (pr-check.yml)
   - Tests and build
   - Posts comment with results
   - Takes ~3 minutes

2. **Preview Deploy runs** (deploy-preview.yml)
   - Builds project
   - Comments with preview link
   - Takes ~2 minutes

### On Schedule (Daily at 2 AM UTC)

1. **Security Scan runs** (security.yml)
   - Full security audit
   - Vulnerability check
   - Creates report
   - Takes ~5 minutes

## Key Commands

### Local Development

```bash
# Start dev server
npm run dev

# Watch tests
npm run test:watch

# Type check
npm run lint

# Run tests
npm run test

# Build for production
npm run build

# Preview production build
npm run preview

# Security checks
npm run security:scan
```

### GitHub Actions

```bash
# View workflows
https://github.com/YOUR_ORG/YOUR_REPO/actions

# View a specific run
https://github.com/YOUR_ORG/YOUR_REPO/actions/runs/RUN_ID

# Manually trigger deploy
Go to Actions tab → Deploy to Production → Run workflow
```

## Documentation

- **[CICD_SETUP.md](CICD_SETUP.md)** — Detailed setup guide (400+ lines)
- **[README.md](README.md)** — Overview of GitHub configuration
- **[PULL_REQUEST_TEMPLATE.md](PULL_REQUEST_TEMPLATE.md)** — PR guidelines
- **[../CLAUDE.md](../CLAUDE.md)** — Project standards and architecture

## Support

### Common Questions

**Q: How do I skip a workflow?**
A: Don't. All workflows should pass. If one is causing issues, check the logs and fix the underlying problem.

**Q: Can I merge with failing checks?**
A: No, if branch protection is enabled (recommended). This ensures code quality.

**Q: How do I update dependencies?**
A: Dependabot creates PRs weekly. Review and merge them like any PR.

**Q: How do I run a single workflow?**
A: Go to Actions → Select workflow → Run workflow (if it supports manual trigger).

### Getting Help

1. Check the detailed [CICD_SETUP.md](CICD_SETUP.md)
2. Review workflow logs in Actions tab
3. Check [WealthUp CLAUDE.md](../CLAUDE.md) for project standards
4. Search GitHub Issues for similar problems

## Next Steps

1. **Run a test PR** (follow "Quick Start" above)
2. **Set up branch protection** (optional but recommended)
3. **Add GitHub secrets** (if using production deployment)
4. **Configure preview deployments** (optional)
5. **Share this guide** with your team

---

**Last updated:** 2026-03-05
**WealthUp CI/CD Pipeline — Ready to use**
**Average CI time: ~5 minutes**
