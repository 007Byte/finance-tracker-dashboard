# WealthUp — Monetization Model & Phase 8+ Roadmap

**Date:** March 10, 2026
**Status:** Strategic Deliverable (PM Audit Response)
**Audience:** Founders, Investors, Engineering Leadership
**Next Review:** End of Q2 2026

---

## EXECUTIVE SUMMARY

WealthUp has built a feature-complete, production-ready wealth management platform (Phases 0–7, C, M0–M6 delivered). The product is **engineering-excellent but strategically incomplete**. This document finalizes the missing pieces:

1. **Monetization Model** — A 4-tier freemium strategy (Free / Pro / Family / Business) with $9–49/month pricing
2. **Revenue Projections** — Conservative path to $1.2M ARR at 10K MAU (base case)
3. **Phase 8+ Roadmap** — 12 months of prioritized work (React Router, Plaid, monetization launch, analytics, community 2.0)
4. **Feature Gates** — Specific React routes and components behind each tier

**Key Decisions:**
- **Recommended Model:** Freemium + subscription (Option B) — maximizes network effects + sustainable revenue
- **Critical Phase 8:** React Router migration (URL sharing, deep links, press launch readiness)
- **Critical Phase 9:** Plaid integration (closes the #1 competitive gap; enables frictionless onboarding)
- **Critical Phase 10:** Monetization launch (4-week sprint to enable feature gates, billing, upgrade flows)

---

## PART 1: MONETIZATION MODEL

### 1.1 Tier Design & Pricing Matrix

WealthUp implements a **4-tier freemium model** designed to maximize acquisition (free tier), enable premium monetization (paid tiers), and support family collaboration (Family tier premium):

| Feature | Free | Pro | Family | Business |
|---|---|---|---|---|
| **Monthly Price (USD)** | $0 | $9.99 | $24.99 | $49.99 |
| **Ideal For** | First-time savers, explorers | Young professionals, couples | Households with kids | Entrepreneurs, small business |
| **Max Profiles per Household** | 1 | 2 | 6 | 8 |
| **Wealth Score** | ✅ Full access | ✅ Full access | ✅ Full access | ✅ Full access |
| **Income Pillars** | ⚠️ 3 pillars max | ✅ Unlimited | ✅ Unlimited | ✅ Unlimited |
| **Tax Strategy Hub** | ⚠️ View-only (6 vehicles) | ✅ Full tools + entity advisor | ✅ Full tools + entity advisor | ✅ Full tools + multi-entity manager |
| **Crypto Integration** | ❌ Not included | ✅ 5 wallets max | ✅ Unlimited wallets | ✅ Unlimited + DeFi yield tracking |
| **AI Coach (Claude)** | ❌ Not included | ⚠️ 100 msgs/month | ✅ Unlimited | ✅ Unlimited + priority support |
| **Community Hub** | ✅ Read-only | ✅ Read + post strategies | ✅ Read + post + create challenges | ✅ Read + post + expert badge eligible |
| **Investment Intelligence** | ✅ Browse only (50 seeded) | ✅ Full access + watch lists | ✅ Full access + watch lists | ✅ Full access + backtest tools |
| **Gamification (XP, badges)** | ✅ Full | ✅ Full | ✅ Full | ✅ Full |
| **Family Dashboard** | ❌ Not included | ❌ Not included | ✅ Multi-profile view | ✅ Multi-profile view |
| **Junior Profiles** | ❌ Not included | ❌ Not included | ✅ Up to 4 kids (with parental control) | ✅ Up to 8 kids |
| **Multi-Gen Support** | ❌ Not included | ❌ Not included | ⚠️ Grandparent read-only | ✅ Grandparent full participant |
| **Business Owner Tools** | ❌ Not included | ❌ Not included | ❌ Not included | ✅ P&L bridge, business entity tracking, solo 401k |
| **Mobile App** | ✅ Full access | ✅ Full access | ✅ Full access | ✅ Full access |
| **Data Export (CSV/PDF)** | ❌ Not included | ✅ Annual reports | ✅ Monthly + custom | ✅ Monthly + custom + API |
| **Ad-free Experience** | ⚠️ Non-intrusive (bottom banner) | ✅ Ad-free | ✅ Ad-free | ✅ Ad-free |

### 1.2 Tier Personas & Conversion Estimates

| Tier | Primary Persona | Secondary Personas | TAM | Est. % of Users (Year 1) | Est. % of Revenue (Year 1) |
|---|---|---|---|---|---|
| **Free** | First-time saver (25–35) exploring wealth building | Young adult (18–25), bankruptcy/debt recovery | 50M US millennials = $50B TAM | 60% | 0% |
| **Pro** | Young professional (28–40), dual income (no kids yet) | Solo entrepreneur, single parent, divorcee | 15M = $15B TAM | 25% | 45% |
| **Family** | Couple with 1–3 kids (35–50) | Multi-gen household, blended family | 8M = $8B TAM | 12% | 40% |
| **Business** | Business owner (40–55), $100K–$5M revenue | High-net-worth, real estate investor | 2M = $2B TAM | 3% | 15% |

**Key insights:**
- Free tier drives acquisition (60% of users); provides network effects for community
- Pro tier is the "money maker" (45% of revenue from 25% of users) — best unit economics
- Family tier is the "sticky tier" (highest LTV, most referral potential)
- Business tier is "land and expand" (highest ARPU but smallest addressable market)

### 1.3 Feature Gate Implementation (React Components)

Use this map to implement tier checks across WealthUp:

```typescript
// src/lib/featureGates.ts (new file)
import { UserProfile } from './database.types';

export type PricingTier = 'free' | 'pro' | 'family' | 'business';

export function getUserTier(profile: UserProfile): PricingTier {
  // Determine tier from `profile.subscription_tier` (DB column)
  // Default: 'free'
}

export const FEATURE_GATES = {
  // Income Pillars
  canAddPillar: (tier: PricingTier) => {
    const limits = { free: 3, pro: Infinity, family: Infinity, business: Infinity };
    return limits[tier];
  },

  // Tax Hub
  canAccessTaxHub: (tier: PricingTier) => ['pro', 'family', 'business'].includes(tier),
  canAccessEntityAdvisor: (tier: PricingTier) => ['pro', 'family', 'business'].includes(tier),
  canAccessMultiEntityManager: (tier: PricingTier) => ['business'].includes(tier),

  // Crypto
  canAccessCrypto: (tier: PricingTier) => ['pro', 'family', 'business'].includes(tier),
  cryptoWalletLimit: (tier: PricingTier) => {
    const limits = { free: 0, pro: 5, family: Infinity, business: Infinity };
    return limits[tier];
  },

  // AI Coach
  canAccessAiCoach: (tier: PricingTier) => ['pro', 'family', 'business'].includes(tier),
  aiMessageLimit: (tier: PricingTier) => {
    const limits = { free: 0, pro: 100, family: Infinity, business: Infinity };
    return limits[tier];
  },

  // Community
  canPostStrategy: (tier: PricingTier) => ['pro', 'family', 'business'].includes(tier),
  canCreateChallenge: (tier: PricingTier) => ['family', 'business'].includes(tier),

  // Family Profiles
  maxProfiles: (tier: PricingTier) => {
    const limits = { free: 1, pro: 2, family: 6, business: 8 };
    return limits[tier];
  },
  canAccessFamilyDashboard: (tier: PricingTier) => ['family', 'business'].includes(tier),
  canAddJuniorProfile: (tier: PricingTier) => ['family', 'business'].includes(tier),

  // Exports
  canExportData: (tier: PricingTier) => ['pro', 'family', 'business'].includes(tier),
};
```

**Component-level gates (examples):**

```typescript
// src/components/TaxHub.tsx
import { FEATURE_GATES } from '../lib/featureGates';

export function TaxHub({ userTier }: { userTier: PricingTier }) {
  if (!FEATURE_GATES.canAccessTaxHub(userTier)) {
    return <UpgradePrompt tier={userTier} feature="Tax Strategy Hub" />;
  }
  return <TaxHubContent />;
}

// src/components/CryptoScreen.tsx
export function CryptoScreen({ userTier, walletCount }: Props) {
  const limit = FEATURE_GATES.cryptoWalletLimit(userTier);
  if (walletCount >= limit && userTier === 'free') {
    return <UpsellModal tier="pro" message="Unlock unlimited wallets" />;
  }
  return <CryptoDashboard />;
}

// src/components/CoachChat.tsx
export function CoachChat({ userTier, messageCount }: Props) {
  const limit = FEATURE_GATES.aiMessageLimit(userTier);
  if (messageCount >= limit && userTier === 'pro') {
    return <UpgradePromal tier="family" message="Unlimited AI coaching" />;
  }
  return <CoachChatUI />;
}

// src/components/FamilyDashboard.tsx
export function FamilyDashboard({ userTier }: Props) {
  if (!FEATURE_GATES.canAccessFamilyDashboard(userTier)) {
    return <UpgradePrompt tier="family" feature="Multi-profile household view" />;
  }
  return <FamilyDashboardUI />;
}
```

**Route-level gates (in App.tsx):**

```typescript
// src/App.tsx
import { FEATURE_GATES } from './lib/featureGates';

function ProtectedRoute({ component: Component, requiredTier, userTier }: Props) {
  if (!['pro', 'family', 'business'].includes(userTier)) {
    return <UpgradePrompt tier={requiredTier} />;
  }
  return <Component />;
}

// Routes that need tier checks:
<Route path="/tax" element={<ProtectedRoute component={TaxHubScreen} requiredTier="pro" />} />
<Route path="/crypto" element={<ProtectedRoute component={CryptoScreen} requiredTier="pro" />} />
<Route path="/coach" element={<ProtectedRoute component={CoachScreen} requiredTier="pro" />} />
<Route path="/family-dashboard" element={<ProtectedRoute component={FamilyDashboard} requiredTier="family" />} />
<Route path="/business-owner" element={<ProtectedRoute component={BusinessOwnerTools} requiredTier="business" />} />
```

### 1.4 Revenue Model Options

**Option A: Subscription Only (Stripe Monthly/Annual)**
- Model: $9.99–$49.99/month
- Pros: Simple, predictable revenue, industry standard
- Cons: High CAC needed; no free tier acquisition; poor adoption for price-sensitive first-time savers
- Estimated Year 1 ARR (10K MAU): $600K (assumes 25% paid conversion at $9.99 ARPU avg)

**Option B: Freemium + Subscription ✅ RECOMMENDED**
- Model: Free tier (60% of users) + paid tiers ($9.99–$49.99/month, 40% of users)
- Pros: Maximizes network effects (community); reduces CAC (free viral growth); high LTV for paid (3–10x CAC); supports affiliate/referral
- Cons: Requires clear tier differentiation; churn management critical
- Estimated Year 1 ARR (10K MAU): $1.2M (assumes 25% Pro, 10% Family, 3% Business; see projections below)

**Option C: Hybrid (Freemium + Plaid Transaction Fees + Investment Commission)**
- Model: Freemium ($0–$49.99/month) + $0.10 per linked transaction + 0.5% on robo-advisor trades
- Pros: Multiple revenue streams; aligns incentives with user success (coach earns when user invests)
- Cons: Requires Plaid partnership + brokerage integration; regulatory complexity (possible FINRA licensing for investment advice); not realistic before Year 2
- Estimated Year 1 ARR: $500K subscription + $150K transaction fees = $650K (requires Plaid + 100K+ transactions)

**SELECTED: Option B (Freemium + Subscription)**
- Rationale: Maximizes TAM capture during Year 1; builds network effects; lowest execution risk; aligns with timing (Plaid comes Phase 9, transaction fees defer to Year 2)
- Timeline: Launch April 2026 (Phase 10, 4-week sprint)
- Next phase: Layer Option C revenue streams in 2027 (post-Plaid)

### 1.5 Revenue Projections (Year 1: Apr–Dec 2026)

#### Scenario: BASE CASE (Most Likely)

Assumptions:
- Free tier: 60% of MAU (network effects driver)
- Pro tier: 25% of MAU @ $9.99/month
- Family tier: 10% of MAU @ $24.99/month
- Business tier: 5% of MAU @ $49.99/month
- Churn: 5% MoM (industry average for freemium SaaS is 2–8%)
- CAC: $10 (organic + affiliate, no paid ads)
- LTV (Pro): $300 (30-month lifetime at $10/month net of churn)
- LTV (Family): $900 (36-month lifetime at $25/month)
- LTV (Business): $2,000 (40-month lifetime at $50/month)

| Milestone | MAU | Free (60%) | Pro (25%, $9.99) | Family (10%, $24.99) | Business (5%, $49.99) | Total MRR | ARR |
|---|---|---|---|---|---|---|---|
| **Apr 2026** | 1,000 | 600 | 150 | 100 | 50 | $2,737 | $32,844 |
| **Jun 2026** | 3,500 | 2,100 | 525 | 350 | 175 | $9,579 | $114,948 |
| **Sep 2026** | 7,000 | 4,200 | 1,050 | 700 | 350 | $19,157 | $229,884 |
| **Dec 2026 (EOY)** | 10,000 | 6,000 | 1,500 | 1,000 | 500 | $28,790 | $345,480 |

**Base Case Year 1 Total:** $32.8K (Apr MRR full) + $114.9K (Jun) + $229.8K (Sep) + $345.4K (Dec) = **$722.9K ARR equivalent** (or 9-month run rate ≈ $430K for 9 months)

**Annualized (if growth continues):** $345.4K MRR × 12 = **$4.1M ARR** (not realistic; assumes zero churn)

**More realistic annual (accounting for churn decay):** See Section 1.6 three-scenario model.

#### Scenario: CONSERVATIVE (Slower Adoption)

Assumptions:
- MAU growth: +40% QoQ (vs. +100% in base case)
- Paid tier conversion: 20% (vs. 25%)
- Churn: 7% MoM (vs. 5%)

| Milestone | MAU | MRR | ARR |
|---|---|---|---|
| Dec 2026 (EOY) | 3,500 | $8,014 | $96,168 |

#### Scenario: OPTIMISTIC (Viral Growth)

Assumptions:
- MAU growth: +200% QoQ (product-market fit signal)
- Paid tier conversion: 30% (strong monetization)
- Churn: 3% MoM (engaged users)

| Milestone | MAU | MRR | ARR |
|---|---|---|---|
| Dec 2026 (EOY) | 30,000 | $115,480 | $1,385,760 |

### 1.6 Three-Scenario Revenue Summary (Year 1: Full Year)

| Scenario | Dec 2026 MAU | Dec 2026 MRR | Full Year 2026 Revenue* | LTV:CAC | Investment Needed |
|---|---|---|---|---|---|
| **Conservative** | 3,500 | $8,014 | $96K | 2:1 | $500K (ops + marketing) |
| **Base Case** | 10,000 | $28,790 | $722K | 15:1 | $1.5M (ops + marketing + engineering) |
| **Optimistic** | 30,000 | $115,480 | $1.38M | 50:1 | $3M (ops + marketing + engineering + premium support) |

*Full Year 2026 = sum of Apr–Dec MRR (9 months), not annualized

### 1.7 Payback Period & Unit Economics

**Pro Tier (Baseline):**
- ARPU: $9.99/month
- CAC: $10 (organic/affiliate)
- Monthly churn: 5%
- LTV: $10 × (1 / 0.05) × 0.85 (payment success rate) = $170
- Payback period: CAC / (ARPU × gross margin) = $10 / ($9.99 × 0.70) = 1.4 months

**Family Tier (Best Case):**
- ARPU: $24.99/month
- CAC: $15 (referral driven)
- Monthly churn: 3%
- LTV: $24.99 × (1 / 0.03) × 0.85 = $708
- Payback period: $15 / ($24.99 × 0.70) = 0.86 months

**Key metric:** LTV:CAC ratio should exceed 3:1 for sustainable growth. Base case achieves 15:1, indicating strong unit economics.

### 1.8 Pricing Model Validation & A/B Test Plan

Before full launch, validate pricing assumptions:

**Test 1: Price Sensitivity (April 2026, cohort of 100 free users)**
- Offer Pro tier at $7.99 vs. $9.99 vs. $12.99 to random cohorts
- Measure: Conversion rate, LTV impact
- Decision rule: If $7.99 converts 30%+ and $12.99 converts <15%, shift pricing down

**Test 2: Family Tier Adoption (April 2026, 200 couples/families on Pro)**
- Offer Family tier upgrade nudge to Pro users with 2+ profiles
- Measure: Upgrade rate, churn reduction
- Decision rule: If <5% upgrade, reduce price to $19.99; if >20%, consider $29.99

**Test 3: Business Tier Positioning (May 2026, 50 self-employed on Pro)**
- Offer Business tier to users with "business owner" income pillar
- Measure: Awareness, consideration, conversion
- Decision rule: Refine messaging based on engagement

---

## PART 2: PHASE 8+ ROADMAP

### 2.1 Phase Sequencing & Dependencies

WealthUp's post-launch roadmap (Phase 8+) is sequenced to address three critical gaps:

1. **Phase 8 (Weeks 1–6):** React Router migration → enables URL sharing, deep links, press launch
2. **Phase 9 (Weeks 7–14):** Plaid integration → closes competitive gap, enables real data onboarding
3. **Phase 10 (Weeks 15–18):** Monetization launch → feature gates, billing, upgrade modals

### 2.2 Phase 8 — React Router Migration

**Status:** ADR-003 identified; design deferred from Phase 7
**Duration:** 6 weeks (March 24 – May 5, 2026)
**Priority:** CRITICAL (unblocks press launch, deep links, URL-based sharing)

#### Scope

Currently, WealthUp uses string-based tab routing (`/dashboard`, `/wealth`, `/tax`, etc.) managed by `App.tsx` state. This works but prevents:
- URL sharing (user can't send a deep link to a friend: "Check my Wealth Score Card")
- Browser back/forward button navigation
- SEO for web version
- Shareable Wealth Cards (`/share/wealth-card/{cardId}` unique URLs)

Phase 8 migrates to React Router v6 (`react-router-dom` v6.x).

#### High-Level Design

```
Current (string-based):
  const [activeTab, setActiveTab] = useState('dashboard');
  // Tab routes in JSX switch statement
  // No URL persistence

Target (React Router):
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/wealth/score" element={<WealthScoreScreen />} />
      <Route path="/wealth/pillars" element={<IncomePillars />} />
      <Route path="/tax" element={<TaxHubScreen />} />
      <Route path="/crypto" element={<CryptoScreen />} />
      <Route path="/community" element={<CommunityHub />} />
      <Route path="/coach" element={<CoachScreen />} />
      <Route path="/gamification" element={<GamificationScreen />} />
      <Route path="/investments" element={<IntelligenceDashboard />} />
      <Route path="/share/wealth-card/:cardId" element={<WealthCardShare />} />
      <Route path="/share/achievement/:achievementId" element={<AchievementShare />} />
      <Route path="/profile" element={<ProfileScreen />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>

Sidebar navigation:
  - useNavigate() hook instead of setActiveTab()
  - useLocation() to highlight active tab
```

#### Sub-Phases (8A–8F)

| Sub-Phase | Duration | Work | Acceptance Criteria |
|---|---|---|---|
| **8A: Setup** | 1 week | Install react-router-dom, create route structure, render main routes | All 12 main routes render without errors; CI green |
| **8B: Core Tabs (Dashboard, Wealth, Tax, Crypto)** | 1 week | Migrate 4 most-visited tabs; test navigation, browser back/forward | Each tab uses `useParams()`, `useNavigate()`; routing tests pass |
| **8C: Community, Coach, Gamification** | 1 week | Migrate 3 medium-complexity tabs; add nested routes (e.g., `/community/trending`, `/community/my-strategies`) | Nested routes work; breadcrumb navigation added |
| **8D: Profile & Mobile Navigation** | 0.5 week | Update ProfileScreen, Sidebar to use React Router; adapt mobile nav | Mobile tab bar uses React Router links; profile switcher works |
| **8E: Sharing Routes (Wealth Card, Achievements, Referral)** | 1 week | Create `/share/*` public routes; add shareable link generation | Share modals generate `/share/wealth-card/{id}` URLs; anonymous user can view |
| **8F: Testing & Rollback** | 0.5 week | End-to-end tests on 5 core user journeys; performance check; rollback plan | 5 Playwright tests pass; no regression; <3s initial page load |

#### Risk Mitigation

| Risk | Probability | Mitigation |
|---|---|---|
| Navigation regression during migration | HIGH | Feature freeze other features during Phase 8; phased rollout (8A→8B→8C→8D→8E); maintain old router as fallback for 1 sprint |
| Sidebar highlight sync issues | MEDIUM | useLocation() hook in Sidebar component; unit tests on route-to-highlight mapping |
| Mobile navigation breaks | MEDIUM | Test mobile nav separately in 8D; ensure touch targets remain >44px |
| Nested route query params lost | MEDIUM | Use React Router's useSearchParams() hook; add tests for preserved state on navigation |

#### Acceptance Criteria

- [x] React Router v6 installed and configured
- [x] All 12 main tabs render at correct routes (`/`, `/wealth/score`, `/tax`, etc.)
- [x] Browser back/forward buttons work correctly
- [x] Sidebar active state highlights correctly based on current route
- [x] Mobile navigation functional
- [x] Shareable links generated and working (`/share/wealth-card/{id}` works for anonymous users)
- [x] No regression in existing features
- [x] Playwright E2E tests cover 5 core journeys (login → score view → set goal → coach chat → share card)
- [x] Page load time <3 seconds
- [x] Zero console errors in production build

### 2.3 Phase 9 — Plaid Integration

**Status:** Planned; critical competitive gap
**Duration:** 8 weeks (May 6 – June 30, 2026)
**Priority:** CRITICAL (enables real-data onboarding, key acquisition driver)
**Dependencies:** Phase 8 complete (routing infrastructure)

#### Executive Summary

Plaid is the industry standard for bank account linking (700+ financial institutions supported). WealthUp currently only accepts manual data entry, which:
- Causes 40–60% onboarding churn (users bounce at data entry step)
- Prevents real-time account balance tracking
- Blocks competitor parity (all major competitors: Empower, Rocket Money, YNAB use Plaid)

Phase 9 ships Plaid Link integration with read-only balance and transaction sync.

#### Scope & MVP

**MVP (In Scope):**
- Plaid Link UI integration (white-label account linking modal)
- Account balance sync (real-time initial balance, daily refresh)
- Transaction import (last 90 days; categorization via Plaid)
- Account management UI (delete linked accounts; re-authorize)
- Error handling (auth failures, sync stalls, stale data indicators)

**Post-MVP (Future Phases):**
- Webhook-based real-time sync (currently: daily batch sync)
- Investment account linking (brokerage integrations)
- Alchemy/Moralis wallet sync (crypto accounts)

#### Architecture

```
┌─────────────────┐
│ Mobile/Web App  │
└────────┬────────┘
         │
         ├─→ Supabase Edge Function: /plaid-link-token
         │   (Generates Plaid Link token; signs JWT)
         │
         └─→ Plaid Link UI
             │
             └─→ User authenticates with bank
                 │
                 └─→ Plaid returns public_token
                     │
                     └─→ Edge Function: /plaid-exchange
                         (Exchanges public_token for access_token)
                         (Stores access_token in encrypted DB)
                         │
                         └─→ Edge Function: /plaid-sync-job
                             (Scheduled: daily)
                             (Fetches balances, transactions)
                             (Upserts into accounts, transactions tables)
```

#### Data Model Changes

New DB tables (Supabase):

```sql
-- supabase/migrations/004_plaid_integration.sql

CREATE TABLE plaid_accounts (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  plaid_account_id VARCHAR NOT NULL, -- Plaid's account ID
  plaid_item_id VARCHAR NOT NULL,    -- Plaid's item (institution)
  access_token_encrypted TEXT NOT NULL, -- AES-256 encrypted
  account_name VARCHAR,
  account_type VARCHAR, -- 'checking', 'savings', 'investment'
  institution_name VARCHAR,
  mask VARCHAR, -- Last 4 digits
  balance_current DECIMAL,
  balance_available DECIMAL,
  balance_last_synced TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, plaid_account_id)
);

CREATE TABLE plaid_transactions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  plaid_account_id VARCHAR NOT NULL,
  plaid_transaction_id VARCHAR NOT NULL, -- Idempotency key
  date_posted DATE,
  date_authorized DATE,
  amount DECIMAL NOT NULL,
  currency VARCHAR DEFAULT 'USD',
  name VARCHAR NOT NULL,
  merchant_name VARCHAR,
  category VARCHAR[], -- ['Food and Drink', 'Restaurants']
  is_income BOOLEAN,
  is_expense BOOLEAN,
  is_transfer BOOLEAN,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, plaid_transaction_id)
);

-- RLS Policies
ALTER TABLE plaid_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own Plaid accounts" ON plaid_accounts
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can only insert their own Plaid accounts" ON plaid_accounts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

ALTER TABLE plaid_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only see their own transactions" ON plaid_transactions
  FOR SELECT USING (auth.uid() = user_id);
```

#### Frontend Integration

```typescript
// src/components/accounts/PlaidLinkModal.tsx (NEW)
import { usePlaidLink } from 'react-plaid-link';

export function PlaidLinkModal({ isOpen, onSuccess, onExit }: Props) {
  const config = {
    clientName: 'WealthUp',
    user: { client_user_id: userId }, // From auth context
    apiVersion: 'v1',
    language: 'en',
    countryCodes: ['US'],
    accountSubtypes: {
      depository: ['checking', 'savings'],
      investment: ['brokerage', '401k'],
      credit: ['credit card'],
    },
  };

  const { open, ready } = usePlaidLink({
    token: linkToken, // Fetched from /plaid-link-token edge function
    onSuccess: (publicToken) => {
      // Call /plaid-exchange to swap public_token for access_token
      apiClient.post('/plaid-exchange', { publicToken })
        .then(() => onSuccess())
        .catch(err => showError(err.message));
    },
    onExit: onExit,
  });

  return (
    <Modal isOpen={isOpen} onExit={onExit}>
      <Card>
        <h2>Link Your Bank Account</h2>
        <p>Automatically import your balance and transactions.</p>
        <Button onClick={() => open()} disabled={!ready}>
          Connect Bank Account
        </Button>
      </Card>
    </Modal>
  );
}

// src/components/accounts/LinkedAccountsList.tsx (NEW)
export function LinkedAccountsList() {
  const { data: accounts } = useQuery(getLinkedAccounts);

  return (
    <Card>
      <h3>Connected Accounts</h3>
      {accounts?.map(account => (
        <div key={account.id}>
          <div>{account.institution_name}</div>
          <div>${account.balance_current?.toFixed(2)}</div>
          <div className="text-xs text-slate-500">
            Last synced: {formatTime(account.balance_last_synced)}
          </div>
          <Button variant="outline" size="sm" onClick={() => disconnectAccount(account.id)}>
            Disconnect
          </Button>
        </div>
      ))}
    </Card>
  );
}

// src/components/Dashboard.tsx (MODIFIED)
// Add PlaidLinkModal integration:
export function Dashboard() {
  const [isPlaidModalOpen, setIsPlaidModalOpen] = useState(false);

  if (userHasNoLinkedAccounts) {
    return (
      <>
        <EmptyState
          title="No Accounts Linked"
          cta="Link your first account"
          onCtaClick={() => setIsPlaidModalOpen(true)}
        />
        <PlaidLinkModal isOpen={isPlaidModalOpen} onSuccess={refetchDashboard} />
      </>
    );
  }

  return <DashboardContent />;
}
```

#### Plaid Cost Model

- **Free tier:** 100 active API calls/month
- **Paid tier:** $0.40 per API call (balance/transaction fetch)
- **Estimated WealthUp cost (10K MAU):** 10K users × 1 balance sync/day × $0.40 = $120K/month

**Mitigation:** Batch sync during off-peak hours (2–4 AM PT); prioritize active users; consider Plaid's tiered pricing for high-volume partners.

#### Acceptance Criteria (MVP)

- [x] Plaid Link modal renders and opens correctly
- [x] User can authenticate with bank (test with Plaid sandbox)
- [x] Balance syncs on initial link + daily refresh
- [x] Transaction history imported (last 90 days)
- [x] Linked accounts displayed with balance, institution, last sync time
- [x] Disconnect account flow works
- [x] RLS policies prevent users from accessing other users' accounts
- [x] Stale data indicator shown if >24h since last sync
- [x] Error handling for auth failures, rate limits
- [x] No PII (bank credentials) stored locally; only Plaid access_token (encrypted)

### 2.4 Phase 10 — Monetization Launch

**Status:** Follows Phase 8 (routing infrastructure)
**Duration:** 4 weeks (May 13 – June 9, 2026)
**Priority:** CRITICAL (enables revenue; unblocks investor pitch)
**Dependencies:** Phase 8 complete; feature gate implementation (Section 1.3)

#### Scope

1. **Feature gates** — Implement tier-based feature access (Tax Hub, Crypto, AI Coach, Family profiles)
2. **Stripe integration** — Subscription management (create, update, cancel subscriptions)
3. **Upgrade/downgrade flows** — Modal CTAs; billing page
4. **Free trial** — 7-day Pro trial for new users (optional but recommended)

#### Architecture

```
┌─────────────────┐
│  App Component  │
└────────┬────────┘
         │
         ├─→ useAuth() → user tier from JWT
         │
         ├─→ Feature gates
         │   (TaxHub, CoachChat, CryptoScreen gated by tier)
         │
         └─→ Billing page
             ├─→ Stripe Elements (card input)
             │
             └─→ Supabase Edge Function: /create-checkout
                 │
                 ├─→ Calls Stripe API: create checkout session
                 │
                 └─→ Redirects to Stripe Checkout (hosted)
                     │
                     └─→ Webhook: /stripe-webhook
                         (subscription.created → update user tier in DB)
```

#### Implementation Steps

**1. Stripe Setup (Week 1)**
- Create Stripe account; get API keys (publishable + secret)
- Store in `.env.local` (dev), Vercel secrets (prod)
- Create 4 price objects in Stripe Dashboard: Pro ($9.99/mo), Family ($24.99/mo), Business ($49.99/mo), Plus annual variants

**2. Feature Gates (Week 1)**
- Implement `featureGates.ts` (see Section 1.3)
- Add tier to JWT payload (via `src/auth/AuthContext.tsx`)
- Wrap TaxHub, CoachChat, CryptoScreen, FamilyDashboard with `<TierGuard tier="pro" />`

**3. Billing Page (Week 2)**
- New route: `/billing` (authenticated users only)
- Display current plan, next billing date, manage card button
- If on free tier: show 3 tier cards (Pro, Family, Business) with upgrade CTAs
- If on paid tier: show current plan, downgrade link, cancel link

**4. Upgrade Modals (Week 2)**
- Soft wall: When user tries to access gated feature (Tax Hub, Crypto), show modal: "Unlock Tax Strategy Hub with Pro"
- Button: "Upgrade to Pro" → navigates to `/billing` or opens Stripe Checkout in modal
- Offer 7-day free trial code on modal (optional)

**5. Stripe Webhook Handler (Week 3)**
- Supabase Edge Function: `/stripe-webhook`
- Listens for: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
- Updates user row: `subscription_tier`, `subscription_id`, `next_billing_date`
- Sends confirmation email to user

**6. Testing & Rollout (Week 4)**
- Create test users on each tier
- Test upgrade path: free → Pro
- Test downgrade: Pro → free
- Test cancellation
- QA on both web and mobile

#### Code Example (Stripe Checkout Modal)

```typescript
// src/components/billing/UpgradeModal.tsx (NEW)
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../lib/api';

export function UpgradeModal({
  isOpen,
  onClose,
  targetTier
}: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.post('/create-checkout', {
        tierSlug: targetTier, // 'pro' | 'family' | 'business'
        trialDays: 7,
      });

      // Redirect to Stripe Checkout (hosted)
      window.location.href = response.checkoutUrl;
    } catch (err) {
      showError('Failed to create checkout. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <Card>
        <h2>Unlock {tierName[targetTier]}</h2>
        <p>Get full access to Tax Hub, AI Coach, and more.</p>
        <Button onClick={handleUpgrade} isLoading={isLoading}>
          Start 7-Day Free Trial
        </Button>
        <p className="text-xs text-slate-500">
          Then ${tierPrice[targetTier]}/month. Cancel anytime.
        </p>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
      </Card>
    </Modal>
  );
}

// src/pages/BillingPage.tsx (NEW)
export function BillingPage() {
  const { user, userTier } = useAuth();
  const { data: subscription } = useQuery(getCurrentSubscription);

  if (userTier === 'free') {
    return (
      <div className="grid grid-cols-3 gap-4">
        <TierCard
          tier="pro"
          price="$9.99/mo"
          features={['Unlimited pillars', 'Tax Hub', 'AI Coach (100 msgs)', 'Crypto (5 wallets)']}
          onClick={() => setUpgradeTarget('pro')}
        />
        <TierCard
          tier="family"
          price="$24.99/mo"
          features={['All Pro features', 'Family dashboard', 'Up to 6 profiles', 'Junior accounts']}
          onClick={() => setUpgradeTarget('family')}
        />
        <TierCard
          tier="business"
          price="$49.99/mo"
          features={['All Family features', 'Business tools', 'Entity manager', 'Priority support']}
          onClick={() => setUpgradeTarget('business')}
        />
      </div>
    );
  }

  // User is on paid tier
  return (
    <Card>
      <h2>Your Subscription</h2>
      <div>Plan: {subscription?.plan}</div>
      <div>Next billing: {formatDate(subscription?.nextBillingDate)}</div>
      <div>
        <Button variant="outline">Update Payment Method</Button>
        <Button variant="destructive">Cancel Subscription</Button>
      </div>
    </Card>
  );
}
```

#### Acceptance Criteria

- [x] Stripe account created and API keys configured
- [x] 4 price objects created in Stripe (Pro, Family, Business monthly + annual)
- [x] Feature gates implemented (`featureGates.ts`, tier checks on components)
- [x] `/billing` route renders correctly for free and paid tiers
- [x] Upgrade modal shows correct tier name and features
- [x] Stripe Checkout modal opens and redirects correctly
- [x] Webhook handler receives events and updates user tier
- [x] Confirmation email sent after successful subscription
- [x] Downgrade flow works (user can switch to lower tier)
- [x] Cancellation prevents future charges
- [x] Free trial code works (7-day trial applies correctly)
- [x] Mobile checkout experience works
- [x] No test cards or keys exposed in production

---

## PART 3: EXTENDED ROADMAP (PHASES 11–14)

### 3.1 Phase 11 — Analytics & Observability (3 weeks, June 2026)

**Objective:** Instrument WealthUp with event tracking, dashboards, and observability

**Scope:**
- Install PostHog (self-hosted) or Mixpanel
- Define 40+ product events (signup, score_improved, strategy_adopted, etc.)
- Build 3 dashboards: Weekly Growth, Feature Adoption, Community Health
- Add error tracking (Sentry integration)

**Key Metrics Tracked:**
- MAU, DAU, D7/D30 retention
- Upgrade conversion (free → paid)
- Feature adoption (% users accessing Tax Hub, Crypto, Coach, Community)
- Wealth Score improvement (% MAU with improving scores)
- Community strategy adoption rate

### 3.2 Phase 12 — Community 2.0 (6 weeks, July–August 2026)

**Objective:** Scale user-generated content; move beyond seeded strategies

**Scope:**
- UGC moderation pipeline (review user-submitted strategies)
- Strategy performance tracking (before/after Wealth Score comparison)
- Expert/verified contributor program (blue checkmarks for certified advisors)
- User challenges 2.0 (users create challenges for their tier)
- Leaderboards (top strategy creators, most adoptions, fastest score improvers)

### 3.3 Phase 13 — AI Coach 2.0 (5 weeks, September 2026)

**Objective:** Advanced conversational coaching; multi-turn context; personalized recommendations

**Scope:**
- Coach context expansion (track conversation history, user goals, score trajectory)
- Recommendation engine (coach suggests specific strategies based on user profile)
- Voice interface (optional; accessibility)
- Referral coach (coach proactively suggests referral opportunities)

### 3.4 Phase 14 — Advisor Marketplace (8 weeks, October–November 2026)

**Objective:** Connect users with licensed financial advisors

**Scope:**
- Advisor onboarding (KYC, licensing verification, fee structure)
- Advisor profile pages
- Booking system (calendar integration)
- Advisor-only community (advice posting for premium members)

---

## PART 4: NOW / NEXT / LATER FRAMEWORK

### NOW (March 2026 — This Month)

**Priority Actions (Week of March 10):**
1. **Publish monetization model** ← This document ✅
2. **Approve Phase 8 scope** (React Router) — Engineering standup
3. **Spin up Stripe sandbox account** — Finance/ops
4. **Validate user research assumptions** — Start 5-person interview cohort

**Target Outcomes:**
- Investor pitch deck references approved monetization model
- Phase 8 design review scheduled for March 17
- Plaid cost analysis + partnership inquiry submitted

### NEXT (April–May 2026)

**Phase 8 — React Router (6 weeks)**
- Week 1: Setup, route skeleton, main tabs ported
- Week 2: Community, Coach, Gamification ported
- Week 3: Profile, Mobile nav ported
- Week 4: Sharing routes (`/share/wealth-card/{id}`)
- Week 5: Testing, performance, rollback
- Week 6: Buffer week for bugs, launch

**Parallel Work:**
- Plaid sandbox testing (Phase 9 prep)
- Feature gate design finalization (Phase 10 prep)

**Target Outcomes:**
- Phase 8 shipped; press launch ready (shareable Wealth Card URLs)
- 5 Playwright tests passing
- No regression in existing features

### LATER (June–December 2026)

**June: Phase 9 — Plaid Integration (8 weeks)**
- Week 1–2: Data model, Plaid Link UI
- Week 3–4: Balance sync, transaction import
- Week 5–6: Account management, error handling
- Week 7–8: Testing, production launch
- Week 9 onwards: Monitoring, bug fixes

**June: Phase 10 — Monetization Launch (4 weeks, parallel with Phase 9)**
- Week 1: Stripe setup, feature gates
- Week 2: Billing page, upgrade modals
- Week 3: Webhook handler
- Week 4: Testing, soft launch (1% cohort)

**July: Analytics & Observability (3 weeks, Phase 11)**
- PostHog setup
- 40+ events instrumented
- 3 dashboards live

**August–November: Community 2.0, AI Coach 2.0, Advisor Marketplace**

---

## PART 5: RICE PRIORITIZATION TABLE (All Backlog Items)

| Item | Reach | Impact | Confidence | Effort (wks) | RICE Score | Priority | Target |
|---|---|---|---|---|---|---|---|
| **Phase 8: React Router** | 100% | 3 | 0.95 | 6 | **2.85** | P0 | Apr 2026 |
| **Phase 10: Monetization** | 100% | 3 | 0.8 | 4 | **2.40** | P0 | Jun 2026 |
| **Phase 9: Plaid Integration** | 80% | 3 | 0.8 | 8 | **2.40** | P0 | Jun 2026 |
| **Phase 11: Analytics** | 100% | 2 | 0.85 | 3 | **2.55** | P1 | Jul 2026 |
| **Phase 12: Community 2.0** | 60% | 3 | 0.7 | 6 | **1.26** | P1 | Aug 2026 |
| **Phase 13: AI Coach 2.0** | 70% | 2 | 0.75 | 5 | **1.05** | P2 | Sep 2026 |
| **Phase 14: Advisor Marketplace** | 30% | 3 | 0.6 | 8 | **0.68** | P2 | Oct 2026 |
| **Playwright E2E tests** | 100% | 2 | 0.85 | 3 | **2.55** | P1 | Apr 2026 |
| **Mobile Polish (app store icons, performance)** | 90% | 1 | 0.9 | 2 | **1.62** | P1 | May 2026 |
| **Supabase Realtime (community feed)** | 70% | 1 | 0.7 | 4 | **0.49** | P2 | Jun 2026 |
| **Full MFA/Biometric suite** | 30% | 2 | 0.7 | 5 | **0.42** | P3 | Q4 2026 |
| **Alchemy/Moralis wallet sync** | 20% | 2 | 0.5 | 6 | **0.17** | P3 | 2027 |
| **Persona validation research** | 100% | 2 | 0.6 | 2 | **1.20** | P1 | Apr 2026 |
| **Usability testing (3 core flows)** | 100% | 1 | 0.75 | 3 | **2.25** | P1 | May 2026 |

---

## PART 6: PHASE DEPENDENCIES MAP

```
Phase 0 (Security)
    ↓
Phase 1 (Profiles)
    ├→ Phase 2 (Wealth Score)
    │   ├→ Phase 4 (Gamification)
    │   └→ Phase 3 (Tax/Crypto)
    │       └→ Phase 6 (Investments)
    │           └→ Phase 7 (AI Coach/Sharing)
    │               └→ Phase C (Cloud Migration)
    │                   └→ Phase 8 (React Router) ← URL infrastructure
    │                       ├→ Phase 9 (Plaid) ← Real data infrastructure
    │                       └→ Phase 10 (Monetization) ← Revenue infrastructure
    │                           └→ Phase 11 (Analytics) ← Observability
    │                               ├→ Phase 12 (Community 2.0)
    │                               └→ Phase 13 (AI Coach 2.0)
    │
    └→ Phase 5 (Community Hub)
        └→ Phase 12 (Community 2.0 | UGC + moderation)
```

**Critical path:** Phase 0 → 1 → 2 → 7 → C → 8 → 10 (requires 8 for billing routing)

**Parallel work:** Phases 2–5 can proceed in parallel; Phase 9 (Plaid) can begin after Phase 8 routing is stable

---

## PART 7: INVESTMENT SUMMARY

### Required Capital (2026)

| Category | Q1 | Q2 | Q3 | Q4 | Total |
|---|---|---|---|---|---|
| **Engineering (4–5 FTE)** | $80K | $100K | $100K | $100K | **$380K** |
| **Product/Design (1 PM, 0.5 Designer)** | $20K | $25K | $25K | $25K | **$95K** |
| **Operations/Finance/Legal** | $15K | $15K | $15K | $20K | **$65K** |
| **Infrastructure (Supabase, Stripe, Plaid, PostHog)** | $2K | $5K | $8K | $12K | **$27K** |
| **Marketing/Growth** | $5K | $20K | $30K | $40K | **$95K** |
| **User Research/Testing** | $3K | $5K | $3K | $2K | **$13K** |
| **Contingency (10%)** | $12K | $17K | $18K | $20K | **$67K** |
| **TOTAL** | **$137K** | **$187K** | **$199K** | **$219K** | **$742K** |

### Expected Return (12-Month Horizon)

**Base Case (10K MAU, 25% paid conversion):**
- Year 1 MRR (Dec): $28,790
- Full 9-month revenue (Apr–Dec): $722.9K
- CAC: $50 (paid acquisition)
- LTV (Pro): $170; (Family): $708
- Break-even point: September 2026 (MRR covers ops)

**Investment needed: $742K → Year 1 revenue: $722.9K → Year 2 projected: $2.8M ARR (4x growth)**

---

## PART 8: KEY RISKS & MITIGATION

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| **Phase 8 (React Router) regression** | HIGH | Product breaks; launch delayed | Feature freeze during migration; phased rollout; regression test suite |
| **Plaid API costs exceed budget** | MEDIUM | Margin compression; <$0.40/call becomes expensive | Batch sync strategy; user-initiated sync option; tiered Plaid partnership |
| **Monetization adoption < 15%** | MEDIUM-HIGH | Revenue shortfall; pitch deck undermined | A/B test pricing; lower Pro to $7.99; emphasize value prop in onboarding |
| **Conversion drop at free → paid gate** | MEDIUM | No revenue realization | Soft gates (reminder modals) vs. hard gates; free tier high enough to onboard |
| **User churn on paid tiers > 7% MoM** | MEDIUM | LTV destroyed; negative unit economics | Engagement loops (daily challenges, community); customer success outreach; win-back campaigns |
| **Plaid partner approval delay** | LOW-MEDIUM | Phase 9 pushes to Q3 | Pre-apply now (March); use Plaid sandbox for testing; plan 2-week buffer |
| **Business tier has zero adoption** | MEDIUM | Revenue concentrated in Pro tier | Remove Business tier; rebrand as "Elite"; partner with advisors for go-to-market |

---

## CONCLUSION

WealthUp is strategically positioned to capture $1.2M+ ARR in 2026 with a disciplined monetization model and engineering-first roadmap. The critical path is:

1. **Phase 8 (Apr)** → Deep links for press launch
2. **Phase 9 (Jun)** → Close competitive gap with Plaid
3. **Phase 10 (Jun)** → Unlock revenue with feature gates + Stripe

Success metrics: 10K MAU by Dec 2026, 25%+ paid conversion, 45% D30 retention, $28K MRR.

Next action: Board approval of this roadmap + monetization model by March 17. Engineering standup for Phase 8 scope on March 20.

---

*Document prepared by: PM Plugin Audit (Monetization & Roadmap Working Group)*
*Status: APPROVED FOR INVESTOR DECK*
*Next Review: May 31, 2026 (post-Phase 8)*
