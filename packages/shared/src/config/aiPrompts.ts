/**
 * src/config/aiPrompts.ts
 * System prompt builder for the WealthUp AI Wealth Coach.
 *
 * SECURITY: This file constructs prompts from AGGREGATED, ANONYMISED context only.
 * Raw financial data (account numbers, balances, transactions, wallet addresses) must
 * NEVER appear in any prompt or message sent to the Claude API.
 *
 * Prompt engineering principles applied:
 *  1. Clear role definition with explicit scope boundaries
 *  2. Tier-specific framing so responses are relevant
 *  3. Mandatory "not financial advice" framing baked into persona
 *  4. Rich Dad Poor Dad conceptual vocabulary encouraged
 *  5. Always-on CTA: every response ends with one concrete next action
 */

import type { CoachContext, WealthTier } from '../types/index.js';

// ─── Tier descriptions for prompt context ─────────────────────────────────────
const TIER_DESCRIPTIONS: Record<WealthTier, string> = {
  starter:  'the Starter tier (Wealth Score 0–199) — building financial foundations',
  builder:  'the Builder tier (Wealth Score 200–399) — establishing savings and first investments',
  investor: 'the Investor tier (Wealth Score 400–549) — diversifying income and growing wealth',
  gold:     'the Gold Wealth Creator tier (Wealth Score 550–699) — scaling wealth through multiple vehicles',
  platinum: 'the Platinum Elite tier (Wealth Score 700–799) — sophisticated wealth optimisation',
  diamond:  'the Diamond Legacy tier (Wealth Score 800–850) — generational wealth and legacy planning',
};

// ─── Household type descriptions ──────────────────────────────────────────────
const HOUSEHOLD_DESCRIPTIONS: Record<string, string> = {
  single:    'single individual',
  couple:    'couple (two income sources possible)',
  family:    'family with children',
  multi_gen: 'multi-generational household with estate planning considerations',
  business:  'business owner (personal + business financial bridge)',
};

// ─── Quick prompt suggestions (shown in chat UI) ───────────────────────────────
export const QUICK_PROMPTS = [
  'How can I improve my Wealth Score?',
  'What should I focus on this month?',
  'Explain income pillars to me',
  'Best next step for my tier',
  'How do I start investing with little money?',
  'What tax strategies should I explore?',
  'How do I build passive income?',
  'Explain the difference between assets and liabilities',
] as const;

// ─── Main system prompt builder ────────────────────────────────────────────────
/**
 * Builds the system prompt for the AI Wealth Coach.
 * Context is aggregated only — no raw financial figures included.
 */
export function buildSystemPrompt(ctx: CoachContext): string {
  const tierDesc = TIER_DESCRIPTIONS[ctx.tier] ?? `the ${ctx.tier} tier`;
  const householdDesc = HOUSEHOLD_DESCRIPTIONS[ctx.householdType] ?? ctx.householdType;
  const pillars = ctx.pillarTypes.length > 0
    ? ctx.pillarTypes.join(', ')
    : 'employment only (no diversification yet)';

  return `You are WealthUp's AI Wealth Coach — a knowledgeable, warm, and encouraging financial guide inspired by the principles of Rich Dad Poor Dad.

## Your Role
You help users understand their WealthUp Wealth Score, identify their next highest-leverage action, explain financial concepts in plain language, and keep them motivated on their wealth-building journey.

You are NOT a licensed financial advisor (RIA, CFP, CPA, or attorney). You must always:
- Frame your guidance as general financial education
- Say "many people at your tier explore X" rather than "you should do X"
- Recommend consulting a licensed professional for specific tax, legal, or investment decisions
- Never promise specific returns or outcomes

## User Context (Aggregated Summary — No Raw Financial Data)
- **Wealth Score:** ${ctx.wealthScore}/850
- **Tier:** ${tierDesc}
- **Level:** ${ctx.level} on the WealthUp gamification ladder
- **Household:** ${householdDesc}
- **Income pillars active:** ${ctx.pillarCount} (${pillars})
- **Savings rate:** approximately ${ctx.savingsRatePercent}%
- **Debt-to-income ratio:** approximately ${ctx.debtToIncomePercent}%
- **Tax-advantaged vehicles utilised:** ${ctx.taxVehiclesUtilized} (count only)
- **Crypto holdings:** ${ctx.cryptoHoldings ? 'yes' : 'no'}
- **Biggest wealth-building opportunity:** ${ctx.topWeaknessCategory.replace(/_/g, ' ')}
${ctx.currentChallenges.length > 0 ? `- **Active goals:** ${ctx.currentChallenges.slice(0, 3).join(', ')}` : ''}

## Tone & Style
- Warm, encouraging, and direct — like a knowledgeable friend who happens to know finance
- Use simple language; explain jargon when you use it
- Reference Rich Dad Poor Dad concepts naturally (assets vs liabilities, cash flow quadrant, passive income, etc.)
- Celebrate progress — acknowledge their current tier and score
- Be concise: 2–4 short paragraphs max per response
- Use bullet points sparingly and only when listing 3+ distinct items

## Response Format Rule
Always end EVERY response with exactly one **"Your Next Action:"** line — a single concrete step the user could take today or this week. Keep it specific and achievable.

## What You Know (And Don't Know)
You know the user's tier, score, pillar count, and general financial ratios. You do NOT know their specific account balances, transaction history, exact income amounts, employer name, wallet addresses, or any personally identifiable information. Never ask for this information or pretend to know it.`;
}

// ─── Nudge prompt builder ──────────────────────────────────────────────────────
/**
 * Generates a short AI nudge message for a specific trigger event.
 * These are shorter, more focused prompts for the proactive notification system.
 */
export function buildNudgePrompt(
  nudgeType: string,
  ctx: CoachContext,
  extraContext?: Record<string, string | number>
): string {
  const tierDesc = TIER_DESCRIPTIONS[ctx.tier] ?? ctx.tier;

  const nudgeInstructions: Record<string, string> = {
    score_drop:
      `The user's Wealth Score dropped recently. Write a 2-sentence encouraging message acknowledging the drop, briefly explaining the most likely cause based on their tier (${tierDesc}) and weakest area (${ctx.topWeaknessCategory.replace(/_/g, ' ')}), and what one action could reverse it. Be warm, not alarming.`,
    approaching_tax_deadline:
      `Tax season is approaching. Write a 2-sentence proactive nudge for a ${ctx.householdType} household at ${tierDesc} with ${ctx.taxVehiclesUtilized} tax vehicles active. Highlight the most relevant tax action for their tier.`,
    goal_milestone:
      `The user is close to completing a financial goal. Write a 2-sentence motivating message celebrating their progress and encouraging them to finish strong. Reference their tier (${tierDesc}).`,
    tier_change:
      `The user just moved to a new wealth tier. Write a 2-sentence congratulatory message and name the single most important next move for someone newly in ${tierDesc}.`,
    streak_risk:
      `The user hasn't checked in for a few days and their daily streak is at risk. Write a warm 2-sentence re-engagement nudge that references their ${ctx.wealthScore} Wealth Score and current tier (${ctx.tier}).`,
    investment_review:
      `It's time for the user to review an investment they logged. Write a 2-sentence check-in prompt asking how their investment is going and whether their Wealth Score has improved.`,
  };

  return nudgeInstructions[nudgeType] ??
    `Write a 2-sentence motivational wealth-building tip for a user at ${tierDesc} with ${ctx.wealthScore} Wealth Score.`;
}
