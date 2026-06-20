# WealthUp — Secret Rotation Runbook

> **Pre-Mobile Punch List Item: NEW**
> This runbook documents procedures for rotating all secrets used in WealthUp.
> It must be completed before mobile launch and reviewed quarterly.

---

## Secrets Inventory

| Secret | Env Var | Where Used | Rotation Frequency |
|--------|---------|-----------|-------------------|
| JWT signing key | `JWT_SECRET` | `server/auth/jwt.ts` — signs all user sessions | Every 90 days, or immediately on suspected compromise |
| Supabase service role key | `SUPABASE_SERVICE_ROLE_KEY` | `supabase/functions/_shared/admin-client.ts` | Every 90 days |
| Supabase anon key | `SUPABASE_ANON_KEY` / `VITE_SUPABASE_ANON_KEY` | Frontend + API client | Every 90 days |
| Supabase URL | `VITE_SUPABASE_URL` | Frontend Supabase client | Only changes if project migrated |
| Anthropic API key | `VITE_ANTHROPIC_API_KEY` | AI Coach (dev direct mode) | Every 90 days |
| Redis URL | `REDIS_URL` | Rate limiter (production) | On credential rotation or infra change |
| App URL | `APP_URL` | CORS allow-list (production) | On domain change |
| Trust proxy depth | `TRUST_PROXY` | Express proxy trust config | On infra topology change |

---

## JWT_SECRET Rotation

**Impact:** All active user sessions will be invalidated. Users must log in again.

```bash
# 1. Generate a new secret (minimum 64 hex chars = 256 bits)
openssl rand -hex 64

# 2. Update the secret in your deployment environment:
#    - Local: .env file → JWT_SECRET=<new_value>
#    - Production: update your secret manager / env service

# 3. Restart the Express server:
npm run server
# Or in production: trigger a rolling deploy / container restart

# 4. Verify: all users will need to log in again (expected behaviour)
```

**Zero-downtime rotation** (future improvement):
Add a `JWT_SECRET_PREVIOUS` env var and accept tokens signed with either key
during a grace window (e.g., 24h). Reject old key after grace period.

---

## Supabase Key Rotation

Supabase anon and service role keys can be rotated from the Supabase dashboard:
`Project Settings → API → Rotate keys`

```bash
# After rotating in the dashboard:

# 1. Update all env vars that reference the old key:
#    SUPABASE_ANON_KEY / VITE_SUPABASE_ANON_KEY
#    SUPABASE_SERVICE_ROLE_KEY

# 2. Redeploy the Express server (uses SUPABASE_SERVICE_ROLE_KEY)

# 3. Rebuild and redeploy the frontend (uses VITE_SUPABASE_ANON_KEY)

# 4. Redeploy all Supabase Edge Functions (they auto-inherit keys from runtime env)

# 5. Verify the health endpoint returns 200:
curl https://your-api.com/api/health
```

---

## Anthropic API Key Rotation

```bash
# 1. Go to https://console.anthropic.com → API Keys → Create new key

# 2. Update VITE_ANTHROPIC_API_KEY in your environment

# 3. Rebuild frontend (Vite embeds the key at build time):
npm run build

# 4. Revoke the old key in the Anthropic console

# IMPORTANT: In production, the AI Coach should use the backend proxy
# (server/aicoach/coachRoutes.ts) not dangerouslyAllowBrowser mode.
# The Anthropic key should only be in server-side env vars (no VITE_ prefix).
```

---

## Supabase Email Verification (Production Setup)

This must be enabled before mobile launch (pre-mob punch list item: NEW).

```
Supabase Dashboard → Authentication → Providers → Email:
  ✓ Enable email confirmations = ON
  ✓ Secure email change = ON

Supabase Dashboard → Authentication → Email Templates:
  - Customize confirmation email with WealthUp branding

Environment variables needed for SMTP:
  SUPABASE_AUTH_SMTP_HOST=smtp.your-provider.com
  SUPABASE_AUTH_SMTP_PORT=587
  SUPABASE_AUTH_SMTP_USER=noreply@wealthup.app
  SUPABASE_AUTH_SMTP_PASS=<smtp-password>
  SUPABASE_AUTH_SMTP_SENDER_NAME=WealthUp
  SUPABASE_AUTH_SMTP_ADMIN_EMAIL=security@wealthup.app
```

---

## Rotation Schedule

| Cadence | Action |
|---------|--------|
| Quarterly (every 90 days) | Rotate JWT_SECRET, Supabase keys, Anthropic key |
| On engineer offboarding | Rotate all secrets immediately |
| On suspected compromise | Rotate affected secret within 1 hour, audit logs |
| On infrastructure change | Re-evaluate TRUST_PROXY, REDIS_URL, APP_URL |
| Before mobile launch | Complete all pre-mob punch list items above |

---

## Environment File Template

```bash
# .env.example — Copy to .env and fill in values. NEVER commit .env.
# Generated: 2026-03-06

# Server
PORT=3001
NODE_ENV=development

# JWT (generate with: openssl rand -hex 64)
JWT_SECRET=CHANGE_ME_generate_with_openssl_rand_hex_64
SESSION_TIMEOUT_MINUTES=30

# Database
DATABASE_PATH=./wealthup.db

# Supabase (get from: https://supabase.com/dashboard/project/_/settings/api)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=CHANGE_ME
SUPABASE_SERVICE_ROLE_KEY=CHANGE_ME

# Anthropic (get from: https://console.anthropic.com)
# DEV ONLY — use server-side proxy in production (no VITE_ prefix)
VITE_ANTHROPIC_API_KEY=CHANGE_ME
VITE_CLAUDE_MODEL=claude-sonnet-4-5-20250929

# Rate Limiting
# REDIS_URL=redis://localhost:6379   # Uncomment for production Redis

# Proxy Trust (set to 1 when behind Nginx/ALB, leave unset for direct)
# TRUST_PROXY=1

# App URL (production CORS allow-list)
# APP_URL=https://app.wealthup.com
```

---

*Last updated: 2026-03-06 — Initial runbook. Pre-mobile punch list item: NEW.*
