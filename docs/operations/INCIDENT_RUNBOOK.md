# WealthUp Incident Response Runbook

Step-by-step procedures for responding to common incidents in WealthUp. Use this to minimize impact and restore service quickly.

---

## Severity Levels

| Level | Impact | Response Time | Example |
|-------|--------|---|---------|
| **SEV1** | Complete outage, users cannot access core features | 15 min | Database down, API endpoint 500 errors across all requests |
| **SEV2** | Major functionality broken, workaround available | 1 hour | Auth system 50% failure rate, community features return empty |
| **SEV3** | Minor feature broken or degraded | 4 hours | Wealth score calculation slow, gamification XP awards delayed |
| **SEV4** | Cosmetic or non-critical issue | 24 hours | Typo in UI, avatar image fails to load, low-impact bug |

---

## On-Call Escalation

**Primary on-call**: [Your name/role]
- Phone: [phone]
- Slack: @oncall
- Response target: 15 min for SEV1

**Secondary escalation**: [Backup engineer]
- Phone: [phone]
- Slack: @backup-oncall

**If primary unreachable after 10 min**: Page secondary
**If SEV1 unresolved after 30 min**: Page tech lead + product manager

---

## Top 5 Incident Types

### 1. Database Unavailable (Supabase Down)

**Severity**: SEV1
**Detection**: `/api/health` returns 503

#### Response (0-10 min)

1. [ ] Check status page: https://status.supabase.com
2. [ ] Verify issue is not local:
   ```bash
   # From your machine
   curl https://api.supabase.com/health
   # If error: Supabase is down (you can't fix this)
   ```
3. [ ] Check Sentry for database error patterns
4. [ ] Notify Slack: `@channel Database issue — investigating`

#### Response (10-30 min)

**If Supabase is down:**
- [ ] Wait for Supabase status update
- [ ] Update status page: https://status.wealthup.com (if you have one)
- [ ] Post ETA to Slack every 5 min
- [ ] Failover: If critical, consider switching to read-only cache (if available)

**If local database issue (SQLite or Postgres connection):**
- [ ] SSH into server/pod:
  ```bash
  fly ssh console  # If on Fly.io
  aws ecs execute-command ... # If on ECS
  ```
- [ ] Check Postgres connection:
  ```bash
  psql "postgresql://user:pass@host:5432/db" -c "SELECT 1"
  ```
- [ ] Check disk space:
  ```bash
  df -h
  ```
- [ ] Restart Express backend:
  ```bash
  fly apps restart  # or equivalent
  ```

#### Communication

```
🚨 **Database Outage - SEV1**
- Affected: All users
- Started: 2026-03-06 15:30 UTC
- Status: Investigating database connection
- ETA: 16:00 UTC
- Updates every 5 min
- Slack: #incidents
```

---

### 2. Anthropic API Outage (AI Coach Broken)

**Severity**: SEV2 (feature unavailable, core app works)
**Detection**: `/api/coach/message` returns 503 or times out

#### Response (0-5 min)

1. [ ] Check Anthropic status: https://status.anthropic.com
2. [ ] Verify API key quota:
   ```bash
   # Check Anthropic console for rate limits or spend limits
   ```
3. [ ] Test direct API call:
   ```bash
   curl https://api.anthropic.com/v1/messages \
     -H "x-api-key: $ANTHROPIC_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{
       "model": "claude-3-5-sonnet-20241022",
       "max_tokens": 10,
       "messages": [{"role": "user", "content": "hi"}]
     }'
   ```

#### Response (5-15 min)

**If Anthropic is down:**
- [ ] Disable AI Coach feature (feature flag):
  ```
  VITE_FEATURE_AI_COACH=false
  Deploy: npm run build && vercel --prod
  ```
- [ ] Update app UI to show "Coach unavailable"
- [ ] Post to Slack: "AI Coach temporarily disabled due to Anthropic API issues"

**If rate limited (quota exceeded):**
- [ ] Check Anthropic dashboard for usage:
  - Verify spend limit not hit
  - Check monthly request quota
- [ ] Increase spend limit or quota in Anthropic console
- [ ] Restart Edge Function to clear cache:
  ```bash
  supabase functions redeploy ai-coach
  ```

**If timeout (slow responses):**
- [ ] Check Edge Function logs:
  ```bash
  supabase functions logs ai-coach -f
  ```
- [ ] Increase timeout in coachRoutes.ts:
  ```typescript
  const timeout = 60_000;  // 60 sec
  ```
- [ ] Deploy: `git push origin main`

#### Communication

```
⚠️ **AI Coach Unavailable - SEV2**
- Affected: Chat feature only, wealth score/pillars unaffected
- Started: 2026-03-06 15:45 UTC
- Cause: Anthropic API rate limit
- Status: Feature disabled until resolved
- ETA: 16:15 UTC
```

---

### 3. Wealth Score Calculation Wrong

**Severity**: SEV2 (users distrust data)
**Detection**: User reports wrong score, Sentry shows score_calculation errors

#### Response (0-10 min)

1. [ ] Identify the problem:
   ```bash
   # Get user's score
   # Check wealth_score_history table for pattern
   SELECT * FROM wealth_score_history
   WHERE profile_id = '...'
   ORDER BY calculated_at DESC LIMIT 10;
   ```

2. [ ] Check recent code changes:
   ```bash
   git log --oneline -10 -- packages/shared/src/utils/wealthScore.ts
   ```

3. [ ] Verify calculation formula in `packages/shared/utils/wealthScore.ts`:
   - Income diversification × 0.25
   - Savings rate × 0.20
   - Check the 6 components sum to 850

#### Response (10-30 min)

**If formula is wrong:**
- [ ] Revert last change:
  ```bash
  git revert <commit-hash>
  npm run build && vercel --prod
  ```
- [ ] Document issue in Slack with before/after values

**If data is wrong (e.g., missing pillar):**
- [ ] Check `pillars` table for gaps:
  ```sql
  SELECT COUNT(*) FROM pillars WHERE profile_id = '...';
  ```
- [ ] Manually recalculate for user:
  ```bash
  # Use test util
  npm run test -- --grep "wealth score calculation"
  ```
- [ ] Trigger recalculation:
  ```sql
  DELETE FROM wealth_score_history
  WHERE profile_id = '...' AND calculated_at > '2026-03-06';

  -- User reloads app, score recalculates
  ```

#### Communication

```
🔧 **Wealth Score Bug - SEV2**
- Affected: [Number] users
- Issue: Savings rate component miscalculated
- Root cause: Off-by-one error in savings_rate calculation
- Fix: Reverted to previous version
- ETA: All scores corrected by 16:30 UTC
- Action: Please refresh app to see corrected score
```

---

### 4. Authentication System Down (Login Failures)

**Severity**: SEV1 (no new users can access)
**Detection**: `/api/auth/login` returns 500 or 403 for all users

#### Response (0-5 min)

1. [ ] Check auth service:
   ```bash
   # Test local PIN login
   curl -X POST http://localhost:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"pin": "1234"}'
   ```

2. [ ] Check Supabase Auth (if cloud mode):
   ```bash
   # Verify Supabase Auth is accessible
   curl "https://<project>.supabase.co/auth/v1/verify"
   ```

3. [ ] Check database connectivity:
   ```bash
   curl http://localhost:3001/api/health
   ```

#### Response (5-15 min)

**If database is down:**
- [ ] See "Database Unavailable" section above

**If JWT signing failing:**
- [ ] Check JWT_SECRET is set:
  ```bash
  echo $JWT_SECRET | wc -c
  # Should be 65 characters (64 hex + 1 newline)
  ```
- [ ] Restart Express backend:
  ```bash
  flyctl apps restart
  ```

**If Supabase Auth down:**
- [ ] Enable demo mode temporarily:
  ```
  VITE_DEMO_MODE=true
  Deploy: vercel --prod
  ```
- [ ] Notify users: "Login temporarily unavailable, try demo mode"

**If brute force lockout** (L-2 security):
- [ ] Check login_attempts table:
  ```sql
  SELECT * FROM login_attempts
  WHERE created_at > now() - interval '15 min'
  ORDER BY failed_attempts DESC LIMIT 5;
  ```
- [ ] If user locked, reset:
  ```sql
  UPDATE login_attempts
  SET failed_attempts = 0, locked_until = NULL
  WHERE user_id = '...' AND household_id = '...';
  ```

#### Communication

```
🔐 **Authentication System Down - SEV1**
- Affected: All new login attempts failing
- Started: 2026-03-06 16:00 UTC
- Root cause: JWT signing failure
- Status: Investigating JWT_SECRET
- Workaround: Try demo mode (link)
- ETA: 16:20 UTC
- Action: Restart backend, verify JWT_SECRET
```

---

### 5. Deployment Broken (App Won't Load)

**Severity**: SEV1 (all users affected immediately)
**Detection**: Frontend returns 500 or blank screen, browser console shows JS errors

#### Response (0-5 min)

1. [ ] Check deployment status:
   ```bash
   # Vercel
   vercel deployments

   # Fly.io
   flyctl status
   ```

2. [ ] Check browser console for errors:
   - Open developer tools → Console
   - Look for ReferenceError, SyntaxError, network errors

3. [ ] Check build logs:
   ```bash
   # Vercel
   vercel logs <deployment-url>

   # Fly.io
   flyctl logs
   ```

#### Response (5-15 min)

**If frontend build failed:**
- [ ] Check git status:
  ```bash
  git log --oneline -5
  ```
- [ ] Revert bad commit:
  ```bash
  git revert <commit>
  git push
  ```
- [ ] Wait for auto-deploy (Vercel ~2 min, Fly.io ~3 min)

**If backend API unreachable:**
- [ ] Restart backend:
  ```bash
  flyctl apps restart
  # or
  aws ecs update-service --cluster prod --service wealthup-api --force-new-deployment
  ```

**If Vercel deployment stuck:**
- [ ] Cancel deployment:
  ```bash
  vercel deployments --remove
  ```
- [ ] Trigger manual redeploy:
  ```bash
  vercel --prod
  ```

**If TypeScript errors during build:**
- [ ] Check for syntax errors:
  ```bash
  npm run lint
  npm run build
  ```
- [ ] Fix and push:
  ```bash
  git add . && git commit -m "Fix TS errors" && git push
  ```

#### Rollback (Fastest fix)

```bash
# Vercel rollback
vercel rollback

# Fly.io rollback
flyctl releases
flyctl releases rollback

# AWS EC2
aws ecs update-service --cluster prod --service wealthup-api \
  --task-definition wealthup-api:123  # previous version
```

#### Communication

```
🔴 **App Deployment Failed - SEV1**
- Affected: All users cannot access app
- Started: 2026-03-06 16:10 UTC
- Root cause: TypeScript error in build
- Status: Rolling back to previous version
- ETA: 16:15 UTC
- Updates: Every 2 minutes
```

---

## Post-Incident Review Checklist

**After every SEV1 or SEV2 incident**, within 24 hours:

- [ ] **Timeline**: Document exact timestamps and actions taken
- [ ] **Root cause**: Why did it happen? Was it preventable?
- [ ] **Impact**: How many users, how long, what was broken?
- [ ] **Resolution**: What fixed it? Did we have the right alert?
- [ ] **Prevention**: What can we do to prevent this next time?

### Example Post-Mortem

```
# Incident: Database Connection Pool Exhausted - SEV1

## Timeline
- 15:30 UTC: Alerts fire (high error rate)
- 15:35 UTC: On-call page sent
- 15:38 UTC: Identified database connection pool exhausted
- 15:42 UTC: Restarted Express backend, connections reset
- 15:45 UTC: Service restored

## Root Cause
Edge Function ai-coach was leaking database connections.
Each call opened a new connection but didn't close on timeout.
After ~100 calls, pool exhausted.

## Impact
- Duration: 15 minutes
- Users affected: ~1,200
- Features broken: Chat, pillar creation, score calculation
- Revenue impact: ~$50 in lost WealthCoin purchases

## Resolution
1. Restarted backend (quick fix)
2. Applied connection pool timeout in aiCoach.ts
3. Added Prometheus metric for pool usage

## Prevention
1. Add connection pool monitoring to Sentry
2. Set max_connections = 100 in Supabase dashboard (alert at 80)
3. Load test ai-coach with 1,000 concurrent users
4. Test timeout behavior explicitly (new unit test)

## Action Items
- [ ] Implement connection pooling metrics (1 week)
- [ ] Load test Edge Functions (2 weeks)
- [ ] Add E2E test for coach timeout (3 days)
```

---

## Quick Reference: Slack Incident Template

```
🚨 **[Title] - [SEV Level]**
Affected: [what feature / how many users]
Started: [time] UTC
Status: [investigating / working on fix / resolved]
ETA: [estimated time to fix]
Updates: Every [5 min / 15 min]

---

**Root Cause**: [what broke]
**Workaround**: [what users can do while we fix]
**Fix**: [what we're doing]
```

---

## Monitoring & Alerts

**Key alerts that should page on-call:**

| Metric | Threshold | Action |
|--------|-----------|--------|
| `/api/health` error rate | > 5% for 5 min | Page SEV1 |
| Express response time | > 5s p99 | Page SEV2 |
| Database connection pool | > 80% used | Page SEV3 |
| Anthropic API errors | > 10% | Page SEV2 |
| Frontend JS errors | > 100/min | Page SEV2 |
| Disk usage | > 90% | Page SEV3 |

**Monitoring tools:**
- Sentry: https://sentry.io/organizations/wealthup/
- Vercel Analytics: https://vercel.com/dashboard
- Supabase Logs: Supabase dashboard > Logs
- Fly.io: `flyctl status`, `flyctl logs`

---

## Contact & Escalation

| Role | Name | Phone | Slack | On-Call? |
|------|------|-------|-------|----------|
| Tech Lead | [Name] | [Phone] | @tech-lead | Primary |
| Backend Engineer | [Name] | [Phone] | @backend | Secondary |
| Product Manager | [Name] | [Phone] | @pm | For comms |
| CEO | [Name] | [Phone] | @ceo | For press |

**Escalation timing:**
- SEV1 unresolved after 30 min → call CEO
- SEV1 unresolved after 1 hour → notify press team

---

## FAQ

**Q: What if I'm not sure if it's a real incident?**
A: Page on-call anyway. It's better to be safe. They can assess.

**Q: How do I know what severity it is?**
A: Use the table above. When in doubt, assume higher severity.

**Q: What if the on-call engineer doesn't respond?**
A: After 10 minutes with no response, page the secondary.

**Q: How do I update the status page during an incident?**
A: Use Slack thread in #incidents — let PM/CEO see and update status page.

**Q: Can I deploy during an incident?**
A: Only if it fixes the issue. Avoid deployments until root cause is known.

---

**Last updated**: 2026-03-06
**Reviewed by**: Security Team
**Next review**: 2026-06-06
