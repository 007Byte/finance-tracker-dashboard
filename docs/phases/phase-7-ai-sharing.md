# Phase 7 — AI Wealth Coach + Social Sharing

**Status:** ❌ NOT STARTED
**Estimated time:** Weeks 16–22
**Depends on:** All prior phases (AI needs real data; sharing needs avatars + score)

---

## Objective

Activate the Gemini AI Wealth Coach with full household context, and build the viral social sharing system (Wealth Card) that turns every user into an ambassador.

---

## AI WEALTH COACH

### 7.1 — Anthropic Claude Integration
`src/services/aiCoach.ts`

**Model selection (via environment variable):**
- `VITE_CLAUDE_MODEL` — default: `claude-sonnet-4-5-20250929`
- Override to `claude-opus-4-5-20251101` for deeper analysis tasks
- NEVER hardcode the model string — always read from env

**CRITICAL SECURITY RULES FOR AI:**
- NEVER send raw account numbers, full transaction lists, wallet addresses, or PII to Claude API
- Always send aggregated summaries: "User has 3 income pillars, savings rate 22%"
- Sanitize all inputs before sending
- Never log Claude API responses to the console in production
- API key loaded from `VITE_ANTHROPIC_API_KEY` env var — never hardcoded

```typescript
import Anthropic from '@anthropic-ai/sdk'

// Client initialized once, API key from env
const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true  // OK for MVP; move to backend proxy for production
})

interface CoachContext {
  // Aggregated, anonymized profile summary — NO raw financial data
  tier: string
  wealthScore: number
  pillarCount: number
  pillarTypes: string[]   // ['employment', 'dividends'] — no amounts
  savingsRatePercent: number
  debtToIncomePercent: number
  taxVehiclesUtilized: number    // count, not amounts
  cryptoHoldings: boolean
  topWeaknessCategory: string   // e.g., 'emergency_fund'
  householdType: string
  level: number
  currentChallenges: string[]   // user's active goals
}

interface CoachMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export async function sendCoachMessage(
  userMessage: string,
  context: CoachContext,
  history: CoachMessage[]
): Promise<string> {
  const model = import.meta.env.VITE_CLAUDE_MODEL ?? 'claude-sonnet-4-5-20250929'

  const systemPrompt = buildSystemPrompt(context)  // see aiPrompts.ts

  const messages = [
    ...history.map(m => ({ role: m.role, content: m.content })),
    { role: 'user' as const, content: userMessage }
  ]

  const response = await anthropic.messages.create({
    model,
    max_tokens: 1024,
    system: systemPrompt,
    messages,
  })

  return response.content[0].type === 'text' ? response.content[0].text : ''
}
```

System prompt for Claude (stored in `src/config/aiPrompts.ts`):
> You are WealthUp's AI Wealth Coach — a knowledgeable, encouraging financial guide. You help users understand their wealth score, suggest next actions, explain financial concepts simply, and motivate them on their wealth-building journey. You are NOT a licensed financial advisor and must always recommend consulting a professional for specific investment, tax, or legal decisions. You have context about the user's financial tier and general situation but NOT their specific account balances or transactions. Be concise, warm, and actionable. Reference Rich Dad Poor Dad concepts when relevant. Always end responses with one concrete next action the user could take today.

**Production note:** For production, the Anthropic API call should move to an Express backend route (`/api/coach`) so the API key is never exposed in the browser bundle. For MVP/development, `dangerouslyAllowBrowser: true` is acceptable.

### 7.2 — Coach Chat Interface
`src/components/aicoach/CoachChat.tsx`

- Floating action button (bottom right) that opens the chat panel
- Chat panel slides in from right
- Message history with timestamps
- Avatar of the AI coach (a WealthUp branded character)
- Quick prompt buttons: "How can I improve my score?", "What should I focus on this month?", "Explain income pillars", "Best next step for my tier"
- Typing indicator animation
- "This is financial education, not advice" disclaimer in the chat header

### 7.3 — Proactive AI Nudges
`src/hooks/useAiNudges.ts`

Triggered by events, not user-initiated:
- Score drops: "Your score dropped 12 points this week. Here's why and how to recover."
- Approaching tax deadline: "April 15 is in 3 weeks. Here's your action list."
- Goal milestone: "You're 80% to your emergency fund goal — here's what to do with the final 20%."
- New tier reached: "You just crossed into Gold. Here are the top 3 things Gold tier users do next."

Nudges appear as notification-style banners in the app, dismissible.

---

## SOCIAL SHARING

### 7.4 — Wealth Card Generator
`src/components/sharing/WealthCard.tsx`

The shareable identity card. Renders as a styled component that can be exported as an image.

**Card Contents:**
```
┌─────────────────────────────────┐
│  [WEALTHUP LOGO]          [Tier]│
│                                 │
│     [AVATAR — large center]     │
│                                 │
│   @[Username]   [Title Badge]   │
│                                 │
│   WEALTH SCORE     LEVEL        │
│      742 💎          6          │
│                                 │
│  [Pillar 1] [Pillar 2] [Pillar 3]│
│   ████        ███        ██     │
│                                 │
│  Top Badges: [Badge1][Badge2][Badge3]
│                                 │
│  "Building generational wealth" │
│       [user's motto if set]     │
│                                 │
│  wealthup.app  [QR code stub]   │
└─────────────────────────────────┘
```

- Export as PNG using `html2canvas` (install: `npm install html2canvas`)
- Share sheet: Copy Image / Download / Share to Instagram / Share to WhatsApp / Copy Link
- Card color theme matches user's tier color

### 7.5 — Score Improvement Share
`src/components/sharing/ScoreShareModal.tsx`

Triggered when Wealth Score improves significantly (+25 points or tier change):
- "Your score jumped 28 points! Share your progress?"
- Simplified share card: Before score → After score with upward arrow animation
- "I improved my Wealth Score by 28 points on @WealthUp 🚀"

### 7.6 — Achievement Share
`src/components/sharing/AchievementShare.tsx`

When a significant badge is earned:
- Badge display card with user's avatar
- "I just earned [Badge Name] on WealthUp 💪"
- Auto-generates shareable image

### 7.7 — Referral System
`src/components/sharing/ReferralHub.tsx`

- Unique referral link per user
- Referral tracking: "5 friends joined through your link"
- Rewards: 250 XP + 25 WealthCoins per successful referral (referred user connects first account)
- Progress tracker: "Refer 10 friends to earn the Community Leader badge"

---

## Acceptance Criteria

- [ ] AI coach never sends raw financial data to Gemini (verified by code review)
- [ ] Chat history persists to DB (not localStorage)
- [ ] Wealth Card renders correctly for all tier colors
- [ ] Wealth Card can be exported as a PNG image
- [ ] Proactive nudges appear in response to correct trigger events
- [ ] Referral link is unique per profile
- [ ] Share modal appears automatically on significant score improvements
- [ ] All AI prompts include proper "not financial advice" framing
- [ ] `npm run build` passes, zero TypeScript errors

---

## Agent Prompts for This Phase

**Security Reviewer (AI):**
> "Read CLAUDE.md security rules and src/services/aiCoach.ts. Verify that NO raw financial data is included in Gemini API calls. Check the CoachContext object — confirm it contains only aggregated summaries. Check that API key is loaded from environment variables, never hardcoded."

**Builder Agent (Wealth Card):**
> "Read CLAUDE.md and docs/phases/phase-7-ai-sharing.md. Build WealthCard.tsx. The card must render all fields specified in the card layout, use the user's tier color, feature their avatar, and export as PNG using html2canvas. Test that the export works in both light and dark mode."

---

## PM Requirements (Added from PM Audit — March 2026)

> *These sections were added during the PM Plugin Audit to address gaps in user stories, success metrics, non-goals, and open questions.*

### A. Non-Goals

- **Non-Goal:** Licensed financial advice from AI Coach. **Reason:** Would require RIA registration and fiduciary liability. Coach is educational/motivational only; every response must include "talk to a professional" caveat.
- **Non-Goal:** Real portfolio management via AI (e.g., "sell 10% of your stock index fund"). **Reason:** Requires execution capability and liability. AI can suggest concepts; users execute via their brokers.
- **Non-Goal:** Multi-agent AI system (e.g., different Claude models for tax vs. investing). **Reason:** Adds complexity and consistency risk. Single Claude Sonnet (or Opus for deep analysis) is sufficient.
- **Non-Goal:** Voice interface for Coach. **Reason:** Text-based is simpler, more accessible (works offline on mobile), and less prone to misunderstanding financial concepts. Voice deferred to future accessibility phase.
- **Non-Goal:** Third-party AI coaches or integrations (ChatGPT, Bard, etc.). **Reason:** WealthUp's data + Claude partnership is the moat. Multi-AI support fragments experience and liability.
- **Non-Goal:** WealthCard sharing for Junior profiles (under 18). **Reason:** Kids' profiles should be private by design. WealthCard is a badge of achievement; deferred until age 18+.
- **Non-Goal:** Referral monetary payout or financial rewards. **Reason:** Regulatory gray area (is it a prize, incentive, security?). XP/badge rewards are clear and safe.

### B. User Stories

**Story 1:** As a New User landing in WealthUp for the first time, I want to open the AI Coach and ask "Where do I start?" so that I get a personalized onboarding roadmap based on my Wealth Score and household type, rather than a generic FAQ.
- **Acceptance:** Coach chat receives "Where do I start?" → Coach analyzes user's tier (e.g., Red Starter, Bronze Builder) and household type (Single, Couple, Family) and responds with 3–5 concrete next actions ranked by impact (e.g., "1. Set up emergency fund. 2. Connect your income pillars. 3. Max out your 401k match."). Each action links to the relevant WealthUp feature.
- **Edge case:** New user hasn't filled in household info yet. Coach says "I noticed you haven't set up your profile yet — would you like to do that first? It helps me give better advice."

**Story 2:** As a Business Owner with declining Wealth Score (dropped 15 points this week), I want to receive a proactive nudge from the Coach explaining why and suggesting recovery steps so that I don't feel blindsided by score drops.
- **Acceptance:** Notification banner appears: "Your score dropped 15 points. Here's why and how to recover." Click opens Coach chat with pre-populated context (e.g., "I see your savings rate dropped 3% — here's how to get back on track"). User can acknowledge or ask follow-ups.
- **Edge case:** Score drops due to a tax event WealthUp doesn't understand (e.g., charitable donation reducing tax vehicle utilization). Coach says "I'm not sure what caused this — can you tell me what changed?" to learn and personalize future nudges.

**Story 3:** As a Hustle Parent asking the Coach "Should I form an S-Corp?", I want to receive an educational response with caveats so that I don't mistake it for legal advice.
- **Acceptance:** Coach responds: "Many business owners explore S-Corps for tax efficiency. Here are the pros and cons: [list]. However, this is complex and depends on your specific situation. I recommend talking to a CPA or tax attorney before deciding. Would you like me to explain any of these points further?" All responses include "This is education, not advice" framing.
- **Edge case:** User says "My accountant already told me to form an S-Corp — should I?" Coach responds: "That's great that you have professional advice already. I can help you understand the benefits, but follow your accountant's guidance."

**Story 4:** As a Silver-tier user celebrating a level-up to 5, I want to generate a WealthCard showing my current avatar, level, score, and pillars so that I can share my progress to Instagram and inspire friends.
- **Acceptance:** WealthCard screen shows styled card with avatar (large center), username, score (742), level (5 "Wealth Creator"), tier badge, pillar icons with fill levels, top 3 badges. "Download as PNG" button creates image via html2canvas. "Share to Instagram/WhatsApp" button pre-fills caption "I just leveled up to Wealth Creator on @WealthUp 🚀" with image attached.
- **Edge case:** User shares card but hasn't customized username yet (default "WealthUp User 1234"). Card should still render and be shareable, but nudge to set custom username for next time.

**Story 5:** As a DINK couple in Gold tier with improved score from 615 to 712 (Tier jump), I want to see a share prompt so that we celebrate together and the app makes it easy to tell friends about our progress.
- **Acceptance:** Score Improvement Share modal triggers automatically on +25 point improvement or tier change. Card shows "Before: 615 (Silver) → After: 712 (Gold)" with upward arrow animation. Pre-filled social caption: "We just jumped from Silver to Gold on @WealthUp 🎯 Our Wealth Score improved by 97 points!" User can customize and share to Instagram or download.
- **Edge case:** Couple has 2 profiles (individual + household joint). Share prompt should appear for each profile independently, or only for the one that triggered the jump. Clarify in design.

**Story 6:** As an engaged user with 5 friends who signed up via my referral link, I want to see progress toward a "Community Builder" badge so that I feel rewarded for bringing people into WealthUp.
- **Acceptance:** Referral Hub shows "5 friends joined through your link → earn 250 XP + 25 WealthCoins per referral." Milestone tracker: "Refer 10 friends to earn Community Builder badge" shows "5/10 progress." Once at 10, badge auto-awards and notification fires.
- **Edge case:** Friend clicks link but doesn't sign up immediately. Should link expire or be valid forever? Current spec assumes forever (no expiry mentioned); clarify tracking window.

### C. Success Metrics

| Metric | Definition | Baseline | Target (90 days post-launch) | Data Source |
|--------|------------|----------|-----------------------------|----|
| **AI Coach Session Rate** | % of daily active users who open Coach at least once per session | 0% | 19% | `coach_opened` / DAU |
| **Avg Messages per Coach Session** | Mean number of user messages in a single Coach chat session before closing | 0 | 4.2 | total `coach_user_message` / sessions |
| **Nudge Action Rate** | % of proactive nudges (score drop, milestone, tax deadline) that result in user action within 24h | 0% | 22% | `nudge_action_taken` (within 24h) / nudges shown |
| **WealthCard Generation Rate** | % of active users who export/generate a WealthCard at least once per 90 days | 0% | 16% | `wealthcard_generated` / MAU |
| **Referral Conversion Rate** | % of referred signups (clicked referral link) who complete signup and connect ≥1 account | 0% | 31% | `referred_signup_converted` / referred clicks |

### D. Open Questions

| Question | Impact if Wrong | Owner | Status |
|----------|-----------------|-------|--------|
| Should AI Coach context include all user financial data (net worth, income, transactions) or only anonymized tier/score? | If all data: more personalized but privacy risk + API context window limits. If tier-only: privacy-safe but generic. Current spec is tier + counts only; confirm. | Security + Product | OPEN |
| How many AI Coach messages per session should be included in free tier before upsell/limits? | If unlimited: high API costs, possible abuse. If limited (e.g., 5 msgs/day): frustration. Current spec is silent; need monetization policy. | Product + Eng | OPEN |
| Should proactive nudges be opt-in (user enables) or opt-out (on by default) for new users? | If opt-in: lower engagement (users forget). If opt-out: higher engagement but may feel spammy. GDPR/privacy leans opt-in; confirm intent. | Product + Legal | OPEN |
| How do we prevent users from treating educational AI Coach as a licensed advisor (liability)? | If we don't: risk of class-action lawsuit if Coach advice goes wrong. If we over-disclaim: trust erodes. Need clear legal framing + terms-of-use language. | Legal + Product | OPEN |
| Should WealthCards have an expiry date (e.g., "snapshot as of 2025-03-06") or be perpetually valid? | If expiry: reflects current state, but user may not notice updates. If perpetual: could be misleading if they're outdated. Current spec is undated; suggest adding timestamp. | Product | OPEN |
| How do we track and measure referral attribution (referred friend → signup → account connect)? | If rely on link click: easy but can't track if same person uses multiple links. If require logged-in referral code: harder but more accurate. Need event chain clarity. | Eng + Data | OPEN |

### E. Competitive Framing

Empower has a chatbot but it's a basic FAQ system, not a personalized AI coach. Betterment has no chat feature. No wealth app has an enterprise LLM (Claude Sonnet) providing contextualized, conversational coaching to users about their household's specific wealth score and tier. The Coach doesn't manage portfolios (Robo-advisors) or offer licensed advice (RIAs), but it does something neither can do at scale: provide motivational, educational, highly-contextualized nudges tailored to each tier and household type.

The WealthCard + social sharing is completely novel in wealth management. Empower has zero social features; YNAB and Monarch allow some sharing but not the visual, tier-styled card with avatar, score, badges, and pillars all in one shareable image. This creates a viral acquisition loop: every score improvement and badge unlocks a share opportunity, turning every engaged user into an involuntary marketer. No competitor has monetized achievement-sharing as a user acquisition channel. Combined with the referral system (250 XP + 25 WealthCoins per referred signup), WealthUp's sharing layer becomes the primary growth engine in the post-launch funnel.
