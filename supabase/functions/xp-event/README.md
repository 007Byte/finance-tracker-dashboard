# XP Event Edge Function

Server-authoritative XP calculation and award logic. Prevents client-side XP cheating.

**Location**: `supabase/functions/xp-event/`
**Endpoint**: `https://<project>.supabase.co/functions/v1/xp-event`
**Environment**: Production only (Express proxy used in local mode)

---

## Purpose

This Edge Function:
1. Receives XP event requests (pillar added, goal achieved, etc.)
2. Validates event eligibility server-side (prevent cheating)
3. Calculates XP award based on event type
4. Updates user XP and level in database
5. Triggers badge checks (if XP threshold reached)
6. Returns updated XP total and new level (if leveled up)

**Why server-side?** Clients could spoof events (`POST /xp-event {event: "leveled_up"}`) and grant themselves free XP.

---

## API

### POST Request

**URL**: `https://<project>.supabase.co/functions/v1/xp-event`

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body**:
```json
{
  "event_type": "pillar_added",
  "profile_id": "uuid",
  "metadata": {
    "pillar_type": "employment",
    "monthly_amount": 8000
  }
}
```

### Response (200 OK)

```json
{
  "ok": true,
  "data": {
    "xp_awarded": 100,
    "new_total_xp": 850,
    "level": 3,
    "next_level_xp": 1500,
    "level_up": false,
    "badges_earned": [
      {
        "id": "income-diversifier",
        "name": "Income Diversifier",
        "description": "Add 3 income pillars"
      }
    ]
  }
}
```

### Error Responses

| Status | Meaning | Body |
|--------|---------|------|
| 400 | Invalid event type | `{"ok": false, "error": "Unknown event_type"}` |
| 401 | Unauthorized (invalid JWT) | `{"ok": false, "error": "Unauthorized"}` |
| 403 | Event already awarded (duplicate) | `{"ok": false, "error": "Event already awarded"}` |
| 422 | Event validation failed | `{"ok": false, "error": "Pillar not found", "details": {...}}` |
| 500 | Database error | `{"ok": false, "error": "Internal server error"}` |

---

## Event Types

### pillar_added
**XP Award**: 100 XP
**Validation**: Profile owns pillar, amount > 0
**Duplicate check**: One award per pillar (prevents re-adding same pillar)
**Metadata**:
```json
{
  "event_type": "pillar_added",
  "metadata": {
    "pillar_id": "uuid",
    "pillar_type": "employment|freelance|passive|business"
  }
}
```

### goal_achieved
**XP Award**: 150 XP
**Validation**: Goal exists, deadline passed, target amount reached
**Duplicate check**: One award per goal
**Metadata**:
```json
{
  "event_type": "goal_achieved",
  "metadata": {
    "goal_id": "uuid",
    "goal_type": "savings|debt_payoff|investing"
  }
}
```

### tax_action_completed
**XP Award**: 75 XP
**Validation**: Tax vehicle exists, contribution > 0
**Duplicate check**: One per tax year (e.g., max_401k_contribution in 2026)
**Metadata**:
```json
{
  "event_type": "tax_action_completed",
  "metadata": {
    "tax_vehicle_id": "uuid",
    "action_type": "max_401k|max_ira|roth_conversion",
    "year": 2026
  }
}
```

### crypto_wallet_added
**XP Award**: 50 XP
**Validation**: Wallet address is valid, not already tracked
**Duplicate check**: One award per wallet address
**Metadata**:
```json
{
  "event_type": "crypto_wallet_added",
  "metadata": {
    "wallet_id": "uuid",
    "blockchain": "ethereum|bitcoin|solana"
  }
}
```

### strategy_shared
**XP Award**: 100 XP
**Validation**: Strategy belongs to user, strategy is approved
**Duplicate check**: One award per strategy
**Metadata**:
```json
{
  "event_type": "strategy_shared",
  "metadata": {
    "strategy_id": "uuid"
  }
}
```

### strategy_adopted_by_others
**XP Award**: 25 XP per adoption
**Validation**: Strategy belongs to user, other user must be different
**Duplicate check**: One award per adopter
**Metadata**:
```json
{
  "event_type": "strategy_adopted_by_others",
  "metadata": {
    "strategy_id": "uuid",
    "adopter_id": "uuid"
  }
}
```

### daily_checkin
**XP Award**: 10 XP (×2 after 7 days, ×3 after 30 days)
**Validation**: User hasn't checked in today
**Duplicate check**: Maximum one per calendar day
**Metadata**:
```json
{
  "event_type": "daily_checkin",
  "metadata": {
    "streak_days": 15
  }
}
```

---

## Implementation Details

### XP Award Calculation

```typescript
function calculateXPAward(event_type: string): number {
  const awards: Record<string, number> = {
    pillar_added: 100,
    goal_achieved: 150,
    tax_action_completed: 75,
    crypto_wallet_added: 50,
    strategy_shared: 100,
    strategy_adopted_by_others: 25,
    daily_checkin: 10,
  };
  return awards[event_type] ?? 0;
}
```

### Level Calculation

XP thresholds (cumulative):
```
Level 1 (Starter):       0 – 499 XP
Level 2 (Builder):       500 – 1,499 XP
Level 3 (Climber):       1,500 – 3,499 XP
Level 4 (Investor):      3,500 – 7,499 XP
Level 5 (Wealth Creator): 7,500 – 14,999 XP
Level 6 (Elite):         15,000 – 29,999 XP
Level 7 (Diamond):       30,000+ XP
```

### Duplicate Detection

**Problem**: Client retries on network error, double-awards XP.

**Solution**: Idempotent event key:
```
event_key = profile_id + event_type + metadata.entity_id + year

Example: "uuid-1 + pillar_added + pillar-uuid-2 + 2026"
```

Before awarding XP:
```sql
SELECT COUNT(*) FROM xp_events
WHERE profile_id = $1
  AND event_key = $2;

-- If count > 0: return 403 "Event already awarded"
-- Otherwise: insert and award XP
```

---

## Deployment

### Deploy via CLI

```bash
supabase functions deploy xp-event --project-ref <project-id>
```

### Verify Deployment

```bash
# Test the function
curl -X POST https://<project>.supabase.co/functions/v1/xp-event \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "pillar_added",
    "profile_id": "uuid-123",
    "metadata": {"pillar_id": "uuid-456", "pillar_type": "employment"}
  }'
```

---

## Database Tables

**xp_events** (audit log):
```
id (uuid)
profile_id (uuid, FK)
event_type (varchar)
event_key (varchar, unique with profile_id)
metadata (jsonb)
xp_awarded (integer)
created_at (timestamp)
```

**profiles** (updated on each XP award):
```
id (uuid)
xp (integer)
level (integer)
wealth_coins (integer = xp / 10)
updated_at (timestamp)
```

---

## Rate Limiting

**No per-event rate limit** (trust the client to not spam).
**However**, some events have natural limits:
- `daily_checkin`: max 1 per calendar day
- `strategy_adopted`: max 1 per new user adoption
- `goal_achieved`: max 1 per goal (achieved once)

---

## Monitoring

### Logs

```bash
supabase functions logs xp-event -f
```

### Metrics

Track in Sentry:
- Event acceptance rate (should be > 95%)
- Average XP per event
- Duplicate event attempts (should be rare)
- Level-up frequency

---

## Testing

### Unit Tests

```bash
# Test XP calculation
npm test -- xpEngine.test.ts

# Test level calculation
npm test -- levelCalculation.test.ts
```

### Integration Tests

```bash
# Test via API
POST /xp-event {event_type: "pillar_added", ...}

# Verify:
# 1. XP awarded
# 2. Level updated if threshold crossed
# 3. Duplicate request returns 403
# 4. Badge earned if applicable
```

---

## Troubleshooting

### "Event already awarded"
- Normal — event was already processed
- Client can retry (idempotent)
- Return cached result to user

### Duplicate awards appearing
- Likely clock skew between clients
- Check event_key uniqueness constraint
- Verify database timestamps are correct

### Level up not triggered
- Check `levelCalculation` function
- Verify XP thresholds in `xpConstants.ts`
- Check `profiles.xp` field updated correctly

---

## Related Files

- `server/gamification/xpRoutes.ts` — Express proxy (local development)
- `packages/shared/src/config/xpConstants.ts` — XP awards, level thresholds
- `packages/shared/src/utils/xpEngine.ts` — XP calculation logic
- `docs/api/API_REFERENCE.md` — Full API docs

---

**Last updated**: 2026-03-06
**Maintained by**: Gamification Team
