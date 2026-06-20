/**
 * src/lib/supabase.ts
 * Supabase client singleton for WealthUp.
 *
 * SECURITY:
 *  - Uses the ANON key (public, RLS-gated) — never the service_role key on the client.
 *  - All data access is gated by Row-Level Security policies in Postgres.
 *  - Auth tokens are automatically attached to every request by the client.
 *
 * ENV VARS (set in .env):
 *   VITE_SUPABASE_URL       — e.g. https://xyzproject.supabase.co
 *   VITE_SUPABASE_ANON_KEY  — public anon key (safe to expose)
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types.js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Supabase] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
    'Cloud features are disabled — running in local/demo mode.'
  );
}

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 2,
        },
      },
    })
  : null;

/**
 * Check if Supabase is configured and available.
 * Components should use this to fall back to local/demo mode gracefully.
 */
export function isCloudEnabled(): boolean {
  return supabase !== null;
}

/**
 * Get the Supabase client, throwing if not configured.
 * Use in code paths that absolutely require cloud connectivity.
 */
export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }
  return supabase;
}
