# WealthUp GitHub Configuration

This directory contains GitHub-specific configuration files for the WealthUp project, including CI/CD workflows, PR templates, and automation rules.

## Directory Structure

```
.github/
├── workflows/                  # GitHub Actions workflow definitions
│   ├── ci.yml                 # Main CI pipeline (lint, test, build, security)
│   ├── pr-check.yml           # PR quality gate (tests, build, comments)
│   ├── deploy-preview.yml     # Preview deployment for PRs
│   ├── deploy-production.yml  # Production deployment (main branch)
│   └── security.yml           # Scheduled security scans
├── PULL_REQUEST_TEMPLATE.md   # Template for new pull requests
├── dependabot.yml             # Automated dependency update configuration
├── CICD_SETUP.md              # Detailed CI/CD setup and configuration guide
└── README.md                  # This file
```

## Quick Start

### 1. Enable GitHub Actions

Workflows are automatically enabled when committed to the repository. To verify:

```
Settings → Actions → General → Allow all actions and reusable workflows
```

### 2. Configure Branch Protection Rules

Require all checks to pass before merging:

```
Settings → Branches → Add rule
  ├─ Branch name pattern: main
  ├─ Require status checks to pass:
  │  ├─ lint (Node 18, 20)
  │  ├─ test
  │  ├─ build (Node 18, 20)
  │  └─ security
  └─ Require PR reviews: 1
```

### 3. Add Required Secrets

For production deployments, add to `Settings → Secrets and variables → Actions`:

```
ANTHROPIC_API_KEY          # For production AI Coach
DEPLOYMENT_TOKEN           # For Vercel/Netlify (if used)
SLACK_WEBHOOK_URL          # For notifications (optional)
```

### 4. Create Your First PR

Open a PR to `main` and the workflows will automatically run.

## Workflows

### CI Pipeline (`workflows/ci.yml`)

**Triggered by:** Push to `main`, PR to `main`

**Jobs:**
- `lint` — TypeScript type check (Node 18, 20)
- `test` — Run test suite (Vitest)
- `build` — Production build (Node 18, 20)
- `security` — Security audit (npm audit + SAST)
- `quality-gate` — Ensure all required jobs pass

**Time to complete:** ~5 minutes

**What it does:**
- Validates TypeScript code
- Runs all tests
- Builds production bundle
- Checks dependencies for vulnerabilities
- Performs static security analysis

**Failure handling:** Blocks merge if any job fails

### PR Quality Gate (`workflows/pr-check.yml`)

**Triggered by:** PR opened/synchronized/reopened

**Jobs:**
- `test-and-build` — Run tests and build
- `comment-results` — Post results to PR
- `accessibility-check` — Remind about accessibility

**Time to complete:** ~3 minutes

**What it does:**
- Runs tests and build
- Posts formatted comment with results
- Provides accessibility checklist
- Shows pass/fail status

**Output:** Comment on PR with test status

### Preview Deployment (`workflows/deploy-preview.yml`)

**Triggered by:** PR opened/synchronized/reopened

**Jobs:**
- `build` — Build for preview
- `deploy-preview` — Deploy to preview environment
- `deploy-failure-notification` — Notify on failure

**Time to complete:** ~2 minutes

**What it does:**
- Builds project for preview
- Posts deployment comment on PR
- Includes configuration instructions for:
  - Vercel
  - Netlify
  - GitHub Pages
  - Custom server

**Output:** Comment on PR with preview link (placeholder)

**Status:** Configuration required for your deployment platform

### Production Deployment (`workflows/deploy-production.yml`)

**Triggered by:** Push to `main` (or manual trigger via `workflow_dispatch`)

**Jobs:**
- `validate` — Run all tests and checks
- `deploy` — Deploy to production

**Time to complete:** ~5 minutes

**What it does:**
- Validates all code (lint, test, build, security)
- Deploys to production environment
- Creates GitHub deployment status
- Notifies Slack on failure

**Status:** Configuration required for your deployment platform

**Manual trigger:** Go to Actions → Deploy to Production → Run workflow

### Security Scan (`workflows/security.yml`)

**Triggered by:** Daily at 2 AM UTC, push to main, manual trigger

**Jobs:**
- `npm-audit` — Check for known vulnerabilities
- `sast-scan` — Static security analysis
- `dependency-analysis` — Check for outdated packages
- `type-safety` — Verify TypeScript strict mode
- `test-coverage` — Run tests with coverage
- `report-summary` — Create summary report

**Time to complete:** ~5 minutes

**What it does:**
- Scans for known vulnerabilities
- Runs SAST checks
- Analyzes dependencies
- Verifies type safety
- Generates security report
- Uploads coverage to Codecov

**Output:** Artifacts with detailed reports

**Frequency:** Daily at 2 AM UTC (configurable)

## Pull Request Template

The `.github/PULL_REQUEST_TEMPLATE.md` provides a standardized template for all PRs.

**Template sections:**
- Description
- Type of change
- Related issue
- Changes made
- Security considerations
- Testing checklist
- Accessibility checklist
- UI/UX review
- Performance review
- Code quality review
- Breaking changes
- Additional notes

**Using the template:**
- Automatically applied to new PRs
- Users can clear and use as guidance
- Helps ensure consistent review standards

## Dependabot Configuration

The `.github/dependabot.yml` automatically updates dependencies.

**Configuration:**
- Checks npm dependencies weekly
- Checks GitHub Actions weekly
- Auto-groups updates by type
- Creates PRs for updates
- Auto-rebase for easy merging

**Manual management:**
```
Settings → Code security and analysis → Dependabot
  ├─ Dependabot alerts (see security issues)
  ├─ Dependabot updates (enable/disable)
  └─ Security updates (require/optional)
```

## Best Practices

### For Contributors

1. **Before pushing:**
   ```bash
   npm run lint
   npm run test
   npm run build
   npm run security:scan
   ```

2. **When creating a PR:**
   - Fill out the PR template completely
   - Ensure all CI checks pass
   - Request review from at least 1 team member
   - Address feedback promptly

3. **When merging:**
   - Ensure all checks are green
   - Get approval from required reviewers
   - Use "Squash and merge" for clean history

### For Maintainers

1. **Set up branch protection:**
   - Require status checks
   - Require PR reviews
   - Dismiss stale approvals
   - Require branches to be up to date

2. **Configure deployments:**
   - Set up preview deployments for PRs
   - Configure production deployments for main
   - Add deployment protection rules
   - Require manual approval for production

3. **Monitor security:**
   - Check daily security scan results
   - Act on Critical/High vulnerabilities
   - Keep dependencies up to date
   - Review Codecov coverage trends

## Troubleshooting

### Workflows not running

**Check:**
1. Repository actions are enabled
2. Workflows are committed to `.github/workflows/`
3. Branch protection rules are correct
4. Not disabled in repo settings

**Fix:**
```
Settings → Actions → General → Re-enable all actions
```

### CI checks failing locally but passing in PR

**Cause:** Different Node version or environment

**Fix:**
```bash
nvm use 20.x
rm -rf node_modules package-lock.json
npm ci
npm run lint && npm run test && npm run build
```

### Build fails with environment variable error

**Check:** Ensure build-time variables are set

```bash
# Locally
export VITE_CLAUDE_MODEL=claude-sonnet-4-5-20250929
export VITE_ANTHROPIC_API_KEY=dummy_for_testing
npm run build

# In CI: Check workflow file has env vars set
```

### Dependabot PRs not auto-merging

**Check:**
1. Auto-merge rules are configured
2. PR checks are passing
3. Branches are up to date

**Fix:**
```
Settings → General → Allow auto-merge (enable)
Then approve Dependabot PR to auto-merge
```

## Configuration Guide

See `CICD_SETUP.md` for:
- Detailed setup instructions
- Environment variable configuration
- Security considerations
- Integration with deployment platforms
- Advanced customization

## Environment Variables

### Build-Time Variables

Set during `npm run build`:
```
VITE_CLAUDE_MODEL=claude-sonnet-4-5-20250929
VITE_ANTHROPIC_API_KEY=<actual-key-for-production>
```

### GitHub Actions Secrets

Set in `Settings → Secrets and variables → Actions`:
```
ANTHROPIC_API_KEY      # Production API key
DEPLOYMENT_TOKEN       # For Vercel/Netlify
SLACK_WEBHOOK_URL      # For notifications
```

## Security Notes

- All secrets should be stored in GitHub Secrets, never in code
- CI builds use dummy API keys (safe for public repos)
- Production deployments require real API keys from Secrets
- Security scans are non-blocking to allow review of findings
- Critical/High findings should be fixed before production deployment

## Integration Points

### Codecov
- Coverage reports uploaded from `test` job
- Dashboard: `codecov.io`
- Optional integration to require minimum coverage

### Slack Notifications
- Production deployment failures notify Slack
- Requires `SLACK_WEBHOOK_URL` secret
- Customize in `deploy-production.yml`

### Deployment Platforms
- **Vercel:** Update `deploy-preview.yml` with Vercel action
- **Netlify:** Update `deploy-preview.yml` with Netlify action
- **GitHub Pages:** Configure in `deploy-preview.yml`
- **Custom:** Update `deploy-production.yml` with custom deployment

## References

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workflow Syntax](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [WealthUp CLAUDE.md](../CLAUDE.md) — Project standards
- [WealthUp Security Playbook](../docs/security/SECURITY_PLAYBOOK.md)

## Support

For questions or issues:
1. Check the detailed [CICD_SETUP.md](CICD_SETUP.md)
2. Review workflow files in `workflows/`
3. Check Actions logs for specific errors
4. Consult [WealthUp CLAUDE.md](../CLAUDE.md) for project standards

---

**Last updated:** 2026-03-05
**Workflows tested:** All workflows configured and ready for use
**Status:** Ready for production use with platform-specific deployment configuration
