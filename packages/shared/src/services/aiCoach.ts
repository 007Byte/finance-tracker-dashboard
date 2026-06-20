/**
 * src/services/aiCoach.ts
 * WealthUp AI Wealth Coach — Anthropic Claude integration.
 *
 * Architecture:
 *  - PRODUCTION: Routes through Express backend /api/coach (API key stays server-side)
 *  - DEMO MODE:  Uses rich mock responses when no real API key is available
 *  - If VITE_DEMO_MODE=true AND backend is running: routes through /api/coach proxy
 *
 * SECURITY RULES (non-negotiable):
 *  - NEVER send raw account numbers, balances, transactions, or wallet addresses
 *  - Only send aggregated CoachContext (scores, counts, categories — no amounts)
 *  - Never log Claude API responses to console in production
 *  - API key loaded from env variables — never hardcoded
 */

import type { CoachContext, CoachMessage } from '../types/index.js';
import { buildSystemPrompt } from '../config/aiPrompts.js';
import { IS_DEMO_MODE } from '../config/demoMode.js';
import { API_BASE_URL } from '../config/env.js';

// Re-export for convenience
export { IS_DEMO_MODE };

// ─── Mock responses for demo mode (no API key required) ───────────────────────
const MOCK_RESPONSES: Record<string, string> = {
  default: `Great question! Based on your current Wealth Score and tier, the most impactful thing you can do right now is focus on adding a new income pillar. Remember what Rich Dad Poor Dad teaches: the wealthy build assets that generate cash flow while they sleep — your job income is just the starting point, not the destination.

At your tier, many users are exploring REITs, dividend stocks, or starting a side service business — all of which can add a second income stream without requiring a large upfront capital investment. The key is consistency: even $100/month invested in a low-cost index fund compounds dramatically over 20 years.

**Your Next Action:** Open a Roth IRA today if you haven't — it takes 15 minutes and gives every dollar you invest tax-free growth for life.`,

  'How can I improve my Wealth Score?': `Your Wealth Score is calculated across six dimensions — and the fastest way to improve it is to focus on your weakest area first, not your strongest. Think of it like a chain: the weakest link determines the strength of the whole.

For most users at your tier, the highest-leverage moves are: (1) reducing high-interest debt to improve your debt-to-income ratio, (2) adding one more income pillar to boost income diversification, and (3) ensuring you have 3–6 months of emergency fund fully funded before investing. Each of these can move your score by 20–40+ points.

**Your Next Action:** Look at your Income Pillars on the Wealth Score screen — identify which pillar score is lowest and take one action toward it this week.`,

  'What should I focus on this month?': `This month, I'd focus on the intersection of your biggest opportunity and your next tier unlock. Based on your current position, you're likely closest to making progress in either tax efficiency or income diversification — both of which have outsized impact on your overall score.

On the tax side: check whether you're fully utilizing your available tax-advantaged vehicles (401k match, Roth IRA, HSA). On the income side: even one new passive income stream — however small — unlocks the Income Diversification bonus in your score calculation.

**Your Next Action:** Visit the Tax Hub screen and check your Tax Efficiency Score — if it's below 70, that's your highest-leverage focus for this month.`,

  'Explain income pillars to me': `In Rich Dad Poor Dad terms, most people have one income pillar: their job. The wealthy have many. WealthUp tracks your income streams as "pillars" — the more diversified your income, the more resilient and powerful your financial position.

The six primary pillar categories are: Employment, Business, Real Estate, Investments (dividends/market), Royalties (creative/IP), and Crypto. Each one you add improves your Income Diversification Score — one of the highest-weighted components of your Wealth Score. The goal isn't to spread thin, it's to build one extra pillar that's genuinely cash-flowing.

**Your Next Action:** Head to the Income Pillars section in Wealth Score and identify which pillar category you're closest to adding — then research what the simplest first step looks like.`,

  'Best next step for my tier': `The most impactful next step depends on your tier, and at your current level, the data from thousands of WealthUp users points to one consistent pattern: the people who advance fastest focus on income diversification before aggressive investing.

This means: if you only have employment income, adding even a small side income stream (freelance work, dividend stocks, a small REIT position) creates compounding momentum. Once you have 2+ pillars, the focus shifts to tax optimisation — making sure every dollar you earn is structured as efficiently as possible.

**Your Next Action:** Check the Investment Intelligence tab — look at the Top 10 investments for your tier, sorted by your personalised Match Score. Start with the #1 ranked item.`,

  'How do I start investing with little money?': `The most powerful thing about investing is that you don't need much money to start — you need time. A $50/month investment starting at 25 grows to significantly more than a $500/month investment starting at 45. Starting matters infinitely more than starting big.

For small amounts, the smartest first moves are: (1) capture any 401k employer match — that's an instant 50–100% return, (2) open a Roth IRA and invest in a low-cost S&P 500 index fund — even $25/month, (3) use round-up apps or automatic weekly transfers to build the habit. The psychological momentum of seeing your investments grow is as valuable as the returns.

**Your Next Action:** Set up one automatic investment transfer this week — even $25. The habit matters more than the amount right now.`,

  'What tax strategies should I explore?': `Tax strategy is where the wealthy genuinely pull ahead — not because they earn more, but because they keep more of what they earn. The IRS has built in numerous legal tax advantages that most people never use.

At your tier, the highest-leverage tax moves are: maxing out tax-advantaged accounts (401k, Roth IRA, HSA triple-tax advantage), understanding which of your expenses can be deducted if you have any business income, and looking at whether a traditional vs Roth strategy makes more sense for your current tax bracket. If you have a side business, an S-Corp election can save thousands in self-employment tax once you're profitable enough.

**Your Next Action:** Open your Tax Hub and check your Tax Efficiency Score — then look at the first recommended action and research whether it applies to your situation.`,

  'How do I build passive income?': `Passive income is the cornerstone of financial freedom — money that flows in whether or not you show up to work. The key insight from Rich Dad Poor Dad is that most people trade time for money. Passive income is about building assets that trade assets for money.

The most accessible passive income streams in order of upfront capital required are: (1) dividend stocks and REITs — invest in stocks that pay quarterly dividends, (2) high-yield savings / money market funds — your emergency fund can earn 4–5% passively, (3) rental property — higher capital but highest passive income potential, (4) digital products / online businesses — lowest capital, high time investment upfront.

**Your Next Action:** Open the Investment Intelligence tab and filter for "Passive Income" investments in your tier — find the one with the highest community adoption and research it for 20 minutes today.`,

  'Explain the difference between assets and liabilities': `This is the central lesson of Rich Dad Poor Dad and the foundation of wealth building. Robert Kiyosaki defines it simply: **an asset puts money in your pocket. A liability takes money out of your pocket.**

Your job is technically not an asset (it stops paying if you stop working). Your house might feel like an asset, but if it costs you money every month (mortgage, maintenance, taxes), it's actually a liability — until you have more equity than you owe and it generates income. True assets are things like dividend stocks, rental properties with positive cash flow, businesses that run without you, and intellectual property that earns royalties.

**Your Next Action:** Write down your 3 biggest "assets" and honestly assess: does each one put money IN your pocket each month, or does it cost you money? This single mental shift changes how you make every financial decision from here on.`,
};

function getMockResponse(message: string): string {
  // Find best matching mock response
  const key = Object.keys(MOCK_RESPONSES).find(k =>
    k !== 'default' && message.toLowerCase().includes(k.toLowerCase().slice(0, 20))
  );
  return MOCK_RESPONSES[key ?? 'default'] ?? MOCK_RESPONSES['default'];
}

// ─── Rate Limiting ────────────────────────────────────────────────────────────

/**
 * Client-side rate limiter: Track message timestamps, limit to 20 messages per minute.
 * This prevents accidental API spam and provides graceful feedback to users.
 */
class RateLimiter {
  private messageTimestamps: number[] = [];
  private readonly maxMessages = 20;
  private readonly windowMs = 60_000; // 1 minute

  addMessage(): boolean {
    const now = Date.now();
    // Remove timestamps outside the window
    this.messageTimestamps = this.messageTimestamps.filter(ts => now - ts < this.windowMs);

    if (this.messageTimestamps.length >= this.maxMessages) {
      return false; // Rate limited
    }

    this.messageTimestamps.push(now);
    return true; // Message accepted
  }

  isRateLimited(): boolean {
    const now = Date.now();
    const recentMessages = this.messageTimestamps.filter(ts => now - ts < this.windowMs);
    return recentMessages.length >= this.maxMessages;
  }

  getTimeUntilReset(): number {
    if (this.messageTimestamps.length === 0) return 0;
    const now = Date.now();
    const oldestTimestamp = this.messageTimestamps[0];
    const timeUntilReset = Math.max(0, this.windowMs - (now - oldestTimestamp));
    return timeUntilReset;
  }
}

const rateLimiter = new RateLimiter();

/**
 * Check if the user is rate limited.
 * Useful for disabling submit buttons or showing warnings in the UI.
 */
export function isRateLimited(): boolean {
  return rateLimiter.isRateLimited();
}

/**
 * Get the time in milliseconds until the rate limit resets.
 * Useful for showing a countdown in the UI.
 */
export function getTimeUntilRateLimitReset(): number {
  return rateLimiter.getTimeUntilReset();
}

// ─── Main send function ────────────────────────────────────────────────────────

/**
 * Sends a message to the AI Wealth Coach.
 *
 * In production: calls /api/coach backend proxy (API key stays server-side).
 * In demo mode without API key: returns mock responses instantly.
 * In demo mode with API key: calls Anthropic SDK directly (dev/local only).
 *
 * Enforces client-side rate limiting: 20 messages per minute.
 */
export async function sendCoachMessage(
  userMessage: string,
  context: CoachContext,
  history: CoachMessage[],
): Promise<string> {
  // ── Check rate limit ───────────────────────────────────────────────────────
  if (!rateLimiter.addMessage()) {
    const resetTime = getTimeUntilRateLimitReset();
    const seconds = Math.ceil(resetTime / 1000);
    throw new Error(`rate_limited:${seconds}`);
  }

  // ── Demo mode: return mock response (no browser-side API key usage) ─────────
  if (IS_DEMO_MODE) {
    // Simulate network delay and return mock response.
    // If a real API key is available, use the backend proxy below instead of
    // calling the Anthropic SDK directly in the browser. Never expose API keys
    // in client-side code — even in dev mode.
    await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
    return getMockResponse(userMessage);
  }

  // ── Production: call backend proxy ───────────────────────────────────────────
  const apiBase = API_BASE_URL;

  const payload = {
    message: userMessage,
    context,
    // Only send last 10 messages to stay within token budget
    history: history.slice(-10).map(m => ({ role: m.role, content: m.content })),
  };

  const res = await fetch(`${apiBase}/api/coach`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Coach API error: ${res.status}`);
  }

  const data = await res.json() as { ok: boolean; reply?: string; error?: string };
  if (!data.ok || !data.reply) {
    throw new Error(data.error ?? 'Unknown coach error');
  }

  return data.reply;
}

// ─── Demo context builder ──────────────────────────────────────────────────────
/** Builds a rich demo CoachContext from user auth data + mock pillars */
export function buildDemoContext(wealthScore: number, level: number): CoachContext {
  return {
    tier: wealthScore >= 800 ? 'diamond' :
          wealthScore >= 700 ? 'platinum' :
          wealthScore >= 550 ? 'gold' :
          wealthScore >= 400 ? 'investor' :
          wealthScore >= 200 ? 'builder' : 'starter',
    wealthScore,
    pillarCount: 3,
    pillarTypes: ['employment', 'dividends', 'rental'],
    savingsRatePercent: 22,
    debtToIncomePercent: 28,
    taxVehiclesUtilized: 2,
    cryptoHoldings: false,
    topWeaknessCategory: 'income_diversification',
    householdType: 'family',
    level,
    currentChallenges: ['Reach Gold tier', 'Build emergency fund', '5 income pillars'],
  };
}
