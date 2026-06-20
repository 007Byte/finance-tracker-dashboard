/**
 * src/config/demoMode.ts
 * Centralized demo mode configuration.
 *
 * VITE_DEMO_MODE=true enables:
 * - Backend bypass
 * - Mock data injection
 * - Auto-authentication
 * - Instant AI coach responses (no real API calls)
 *
 * This is the single source of truth for demo mode detection across the app.
 */

export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

/**
 * Get demo mode status.
 * Prefer using IS_DEMO_MODE constant directly, but this function is
 * available for dynamic checks if needed.
 */
export function isDemoMode(): boolean {
  return IS_DEMO_MODE;
}
