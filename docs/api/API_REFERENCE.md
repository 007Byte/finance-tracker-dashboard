# WealthUp API Reference

Complete documentation of all WealthUp REST API endpoints.

**Base URL**: `http://localhost:3001` (development) or `https://api.wealthup.com` (production)

**Authentication**: Bearer token in `Authorization` header
```
Authorization: Bearer <JWT_TOKEN>
```

All endpoints return JSON in this format:
```json
{
  "ok": true,
  "data": { /* response data */ },
  "error": null
}
```

**Error responses:**
```json
{
  "ok": false,
  "error": "Error message",
  "details": { /* optional validation details */ }
}
```

---

## Health Check

### GET /api/health

No authentication required. Returns server and database status.

**Response:**
```json
{
  "ok": true,
  "data": {
    "status": "healthy",
    "db": "connected",
    "timestamp": "2026-03-06T15:30:45.123Z"
  }
}
```

**Status codes:**
- `200` — Server and database healthy
- `503` — Database unavailable

---

## Authentication Routes

**Base path**: `/api/auth`

All routes except `GET /api/auth/status` require authentication.

### POST /api/auth/setup
**Description**: First-run setup. Creates household and admin profile.
**Auth**: None required (first-run only)
**Rate limit**: 5 attempts per 15 minutes

**Request body:**
```json
{
  "household_name": "Smith Family",
  "profile_name": "John",
  "profile_type": "Single",
  "pin": "1234"
}
```

**Response (201):**
```json
{
  "ok": true,
  "data": {
    "household_id": "uuid",
    "profile_id": "uuid",
    "token": "eyJhbGc..."
  }
}
```

### POST /api/auth/login
**Description**: Authenticate with PIN, returns JWT token.
**Auth**: None required
**Rate limit**: 10 attempts per 15 minutes (plus L-2 lockout after 5 failures)

**Request body:**
```json
{
  "pin": "1234"
}
```

**Response (200):**
```json
{
  "ok": true,
  "data": {
    "token": "eyJhbGc...",
    "expires_in": 1800
  }
}
```

**Error responses:**
- `400` — Invalid PIN format
- `403` — Incorrect PIN
- `429` — Account locked (too many failed attempts)

### POST /api/auth/logout
**Description**: Client-side token invalidation (stateless — JWT-based).
**Auth**: Required
**Request body**: Empty

**Response (200):**
```json
{
  "ok": true,
  "data": { "message": "Logout successful" }
}
```

### GET /api/auth/status
**Description**: Check if household exists (first-run detection).
**Auth**: None required

**Response (200):**
```json
{
  "ok": true,
  "data": {
    "household_exists": true,
    "needs_setup": false
  }
}
```

---

## Profile Routes

**Base path**: `/api/profiles`
**Auth**: Required on all routes

### GET /api/profiles
**Description**: List all profiles in authenticated household.

**Query params:**
- `household_id` (optional): Override household (admin only)

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "household_id": "uuid",
      "name": "John",
      "type": "Single",
      "avatar_tier": "starter",
      "xp": 150,
      "level": 1,
      "wealth_score": 425,
      "created_at": "2026-03-06T...",
      "updated_at": "2026-03-06T..."
    }
  ]
}
```

### POST /api/profiles
**Description**: Create a new profile in household.

**Request body:**
```json
{
  "name": "Jane",
  "type": "Single",
  "parent_id": "uuid" /* optional, for junior profiles */
}
```

**Response (201):**
```json
{
  "ok": true,
  "data": { "id": "uuid", "name": "Jane", "type": "Single" }
}
```

### PATCH /api/profiles/:id
**Description**: Update a profile (name, avatar, settings).

**Request body:**
```json
{
  "name": "Jonathan",
  "avatar_tier": "builder"
}
```

**Response (200):**
```json
{
  "ok": true,
  "data": { "id": "uuid", "name": "Jonathan" }
}
```

### DELETE /api/profiles/:id
**Description**: Delete a profile (cascades to pillars, goals, etc.).
**Auth**: Requires household admin

**Response (200):**
```json
{
  "ok": true,
  "data": { "message": "Profile deleted" }
}
```

---

## Pillar Routes (Income Streams)

**Base path**: `/api/pillars`
**Auth**: Required on all routes
**Description**: Income pillar CRUD (employment, side business, passive income, etc.)

### GET /api/pillars
**Description**: List income pillars for a profile.

**Query params:**
- `profile_id` (optional): Filter by profile (defaults to authenticated profile)

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "profile_id": "uuid",
      "type": "employment",
      "name": "Software Engineer @ TechCorp",
      "monthly_amount": 8000,
      "is_passive": false,
      "created_at": "2026-03-06T...",
      "xp_awarded": true
    }
  ]
}
```

### POST /api/pillars
**Description**: Create an income pillar.

**Request body:**
```json
{
  "name": "Freelance Consulting",
  "type": "freelance",
  "monthly_amount": 2500,
  "is_passive": false,
  "profile_id": "uuid" /* optional, defaults to authenticated profile */
}
```

**Response (201):**
```json
{
  "ok": true,
  "data": {
    "id": "uuid",
    "name": "Freelance Consulting",
    "monthly_amount": 2500
  }
}
```

### PATCH /api/pillars/:id
**Description**: Update pillar amount or name.

**Request body:**
```json
{
  "monthly_amount": 3000,
  "name": "Freelance Consulting (Expanded)"
}
```

**Response (200):**
```json
{
  "ok": true,
  "data": { "id": "uuid", "monthly_amount": 3000 }
}
```

### DELETE /api/pillars/:id
**Description**: Delete a pillar.

**Response (200):**
```json
{
  "ok": true,
  "data": { "message": "Pillar deleted" }
}
```

---

## Wealth Score Routes

**Base path**: `/api/wealth-score`
**Auth**: Required on all routes

### GET /api/wealth-score
**Description**: Calculate and retrieve wealth score for a profile.

**Query params:**
- `profile_id` (optional): Defaults to authenticated profile

**Response (200):**
```json
{
  "ok": true,
  "data": {
    "profile_id": "uuid",
    "score": 425,
    "tier": "Silver",
    "rank_percentile": 65,
    "breakdown": {
      "income_diversification": 200,
      "savings_rate": 180,
      "emergency_fund": 0,
      "debt_to_income": 0,
      "investment_activity": 45,
      "tax_efficiency": 0
    },
    "pillars": {
      "employment": 1,
      "freelance": 1,
      "passive": 0
    },
    "updated_at": "2026-03-06T..."
  }
}
```

### GET /api/wealth-score/history
**Description**: Historical wealth score data (last 12 months).

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "date": "2026-02-06",
      "score": 420
    },
    {
      "date": "2026-03-06",
      "score": 425
    }
  ]
}
```

---

## Tax Routes

**Base path**: `/api/tax-vehicles`
**Auth**: Required on all routes

### GET /api/tax-vehicles
**Description**: List all tax vehicles for a household.

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "household_id": "uuid",
      "type": "401k",
      "name": "Employer 401(k)",
      "balance": 150000,
      "contribution_limit": 23500,
      "contributed_ytd": 12000,
      "match_percent": 5,
      "created_at": "2026-03-06T..."
    }
  ]
}
```

### POST /api/tax-vehicles
**Description**: Create a new tax vehicle.

**Request body:**
```json
{
  "type": "roth_ira",
  "name": "Personal Roth IRA",
  "balance": 25000
}
```

**Response (201):**
```json
{
  "ok": true,
  "data": { "id": "uuid", "type": "roth_ira", "name": "Personal Roth IRA" }
}
```

### PATCH /api/tax-vehicles/:id
**Description**: Update balance or contribution info.

**Request body:**
```json
{
  "balance": 27000,
  "contributed_ytd": 15000
}
```

**Response (200):**
```json
{
  "ok": true,
  "data": { "id": "uuid", "balance": 27000 }
}
```

---

## Crypto Routes

**Base path**: `/api/crypto-wallets`
**Auth**: Required on all routes

### GET /api/crypto-wallets
**Description**: List tracked cryptocurrency wallets.

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "profile_id": "uuid",
      "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f...",
      "blockchain": "ethereum",
      "alias": "My MetaMask",
      "created_at": "2026-03-06T..."
    }
  ]
}
```

### POST /api/crypto-wallets
**Description**: Add a crypto wallet (read-only, address only).

**Request body:**
```json
{
  "address": "0x742d35Cc...",
  "blockchain": "ethereum",
  "alias": "My MetaMask"
}
```

**Response (201):**
```json
{
  "ok": true,
  "data": { "id": "uuid", "alias": "My MetaMask" }
}
```

### DELETE /api/crypto-wallets/:id
**Description**: Remove a wallet from tracking.

**Response (200):**
```json
{
  "ok": true,
  "data": { "message": "Wallet removed" }
}
```

---

## Gamification Routes

**Base path**: `/api/xp-events`, `/api/badges`, `/api/gamification`
**Auth**: Required on all routes

### GET /api/gamification/summary
**Description**: XP, level, badges for a profile.

**Response (200):**
```json
{
  "ok": true,
  "data": {
    "profile_id": "uuid",
    "xp": 850,
    "level": 3,
    "next_level_xp": 1500,
    "wealth_coins": 85,
    "badges": [
      {
        "id": "first-pillar",
        "name": "Income Diversifier",
        "earned_at": "2026-03-06T..."
      }
    ]
  }
}
```

### POST /api/xp-events
**Description**: Record an XP-awarding event (server-authoritative via Supabase Edge Function in cloud).

**Request body:**
```json
{
  "event_type": "pillar_added",
  "metadata": { "pillar_type": "employment" }
}
```

**Response (201):**
```json
{
  "ok": true,
  "data": {
    "xp_awarded": 100,
    "new_total_xp": 950,
    "level_up": false
  }
}
```

### GET /api/badges
**Description**: List all available badges.

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "id": "first-pillar",
      "name": "Income Diversifier",
      "description": "Add your first income pillar",
      "icon_url": "https://..."
    }
  ]
}
```

---

## Community Routes

**Base path**: `/api/community`
**Auth**: Required on all routes

### GET /api/community/strategies
**Description**: List community strategies (filtered by tier, category, search).

**Query params:**
- `tier` (optional): "Starter", "Builder", "Investor", etc.
- `category` (optional): "tax", "investing", "side-hustle", etc.
- `search` (optional): Search text
- `limit` (optional): Default 20

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "title": "Max Out Your 401(k)",
      "description": "Save $23,500 in 2024",
      "category": "tax",
      "tier": "Builder",
      "adoptions": 234,
      "author_tier": "Platinum",
      "created_at": "2026-02-01T..."
    }
  ]
}
```

### POST /api/community/strategies
**Description**: Create a new strategy (PII sanitization applied server-side).

**Request body:**
```json
{
  "title": "Tax Loss Harvesting Guide",
  "description": "How I save $5K/year...",
  "category": "tax",
  "tier": "Investor"
}
```

**Response (201):**
```json
{
  "ok": true,
  "data": { "id": "uuid", "title": "Tax Loss Harvesting Guide" }
}
```

### POST /api/community/strategies/:id/adopt
**Description**: Mark a strategy as adopted by user.

**Response (200):**
```json
{
  "ok": true,
  "data": { "id": "uuid", "adopted": true }
}
```

### GET /api/community/challenges
**Description**: List active challenges.

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "title": "7-Day No-Spend Challenge",
      "description": "Track every purchase for 7 days",
      "xp_reward": 150,
      "difficulty": "easy",
      "participants": 1234
    }
  ]
}
```

---

## Investment Routes

**Base path**: `/api/investments`
**Auth**: Required on all routes

### GET /api/investments/top
**Description**: Top-10 investments for a wealth tier.

**Query params:**
- `tier` (optional): "Starter", "Builder", "Investor", etc. (defaults to user's tier)

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "symbol": "VOO",
      "name": "Vanguard S&P 500 ETF",
      "category": "index-fund",
      "expense_ratio": 0.03,
      "match_score": 95,
      "reason": "Low cost, broad diversification, perfect for builders"
    }
  ]
}
```

### POST /api/investments/tracked
**Description**: Add/track an investment in the user's portfolio.

**Request body:**
```json
{
  "symbol": "VOO",
  "quantity": 10,
  "cost_per_share": 450
}
```

**Response (201):**
```json
{
  "ok": true,
  "data": { "id": "uuid", "symbol": "VOO", "quantity": 10 }
}
```

---

## AI Coach Routes

**Base path**: `/api/coach`
**Auth**: Required on all routes
**Rate limit**: 50 requests per minute per user

### POST /api/coach/message
**Description**: Send a message to the AI Wealth Coach.

**Request body:**
```json
{
  "message": "What's a good savings rate for my income level?",
  "context": "profile_id"
}
```

**Response (200):**
```json
{
  "ok": true,
  "data": {
    "reply": "For your income tier ($75-100K), aim for 20-30%...",
    "sources": ["wealth_score", "income_pillars"],
    "follow_up_questions": [
      "How much are you currently saving?"
    ]
  }
}
```

### POST /api/coach/quick-tips
**Description**: Get 3 quick personalized tips.

**Response (200):**
```json
{
  "ok": true,
  "data": [
    {
      "tip": "You could save $200/month by increasing your 401(k) contribution",
      "category": "tax",
      "impact": "medium"
    }
  ]
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK — Request succeeded |
| 201 | Created — Resource created |
| 204 | No Content — Request succeeded, no response body |
| 400 | Bad Request — Validation or parse error |
| 401 | Unauthorized — Missing or invalid JWT |
| 403 | Forbidden — User doesn't have access (RLS blocked) |
| 404 | Not Found — Resource doesn't exist |
| 429 | Too Many Requests — Rate limit exceeded |
| 500 | Internal Server Error — Bug on backend |
| 503 | Service Unavailable — Database down |

---

## Rate Limiting

All requests are rate-limited:

| Route | Limit | Window |
|-------|-------|--------|
| General | 100 req/min | Per IP |
| Auth (login, setup) | 10 req / 15 min | Per IP |
| Coach | 50 req/min | Per user |

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1678123456
```

---

## Examples

### Example: Full Auth Flow (Local Mode)

```bash
# 1. Check if setup needed
curl http://localhost:3001/api/auth/status

# 2. First-run setup
curl -X POST http://localhost:3001/api/auth/setup \
  -H "Content-Type: application/json" \
  -d '{
    "household_name": "Smith Family",
    "profile_name": "John",
    "profile_type": "Single",
    "pin": "1234"
  }'

# Returns: { "ok": true, "data": { "token": "eyJhbGc..." } }

# 3. Save token, use for subsequent requests
export TOKEN="eyJhbGc..."

# 4. Get wealth score
curl http://localhost:3001/api/wealth-score \
  -H "Authorization: Bearer $TOKEN"

# 5. Add income pillar
curl -X POST http://localhost:3001/api/pillars \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Software Engineer",
    "type": "employment",
    "monthly_amount": 8000,
    "is_passive": false
  }'

# 6. Get updated wealth score
curl http://localhost:3001/api/wealth-score \
  -H "Authorization: Bearer $TOKEN"
```

---

**Last updated**: 2026-03-06
**API Version**: 1.0
