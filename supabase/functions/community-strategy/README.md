# Community Strategy Edge Function

Handles community strategy submissions with PII sanitization and validation.

**Location**: `supabase/functions/community-strategy/`
**Endpoint**: `https://<project>.supabase.co/functions/v1/community-strategy`
**Environment**: Production only (Express proxy used in local mode)

---

## Purpose

This Edge Function:
1. Receives new strategy submissions from users
2. Sanitizes text to remove PII (account numbers, names, etc.)
3. Validates strategy for completeness
4. Approves/flags for review (spam detection)
5. Stores in database and awards XP to author
6. Returns sanitized strategy to user

**Why server-side?** Prevent users from posting personally identifiable information (PII) like "My account number is 1234567890" in public strategies.

---

## API

### POST Request

**URL**: `https://<project>.supabase.co/functions/v1/community-strategy`

**Headers**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body**:
```json
{
  "title": "Max Out Your 401(k) in 2026",
  "description": "Save $23,500 in 2026 by setting up automated contributions. I max out my 401(k) through my employer at Acme Corp...",
  "category": "tax",
  "tier": "Builder",
  "steps": [
    "Log into your benefits portal",
    "Set annual contribution to $23,500",
    "Verify deductions on first paycheck"
  ]
}
```

### Response (201 Created)

```json
{
  "ok": true,
  "data": {
    "id": "uuid",
    "title": "Max Out Your 401(k) in 2026",
    "description": "Save $23,500 in 2026 by setting up automated contributions. I max out my 401(k) through my employer...",
    "category": "tax",
    "tier": "Builder",
    "author_tier": "Builder",
    "status": "approved",
    "adoptions": 0,
    "created_at": "2026-03-06T15:30:45Z"
  }
}
```

### Error Responses

| Status | Meaning | Body |
|--------|---------|------|
| 400 | Validation failed | `{"ok": false, "error": "Title required", "details": {...}}` |
| 401 | Unauthorized | `{"ok": false, "error": "Unauthorized"}` |
| 422 | PII detected / Flagged for review | `{"ok": false, "error": "Strategy contains PII. Please remove account numbers, full names, or SSNs.", "flagged_fields": ["description"]}` |
| 500 | Database error | `{"ok": false, "error": "Internal server error"}` |

---

## Input Validation

### Required Fields

| Field | Type | Constraints |
|-------|------|-------------|
| `title` | string | 10–100 characters, no HTML |
| `description` | string | 50–2000 characters, no HTML |
| `category` | string | One of: tax, investing, side-hustle, budgeting, savings, debt, crypto |
| `tier` | string | One of: Starter, Builder, Investor, Gold, Platinum, Diamond |
| `steps` | array | 1–10 items, each 20–200 characters |

### Validation Errors

**Example**:
```json
{
  "ok": false,
  "error": "Validation failed",
  "details": {
    "title": ["Must be 10-100 characters"],
    "description": ["Must be 50-2000 characters"],
    "category": ["Must be one of: tax, investing, ..."],
    "steps": ["Must have at least 1 step"]
  }
}
```

---

## PII Sanitization

### Patterns Detected & Masked

| Pattern | Example | Masked |
|---------|---------|--------|
| SSN (XXX-XX-XXXX) | 123-45-6789 | [SSN] |
| Credit card (16 digits) | 1234567890123456 | [CARD_NUMBER] |
| Account number (6+ digits) | Account: 987654 | Account: [ACCOUNT_NUMBER] |
| Full name + SSN | John Smith 123-45-6789 | [NAME] [SSN] |
| Brokerage account | Fidelity 12AB34CD56 | Fidelity [ACCOUNT] |
| Bank routing/transit | Routing: 123456789 | [ROUTING_NUMBER] |
| Email address (if real) | john@example.com | [EMAIL] |
| Phone number | 555-123-4567 | [PHONE] |

### Example

**Input**:
```
"I use my Chase account 4567890 and my Vanguard account to save $2000/month.
My advisor John Smith (SSN 123-45-6789) helped me set this up."
```

**Output**:
```
"I use my Chase account [ACCOUNT_NUMBER] and my Vanguard account to save $2000/month.
My advisor [NAME] (SSN [SSN]) helped me set this up."
```

### Flagging Behavior

**Safe strategies** (no PII):
- Status: `approved`
- Visible in community immediately

**Suspicious strategies** (excessive redactions):
- Status: `flagged_for_review`
- Visible only to author
- Notified: Moderation team
- Auto-approved after 24 hours if no action

**Rejected strategies** (dangerous patterns):
- Status: `rejected`
- Not visible
- User notified with reason

---

## Implementation Details

### Detection Algorithm

Uses regex patterns + ML model (if available):

```typescript
const PII_PATTERNS = {
  ssn: /\d{3}-\d{2}-\d{4}/g,
  credit_card: /\d{16}/g,
  account_number: /(?:account|account\s*#|acct)[\s:]*(\d{6,})/gi,
  routing: /(?:routing|transit)[\s:]*(\d{9})/gi,
  full_name_ssn: /[A-Z][a-z]+ [A-Z][a-z]+\s+\d{3}-\d{2}-\d{4}/g,
};

function sanitizeStrategy(description: string): {
  sanitized: string;
  pii_found: string[];
} {
  let sanitized = description;
  const pii_found: string[] = [];

  for (const [type, pattern] of Object.entries(PII_PATTERNS)) {
    if (pattern.test(sanitized)) {
      pii_found.push(type);
      sanitized = sanitized.replace(pattern, `[${type.toUpperCase()}]`);
    }
  }

  return { sanitized, pii_found };
}
```

### Approval Logic

```typescript
const { sanitized, pii_found } = sanitizeStrategy(description);

if (pii_found.length === 0) {
  // No PII: auto-approve
  status = "approved";
} else if (pii_found.length <= 2) {
  // Light redactions: flag for review (manual check)
  status = "flagged_for_review";
  notify_moderators();
} else {
  // Heavy redactions: reject (too much PII)
  status = "rejected";
  notify_user("Too much sensitive information detected");
  return 422;
}
```

---

## Data Storage

### strategies table

```sql
CREATE TABLE strategies (
  id UUID PRIMARY KEY,
  household_id UUID NOT NULL,
  author_profile_id UUID NOT NULL,
  author_tier VARCHAR(20),
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  description_original TEXT,        -- Original before sanitization (for audit)
  category VARCHAR(20) NOT NULL,
  tier VARCHAR(20) NOT NULL,
  status VARCHAR(20),               -- approved | flagged_for_review | rejected
  pii_detected JSONB,               -- {"ssn": 1, "account_number": 2, ...}
  adoptions INT DEFAULT 0,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  reviewed_at TIMESTAMP,
  reviewer_id UUID,
  review_notes TEXT
);
```

---

## XP Award

On successful strategy creation:
- Author gets **100 XP** (via xp-event function)
- Triggered automatically by this function

```typescript
// After strategy created
await supabaseClient.functions.invoke('xp-event', {
  body: {
    event_type: 'strategy_shared',
    profile_id: author_profile_id,
    metadata: {
      strategy_id: strategy.id
    }
  }
});
```

---

## Rate Limiting

**Per user**:
- Max 5 new strategies per day
- Max 50 strategies per month

**Global**:
- Max 100 strategies submitted per hour (spam prevention)

If rate limit exceeded: Return 429 with retry-after header.

---

## Deployment

### Deploy via CLI

```bash
supabase functions deploy community-strategy --project-ref <project-id>
```

### Verify Deployment

```bash
curl -X POST https://<project>.supabase.co/functions/v1/community-strategy \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Strategy",
    "description": "This is a test strategy for developers.",
    "category": "budgeting",
    "tier": "Builder",
    "steps": ["Step one", "Step two"]
  }'
```

---

## Monitoring

### Logs

```bash
supabase functions logs community-strategy -f
```

### Metrics to Track

- Strategies created per day
- % flagged for review (should be < 5%)
- % rejected (should be < 2%)
- Average review time (for flagged)
- PII types detected (for improvement)

---

## Moderation Dashboard

**For moderators** (admin only):

```sql
-- View flagged strategies
SELECT * FROM strategies
WHERE status = 'flagged_for_review'
ORDER BY created_at DESC;

-- Approve a strategy
UPDATE strategies SET status = 'approved', reviewed_at = NOW()
WHERE id = '...';

-- Reject with reason
UPDATE strategies SET status = 'rejected', review_notes = '...'
WHERE id = '...';
```

---

## Testing

### Unit Tests

```bash
# Test PII sanitization
npm test -- sanitization.test.ts

# Test validation
npm test -- validation.test.ts
```

### Example Test Cases

```typescript
describe('PII Sanitization', () => {
  it('masks SSNs', () => {
    const input = 'My SSN is 123-45-6789';
    const result = sanitizeStrategy(input);
    expect(result.sanitized).toContain('[SSN]');
    expect(result.pii_found).toContain('ssn');
  });

  it('masks credit cards', () => {
    const input = 'Paid with card 1234567890123456';
    const result = sanitizeStrategy(input);
    expect(result.sanitized).toContain('[CARD_NUMBER]');
  });

  it('allows safe strategies', () => {
    const input = 'Save $500/month by cutting coffee expenses';
    const result = sanitizeStrategy(input);
    expect(result.pii_found).toHaveLength(0);
  });
});
```

---

## Troubleshooting

### Strategy flagged but looks safe
- Regex might have false positive (email, large number)
- Review in moderation dashboard and approve manually
- Report to team to improve patterns

### Too many false positives
- Check PII_PATTERNS regex (too greedy?)
- Consider ML-based detection (phase 8+)
- Whitelist common safe patterns (e.g., "$1234" for amounts)

### User can't find their strategy
- Check status: is it `approved` or `flagged_for_review`?
- If flagged: visible only to author, pending moderation
- If rejected: check review_notes for reason

---

## Privacy & GDPR

**Data retention**:
- `description_original` (before sanitization) kept for 30 days
- After 30 days: purge to minimize PII exposure
- Users can request deletion (right to be forgotten)

**Audit trail**:
- All PII detections logged with timestamp, user, patterns found
- Used for security analysis, not marketing

---

## Related Files

- `server/community/communityRoutes.ts` — Express proxy (local development)
- `packages/shared/src/utils/sanitize.ts` — Sanitization logic
- `packages/shared/src/utils/validation.ts` — Input validation
- `docs/api/API_REFERENCE.md` — Full API docs

---

**Last updated**: 2026-03-06
**Maintained by**: Security & Community Team
**Privacy reviewed**: 2026-02-15
