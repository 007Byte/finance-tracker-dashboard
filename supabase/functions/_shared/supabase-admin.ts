/**
 * Shared Supabase admin client for Edge Functions.
 * Uses service_role key for server-side operations (bypasses RLS).
 *
 * SECURITY: This client is ONLY used in Edge Functions (server-side).
 * NEVER expose the service_role key to the client.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export function createAdminClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Create a Supabase client scoped to the authenticated user.
 * Uses the user's JWT — all queries respect RLS policies.
 */
export function createUserClient(req: Request) {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

  const authHeader = req.headers.get('Authorization');

  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: { Authorization: authHeader ?? '' },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Get the authenticated user's profile_id from their JWT.
 * Returns null if not authenticated.
 */
export async function getProfileId(req: Request): Promise<string | null> {
  const client = createUserClient(req);
  const { data: { user }, error } = await client.auth.getUser();

  if (error || !user) return null;

  const { data: profile } = await client
    .from('profiles')
    .select('id')
    .eq('auth_user_id', user.id)
    .single();

  return profile?.id ?? null;
}
