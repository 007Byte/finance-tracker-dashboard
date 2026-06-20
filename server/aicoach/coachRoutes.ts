/**
 * server/aicoach/coachRoutes.ts
 * WealthUp AI Wealth Coach — Express backend proxy.
 *
 * SECURITY:
 *  - API key lives in process.env.ANTHROPIC_API_KEY — NEVER exposed to the browser.
 *  - Only accepts aggregated CoachContext (no PII, no dollar amounts, no account numbers).
 *  - Chat history persisted to coach_messages table (role + content only).
 *  - Rate-limited via the global server middleware.
 *  - All inputs validated before forwarding to Anthropic SDK.
 *
 * Endpoints:
 *   POST /api/coach         — send a message, get AI reply
 *   GET  /api/coach/history — last N messages for the profile
 *   DELETE /api/coach/history — clear chat history for the profile
 */

import { Router } from 'express';
import type { Request, Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import crypto from 'crypto';
import db from '../db/client.js';
import { requireAuth } from '../auth/authMiddleware.js';

const router = Router();
router.use(requireAuth);

// ─── Circuit Breaker for Anthropic API (IR-4) ──────────────────────────────
// If Anthropic returns 503s on every request, this prevents indefinite retries
// and resource exhaustion. After 5 failures, the breaker opens for 60 seconds.
class CircuitBreaker {
  private failures = 0;
  private lastFailure = 0;
  private readonly threshold = 5;    // open after 5 consecutive failures
  private readonly resetAfterMs = 60_000; // try again after 60s

  isOpen(): boolean {
    if (this.failures < this.threshold) return false;
    if (Date.now() - this.lastFailure > this.resetAfterMs) {
      this.failures = 0; // half-open: allow next request through
      return false;
    }
    return true;
  }

  recordFailure(): void {
    this.failures++;
    this.lastFailure = Date.now();
  }

  recordSuccess(): void {
    this.failures = 0;
  }
}

const anthropicCircuit = new CircuitBreaker();

// ─── Coach-specific rate limiting (per profile) ─────────────────────────────
const coachLimits = new Map<string, { count: number; resetAt: number }>();
const COACH_RATE_LIMIT = 20;  // 20 messages per minute per profile
const COACH_RATE_WINDOW = 60_000;

function checkCoachRateLimit(profileId: string): boolean {
  const now = Date.now();
  const record = coachLimits.get(profileId);
  if (!record || now > record.resetAt) {
    coachLimits.set(profileId, { count: 1, resetAt: now + COACH_RATE_WINDOW });
    return true;
  }
  record.count++;
  return record.count <= COACH_RATE_LIMIT;
}

// ─── Anthropic client (lazy-initialised so missing key doesn't crash server) ──
let _anthropic: Anthropic | null = null;
function getAnthropic(): Anthropic {
  if (!_anthropic) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey.trim() === '') {
      throw new Error('ANTHROPIC_API_KEY is not configured on the server.');
    }
    _anthropic = new Anthropic({ apiKey: apiKey.trim() });
  }
  return _anthropic;
}

// ─── Constants ─────────────────────────────────────────────────────────────────
const COACH_MODEL =
  process.env.ANTHROPIC_COACH_MODEL ?? 'claude-sonnet-4-5-20250929';
const MAX_TOKENS = 1024;
const HISTORY_LIMIT = 10; // messages sent to Claude for context
const DB_HISTORY_LIMIT = 50; // messages stored per profile

// ─── PII Guard: disallow any message containing patterns that look like
//     account numbers, dollar amounts, or SSNs. ─────────────────────────────────
const PII_PATTERNS = [
  /\$[\d,]{4,}/,            // dollar amounts  $1,234
  /\b\d{4}[\s-]\d{4}[\s-]\d{4}[\s-]\d{4}\b/, // card-like numbers
  /\b\d{3}-\d{2}-\d{4}\b/, // SSN pattern
  /\b[A-Z]{2}\d{6,}\b/,    // account numbers (letters + digits)
];

function containsPII(text: string): boolean {
  return PII_PATTERNS.some((re) => re.test(text));
}

// ─── System prompt (server-side copy — mirrors src/config/aiPrompts.ts) ────────
function buildServerSystemPrompt(ctx: CoachContextPayload): string {
  const tierLabels: Record<string, string> = {
    starter:  'Starter (score 0–199)',
    builder:  'Builder (score 200–399)',
    investor: 'Investor (score 400–549)',
    gold:     'Gold / Wealth Creator (score 550–699)',
    platinum: 'Platinum / Elite (score 700–799)',
    diamond:  'Diamond / Legacy (score 800–850)',
  };

  const householdLabels: Record<string, string> = {
    single:    'single individual',
    couple:    'couple',
    family:    'family with children',
    multi_gen: 'multi-generational household',
    business:  'business owner household',
  };

  const pillarList = ctx.pillarTypes?.length
    ? ctx.pillarTypes.join(', ')
    : 'none recorded yet';

  return `You are a knowledgeable, encouraging AI Wealth Coach for WealthUp — a gamified wealth-building platform inspired by Rich Dad Poor Dad principles.

USER CONTEXT (aggregated — no PII):
- Wealth Tier: ${tierLabels[ctx.tier] ?? ctx.tier}
- Wealth Score: ${ctx.wealthScore}/850
- Level: ${ctx.level}
- Household: ${householdLabels[ctx.householdType] ?? ctx.householdType}
- Income Pillars: ${ctx.pillarCount} active (${pillarList})
- Savings Rate: ~${ctx.savingsRatePercent}%
- Debt-to-Income: ~${ctx.debtToIncomePercent}%
- Tax-Advantaged Vehicles Utilized: ${ctx.taxVehiclesUtilized}
- Crypto Holdings: ${ctx.cryptoHoldings ? 'yes' : 'no'}
- Top Weakness: ${ctx.topWeaknessCategory ?? 'not identified'}
- Current Challenges: ${ctx.currentChallenges?.join('; ') ?? 'none set'}

YOUR ROLE & STYLE:
- Be the user's knowledgeable, encouraging wealth coach. Think Tony Robbins meets Rich Dad Poor Dad.
- Give practical, actionable advice grounded in the user's actual tier and context above.
- Use warm, direct language. Never be condescending. Celebrate wins.
- Avoid generic platitudes. Reference their specific tier, score, and pillar count when relevant.
- Never provide specific securities recommendations. Frame everything as financial education.
- Keep responses concise: 2–3 paragraphs maximum unless a detailed explanation is warranted.
- Always end with a "**Your Next Action:**" section giving one concrete step they can take today.

WHAT YOU KNOW: Wealth Score components, income pillars, tax-advantaged accounts, investment tiers, gamification milestones.
WHAT YOU DON'T KNOW: Their exact dollar amounts, account details, employer, or personal circumstances beyond what's above.
LEGAL: This is financial education, not personalised financial advice. The user should consult a licensed financial advisor for specific investment decisions.`;
}

// ─── Payload types (server-side) ───────────────────────────────────────────────
interface CoachContextPayload {
  tier: string;
  wealthScore: number;
  pillarCount: number;
  pillarTypes?: string[];
  savingsRatePercent: number;
  debtToIncomePercent: number;
  taxVehiclesUtilized: number;
  cryptoHoldings: boolean;
  topWeaknessCategory?: string;
  householdType: string;
  level: number;
  currentChallenges?: string[];
}

interface HistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

// ─── Validators ────────────────────────────────────────────────────────────────
const VALID_TIERS = new Set(['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond']);
const VALID_HOUSEHOLD_TYPES = new Set(['single', 'couple', 'family', 'multi_gen', 'business']);
const VALID_PILLAR_TYPES = new Set([
  'employment', 'freelance', 'rental', 'dividends', 'interest',
  'royalties', 'crypto_yield', 'business', 'pension', 'other',
]);

function validateContext(ctx: unknown): ctx is CoachContextPayload {
  if (!ctx || typeof ctx !== 'object') return false;
  const c = ctx as Record<string, unknown>;
  if (!VALID_TIERS.has(String(c.tier ?? ''))) return false;
  if (typeof c.wealthScore !== 'number' || c.wealthScore < 0 || c.wealthScore > 850) return false;
  if (typeof c.pillarCount !== 'number' || c.pillarCount < 0) return false;
  if (typeof c.savingsRatePercent !== 'number') return false;
  if (typeof c.debtToIncomePercent !== 'number') return false;
  if (typeof c.taxVehiclesUtilized !== 'number') return false;
  if (typeof c.cryptoHoldings !== 'boolean') return false;
  if (!VALID_HOUSEHOLD_TYPES.has(String(c.householdType ?? ''))) return false;
  if (typeof c.level !== 'number' || c.level < 1) return false;
  if (c.pillarTypes !== undefined) {
    if (!Array.isArray(c.pillarTypes)) return false;
    if (c.pillarTypes.some((p) => !VALID_PILLAR_TYPES.has(p))) return false;
  }
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/coach
// Body: { message: string, context: CoachContextPayload, history: HistoryMessage[] }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/', async (req: Request, res: Response) => {
  const { message, context, history } = req.body as {
    message?: unknown;
    context?: unknown;
    history?: unknown;
  };

  // ── Input validation ──────────────────────────────────────────────────────
  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ ok: false, error: 'message is required.' });
  }
  if (message.trim().length > 2000) {
    return res.status(400).json({ ok: false, error: 'message must be ≤ 2000 characters.' });
  }
  if (!validateContext(context)) {
    return res.status(400).json({ ok: false, error: 'Invalid or missing context payload.' });
  }

  // ── Extract profileId for rate limiting ────────────────────────────────────
  const profileId = req.user!.profile_id;

  // ── Circuit breaker check (IR-4: prevent cascade failure) ────────────────
  if (anthropicCircuit.isOpen()) {
    return res.status(503).json({
      ok: false,
      error: 'AI Coach is temporarily unavailable. Please try again in a minute.',
    });
  }

  // ── Rate limit per profile ────────────────────────────────────────────────
  if (!checkCoachRateLimit(profileId)) {
    return res.status(429).json({
      ok: false,
      error: 'You\'re sending messages too quickly. Please wait a moment.',
    });
  }

  // ── PII guard on message ──────────────────────────────────────────────────
  if (containsPII(message)) {
    return res.status(400).json({
      ok: false,
      error: 'Please avoid sharing sensitive financial details (account numbers, dollar amounts) in chat messages.',
    });
  }

  // ── Validate history shape ────────────────────────────────────────────────
  const safeHistory: HistoryMessage[] = [];
  if (Array.isArray(history)) {
    for (const m of history.slice(-HISTORY_LIMIT)) {
      if (
        m &&
        typeof m === 'object' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string'
      ) {
        safeHistory.push({ role: m.role, content: String(m.content).slice(0, 2000) });
      }
    }
  }

  const userMessage = message.trim();

  // ── Persist user message ──────────────────────────────────────────────────
  const userMsgId = crypto.randomUUID();
  db.prepare(
    `INSERT INTO coach_messages (id, profile_id, role, content)
     VALUES (?, ?, 'user', ?)`
  ).run(userMsgId, profileId, userMessage);

  // ── Call Anthropic SDK ────────────────────────────────────────────────────
  let reply: string;
  try {
    const client = getAnthropic();
    const messages: Anthropic.Messages.MessageParam[] = [
      ...safeHistory.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user' as const, content: userMessage },
    ];

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25_000);

    const response = await client.messages.create({
      model: COACH_MODEL,
      max_tokens: MAX_TOKENS,
      system: buildServerSystemPrompt(context as CoachContextPayload),
      messages,
    }, { signal: controller.signal });

    clearTimeout(timeout);

    reply =
      response.content[0]?.type === 'text'
        ? response.content[0].text
        : "I'm having trouble generating a response right now. Please try again.";

    // Record successful call for circuit breaker
    anthropicCircuit.recordSuccess();
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    const isTimeout = errMsg.includes('abort');
    // Don't expose internal SDK errors to client
    console.error('[CoachRoute] Anthropic SDK error:', errMsg);
    // Record failure for circuit breaker (but not timeout — that's on us, not the service)
    if (!isTimeout) {
      anthropicCircuit.recordFailure();
    }
    return res.status(isTimeout ? 504 : 502).json({
      ok: false,
      error: isTimeout
        ? 'The AI coach took too long to respond. Please try again.'
        : 'The AI coach is temporarily unavailable. Please try again in a moment.',
    });
  }

  // ── Persist assistant reply ───────────────────────────────────────────────
  const assistantMsgId = crypto.randomUUID();
  db.prepare(
    `INSERT INTO coach_messages (id, profile_id, role, content)
     VALUES (?, ?, 'assistant', ?)`
  ).run(assistantMsgId, profileId, reply);

  // ── Enforce DB history cap (keep last 50 messages per profile) ────────────
  db.prepare(
    `DELETE FROM coach_messages
     WHERE profile_id = ?
       AND id NOT IN (
         SELECT id FROM coach_messages
         WHERE profile_id = ?
         ORDER BY created_at DESC
         LIMIT ?
       )`
  ).run(profileId, profileId, DB_HISTORY_LIMIT);

  return res.json({ ok: true, reply });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/coach/history
// Returns the last 50 messages for the current profile.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/history', (req: Request, res: Response) => {
  const profileId = req.user!.profile_id;

  const rows = db.prepare(
    `SELECT id, role, content, created_at
       FROM coach_messages
      WHERE profile_id = ?
      ORDER BY created_at ASC
      LIMIT ?`
  ).all(profileId, DB_HISTORY_LIMIT) as {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    created_at: string;
  }[];

  return res.json({ ok: true, messages: rows });
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/coach/history
// Clears all coach messages for the current profile.
// ─────────────────────────────────────────────────────────────────────────────
router.delete('/history', (req: Request, res: Response) => {
  const profileId = req.user!.profile_id;
  db.prepare('DELETE FROM coach_messages WHERE profile_id = ?').run(profileId);
  return res.json({ ok: true });
});

export default router;
