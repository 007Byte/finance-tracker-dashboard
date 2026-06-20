# ADR-002: Implement Tri-Mode Authentication (Demo / Cloud / Local)

**Date**: 2025-11-20
**Status**: Accepted
**Decision Owner**: Security & Product Team

---

## Context

WealthUp needed authentication that works for:

1. **Demo mode** — Onboarding, marketing, testing (no backend needed)
2. **Local development** — Express + SQLite with PIN-based auth
3. **Production** — Supabase with JWT, biometric auth, RLS policies

Each mode has different:
- Storage mechanism (browser state vs SQLite vs Supabase)
- Auth flow (instant vs PIN vs email/phone)
- Security model (no validation vs argon2 vs Supabase auth)
- User expectations (instant access vs persistence vs enterprise SSO)

### Problems with Alternatives

**Single auth mode:** Users stuck in demo mode or forced to deploy Supabase for testing
**Three separate apps:** Code duplication, maintenance nightmare
**Hardcoded mode detection:** Fragile, hard to switch at runtime

---

## Decision

Implement **tri-mode authentication** as a context-based system:

```typescript
// src/auth/AuthContext.tsx
type AuthMode = 'demo' | 'local' | 'cloud';

interface AuthContextType {
  mode: AuthMode;
  isAuthenticated: boolean;
  user?: User;
  login: (credentials: any) => Promise<void>;
  logout: () => Promise<void>;
  signup?: (data: any) => Promise<void>;
}

export function AuthProvider({ children }) {
  // Detect mode at startup based on env vars + localStorage
  // Provide unified API regardless of underlying mechanism
}
```

### Mode Detection Logic

```
If VITE_DEMO_MODE === 'true':
  → Demo mode
  → Instant access, localStorage state

Else if VITE_SUPABASE_URL:
  → Cloud mode
  → Use Supabase auth (JWT via Supabase)
  → BiometricAuth + email verification

Else:
  → Local mode
  → Express + SQLite with PIN
  → JWT issued by backend
```

### Implementation Details

**Demo Mode** (`src/auth/strategies/demoAuth.ts`):
```typescript
// No backend, in-memory + localStorage
const login = async (pin: string) => {
  // Fake validation
  setUser({ id: 'demo-1', household_id: 'demo-hh', role: 'admin' });
  localStorage.setItem('wealthup_demo_auth', JSON.stringify(user));
};
```

**Local Mode** (`src/auth/strategies/localAuth.ts`):
```typescript
// Calls Express backend
const login = async (pin: string) => {
  const res = await fetch('http://localhost:3001/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ pin })
  });
  const { data } = await res.json();
  setToken(data.token);  // JWT from backend
  localStorage.setItem('wealthup_token', data.token);
};
```

**Cloud Mode** (`src/auth/strategies/supabaseAuth.ts`):
```typescript
// Calls Supabase
const login = async (email: string, password: string) => {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email, password
  });
  // Supabase handles JWT internally
};
```

---

## Consequences

### Positive

1. **Seamless dev experience** — `VITE_DEMO_MODE=true` works instantly
2. **Local testing** — Can test Express backend without Supabase
3. **Production ready** — Full enterprise auth in cloud mode
4. **Feature parity** — Same UI regardless of auth mode
5. **Single codebase** — No three separate auth implementations
6. **Easy demos** — Link to demo URL, no onboarding needed

### Negative

1. **Context complexity** — AuthContext is ~300 LOC
2. **Testing burden** — Must test all three modes
3. **Secrets management** — Three different secret types (none/JWT/Supabase)
4. **Platform-specific** — Mobile will need similar but separate strategy
5. **Debugging confusion** — Hard to debug which mode is active

### Mitigations

**Context complexity:**
- Strategies pattern encapsulates mode logic
- Clear comments in AuthContext
- Demo/local/cloud buttons in UI for dev

**Testing:**
- Test matrix in GitHub Actions (3 modes × smoke tests)
- E2E tests in all three modes

**Secrets management:**
- .env.example documents all three
- Docs/operations/DEPLOYMENT_RUNBOOK.md explains which to set

**Platform-specific:**
- Mobile auth in Phase M-1 follows same pattern
- Shared `useAuth()` hook provides unified interface

**Debugging:**
- `console.log('[AuthContext] Mode:', authMode)` on startup
- Display current mode in dev UI (Settings > Debug)

---

## Alternatives Considered

### A. Single Auth Mode (Cloud Only)
**Pros:** Simplest implementation
**Cons:** Can't demo without Supabase, can't test locally, slower iteration
**Rejected:** Blocks DX

### B. Three Separate Apps
**Pros:** Clear separation, can optimize each
**Cons:** Code duplication, UI/UX divergence, nightmare to maintain
**Rejected:** Unacceptable maintenance cost

### C. Custom Auth Abstraction Layer (not context-based)
**Pros:** More flexible
**Cons:** Over-engineered, harder to reason about
**Rejected:** Strategies pattern + context is better balance

---

## Data Persistence

**Demo mode:**
- localStorage only (not persistent across browser clear)
- `localStorage.setItem('wealthup_demo_user', JSON.stringify(user))`
- No backend, no XP/score persistence

**Local mode:**
- localStorage for JWT token
- SQLite persists user data, wealth score, XP
- Backend calculates scores server-side

**Cloud mode:**
- Supabase Auth (automatically manages JWT)
- Postgres persists everything
- Edge Functions calculate scores
- RLS policies enforce row-level security

---

## Security Implications

| Mode | PIN Hashing | JWT Expiry | Encryption at Rest | Biometric |
|------|-------------|------------|-------------------|-----------|
| Demo | None (fake auth) | N/A | No (demo data) | No |
| Local | Argon2id | 30 min | AES-256 | No (future: PIN) |
| Cloud | Supabase (bcrypt/PBKDF2) | 1 hour | Postgres encryption | Yes (expo-local-auth) |

**Never expose cloud credentials in demo mode** — demo uses fake keys.

---

## Related Decisions

- **ADR-001**: Monorepo — shared types and utils for all auth modes
- **ADR-003**: String-based routing — must work in all auth modes

---

## Implementation Checklist

- [x] Create auth strategies (demoAuth, localAuth, supabaseAuth)
- [x] Implement AuthContext with mode detection
- [x] Add useAuth() hook
- [x] Update AuthMiddleware in Express to handle JWT verification
- [x] Test mode switching at startup
- [x] Add auth status page (shows current mode)
- [x] Document in .env.example
- [x] Verify RLS policies work in cloud mode
- [x] Create migration path: demo → local → cloud (for users)

---

## Future

**Mobile (Phase M-1):**
- Implement `biometricAuth.ts` strategy for Touch ID / Face ID
- Use expo-secure-store for encrypted token storage
- Same tri-mode pattern as web

**Single Sign-On (Phase 8+):**
- Extend cloud mode to support OAuth (Google, Apple)
- Supabase Auth handles this natively

---

**Last updated**: 2026-03-06
