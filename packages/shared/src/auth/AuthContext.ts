/**
 * packages/shared/src/auth/AuthContext.ts
 *
 * Platform-agnostic auth context definition for @wealthup/shared.
 *
 * This module exports:
 *   - AuthUser / AuthContextValue interfaces (shared types)
 *   - IS_DEMO_MODE constant (from config)
 *   - AuthContext (React Context) + useAuth() hook
 *
 * The PROVIDER (which holds the actual auth logic) lives in each platform app:
 *   Web:    src/auth/AuthContext.tsx  → uses localStorage + Supabase + Express
 *   Mobile: apps/mobile/src/auth/AuthProvider.tsx → uses expo-secure-store (Phase M-1)
 *
 * Hooks in packages/shared/src/hooks/ call useAuth() to get the current user.
 * The actual implementation is injected by whichever platform's Provider wraps the app.
 */

import { createContext, useContext } from 'react';
import { IS_DEMO_MODE } from '../config/demoMode.js';
import type { ProfileRole, SetupPayload } from '../types/index.js';

// Re-export for convenience — hooks in this package import IS_DEMO_MODE from here
export { IS_DEMO_MODE };

// ─── Auth User Shape ──────────────────────────────────────────────────────────

export interface AuthUser {
  /** JWT — in memory only (local mode), Supabase-managed (cloud), 'demo-token' (demo) */
  token: string;
  household_id: string;
  profile_id: string;
  role: ProfileRole;
  display_name: string;
  household_name: string;
  wealth_score: number;
  xp: number;
  level: number;
  wealth_coins: number;
  expires_at: number;
}

// ─── Context Value Interface ──────────────────────────────────────────────────

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isFirstRun: boolean;
  error: string | null;
  isDemoMode: boolean;
  isCloudMode: boolean;
  /** Local mode: login(householdId, pin). Cloud mode: login(email, password). */
  login: (idOrEmail: string, pinOrPassword: string) => Promise<boolean>;
  /** Setup creates household + profile + auth credentials */
  setup: (payload: SetupPayload) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

// ─── React Context ────────────────────────────────────────────────────────────

export const AuthContext = createContext<AuthContextValue | null>(null);

// ─── useAuth Hook ─────────────────────────────────────────────────────────────

/**
 * Returns the current auth context.
 * Must be called inside a component wrapped by the platform's AuthProvider.
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('[WealthUp] useAuth() must be used inside an AuthProvider.');
  }
  return ctx;
}
