/**
 * src/auth/AuthContext.tsx
 * Authentication context for WealthUp — tri-mode auth layer.
 *
 * Three operating modes (checked in priority order):
 *   1. Demo Mode  (VITE_DEMO_MODE=true) — mock data, no backend
 *   2. Cloud Mode  (Supabase configured)  — Supabase Auth (email/password)
 *   3. Local Mode  (Express backend)     — PIN/JWT via Express API
 *
 * Security rules:
 *  - Cloud mode: Supabase manages JWT refresh + session persistence.
 *  - Local mode: JWT token in MEMORY ONLY (not localStorage, not sessionStorage).
 *  - Session auto-expires after 30 minutes of inactivity (local mode).
 *  - On refresh/reload in local mode, user must re-authenticate.
 *
 * The AuthContextValue interface is IDENTICAL across all three modes so
 * downstream components (LoginScreen, ProfileContext, etc.) work unchanged.
 */

import {
  useState,
  useCallback,
  useEffect,
  useRef,
  ReactNode,
} from 'react';
// Auth context definition comes from the shared package (same context object
// shared between web AuthProvider and all hooks that call useAuth())
import {
  AuthContext,
  AuthUser,
  AuthContextValue,
  IS_DEMO_MODE,
  useAuth,
} from '@wealthup/shared/auth/AuthContext';
export { IS_DEMO_MODE, useAuth };
export type { AuthUser, AuthContextValue };
import { API_BASE_URL } from '../config/env.js';
import { DEMO_AUTH_USER } from '../data/mockData.js';
import { supabase, isCloudEnabled } from '../lib/supabase.js';
import type { ProfileRole, SetupPayload } from '../types/index.js';
import { logger } from '@wealthup/shared/services/logger';

// ─── Types ────────────────────────────────────────────────────────────────────

// AuthUser interface imported from @wealthup/shared

// AuthContextValue interface imported from @wealthup/shared

// AuthContext imported from @wealthup/shared

const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

// ─── Cloud Auth Helpers ───────────────────────────────────────────────────────

/**
 * After Supabase Auth sign-in, load the WealthUp profile data
 * from the profiles + households tables.
 */
async function loadCloudProfile(accessToken: string): Promise<AuthUser | null> {
  if (!supabase) return null;

  const { data: { user: authUser }, error: userErr } = await supabase.auth.getUser();
  if (userErr || !authUser) return null;

  // Get the profile linked to this auth user
  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('auth_user_id', authUser.id)
    .single();

  if (profileErr || !profile) return null;

  // Get the household
  const { data: household, error: hhErr } = await supabase
    .from('households')
    .select('*')
    .eq('id', profile.household_id)
    .single();

  if (hhErr || !household) return null;

  return {
    token: accessToken,
    household_id: household.id,
    profile_id: profile.id,
    role: profile.role as ProfileRole,
    display_name: profile.display_name,
    household_name: household.name,
    wealth_score: household.wealth_score ?? 0,
    xp: profile.xp ?? 0,
    level: profile.level ?? 1,
    wealth_coins: profile.wealth_coins ?? 0,
    expires_at: Date.now() + SESSION_TIMEOUT_MS,
  };
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFirstRun, setIsFirstRun] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cloudMode = isCloudEnabled();

  // ── Initialization ─────────────────────────────────────────────────────────

  useEffect(() => {
    // 1. Demo mode: auto-login
    if (IS_DEMO_MODE) {
      const t = setTimeout(() => {
        setUser(DEMO_AUTH_USER as AuthUser);
        setIsLoading(false);
      }, 600);
      return () => clearTimeout(t);
    }

    // 2. Cloud mode: check Supabase session
    if (cloudMode && supabase) {
      async function initCloudAuth() {
        try {
          const { data: { session } } = await supabase!.auth.getSession();
          if (session?.access_token) {
            const profile = await loadCloudProfile(session.access_token);
            if (profile) {
              setUser(profile);
              setIsFirstRun(false);
            } else {
              // Authenticated but no profile — treat as first run
              // (User signed up but didn't complete setup)
              setIsFirstRun(true);
            }
          } else {
            // No session — check if any profiles exist to determine first run
            setIsFirstRun(true);
          }
        } catch (err) {
          logger.warn('auth', 'Cloud auth initialization failed', { err: err instanceof Error ? err.message : String(err) });
          setIsFirstRun(true);
        } finally {
          setIsLoading(false);
        }
      }
      initCloudAuth();

      // Listen for auth state changes (sign in, sign out, token refresh)
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (event === 'SIGNED_IN' && session?.access_token) {
            const profile = await loadCloudProfile(session.access_token);
            if (profile) {
              setUser(profile);
              setIsFirstRun(false);
            }
          } else if (event === 'SIGNED_OUT') {
            setUser(null);
          } else if (event === 'TOKEN_REFRESHED' && session?.access_token) {
            setUser((prev) =>
              prev ? { ...prev, token: session.access_token } : prev
            );
          }
        }
      );

      return () => {
        subscription.unsubscribe();
      };
    }

    // 3. Local mode: check if household exists
    async function checkStatus() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/status`);
        const json = await res.json();
        setIsFirstRun(!json.data?.has_household);
      } catch (err) {
        logger.warn('auth', 'Local auth status check failed', { err: err instanceof Error ? err.message : String(err) });
        setIsFirstRun(true);
      } finally {
        setIsLoading(false);
      }
    }
    checkStatus();
  }, [cloudMode]);

  // ── Inactivity timeout (local mode only) ──────────────────────────────────

  const resetInactivityTimer = useCallback(() => {
    if (IS_DEMO_MODE || cloudMode) return; // Supabase handles its own session refresh
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      setUser(null);
      setError('Session expired due to inactivity. Please log in again.');
    }, SESSION_TIMEOUT_MS);
  }, [cloudMode]);

  useEffect(() => {
    if (!user || IS_DEMO_MODE || cloudMode) return;
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, resetInactivityTimer));
    resetInactivityTimer();
    return () => {
      events.forEach((e) => window.removeEventListener(e, resetInactivityTimer));
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [user, resetInactivityTimer, cloudMode]);

  // ── Login ─────────────────────────────────────────────────────────────────

  const login = useCallback(async (idOrEmail: string, pinOrPassword: string): Promise<boolean> => {
    if (IS_DEMO_MODE) {
      setUser(DEMO_AUTH_USER as AuthUser);
      return true;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Cloud mode: Supabase Auth email/password
      if (cloudMode && supabase) {
        const { data, error: authErr } = await supabase.auth.signInWithPassword({
          email: idOrEmail,
          password: pinOrPassword,
        });

        if (authErr) {
          setError(authErr.message);
          return false;
        }

        if (!data.session?.access_token) {
          setError('Login failed — no session returned.');
          return false;
        }

        const profile = await loadCloudProfile(data.session.access_token);
        if (!profile) {
          setError('Login succeeded but no WealthUp profile found. Please complete setup.');
          return false;
        }

        setUser(profile);
        return true;
      }

      // Local mode: Express API PIN/JWT
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ household_id: idOrEmail, pin: pinOrPassword }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? 'Login failed'); return false; }

      const meRes = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${json.data.token}` },
      });
      const meJson = await meRes.json();
      if (!meJson.ok) { setError('Failed to load profile'); return false; }

      setUser({
        token: json.data.token,
        household_id: json.data.household_id,
        profile_id: json.data.profile_id,
        role: json.data.role,
        display_name: meJson.data.display_name,
        household_name: meJson.data.household_name,
        wealth_score: meJson.data.wealth_score,
        xp: meJson.data.xp,
        level: meJson.data.level,
        wealth_coins: meJson.data.wealth_coins,
        expires_at: Date.now() + SESSION_TIMEOUT_MS,
      });
      return true;
    } catch (err) {
      logger.warn('auth', 'Login failed', { err: err instanceof Error ? err.message : String(err) });
      setError('Unable to connect to server. Make sure the backend is running.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [cloudMode]);

  // ── First-run Setup ───────────────────────────────────────────────────────

  const setup = useCallback(async (payload: SetupPayload): Promise<boolean> => {
    if (IS_DEMO_MODE) {
      setUser(DEMO_AUTH_USER as AuthUser);
      return true;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Cloud mode: Supabase Auth signup → create household + profile
      if (cloudMode && supabase) {
        const email = payload.email;
        const password = payload.password ?? payload.pin;

        if (!email) {
          setError('Email is required for cloud sign-up.');
          return false;
        }

        // 1. Sign up with Supabase Auth
        const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpErr) {
          setError(signUpErr.message);
          return false;
        }

        const authUserId = signUpData.user?.id;
        if (!authUserId) {
          setError('Sign-up succeeded but no user ID returned. Check your email for confirmation.');
          return false;
        }

        // 2. If email confirmation is required, Supabase won't auto-sign-in.
        //    Try to sign in immediately (works if confirm_email is disabled).
        let accessToken = signUpData.session?.access_token;
        if (!accessToken) {
          const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (signInErr) {
            // Email confirmation likely required
            setError('Account created! Please check your email to confirm, then log in.');
            setIsFirstRun(false);
            return false;
          }
          accessToken = signInData.session?.access_token;
        }

        if (!accessToken) {
          setError('Sign-up succeeded. Please check your email to confirm your account.');
          setIsFirstRun(false);
          return false;
        }

        // 3. Create household and profile via Supabase (RLS allows inserts for authenticated users)
        const { data: household, error: hhErr } = await supabase
          .from('households')
          .insert({
            name: payload.household_name,
            household_type: payload.household_type,
          })
          .select()
          .single();

        if (hhErr || !household) {
          setError(hhErr?.message ?? 'Failed to create household.');
          return false;
        }

        const { error: profileErr } = await supabase
          .from('profiles')
          .insert({
            household_id: household.id,
            auth_user_id: authUserId,
            role: 'admin',
            profile_type: 'adult',
            display_name: payload.admin_display_name,
          });

        if (profileErr) {
          setError(profileErr.message);
          return false;
        }

        // 4. Load the full profile into auth state
        const authProfile = await loadCloudProfile(accessToken);
        if (authProfile) {
          setUser(authProfile);
          setIsFirstRun(false);
          return true;
        }

        setError('Setup complete but failed to load profile. Try logging in.');
        return false;
      }

      // Local mode: Express API setup
      const res = await fetch(`${API_BASE_URL}/api/auth/setup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? 'Setup failed'); return false; }
      return login(json.data.household_id, payload.pin);
    } catch (err) {
      logger.warn('auth', 'Setup failed', { err: err instanceof Error ? err.message : String(err) });
      setError('Unable to connect to server. Make sure the backend is running.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [cloudMode, login]);

  // ── Logout ────────────────────────────────────────────────────────────────

  const logout = useCallback(() => {
    if (cloudMode && supabase) {
      supabase.auth.signOut().catch(() => {});
    } else if (!IS_DEMO_MODE && user) {
      fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${user.token}` },
      }).catch(() => {});
    }
    setUser(null);
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
  }, [cloudMode, user]);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isFirstRun,
        error,
        isDemoMode: IS_DEMO_MODE,
        isCloudMode: cloudMode,
        login,
        setup,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// useAuth hook imported from @wealthup/shared
