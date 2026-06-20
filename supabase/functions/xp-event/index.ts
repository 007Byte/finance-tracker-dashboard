/**
 * Edge Function: xp-event
 * Server-authoritative XP calculation — prevents client-side cheating.
 *
 * SECURITY:
 *  - XP values are calculated server-side based on event_type
 *  - Streak multipliers are computed from actual xp_events timestamps
 *  - Client cannot specify arbitrary XP amounts
 *
 * POST /xp-event — Fire an XP event
 * GET  /xp-event/summary — Get gamification summary for current profile
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { corsHeaders, handleCors } from '../_shared/cors.ts';
import { createUserClient, getProfileId } from '../_shared/supabase-admin.ts';
import { createAdminClient } from '../_shared/supabase-admin.ts';

// XP reward table — single source of truth (mirrors types/index.ts)
const XP_REWARDS: Record<string, { xp: number; coins: number }> = {
  connect_account:     { xp: 50,  coins: 5 },
  add_pillar:          { xp: 100, coins: 10 },
  hit_goal:            { xp: 150, coins: 15 },
  improve_score:       { xp: 25,  coins: 2 },
  daily_checkin:       { xp: 10,  coins: 1 },
  complete_tax_action: { xp: 75,  coins: 7 },
  add_crypto_wallet:   { xp: 50,  coins: 5 },
  share_strategy:      { xp: 100, coins: 10 },
  strategy_adopted:    { xp: 25,  coins: 2 },
};

serve(async (req: Request) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  const profileId = await getProfileId(req);
  if (!profileId) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Unauthorized' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const url = new URL(req.url);
  const supabase = createUserClient(req);
  const adminClient = createAdminClient();

  // ─── GET /xp-event/summary ─────────────────────────────────
  if (req.method === 'GET' && url.pathname.endsWith('/summary')) {
    // Get profile XP and level
    const { data: profile } = await supabase
      .from('profiles')
      .select('xp, level, wealth_coins')
      .eq('id', profileId)
      .single();

    // Get badge count
    const { count: badgeCount } = await supabase
      .from('badges')
      .select('id', { count: 'exact', head: true })
      .eq('profile_id', profileId);

    // Calculate streak days
    const streakDays = await calculateStreak(supabase, profileId);

    return new Response(
      JSON.stringify({
        ok: true,
        data: {
          xp: profile?.xp ?? 0,
          level: profile?.level ?? 1,
          wealth_coins: profile?.wealth_coins ?? 0,
          badges: badgeCount ?? 0,
          streak_days: streakDays,
        },
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // ─── POST /xp-event ────────────────────────────────────────
  if (req.method === 'POST') {
    const body = await req.json();
    const { event_type, description } = body;

    if (!event_type || !XP_REWARDS[event_type]) {
      return new Response(
        JSON.stringify({ ok: false, error: `Invalid event_type. Valid types: ${Object.keys(XP_REWARDS).join(', ')}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const reward = XP_REWARDS[event_type];

    // Calculate streak multiplier
    const streakDays = await calculateStreak(supabase, profileId);
    let multiplier = 1;
    if (streakDays >= 30) multiplier = 3;
    else if (streakDays >= 7) multiplier = 2;

    const finalXp = Math.round(reward.xp * multiplier);
    const finalCoins = Math.round(reward.coins * multiplier);

    // Insert XP event
    const { error: insertError } = await supabase
      .from('xp_events')
      .insert({
        profile_id: profileId,
        event_type,
        xp_earned: finalXp,
        coins_earned: finalCoins,
        description: description?.slice(0, 200) ?? `${event_type} (+${finalXp} XP)`,
      });

    if (insertError) {
      return new Response(
        JSON.stringify({ ok: false, error: insertError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Update profile totals (use admin client to bypass RLS for atomic update)
    const { data: currentProfile } = await adminClient
      .from('profiles')
      .select('xp, wealth_coins')
      .eq('id', profileId)
      .single();

    if (currentProfile) {
      const newXp = (currentProfile.xp ?? 0) + finalXp;
      const newCoins = (currentProfile.wealth_coins ?? 0) + finalCoins;
      const newLevel = calculateLevel(newXp);

      await adminClient
        .from('profiles')
        .update({ xp: newXp, wealth_coins: newCoins, level: newLevel })
        .eq('id', profileId);
    }

    return new Response(
      JSON.stringify({
        ok: true,
        data: {
          xp_earned: finalXp,
          coins_earned: finalCoins,
          multiplier,
          streak_days: streakDays,
        },
      }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  return new Response(
    JSON.stringify({ ok: false, error: 'Method not allowed' }),
    { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
});

/**
 * Calculate consecutive check-in days from XP events.
 */
async function calculateStreak(
  supabase: ReturnType<typeof createUserClient>,
  profileId: string
): Promise<number> {
  const { data: events } = await supabase
    .from('xp_events')
    .select('created_at')
    .eq('profile_id', profileId)
    .eq('event_type', 'daily_checkin')
    .order('created_at', { ascending: false })
    .limit(90);  // Max 90 days lookback

  if (!events || events.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkinDays = new Set(
    events.map((e: { created_at: string }) => {
      const d = new Date(e.created_at);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    })
  );

  for (let i = 0; i < 90; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    if (checkinDays.has(checkDate.getTime())) {
      streak++;
    } else if (i > 0) {
      break;  // Allow today to not have a checkin yet
    }
  }

  return streak;
}

/**
 * Calculate level from total XP (mirrors LEVELS from types/index.ts).
 */
function calculateLevel(xp: number): number {
  if (xp >= 30000) return 7;
  if (xp >= 15000) return 6;
  if (xp >= 7500)  return 5;
  if (xp >= 3500)  return 4;
  if (xp >= 1500)  return 3;
  if (xp >= 500)   return 2;
  return 1;
}
