# ADR-003: String-Based Routing (Current) → React Router (Phase 8 Migration)

**Date**: 2025-12-15
**Status**: Accepted (current phase), Superseded (planned Phase 8)
**Decision Owner**: Frontend Architecture Team

---

## Context

**Current implementation (Phases 0-M6):** String-based routing

```typescript
// src/App.tsx
const [currentScreen, setCurrentScreen] = useState('dashboard');

export function App() {
  return (
    <>
      {currentScreen === 'dashboard' && <Dashboard />}
      {currentScreen === 'wealth' && <WealthScore />}
      {currentScreen === 'tax' && <TaxHub />}
      {/* ... 20+ screens in a giant switch */}
    </>
  );
}
```

**Why string-based was chosen initially:**
- Simple to understand, no external dependencies
- Fast to implement (Phase 1-7 rapid iteration)
- Works well for linear UI flow
- Suitable for monorepo with shared state

**Problems emerged as app grew:**
1. No URL support (share, bookmark, deep links broken)
2. Browser back/forward doesn't work
3. Hard to refactor routes (24-case string switch)
4. Testing is manual (no URL-based testing)
5. Mobile routing incompatible (needs different pattern)

---

## Current Decision (Phase 7)

**Keep string-based routing** for now because:
- All 7 phases are complete and working
- Routing logic is stable
- Switching to React Router mid-project increases risk
- Mobile (Expo Router) will use different pattern anyway

**Defer to Phase 8** (planned Q2 2026):
- Time to stabilize features
- Migrations are safer after Phase M-6 (mobile Polish)
- Can reuse lessons from mobile routing

---

## Future Decision (Phase 8: React Router Migration)

**Plan**: Migrate to **React Router v7** with:

```typescript
// vite.config.ts
export default {
  plugins: [react()],
  // ... router plugin config
};

// src/routes.tsx
export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'wealth-score', element: <WealthScore /> },
      { path: 'wealth-score/history', element: <ScoreHistory /> },
      { path: 'tax-hub', element: <TaxHub /> },
      { path: 'crypto', element: <CryptoScreen /> },
      // ... all 20+ routes
    ]
  }
];

// src/App.tsx
export function App() {
  return <RouterProvider router={createBrowserRouter(routes)} />;
}
```

### Benefits of React Router Migration

1. **URL support** — Links like `/wealth-score` bookmarkable
2. **Browser history** — Back/forward button works
3. **Deep linking** — Can share `/wealth-score?profile=john`
4. **Refactoring safety** — Type-safe route definitions
5. **Code splitting** — Route-based lazy loading
6. **Standardized** — Aligns with React ecosystem conventions

### Phase 8 Roadmap

```
Phase 8A: Route Definitions
  - Define all routes in routes.tsx
  - No UI changes, test against current screens

Phase 8B: Sidebar & Navigation
  - Update <Sidebar /> to use <Link /> instead of setCurrentScreen
  - Update <Header /> breadcrumbs

Phase 8C: Nested Routes
  - Create /wealth-score/history as nested route
  - Create /tax-hub/:type as dynamic route

Phase 8D: Lazy Loading
  - React.lazy() per route for code splitting
  - Measure bundle size impact

Phase 8E: Testing
  - Vitest + React Router testing utilities
  - Test navigation, params, search queries

Phase 8F: Mobile Compatibility
  - Ensure shared routes work with Expo Router
  - May use different pattern on mobile (URL not applicable in app)
```

---

## Consequences of Current Decision

### Positive (Phases 0-7)
1. **Fast delivery** — String switch was quick to implement
2. **Low risk** — No external router dependency
3. **Simple debugging** — UI state directly tied to logic
4. **Suitable for prototyping** — Rapid iteration in Phases 1-4

### Negative (Current Pain)
1. **No URL support** — Can't share dashboard link
2. **Browser history broken** — Back button useless
3. **Scaling issue** — 24-case switch is hard to maintain
4. **Mobile incompatible** — Mobile uses Expo Router, web uses strings (divergence)
5. **Testing friction** — Manual testing only (no URL-based tests)

### Why Not Migrate Now?
- All feature work is complete; routing is stable
- Risk of breaking existing screens outweighs benefits
- Mobile is more important focus (Phase M-6)
- Can wait 3 months for Phase 8

---

## Consequences of Phase 8 Migration

### Positive
1. **Modern pattern** — Aligns with React ecosystem
2. **URL support** — Share `/wealth-score?profile=jane`
3. **Type-safe** — Routes defined in one place
4. **Code splitting** — Lazy load heavy screens
5. **Testing** — URLTestUtils for location/params
6. **Future-proof** — Easier for new team members

### Negative
1. **Refactoring risk** — Changes fundamental navigation
2. **Bundle size** — React Router adds ~15KB (gzipped ~5KB)
3. **Browser history complexity** — Edge cases with state sync
4. **Temporary divergence** — Mobile stays on Expo Router

### Mitigations
1. **Phased approach** — 5 sub-phases, test after each
2. **Feature freeze** — No new screens during Phase 8
3. **Rollback plan** — Keep git branch with old routing
4. **Browser compat** — Test on Safari, Chrome, Firefox, mobile browsers

---

## Alternatives Considered for Phase 8

### A. TanStack Router (formerly react-location)
**Pros:** Smaller (~8KB), modern API, search params support
**Cons:** Less mature ecosystem than React Router, fewer examples
**Decision:** React Router has better docs + community

### B. Vite Router (client-side file-based routing)
**Pros:** Zero config, auto-routes, very simple
**Cons:** Less flexible for nested routes, less control
**Decision:** React Router more explicit

### C. Keep String-Based Forever
**Pros:** No migration risk
**Cons:** Unfixable URL limitation, hard to scale
**Decision:** Rejected — must fix to support sharing features

---

## Related Decisions

- **ADR-001**: Monorepo — routing logic will be shared type defs only
- **ADR-002**: Tri-mode auth — routing must work in all auth modes

---

## Phase 7 Routing Issues (Known Limitations)

| Issue | Workaround | Phase 8 Fix |
|-------|-----------|-----------|
| Can't share score link | Copy/paste data | Deep link `/wealth-score/jane` |
| Back button broken | Manual navigation | Browser history works |
| 24 screens in switch | Comments & refactor | Route config object |
| No query params | State only | `?profile=jane&year=2026` |
| Hard to lazy load | Bundled together | React.lazy() per route |

---

## Implementation Timeline

```
Phases 0-7 (Complete): String-based routing
Phase M-0 to M-6: Keep string-based (parallel mobile work)
Phase 8 (Q2 2026): React Router migration
  - 8A: 1 week (routes defined)
  - 8B: 1 week (Sidebar + Header updated)
  - 8C: 1 week (nested/dynamic routes)
  - 8D: 1 week (code splitting + perf)
  - 8E: 1 week (test suite)
  - 8F: 1 week (mobile compat, docs)
  Total: 6 weeks

Post-Phase 8: URL sharing working end-to-end
```

---

## Phase 8 Definition

**Phase 8: URL Routing & Deep Linking**

**Goals:**
- [x] React Router v7 integrated
- [x] All 20+ screens accessible by URL
- [x] Deep linking works (share `/wealth-score?profile=jane`)
- [x] Browser back/forward works
- [x] Query params support (year, tier, sort)
- [x] Type-safe route definitions

**Success criteria:**
- `npm run build` succeeds with React Router
- All E2E tests pass with URL-based navigation
- Lighthouse score unchanged or improved
- No regression in existing screens

---

## Future (Post-Phase 8)

**Mobile:**
- Expo Router stays separate pattern
- Might share route definitions via shared/config/ (JSON)
- Both web and mobile have same screens, different routing

**Progressive enhancement:**
- Add search params (`/wealth-score?year=2025&sort=tier`)
- URL-based state restoration
- Share score card with query params

---

**Last updated**: 2026-03-06
**Status**: Accepted (current), Superseded (Phase 8 planned)
