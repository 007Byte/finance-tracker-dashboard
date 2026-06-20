# ADR-001: Adopt Monorepo Architecture with npm Workspaces

**Date**: 2025-09-15
**Status**: Accepted
**Decision Owner**: Architecture Team

---

## Context

WealthUp needed to share code between multiple platforms:
- React 19 web app (frontend)
- React Native mobile app (iOS/Android)
- Express backend (Node.js)
- Supabase Edge Functions (TypeScript/Deno)

All platforms needed the same business logic:
- Wealth score calculation
- XP engine
- Validation schemas
- Type definitions
- AI prompt templates
- Encryption utilities

### Problems with Alternative Approaches

**Multi-package npm registry:** Would require publishing to npm, managing versions, slower iteration
**Copy-paste code:** Risk of divergence, bugs fixed in web but not mobile
**Shared git submodule:** Complex to manage, CI/CD pain

---

## Decision

Adopt a **monorepo** structure using **npm workspaces** with the following layout:

```
finance-tracker-dashboard/
├── packages/
│   └── shared/                  # Shared business logic (18,000 LOC)
│       ├── src/
│       │   ├── config/          # xpConstants, badges, tierInvestments, etc.
│       │   ├── types/           # 30+ TypeScript interfaces
│       │   ├── utils/           # wealthScore, xpEngine, encryption, validation
│       │   ├── services/        # aiCoach, apiClient, logger
│       │   ├── hooks/           # 12 custom React hooks
│       │   └── data/            # mockData, communitySeeds
│       └── package.json
├── apps/
│   ├── web/                     # React 19 frontend (from src/)
│   └── mobile/                  # React Native app (future)
├── server/                      # Express backend (local structure)
├── supabase/                    # Postgres schema + Edge Functions
└── package.json                 # Root workspace config
```

### Workspace Configuration

```json
{
  "workspaces": [
    "packages/*",
    "apps/*"
  ]
}
```

Each workspace has its own:
- `package.json` with dependencies
- `tsconfig.json` (inherits from root)
- `src/` directory

**Shared package** (`packages/shared/`) exports:
```typescript
export * from '@wealthup/shared';  // In web and mobile apps
```

---

## Consequences

### Positive

1. **Single source of truth** — Business logic in one place
2. **Faster iteration** — No npm publish cycle, instant updates
3. **Type safety** — TypeScript types shared across platforms
4. **Reduced bugs** — Wealth score fix applies to web and mobile automatically
5. **Easier refactoring** — Change once, all platforms updated
6. **Smaller mobile bundle** — Code reuse reduces app size
7. **Consistent behavior** — Algorithms identical across platforms

### Negative

1. **Tooling complexity** — Need to understand workspace structure
2. **Monorepo size** — ~1,500 MB with node_modules (manageable with .gitignore)
3. **Dependency conflicts** — Web needs React 19, Mobile needs React Native; need careful versioning
4. **CI/CD complexity** — Must test all affected packages on code change
5. **Bundling overhead** — Build tools must handle cross-workspace dependencies

### Mitigations

**Dependency conflicts:**
- Use `npm@10+` workspace resolution
- Platform adapters in shared code (e.g., `encryption.ts` has Web Crypto + expo-crypto variants)
- Separate `devDependencies` per workspace

**Monorepo size:**
- `.gitignore` node_modules
- Use `npm ci` in CI/CD (faster than npm install)
- Consider pnpm as alternative (smaller disk footprint)

**CI/CD:**
- GitHub Actions on monorepo runs tests for all changed workspaces
- Lint, test, build before any commit

---

## Alternatives Considered

### A. Separate npm Packages
**Pros:** Clear separation, version control
**Cons:** Publish cycle friction, version mismatch risks, harder to iterate
**Rejected:** Too slow for development

### B. Copy-Paste Code (No Monorepo)
**Pros:** No tooling complexity
**Cons:** Divergence bugs, maintenance nightmare, wrong place to fix issues
**Rejected:** Unacceptable technical debt

### C. Shared Git Submodule
**Pros:** Feels cleaner than monorepo
**Cons:** Nightmare in CI/CD, hard to clone, merge conflicts common
**Rejected:** Poor developer experience

---

## Related Decisions

- **ADR-002**: Tri-mode authentication (demo/cloud/local)
- **ADR-003**: String-based routing (will be superseded by React Router in Phase 8)

---

## Implementation Checklist

- [x] Create `packages/shared/` directory structure
- [x] Move shared types, utils, config to `packages/shared/src/`
- [x] Update `packages/shared/package.json` with exports
- [x] Update `package.json` root with workspaces
- [x] Refactor web imports from `src/` to `@wealthup/shared`
- [x] Test full build (web + mobile)
- [x] Update CLAUDE.md with monorepo instructions
- [x] Verify TypeScript strict mode in all workspaces

---

## Future

**Mobile app** (`apps/mobile/`) will be added in Phase M-0, importing from `@wealthup/shared` using the same structure.

**Potential migration to pnpm** if disk usage becomes issue (pnpm uses symlinks vs duplicated node_modules).

---

**Last updated**: 2026-03-06
