/**
 * Edge Function: community-strategy
 * Community Hub — strategy submission with PII detection.
 *
 * PRIVACY:
 *  - Junior profiles receive 403 on all community endpoints
 *  - Strategy contributor_profile_id is NEVER exposed to other users
 *  - All submissions are scanned for PII patterns
 *  - Only avatar_character + wealth_tier are returned for contributors
 *
 * POST /community-strategy — Submit a new strategy
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { corsHeaders, handleCors } from '../_shared/cors.ts';
import { createUserClient, getProfileId } from '../_shared/supabase-admin.ts';
import { createAdminClient } from '../_shared/supabase-admin.ts';
import { hasPii, sanitizeText } from '../_shared/pii-check.ts';

const VALID_CATEGORIES = new Set(['tax', 'pillar', 'investment', 'savings', 'debt', 'crypto', 'protection']);
const VALID_TIERS = new Set(['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond']);
const VALID_DIFFICULTY = new Set(['easy', 'medium', 'hard']);

serve(async (req: Request) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ ok: false, error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const profileId = await getProfileId(req);
  if (!profileId) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Unauthorized' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Check if junior profile
  const supabase = createUserClient(req);
  const { data: profile } = await supabase
    .from('profiles')
    .select('profile_type')
    .eq('id', profileId)
    .single();

  if (profile?.profile_type === 'child') {
    return new Response(
      JSON.stringify({ ok: false, error: 'Community features are not available for junior profiles.' }),
      { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const body = await req.json();
  const { title, description, category, tier, difficulty, time_to_results } = body;

  // Validate required fields
  if (!title || !description || !category || !tier || !difficulty || !time_to_results) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Missing required fields' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  if (!VALID_CATEGORIES.has(category)) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Invalid category' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
  if (!VALID_TIERS.has(tier)) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Invalid tier' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
  if (!VALID_DIFFICULTY.has(difficulty)) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Invalid difficulty' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Check PII on full text BEFORE truncation
  const rawTitle = String(title);
  const rawDesc = String(description);
  if (hasPii(rawTitle) || hasPii(rawDesc)) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Content contains personal or financial information. Please remove it and try again.' }),
      { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Then sanitize and truncate
  const safeTitle = sanitizeText(rawTitle).slice(0, 100);
  const safeDesc = sanitizeText(rawDesc).slice(0, 600);
  const safeTime = sanitizeText(String(time_to_results)).slice(0, 32);

  if (safeTitle.length < 10 || safeDesc.length < 40) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Title must be >= 10 chars, description >= 40 chars.' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Insert strategy
  const { error: insertError } = await supabase
    .from('community_strategies')
    .insert({
      contributor_profile_id: profileId,
      title: safeTitle,
      description: safeDesc,
      category,
      tier,
      difficulty,
      time_to_results: safeTime,
    });

  if (insertError) {
    return new Response(
      JSON.stringify({ ok: false, error: insertError.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Award XP for sharing (using admin client for atomic update)
  const adminClient = createAdminClient();
  await adminClient
    .from('profiles')
    .update({
      xp: profile ? (profile as unknown as { xp: number }).xp + 100 : 100,
      wealth_coins: profile ? (profile as unknown as { wealth_coins: number }).wealth_coins + 10 : 10,
    })
    .eq('id', profileId);

  return new Response(
    JSON.stringify({ ok: true }),
    { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
});
