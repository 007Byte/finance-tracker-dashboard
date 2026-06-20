# AI Coach Edge Function

Server-side proxy for Claude API calls. Ensures API keys stay secure and implements rate limiting.

**Location**: `supabase/functions/ai-coach/`
**Endpoint**: `https://<project>.supabase.co/functions/v1/ai-coach`
**Environment**: Production only (Express proxy used in local mode)

---

## Purpose

This Edge Function:
1. Receives chat messages from the frontend
2. Passes them to Claude API (server-side)
3. Returns Claude's response to the client
4. Enforces rate limiting (50 req/min per user)
5. Keeps ANTHROPIC_API_KEY secret (never exposed to client)

---

## API

### POST Request

**URL**: `https://<project>.supabase.co/functions/v1/ai-coach`

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body**:
```json
{
  "message": "What's a good savings rate?",
  "context": {
    "profile_id": "uuid",
    "wealth_score": 425,
    "pillars": [
      { "type": "employment", "monthly_amount": 8000 }
    ]
  }
}
```

### Response (200 OK)

```json
{
  "ok": true,
  "data": {
    "reply": "For your income level, aim for 20-30% savings rate...",
    "sources": ["wealth_score", "income_pillars"],
    "follow_up_questions": [
      "How much are you currently saving?"
    ]
  }
}
```

### Error Responses

| Status | Meaning | Body |
|--------|---------|------|
| 400 | Invalid request (missing message) | `{"ok": false, "error": "Message required"}` |
| 401 | Unauthorized (invalid JWT) | `{"ok": false, "error": "Unauthorized"}` |
| 429 | Rate limited | `{"ok": false, "error": "Rate limit exceeded. Try again in 60s."}` |
| 500 | Anthropic API error | `{"ok": false, "error": "Claude API error: ..."}` |

---

## Environment Variables

**Must be set in Supabase Secrets** (Settings > Secrets):

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | API key from https://console.anthropic.com |
| `ANTHROPIC_MODEL` | No | Default: `claude-sonnet-4-5-20250929` |

Set in Supabase dashboard:
```bash
# Via CLI
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
supabase secrets set ANTHROPIC_MODEL=claude-opus-4-5-20251101

# Via Dashboard
# Settings > Secrets > Add New Secret
```

---

## Implementation Details

### Security

1. **No API key exposure** — ANTHROPIC_API_KEY never sent to client
2. **JWT verification** — Only authenticated users can call
3. **Rate limiting** — 50 requests per minute per user
4. **PII filtering** — Sanitizes household data before sending to Claude

### Timeout & Retries

```typescript
// Default timeout: 30 seconds
const timeout = 30_000;

// Retry logic: 2 retries on network errors
// No retry on auth errors (401, 403)
```

### Circuit Breaker

If Claude API fails > 3 times in 5 minutes:
- Returns cached response (if available)
- Returns degraded response: "Coach unavailable, try again later"
- Prevents cascade failure if Anthropic is down

---

## Deployment

### Deploy via CLI

```bash
# From project root
supabase functions deploy ai-coach --project-ref <project-id>
```

### Deploy via Dashboard

1. Supabase > Functions > Create Function
2. Name: `ai-coach`
3. Paste code from `index.ts`
4. Set secrets (ANTHROPIC_API_KEY, ANTHROPIC_MODEL)
5. Deploy

### Verify Deployment

```bash
# Test the function
curl -X POST https://<project>.supabase.co/functions/v1/ai-coach \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message": "hello"}'

# Should return a response (not 404 or 500)
```

---

## Testing

### Local Testing (Emulator)

```bash
# Start Supabase local dev
supabase start

# Test function locally
curl -X POST http://localhost:54321/functions/v1/ai-coach \
  -H "Authorization: Bearer eyJhbGc..." \
  -H "Content-Type: application/json" \
  -d '{"message": "hi"}'
```

### Integration Testing

See `docs/api/API_REFERENCE.md` for full request/response examples.

---

## Troubleshooting

### "Unauthorized" Error
- Check JWT token is valid
- Verify user is authenticated in Supabase Auth

### "Rate limit exceeded"
- User has sent > 50 requests in last minute
- Implement exponential backoff on client: wait 60s before retry

### "Claude API error"
- Check ANTHROPIC_API_KEY is set correctly
- Check Anthropic account has remaining quota
- View logs: `supabase functions logs ai-coach -f`

### Timeout (no response)
- Claude might be processing (complex prompt)
- Increase client timeout to 45 seconds
- Check Anthropic status page for outages

### Long latency (> 10s)
- Claude is overloaded
- Implement timeout + retry with exponential backoff
- Use faster model: `claude-haiku-3-5-20250101`

---

## Monitoring

### Logs

```bash
# Real-time logs
supabase functions logs ai-coach -f

# Logs show:
# - Request received
# - Tokens used
# - Response time
# - Any errors
```

### Metrics to Track

- Requests per minute
- Average response time
- Error rate (4xx, 5xx)
- Token usage (for cost)
- Rate limit hits

### Alerts

Set up alerts in Sentry for:
- Error rate > 5%
- Response time p99 > 30s
- Rate limit threshold approaching

---

## Cost Optimization

**Current usage estimate**:
- 1,000 DAU
- 5 messages per user per day = 5,000 requests/day
- ~2,000 tokens per request (input + output)
- Total: ~10M tokens/month

**Cost**:
- Claude 3.5 Sonnet: $3 per 1M input, $15 per 1M output
- Estimated: $15-30/month

**Cost control**:
1. Set monthly spend limit in Anthropic console
2. Use faster/cheaper model for simple queries
3. Cache common responses
4. Rate limit aggressively (50 req/min per user)

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-11-15 | Initial release, Claude 3.5 Sonnet |
| 1.1 | 2026-02-01 | Added circuit breaker, improved PII filtering |
| 1.2 | 2026-03-06 | Documentation update, cost tracking |

---

## Related Files

- `server/aicoach/coachRoutes.ts` — Express proxy (local development)
- `packages/shared/src/services/aiCoach.ts` — Client-side coach logic
- `packages/shared/src/config/aiPrompts.ts` — Prompt templates
- `docs/security/SECURITY_PLAYBOOK.md` — Security requirements

---

**Last updated**: 2026-03-06
**Maintained by**: AI Team
