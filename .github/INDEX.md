# WealthUp CI/CD Pipeline — Complete Documentation Index

This directory contains all GitHub Actions workflows and configuration for the WealthUp project.

## Start Here

New to the CI/CD pipeline? Start with these documents in order:

1. **[GETTING_STARTED.md](GETTING_STARTED.md)** (5-10 minutes)
   - Quick start guide
   - Local development workflow
   - Troubleshooting common issues
   - **Best for:** First-time users, quick reference

2. **[README.md](README.md)** (10-15 minutes)
   - Overview of all workflows
   - Directory structure
   - Best practices for contributors
   - **Best for:** Understanding the big picture

3. **[CICD_SETUP.md](CICD_SETUP.md)** (20-30 minutes)
   - Detailed workflow explanations
   - Setup and configuration steps
   - Environment variables
   - Platform-specific deployment instructions
   - **Best for:** Maintainers, advanced configuration

## Workflow Files

All workflows are located in `workflows/` directory.

### 1. `ci.yml` — Main CI Pipeline
- **Triggered by:** Push to main, PR to main
- **Jobs:** lint, test, build, security, quality-gate
- **Duration:** ~5 minutes
- **Purpose:** Core continuous integration
- **Key features:**
  - Multi-Node matrix (18.x, 20.x)
  - Parallel execution where possible
  - Build artifacts upload
  - Comprehensive security checks
- **Learn more:** See CICD_SETUP.md → CI Pipeline section

### 2. `pr-check.yml` — PR Quality Gate
- **Triggered by:** PR opened/synchronized/reopened
- **Jobs:** test-and-build, comment-results, accessibility-check
- **Duration:** ~3 minutes
- **Purpose:** Detailed feedback on pull requests
- **Key features:**
  - Automated PR comments with results
  - Test summary
  - Accessibility checklist
  - Accessibility reminders
- **Learn more:** See CICD_SETUP.md → PR Quality Gate section

### 3. `deploy-preview.yml` — Preview Deployments
- **Triggered by:** PR opened/synchronized/reopened
- **Jobs:** build, deploy-preview, deploy-failure-notification
- **Duration:** ~2 minutes
- **Purpose:** Build and deploy PR previews
- **Key features:**
  - Build verification
  - Deployment comment on PR
  - Configuration guides for Vercel, Netlify, GitHub Pages
- **Status:** Requires platform-specific configuration
- **Learn more:** See CICD_SETUP.md → Preview Deployment section

### 4. `deploy-production.yml` — Production Deployment
- **Triggered by:** Push to main (or manual via workflow_dispatch)
- **Jobs:** validate, deploy
- **Duration:** ~5 minutes
- **Purpose:** Production deployment pipeline
- **Key features:**
  - Full validation before deployment
  - Deployment status tracking
  - Slack notifications (optional)
  - Manual trigger support
- **Status:** Requires platform-specific configuration
- **Learn more:** See CICD_SETUP.md → Production Deployment section

### 5. `security.yml` — Security Scans
- **Triggered by:** Daily at 2 AM UTC, push to main, manual
- **Jobs:** npm-audit, sast-scan, dependency-analysis, type-safety, test-coverage, report-summary
- **Duration:** ~5 minutes
- **Purpose:** Comprehensive security and quality analysis
- **Key features:**
  - npm audit
  - Custom SAST checks
  - Dependency analysis
  - Type safety verification
  - Test coverage reports
  - Detailed security report artifacts
- **Learn more:** See CICD_SETUP.md → Security Audit section

## Configuration Files

### `dependabot.yml`
- Automated dependency updates (NPM and GitHub Actions)
- Weekly schedule
- Auto-rebase and grouping
- Creates PRs for updates
- **Learn more:** See README.md → Dependabot Configuration

## Template Files

### `PULL_REQUEST_TEMPLATE.md`
- Standardized template for all pull requests
- Comprehensive checklist covering:
  - Security considerations
  - Testing requirements
  - Accessibility compliance
  - Code quality standards
  - Breaking changes
- **Learn more:** See README.md → Pull Request Template

## Documentation Files

### `README.md`
Quick reference guide covering:
- Directory structure
- Quick start (3 steps)
- All workflows overview
- Best practices
- Troubleshooting
- Configuration guide
- Security notes

### `CICD_SETUP.md`
Comprehensive setup guide covering:
- Detailed workflow explanations
- Configuration instructions
- Environment variables
- Security considerations
- Deployment platform integration
- Troubleshooting
- References

### `GETTING_STARTED.md`
Practical guide for developers:
- Quick start (5 minutes)
- Development workflow
- Before each commit
- Creating a PR
- Troubleshooting
- Daily usage examples
- Key commands

### `INDEX.md` (This file)
Navigation guide for all documentation.

## Quick Navigation

### By Role

**Frontend Developer:**
1. [GETTING_STARTED.md](GETTING_STARTED.md) — How to develop
2. [PULL_REQUEST_TEMPLATE.md](PULL_REQUEST_TEMPLATE.md) — How to make PRs
3. [README.md](README.md) — Reference when needed

**Backend Developer:**
1. [GETTING_STARTED.md](GETTING_STARTED.md) — How to develop
2. [README.md](README.md) — Understand CI/CD
3. [CICD_SETUP.md](CICD_SETUP.md) — Advanced configuration

**DevOps/Maintainer:**
1. [README.md](README.md) — Overview
2. [CICD_SETUP.md](CICD_SETUP.md) — Setup guide
3. `workflows/*.yml` — Detailed workflow files
4. [dependabot.yml](dependabot.yml) — Dependency configuration

**Project Manager/Stakeholder:**
1. [README.md](README.md) — Understand the pipeline
2. [GETTING_STARTED.md](GETTING_STARTED.md) — See typical workflow

### By Task

**Setting up locally:**
→ [GETTING_STARTED.md](GETTING_STARTED.md) → "Quick Start"

**Creating a PR:**
→ [GETTING_STARTED.md](GETTING_STARTED.md) → "Development Workflow"

**Fixing CI failures:**
→ [GETTING_STARTED.md](GETTING_STARTED.md) → "Troubleshooting Common Issues"

**Configuring deployments:**
→ [CICD_SETUP.md](CICD_SETUP.md) → "Step 3: Configure Preview Deployment"

**Setting up GitHub:**
→ [CICD_SETUP.md](CICD_SETUP.md) → "Step 2: Configure Secrets"

**Understanding security:**
→ [CICD_SETUP.md](CICD_SETUP.md) → "Security Considerations"

**Troubleshooting workflows:**
→ [README.md](README.md) → "Troubleshooting"

## File Structure

```
.github/
├── workflows/                  # GitHub Actions workflows
│   ├── ci.yml                 # Main CI pipeline
│   ├── pr-check.yml           # PR quality gate
│   ├── deploy-preview.yml     # PR preview deployment
│   ├── deploy-production.yml  # Production deployment
│   └── security.yml           # Security scans
├── dependabot.yml             # Automated dependency updates
├── PULL_REQUEST_TEMPLATE.md   # PR submission template
├── README.md                  # Quick reference
├── CICD_SETUP.md              # Detailed setup guide
├── GETTING_STARTED.md         # Practical quick start
└── INDEX.md                   # This file
```

## Key Concepts

### Continuous Integration (CI)
Automatic testing and validation on every push/PR.
- Catches bugs early
- Ensures code quality
- Prevents bad code from merging
- **Runs:** On every push to main, every PR

### Continuous Deployment (CD)
Automatic deployment after passing CI.
- Reduces manual work
- Ensures consistency
- Speeds up releases
- **Status:** Configured, awaiting platform setup

### Pull Request Workflow
1. Developer creates PR
2. CI/CD runs automatically
3. Bot comments with results
4. Developer addresses feedback
5. Team member reviews
6. Merge once approved

### Security Scanning
Automatic security checks on every run.
- Detects vulnerabilities
- Catches XSS risks
- Finds hardcoded secrets
- Verifies type safety
- **Runs:** On every CI, daily, every push

## Environment Variables

### Build-Time (In Workflows)
```yaml
VITE_CLAUDE_MODEL=claude-sonnet-4-5-20250929
VITE_ANTHROPIC_API_KEY=dummy_key_for_build_only
```

### Secrets (Configure in GitHub)
```
ANTHROPIC_API_KEY        # Production API key
DEPLOYMENT_TOKEN         # For Vercel/Netlify
SLACK_WEBHOOK_URL        # For notifications
```

See [CICD_SETUP.md](CICD_SETUP.md) for detailed configuration.

## Commands Reference

### Local Development
```bash
npm run lint              # TypeScript check
npm run test              # Run tests
npm run test:watch       # Tests in watch mode
npm run build             # Production build
npm run preview           # Preview build locally
npm run security:scan     # Security checks
```

### Full CI Check (local)
```bash
npm run lint && npm run test && npm run build && npm run security:scan
```

## Performance

- **Lint:** 30 seconds
- **Test:** 1-2 minutes
- **Build:** 1-2 minutes
- **Security:** 1-2 minutes
- **Total CI:** ~5 minutes
- **PR checks:** ~3 minutes
- **Preview deployment:** ~2 minutes

## Monitoring

### View Workflows
```
https://github.com/YOUR_ORG/YOUR_REPO/actions
```

### View Specific Run
```
https://github.com/YOUR_ORG/YOUR_REPO/actions/runs/RUN_ID
```

### View PR Checks
Check "Checks" tab on any pull request.

## Support & Help

**Still have questions?**

1. Check the relevant documentation above
2. Search GitHub Issues for similar problems
3. Review workflow logs in Actions tab
4. Check [WealthUp CLAUDE.md](../CLAUDE.md) for project standards

**Found a bug in the workflows?**

1. Document the issue
2. Create an issue on GitHub
3. Include workflow logs if relevant
4. Propose a fix if possible

## Last Updated

2026-03-05

## Status

✅ All workflows created and tested
✅ All documentation complete
✅ YAML syntax validated
✅ Ready for production use (with platform-specific configuration)

---

**Total files:** 10
**Total lines:** ~1,800
**Coverage:** Lint, test, build, security, PR quality, preview deployment, production deployment, dependency management
**Status:** Production ready
