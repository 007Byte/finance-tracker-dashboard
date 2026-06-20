# WealthUp — Gamified Wealth Management Platform

Access institutional-grade financial intelligence for every household — combining wealth scoring, tax strategy, gamified goals, and AI coaching to build real, lasting wealth.

## Quick Start (5 minutes)

### Prerequisites
- Node.js 20+
- npm 10+

### 1. Clone and install
```bash
git clone <repo>
cd finance-tracker-dashboard
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env — minimum required: VITE_ANTHROPIC_API_KEY (for AI Coach)
# For demo mode (no API key needed): leave VITE_DEMO_MODE=true
```

### 3. Start development
```bash
npm run dev:all     # Starts both Vite frontend + Express backend
# Or separately:
npm run dev         # Frontend only (Vite, port 5173)
npm run server      # Backend only (Express, port 3001)
```

### 4. Open the app
Navigate to http://localhost:5173. The app starts in demo mode (mock data) by default, or use cloud/local auth if configured.

## Running Tests
```bash
npm test            # Run all tests once
npm run test:watch  # Watch mode (re-run on file changes)
npm run test:coverage # Coverage report
```

## Architecture

WealthUp is a **monorepo** with three main layers:

- **`packages/shared/`** — Shared business logic (wealth score, XP engine, validation, encryption, hooks, types). Used by both web and mobile.
- **`src/` (web)** — React 19 frontend (Vite build, Tailwind CSS v4). Real-time UI for wealth management, gamification, community, and AI coaching.
- **`server/`** — Express.js backend (local SQLite + Supabase integration). Handles auth, profiles, pillars, tax/crypto, gamification, community, and AI coach proxy.
- **`supabase/`** — Postgres schema (19 tables), RLS policies, Edge Functions (ai-coach, xp-event, community-strategy).

**Data flow:**
1. Frontend (React) → Backend (Express/Supabase)
2. Backend validates, encrypts, applies row-level security
3. Data flows to SQLite (local) or Postgres (cloud)
4. AI Coach calls Claude via Anthropic SDK (server-side, never client)

**Auth modes (tri-mode):**
- **Demo**: Mock data, no authentication required
- **Local**: Express + SQLite (PIN-based with Argon2 hashing)
- **Cloud**: Supabase + Postgres (JWT, RLS policies)

## Environment Variables

See `.env.example` for the complete list. Key variables:

| Variable | Required? | Description |
|----------|-----------|-------------|
| `VITE_ANTHROPIC_API_KEY` | For AI Coach | Anthropic API key — get from https://console.anthropic.com |
| `VITE_CLAUDE_MODEL` | No (default: claude-sonnet-4-5-20250929) | AI model for the Coach |
| `VITE_API_BASE_URL` | No (default: http://localhost:3001) | Backend API server URL |
| `VITE_DEMO_MODE` | No (default: true) | Use mock data (no auth needed) |
| `VITE_SUPABASE_URL` | For cloud mode | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | For cloud mode | Supabase anonymous key |
| `JWT_SECRET` | For local mode | JWT signing secret (64+ random hex chars) |
| `ENCRYPTION_KEY` | For local mode | AES-256 key (64 hex chars = 32 bytes) |
| `PORT` | No (default: 3001) | Express backend port |

## Project Structure

```
finance-tracker-dashboard/
├── README.md                    ← You are here
├── CLAUDE.md                    ← Full project context & architecture patterns
├── package.json
├── .env.example                 ← Environment variables template
├── src/                         ← React frontend (Vite)
│   ├── App.tsx                  ← Main app component (tab routing)
│   ├── main.tsx                 ← React entry point
│   ├── index.css                ← Global styles
│   ├── auth/                    ← Authentication (3-mode: demo/cloud/local)
│   ├── components/              ← React components (UI + screens)
│   │   ├── ui/Card.tsx          ← Shared Card component + cn() utility
│   │   ├── Sidebar.tsx          ← Navigation menu
│   │   ├── Header.tsx           ← Top bar
│   │   ├── Dashboard.tsx        ← Overview screen
│   │   ├── WealthManagement.tsx ← Portfolio & wealth score
│   │   ├── Transactions.tsx     ← Transaction list
│   │   ├── Budgets.tsx          ← Budget tracking
│   │   ├── Goals.tsx            ← Goal tracking
│   │   └── ...                  ← Tax, Crypto, Gamification, Community, Coach screens
│   ├── lib/                     ← Cloud infrastructure (Supabase)
│   │   ├── supabase.ts          ← Supabase client (nullable)
│   │   ├── database.types.ts    ← Full DB types
│   │   └── api.ts               ← Unified data access layer
│   ├── hooks/                   ← Custom React hooks
│   ├── types/                   ← TypeScript types
│   └── utils/                   ← Utility functions
├── server/                      ← Express.js backend
│   ├── index.ts                 ← Main server (routes, middleware)
│   ├── auth/                    ← Authentication (JWT, PIN hashing)
│   ├── profiles/                ← Household & profile routes
│   ├── pillars/                 ← Income pillar routes
│   ├── tax/                     ← Tax vehicle routes
│   ├── crypto/                  ← Crypto wallet routes
│   ├── gamification/            ← XP & badges routes
│   ├── community/               ← Community strategies routes
│   ├── investments/             ← Investment intelligence routes
│   ├── aicoach/                 ← AI coach proxy routes
│   ├── db/                      ← SQLite client & migrations
│   └── middleware/              ← Auth, rate limiting, error handling
├── packages/shared/             ← Shared business logic (monorepo)
│   ├── src/
│   │   ├── config/              ← Badges, avatars, tax limits, xp engine constants
│   │   ├── types/               ← TypeScript interfaces (30+)
│   │   ├── utils/               ← Wealth score, XP engine, encryption, validation
│   │   ├── services/            ← API client, AI coach, logger
│   │   ├── hooks/               ← 12 custom hooks (web + mobile)
│   │   └── data/                ← Mock data, community seeds
│   └── package.json
├── supabase/                    ← Cloud infrastructure (Postgres + Edge Functions)
│   ├── config.toml              ← Local dev configuration
│   ├── migrations/
│   │   ├── 001_initial_schema.sql  ← Full 19-table Postgres schema
│   │   ├── 002_rls_policies.sql    ← 50+ row-level security policies
│   │   └── 003_seed_community.sql  ← 30 strategies + 5 challenges
│   └── functions/
│       ├── ai-coach/            ← Claude proxy Edge Function
│       ├── xp-event/            ← Server-authoritative XP calculation
│       ├── community-strategy/  ← Strategy submission + PII scan
│       └── _shared/             ← CORS, admin client, utilities
├── docs/                        ← Documentation
│   ├── phases/                  ← Phase-by-phase build specs
│   ├── operations/              ← Runbooks (deployment, incidents)
│   ├── api/                     ← API reference
│   ├── decisions/               ← Architecture Decision Records (ADRs)
│   └── security/                ← Security reports, playbooks
└── WealthUp_Product_Roadmap_v3.docx
```

## Contributing

### Architecture Patterns

Every new component must follow these standards:

```typescript
// 1. Explicit prop types
interface MyComponentProps {
  data: DataType;
  onAction?: (id: string) => void;
}

// 2. Component structure
export function MyComponent({ data, onAction }: MyComponentProps) {
  // State first
  const [state, setState] = useState<string>();

  // Derived values
  const computed = useMemo(() => data.length > 0, [data]);

  // Event handlers
  const handleClick = (id: string) => onAction?.(id);

  // JSX last
  return <Card className="p-4">...</Card>;
}
```

### File Naming
- **Components**: PascalCase.tsx (`Dashboard.tsx`)
- **Hooks**: camelCase.ts with `use` prefix (`useWealthScore.ts`)
- **Utils**: camelCase.ts (`sanitize.ts`)
- **Types**: `types.ts` per feature folder

### Data Layer
- All mock data → component files (for now)
- When replacing mock data: create `src/data/` folder
- Use custom hooks to abstract data fetching (never fetch inside JSX)
- Cloud data: use `src/lib/api.ts` (unified access layer)

### Testing Requirements
1. **Unit tests**: Vitest + React Testing Library
2. **Type safety**: TypeScript strict mode, zero `any` types
3. **No console errors**: Zero warnings/errors in production build
4. **Accessibility**: Semantic HTML, ARIA labels on interactive elements
5. **Build checks**: `npm run build` and `npm run lint` must pass

Test files are co-located: `Dashboard.test.tsx` next to `Dashboard.tsx`.

### Build & Ship Checklist
```bash
npm run lint              # TypeScript type checking
npm test                  # Unit tests
npm run build             # Production build
npm run security:scan     # SAST quick scan
```

All must pass before code review.

## Security

WealthUp enforces bank-grade security (AES-256, JWT, RLS, biometric auth). Non-negotiable rules:

1. **No hardcoded secrets** — use environment variables only
2. **All data encrypted at rest** — AES-256 for sensitive fields
3. **Row-level security** — users see only their own data
4. **No PII in prompts** — pass aggregated summaries to Claude, never raw account numbers
5. **JWT tokens** — short expiry (30 min), refresh token pattern
6. **Input validation** — sanitize all forms and API inputs
7. **Crypto wallets** — read-only addresses only, never private keys

See `docs/security/SECURITY_PLAYBOOK.md` for full details.

## Wealth Score Formula

```
Wealth Score (0–850) =
  Income Diversification  × 0.25  (0–212.5 pts)
  + Savings Rate          × 0.20  (0–170 pts)
  + Emergency Fund        × 0.15  (0–127.5 pts)
  + Debt-to-Income        × 0.15  (0–127.5 pts)
  + Investment Activity   × 0.15  (0–127.5 pts)
  + Tax Efficiency        × 0.10  (0–85 pts)

Tiers:
  0–199    = Red (Starter)
  200–399  = Bronze (Builder)
  400–549  = Silver (Investor)
  550–699  = Gold (Wealth Creator)
  700–799  = Platinum (Elite)
  800–850  = Diamond (Legacy)
```

## Gamification

**XP Sources** (see `packages/shared/config/xpConstants.ts`):
- Connect an account → 50 XP
- Add an income pillar → 100 XP
- Hit a savings goal → 150 XP
- Complete a tax action → 75 XP
- Share a community strategy → 100 XP

**Levels** (7 tiers from Starter to Diamond):
- Level 1: 0–499 XP
- Level 7: 30,000+ XP

**WealthCoins**: 1 per 10 XP, spendable in the Avatar Marketplace.

## Support & Issues

- **Bugs**: File an issue with `[BUG]` prefix
- **Questions**: Check docs/ first, then ask
- **Security**: See `docs/security/SECURITY_PLAYBOOK.md` and follow responsible disclosure

## License

[Add your license here — e.g., MIT, Proprietary]

---

**Last updated**: 2026-03-06
**Framework versions**: React 19, Vite 6, Express 4.21, Supabase v2.98, Tailwind CSS v4
