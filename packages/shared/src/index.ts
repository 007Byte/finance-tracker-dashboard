/**
 * packages/shared/src/index.ts
 *
 * Main barrel for @wealthup/shared.
 * Both web (Vite) and mobile (Metro/Expo) import from this package.
 *
 * Usage:
 *   import { useWealthScore, calculateWealthScore } from '@wealthup/shared';
 *   import { useWealthScore } from '@wealthup/shared/hooks/useWealthScore';
 */

// ─── Types ────────────────────────────────────────────────────────────────────
export * from './types/index.js';

// ─── Utils ────────────────────────────────────────────────────────────────────
export * from './utils/wealthScore.js';
export * from './utils/xpEngine.js';
export * from './utils/matchScore.js';
export * from './utils/sanitize.js';
export * from './utils/validation.js';
export * from './utils/generateVarianceReport.js';
// Note: encryption exports are adapter-specific — import from '@wealthup/shared/adapters'

// ─── Config ───────────────────────────────────────────────────────────────────
export * from './config/badges.js';
export * from './config/avatarTiers.js';
export * from './config/tierInvestments.js';
export * from './config/aiPrompts.js';
export * from './config/xpConstants.js';
export * from './config/taxLimits.js';
export * from './config/demoMode.js';
// Note: env exports are adapter-specific — use webEnvAdapter.get() instead of getConfig()

// ─── Data ─────────────────────────────────────────────────────────────────────
export * from './data/mockData.js';
export * from './data/communitySeeds.js';

// ─── Services ─────────────────────────────────────────────────────────────────
export * from './services/logger.js';
export * from './services/apiClient.js';
// Note: aiCoach is exported separately due to platform adapter requirements

// ─── Hooks ────────────────────────────────────────────────────────────────────
export * from './hooks/useWealthScore.js';
export * from './hooks/useGamification.js';
export * from './hooks/usePillars.js';
export * from './hooks/useProfiles.js';
export * from './hooks/useHousehold.js';
export * from './hooks/useScoreHistory.js';
export * from './hooks/useTaxVehicles.js';
export * from './hooks/useCryptoWallets.js';
export * from './hooks/useCryptoYield.js';
export * from './hooks/usePermissions.js';
export * from './hooks/useAiNudges.js';
export * from './hooks/useOnlineStatus.js';
export * from './hooks/usePrivacyMode.js';
// Note: useFocusOnChange is web-only (DOM) — not exported from shared barrel

// ─── Auth Context (platform-agnostic context + hook) ─────────────────────────
// Note: IS_DEMO_MODE is intentionally NOT re-exported here — it's already in
// the Config section above. Only re-export the context/hook/types.
export { AuthContext, useAuth } from './auth/AuthContext.js';
export type { AuthUser, AuthContextValue } from './auth/AuthContext.js';

// ─── Platform Adapters ────────────────────────────────────────────────────────
export * from './adapters/types.js';
// Web adapter implementations are in '@wealthup/shared/adapters'
// Mobile adapters will be in 'apps/mobile/src/adapters/native.ts'

// ─── Supabase / API Layer ─────────────────────────────────────────────────────
export * from './lib/api.js';
// Note: supabase.ts client singleton is exported separately (nullable)
export * from './lib/database.types.js';
