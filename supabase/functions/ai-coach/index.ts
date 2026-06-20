/**
 * Edge Function: ai-coach
 * Proxies AI Coach requests to Anthropic's Claude API.
 *
 * SECURITY:
 *  - ANTHROPIC_API_KEY lives server-side only (Supabase secrets)
 *  - User message is validated for PII before sending to Claude
 *  - Context is aggregated/anonymized (no raw financial data)
 *  - Chat history capped at 50 messages per profile
 *
 * Endpoints:
 *   POST /ai-coach         — Send message, get AI response
 *   GET  /ai-coach/history — Get chat history for current profile
 *   DELETE /ai-coach/history — Clear chat history
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { corsHeaders, handleCors } from '../_shared/cors.ts';
import { createUserClient, getProfileId } from '../_shared/supabase-admin.ts';
import { hasPii } from '../_shared/pii-check.ts';

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MAX_HISTORY = 50;

serve(async (req: Request) => {
  // CORS preflight
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  const url = new URL(req.url);
  const profileId = await getProfileId(req);

  if (!profileId) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Unauthorized' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const supabase = createUserClient(req);

  // ─── GET /ai-coach/history ──────────────────────────────────
  if (req.method === 'GET' && url.pathname.endsWith('/history')) {
    const { data, error } = await supabase
      .from('coach_messages')
      .select('id, role, content, created_at')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: true })
      .limit(MAX_HISTORY);

    if (error) {
      return new Response(
        JSON.stringify({ ok: false, error: error.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // ─── DELETE /ai-coach/history ───────────────────────────────
  if (req.method === 'DELETE' && url.pathname.endsWith('/history')) {
    const { error } = await supabase
      .from('coach_messages')
      .delete()
      .eq('profile_id', profileId);

    if (error) {
      return new Response(
        JSON.stringify({ ok: false, error: error.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // ─── POST /ai-coach ────────────────────────────────────────
  if (req.method === 'POST') {
    const body = await req.json();
    const { message, context } = body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Message is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // PII check — block messages containing sensitive data
    if (hasPii(message)) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'Your message appears to contain personal information (phone, email, SSN, or financial account numbers). Please rephrase without sensitive data.',
        }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get recent history for conversational context
    const { data: history } = await supabase
      .from('coach_messages')
      .select('role, content')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: true })
      .limit(20);

    // Build system prompt with aggregated context (no raw financials)
    const systemPrompt = buildSystemPrompt(context);

    // Build message array for Claude
    const messages = [
      ...(history ?? []).map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user' as const, content: message.trim().slice(0, 2000) },
    ];

    // Call Anthropic API
    const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
    const model = Deno.env.get('ANTHROPIC_COACH_MODEL') ?? 'claude-sonnet-4-5-20250929';

    if (!apiKey) {
      return new Response(
        JSON.stringify({ ok: false, error: 'AI Coach is not configured' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    try {
      const anthropicResponse = await fetch(ANTHROPIC_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          system: systemPrompt,
          messages,
        }),
      });

      if (!anthropicResponse.ok) {
        const errBody = await anthropicResponse.text();
        console.error('[ai-coach] Anthropic API error:', anthropicResponse.status, errBody);
        return new Response(
          JSON.stringify({ ok: false, error: 'AI Coach temporarily unavailable' }),
          { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const result = await anthropicResponse.json();
      const assistantMessage = result.content?.[0]?.text ?? 'I apologize, but I was unable to generate a response.';

      // Save both messages to history
      await supabase.from('coach_messages').insert([
        { profile_id: profileId, role: 'user', content: message.trim().slice(0, 2000) },
        { profile_id: profileId, role: 'assistant', content: assistantMessage },
      ]);

      // Trim history if over limit
      const { count } = await supabase
        .from('coach_messages')
        .select('id', { count: 'exact', head: true })
        .eq('profile_id', profileId);

      if (count && count > MAX_HISTORY) {
        const { data: oldest } = await supabase
          .from('coach_messages')
          .select('id')
          .eq('profile_id', profileId)
          .order('created_at', { ascending: true })
          .limit(count - MAX_HISTORY);

        if (oldest && oldest.length > 0) {
          await supabase
            .from('coach_messages')
            .delete()
            .in('id', oldest.map((r: { id: string }) => r.id));
        }
      }

      return new Response(
        JSON.stringify({ ok: true, data: { role: 'assistant', content: assistantMessage } }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } catch (err) {
      console.error('[ai-coach] Error:', err);
      return new Response(
        JSON.stringify({ ok: false, error: 'AI Coach error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  }

  return new Response(
    JSON.stringify({ ok: false, error: 'Method not allowed' }),
    { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
});

/**
 * Build the system prompt using aggregated, anonymized context.
 * SECURITY: No raw account numbers, balances, wallet addresses, or PII.
 */
function buildSystemPrompt(context?: Record<string, unknown>): string {
  const base = `You are WealthUp AI Wealth Coach — a friendly, knowledgeable financial guide.
You help users build wealth through practical, actionable advice.

RULES:
- Never ask for or reference specific account numbers, SSNs, or bank details
- Give general financial education, not personalized investment advice
- Always recommend consulting a licensed financial advisor for specific investment decisions
- Be encouraging and celebrate progress
- Explain concepts simply, avoiding jargon unless the user is advanced
- Reference the WealthUp system: Wealth Score (0-850), Income Pillars, Tax Vehicles, etc.`;

  if (!context) return base;

  return `${base}

USER CONTEXT (aggregated, anonymous):
- Wealth Tier: ${context.tier ?? 'unknown'}
- Wealth Score: ${context.wealthScore ?? 'unknown'}/850
- Income Pillars: ${context.pillarCount ?? 0} (types: ${(context.pillarTypes as string[])?.join(', ') || 'none'})
- Savings Rate: ${context.savingsRatePercent ?? 'unknown'}%
- Debt-to-Income: ${context.debtToIncomePercent ?? 'unknown'}%
- Tax Vehicles Used: ${context.taxVehiclesUtilized ?? 0}
- Has Crypto: ${context.cryptoHoldings ? 'Yes' : 'No'}
- Top Weakness: ${context.topWeaknessCategory ?? 'unknown'}
- Household Type: ${context.householdType ?? 'unknown'}
- Level: ${context.level ?? 1}
- Active Challenges: ${(context.currentChallenges as string[])?.join(', ') || 'none'}`;
}
