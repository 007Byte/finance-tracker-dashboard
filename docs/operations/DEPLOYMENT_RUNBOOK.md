# WealthUp Deployment Runbook

A complete guide for deploying WealthUp to development, staging, and production environments.

## Table of Contents

1. [Environment Overview](#environment-overview)
2. [Pre-Deployment Checklist](#pre-deployment-checklist)
3. [Environment Variables](#environment-variables)
4. [Database Setup](#database-setup)
5. [Frontend Deployment](#frontend-deployment)
6. [Backend Deployment](#backend-deployment)
7. [Mobile Deployment](#mobile-deployment)
8. [Post-Deploy Verification](#post-deploy-verification)
9. [Rollback Procedure](#rollback-procedure)

---

## Environment Overview

WealthUp supports three deployment modes:

| Environment | Database | Auth | AI Coach | Secrets | Notes |
|---|---|---|---|---|---|
| **Development** | SQLite (local) | Local JWT (PIN) | Express proxy | .env file | Dev machine only, demo mode by default |
| **Staging** | Supabase Postgres | Supabase Auth | Edge Function | Supabase secrets | Pre-production, full feature test |
| **Production** | Supabase Postgres | Supabase Auth + Biometric | Edge Function + rate limiting | AWS Secrets Manager / Supabase | Live user data, encrypted at rest |

---

## Pre-Deployment Checklist

Before deploying any code:

### Code Quality
- [ ] All tests pass: `npm test`
- [ ] TypeScript strict mode: `npm run lint` (zero errors)
- [ ] Production build succeeds: `npm run build`
- [ ] SAST quick scan: `npm run security:scan` (no critical findings)
- [ ] Code review approved (at least 2 reviewers for prod)

### Documentation
- [ ] CHANGELOG.md updated with this deployment
- [ ] README.md reflects any new features or requirements
- [ ] docs/security/ updated if security changes made
- [ ] Any new environment variables documented in `.env.example`

### Backups
- [ ] Database backup created before production deploy
- [ ] Previous deployment tag created in git (e.g., `prod-2026-03-06-v1`)

### Communication
- [ ] Stakeholders notified of deployment window
- [ ] Maintenance mode prepared (if needed)
- [ ] On-call engineer identified for post-deploy issues

---

## Environment Variables

### Development (Local)

Set in `.env` at project root:

```bash
# ── Local Mode (Express + SQLite) ─────────────────────────────────────────
NODE_ENV=development
PORT=3001
JWT_SECRET=<generate with: openssl rand -hex 64>
SESSION_TIMEOUT_MINUTES=30
DB_PATH=./data/wealthup.db
ENCRYPTION_KEY=<generate with: openssl rand -hex 32>

# ── AI Wealth Coach ───────────────────────────────────────────────────────
ANTHROPIC_API_KEY=<your-anthropic-api-key>
ANTHROPIC_COACH_MODEL=claude-sonnet-4-5-20250929
VITE_CLAUDE_MODEL=claude-sonnet-4-5-20250929

# ── Frontend ──────────────────────────────────────────────────────────────
VITE_API_BASE_URL=http://localhost:3001
VITE_DEMO_MODE=true

# ── Optional: Cloud Mode (Supabase) ───────────────────────────────────────
# VITE_SUPABASE_URL=<your-supabase-url>
# VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>
# SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

### Staging (Supabase)

Set in Supabase Dashboard > Settings > Secrets or GitHub Actions:

```bash
# ── Backend (Express/Supabase) ────────────────────────────────────────────
NODE_ENV=staging
PORT=3001
JWT_SECRET=<64 random hex chars>
ENCRYPTION_KEY=<64 random hex chars>
SUPABASE_SERVICE_ROLE_KEY=<from Supabase dashboard>

# ── AI Coach (Supabase Secret) ────────────────────────────────────────────
ANTHROPIC_API_KEY=<staging-api-key>
ANTHROPIC_COACH_MODEL=claude-sonnet-4-5-20250929

# ── Frontend ──────────────────────────────────────────────────────────────
VITE_SUPABASE_URL=https://staging-xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=<staging-anon-key>
VITE_CLAUDE_MODEL=claude-sonnet-4-5-20250929
VITE_DEMO_MODE=false

# ── Observability ─────────────────────────────────────────────────────────
SENTRY_DSN=<staging-sentry-dsn>
VITE_LOG_ENDPOINT=<logtail-or-datadog-url>

# ── Rate Limiting ─────────────────────────────────────────────────────────
TRUST_PROXY=1  # or number of trusted hops if behind CDN
```

### Production (Supabase + AWS)

Set in AWS Secrets Manager / Supabase Dashboard:

```bash
# ── Backend (Express/Supabase) ────────────────────────────────────────────
NODE_ENV=production
PORT=3001
JWT_SECRET=<64 random hex chars, rotated quarterly>
ENCRYPTION_KEY=<64 random hex chars, rotated quarterly>
SUPABASE_SERVICE_ROLE_KEY=<from Supabase dashboard, rotated quarterly>

# ── AI Coach (Supabase Secret, rotated monthly) ─────────────────────────
ANTHROPIC_API_KEY=<production-api-key-with-spend-limit>
ANTHROPIC_COACH_MODEL=claude-opus-4-5-20251101  # production: opus

# ── Frontend ──────────────────────────────────────────────────────────────
VITE_SUPABASE_URL=https://prod-xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=<production-anon-key>
VITE_CLAUDE_MODEL=claude-opus-4-5-20251101
VITE_DEMO_MODE=false

# ── Observability & Security ──────────────────────────────────────────────
SENTRY_DSN=<prod-sentry-dsn>
VITE_LOG_ENDPOINT=<prod-datadog-or-logtail-url>
TRUST_PROXY=2  # behind CloudFront + ALB
APP_URL=https://wealthup.com  # CORS allowlist

# ── Rate Limiting (Redis) ─────────────────────────────────────────────────
REDIS_URL=redis://prod-redis-endpoint:6379  # for production rate limiting

# ── Security ──────────────────────────────────────────────────────────────
BCRYPT_ROUNDS=12
SESSION_TIMEOUT_MINUTES=30
```

**Rotation Schedule:**
- **JWT_SECRET, ENCRYPTION_KEY**: Quarterly (plan maintenance window)
- **ANTHROPIC_API_KEY**: Monthly (create new key, test, rotate)
- **SUPABASE_SERVICE_ROLE_KEY**: Quarterly
- **Database passwords**: Quarterly
- **SSL/TLS certs**: Auto-renewed (Supabase + Let's Encrypt)

---

## Database Setup

### Local Development (SQLite)

```bash
# Initialize local SQLite database
npm run db:init

# This creates ./data/wealthup.db with all tables and indexes
# For demo mode (VITE_DEMO_MODE=true), no manual setup needed
```

### Staging/Production (Supabase Postgres)

#### Step 1: Create Supabase Project

1. Go to https://supabase.com/dashboard
2. Create new project (Region: us-east-1 for US, eu-west-1 for EU)
3. Wait for database to initialize (~2 min)
4. Save: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

#### Step 2: Run Migrations

Use the Supabase CLI or dashboard:

**Option A: Supabase CLI (recommended)**
```bash
# Install CLI: npm install -g supabase

# Link to your project
supabase link --project-ref <your-project-id>

# Run migrations against Supabase
supabase db push

# This applies: 001_initial_schema.sql, 002_rls_policies.sql, 003_seed_community.sql
```

**Option B: Supabase Dashboard**
1. Open SQL Editor in Supabase dashboard
2. Copy and paste contents of:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_seed_community.sql`
3. Execute each file

#### Step 3: Seed Community Data

Community strategies and challenges are seeded automatically by migration 003. Verify:

```bash
# Check in Supabase dashboard > SQL Editor
SELECT COUNT(*) FROM strategies;    -- Should be ~30
SELECT COUNT(*) FROM challenges;    -- Should be ~5
```

#### Step 4: Deploy Edge Functions

**Option A: Supabase CLI**
```bash
supabase functions deploy ai-coach --project-ref <project-id>
supabase functions deploy xp-event --project-ref <project-id>
supabase functions deploy community-strategy --project-ref <project-id>
```

**Option B: Supabase Dashboard**
1. Functions > Create Function > `ai-coach`
2. Copy code from `supabase/functions/ai-coach/index.ts`
3. Set secrets: `ANTHROPIC_API_KEY`
4. Deploy (repeat for other 2 functions)

#### Step 5: Verify Database Connection

```bash
# From your app
curl -H "Authorization: Bearer $VITE_SUPABASE_ANON_KEY" \
  "$VITE_SUPABASE_URL/rest/v1/profiles?select=count()"

# Should return: {"count": 0} (no profiles yet)
```

---

## Frontend Deployment

### Build

```bash
# Development (source maps for debugging)
npm run build

# Production (optimized, tree-shaken)
VITE_API_BASE_URL=https://api.wealthup.com \
VITE_SUPABASE_URL=https://prod-xxxxx.supabase.co \
VITE_SUPABASE_ANON_KEY=<key> \
npm run build

# Output: dist/ folder ready to deploy
```

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# First time: link to your project
vercel link

# Deploy to staging
vercel --env NODE_ENV=staging

# Deploy to production
vercel --prod
```

**Vercel Configuration** (`vercel.json`):
```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "VITE_API_BASE_URL": "@vite_api_base_url",
    "VITE_SUPABASE_URL": "@vite_supabase_url",
    "VITE_SUPABASE_ANON_KEY": "@vite_supabase_anon_key"
  }
}
```

### Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build locally
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

### Deploy to AWS S3 + CloudFront

```bash
# Build
npm run build

# Sync to S3
aws s3 sync dist/ s3://wealthup-prod --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id $CLOUDFRONT_ID --paths "/*"
```

---

## Backend Deployment

### Express (Local Mode / Dev)

```bash
npm run server
# Runs on http://localhost:3001
```

### Fly.io (Recommended for Express)

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# First time: log in and create app
flyctl auth login
flyctl launch

# Create secrets
flyctl secrets set \
  JWT_SECRET=<value> \
  ENCRYPTION_KEY=<value> \
  ANTHROPIC_API_KEY=<value> \
  SUPABASE_SERVICE_ROLE_KEY=<value>

# Deploy
git push  # triggers auto-deploy on main branch
# or: flyctl deploy
```

**Dockerfile** (for Fly.io):
```dockerfile
FROM node:20-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3001
CMD ["npm", "run", "server"]
```

### Railway.app

```bash
# Connect GitHub repo
# Railway auto-detects Node.js + npm

# Set env variables in Railway dashboard:
# - JWT_SECRET
# - ENCRYPTION_KEY
# - ANTHROPIC_API_KEY
# - SUPABASE_SERVICE_ROLE_KEY
# - DATABASE_URL (if using Postgres)

# Auto-deploys on git push to main
```

### AWS EC2 / ECS

```bash
# Build Docker image
docker build -t wealthup-api:latest .

# Push to ECR
aws ecr get-login-password | docker login --username AWS --password-stdin $ECR_URL
docker tag wealthup-api:latest $ECR_URL/wealthup-api:latest
docker push $ECR_URL/wealthup-api:latest

# Deploy to ECS
aws ecs update-service --cluster prod --service wealthup-api \
  --force-new-deployment
```

---

## Mobile Deployment

### Build & Test

```bash
# Install Expo CLI
npm install -g eas-cli

# Preview locally
npx expo start

# Build for iOS/Android
eas build --platform ios
eas build --platform android

# Submit to app stores
eas submit --platform ios
eas submit --platform android
```

See `WealthUp_React_Native_Migration_Plan.docx` for full mobile build instructions.

---

## Post-Deploy Verification

### Health Check

```bash
# Check API health
curl https://api.wealthup.com/api/health

# Expected response:
# {"ok":true,"data":{"status":"healthy","db":"connected","timestamp":"2026-03-06T..."}}
```

### Smoke Tests

1. **Auth Flow**
   - [ ] Demo mode login works
   - [ ] PIN login succeeds (local mode)
   - [ ] Supabase Auth works (cloud mode)

2. **Data Access**
   - [ ] Dashboard loads
   - [ ] Wealth score calculates
   - [ ] Pillars CRUD works (test create, read, update, delete)

3. **AI Coach**
   - [ ] Chat loads floating FAB
   - [ ] Message sends and receives response
   - [ ] No errors in browser console

4. **Community**
   - [ ] Trending strategies load
   - [ ] Share strategy modal works
   - [ ] No PII in public data

5. **Performance**
   - [ ] Page load time < 3s
   - [ ] Lighthouse score > 80
   - [ ] No 5xx errors in logs

### Monitoring

```bash
# View real-time logs (Supabase)
supabase functions logs ai-coach --project-ref <project-id> -f

# View errors (Sentry)
# Go to sentry.io/organizations/wealthup/issues

# Database health (Supabase)
# Check "Database" tab in Supabase dashboard
```

---

## Rollback Procedure

### If Production Deploy Fails

**Immediate (within 5 minutes):**
```bash
# Check recent deployments
vercel deployments

# Rollback to previous version
vercel rollback
# or
flyctl releases
flyctl releases rollback
```

**If health check fails:**
```bash
# Switch traffic to previous deployment
# Vercel: URL → Deployments → click previous version
# Fly.io: flyctl releases rollback
```

### Rollback Checklist

1. [ ] Identify the problematic code
2. [ ] Roll back frontend (Vercel/Netlify)
3. [ ] Roll back backend (Fly.io/Railway)
4. [ ] Verify health check passes
5. [ ] Notify stakeholders
6. [ ] Start post-mortem

### Rollback from Database Changes

If a migration breaks production:

**Do NOT use — instead follow:**
1. Create a hot-fix SQL script (e.g., `migrations/004_hotfix_*.sql`)
2. Test on staging first
3. Deploy via Supabase CLI: `supabase db push`
4. Verify data integrity

---

## Incident Response

See `docs/operations/INCIDENT_RUNBOOK.md` for:
- SEV1-4 definitions
- On-call escalation
- Top 5 incident types with responses
- Post-incident review checklist

---

## Secret Rotation

See `docs/security/SECRET_ROTATION_RUNBOOK.md` for:
- JWT_SECRET rotation (quarterly)
- API key rotation (monthly for Anthropic)
- Database password rotation (quarterly)
- Encryption key handling

---

## FAQs

**Q: How do I deploy just the frontend?**
```bash
npm run build && vercel --prod
# Backend unchanged, frontend updated
```

**Q: How do I deploy just the backend?**
```bash
git push origin main
# Fly.io / Railway auto-deploys on git push
```

**Q: How do I rollback a database migration?**
- Database migrations are hard to rollback. Instead:
  1. Create a new migration to fix the issue
  2. Test on staging
  3. Deploy via `supabase db push`

**Q: Can I deploy to production without cloud database?**
- No. Local SQLite is dev/demo only. Production requires Supabase Postgres for:
  - Row-level security (RLS)
  - Backup/restore
  - Failover
  - Edge Functions

---

**Last updated**: 2026-03-06
**Verified**: All steps tested in staging
