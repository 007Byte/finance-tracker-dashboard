/**
 * Shared CORS headers for all Edge Functions.
 * Supabase Edge Functions run on Deno — use Deno-compatible imports.
 */

const ALLOWED_ORIGIN = Deno.env.get('APP_URL') ?? 'http://localhost:5173';

export const corsHeaders = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
};

/**
 * Handle CORS preflight requests.
 * Call this at the top of every Edge Function.
 */
export function handleCors(req: Request): Response | null {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  return null;
}
