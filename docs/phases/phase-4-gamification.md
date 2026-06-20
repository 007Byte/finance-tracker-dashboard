# Phase 4 — Gamification + Avatar System

**Status:** ❌ NOT STARTED
**Estimated time:** Weeks 8–13
**Depends on:** Phase 2 (Wealth Score), Phase 1 (Profiles)

---

## Objective

Build the complete gamification engine (XP, levels, badges, challenges, streaks) and the Avatar & Identity System (characters, cosmetics, WealthCoins marketplace). This is what makes users return daily and share the app.

---

## GAMIFICATION ENGINE

### 4.1 — XP System
`src/utils/xpEngine.ts`

```typescript
export const XP_EVENTS = {
  CONNECT_ACCOUNT:         50,
  ADD_INCOME_PILLAR:       100,
  HIT_SAVINGS_GOAL:        150,
  IMPROVE_SCORE_PER_POINT: 25,
  DAILY_CHECKIN:           10,
  WEEKLY_STREAK_7:         'multiply_2',
  MONTHLY_STREAK_30:       'multiply_3',
  COMPLETE_TAX_ACTION:     75,
  ADD_CRYPTO_WALLET:       50,
  SHARE_COMMUNITY_STRATEGY:100,
  COMMUNITY_ADOPTION:      25,    // per adoption of shared strategy
  COMPLETE_DAILY_CHALLENGE: 40,
  SETUP_JUNIOR_PROFILE:    100,
  COMPLETE_BENEFICIARY_AUDIT: 75,
  REACH_NEW_TIER:          500,
} as const

// 1 WealthCoin per 10 XP
export function calculateCoins(xp: number): number

export function processXpEvent(
  profileId: string,
  event: keyof typeof XP_EVENTS,
  multiplier?: number
): Promise<{ xpEarned: number; coinsEarned: number; newTotal: number; leveledUp: boolean; newLevel?: number }>
```

### 4.2 — Level System
`src/utils/levels.ts`

```typescript
export const LEVELS = [
  { level: 1, title: 'Starter',       xpRequired: 0,      unlocks: ['Basic Dashboard', 'Score Tracking'] },
  { level: 2, title: 'Builder',       xpRequired: 500,    unlocks: ['Goals Module', 'Budget Alerts'] },
  { level: 3, title: 'Climber',       xpRequired: 1500,   unlocks: ['Analytics', 'Pillar Benchmarks'] },
  { level: 4, title: 'Investor',      xpRequired: 3500,   unlocks: ['Wealth Management Deep Dive', 'Market Data'] },
  { level: 5, title: 'Wealth Creator',xpRequired: 7500,   unlocks: ['AI Coaching', 'Tax Optimization Tips'] },
  { level: 6, title: 'Elite',         xpRequired: 15000,  unlocks: ['Business Analysis Tools', 'Family Dashboard'] },
  { level: 7, title: 'Diamond',       xpRequired: 30000,  unlocks: ['Exclusive Community', 'Priority Features', 'Diamond Badge'] },
] as const
```

### 4.3 — Badge System
`src/config/badges.ts` — Define all 50+ badges with: id, name, description, icon, rarity, how to earn.

Badge categories:
- **Pillar Badges**: First Pillar, Two Pillars, Five Pillars, Passive Pioneer (first passive pillar)
- **Score Badges**: Score 200, 400, 550, 700, 800, 850
- **Tax Badges**: Tax Optimizer (all vehicles funded), Entity Builder (set up LLC), Beneficiary Champion
- **Crypto Badges**: Crypto Pioneer (first wallet), Diamond Hands (held 1 year), DeFi Explorer
- **Family Badges**: Family Builder (set up family profile), Legacy Starter (grandparent added), Junior Coach (first junior profile)
- **Community Badges**: Strategy Sharer (first strategy shared), Community Leader (100 adoptions)
- **Streak Badges**: Week Warrior (7 days), Month Master (30 days), Year Legend (365 days)
- **Security Badges**: Security Champion (all security settings enabled)
- **Special/Rare Badges**: Diamond tier reached, Freedom Day (passive income ≥ expenses)

`src/components/gamification/BadgeGallery.tsx` — Grid display of all badges, earned ones glowing, unearned greyed out with "how to earn" tooltip.

### 4.4 — Daily Challenges
`src/components/gamification/DailyChallenge.tsx`

- 3 challenges per day, rotating
- Difficulty: Easy (10 XP) / Medium (25 XP) / Hard (50 XP)
- Examples: "Check your spending in one category today", "Review your emergency fund balance", "Add a note to a recent transaction", "Look up one tax vehicle you haven't maxed"
- Completion tracked in DB
- Streak counter visible

### 4.5 — Level-Up Celebration
`src/components/gamification/LevelUpModal.tsx`

Full-screen animation triggered on level-up:
- Confetti / particle burst using Motion
- Level badge animation (old → new)
- "You've unlocked: [feature list]" reveal
- New cosmetic item awarded
- Share button (coming in Phase 7)

### 4.6 — XP Progress Bar
`src/components/gamification/XpProgressBar.tsx`

- Sticky or always-visible XP bar (consider in Header or Sidebar)
- Current XP / XP needed for next level
- Level badge
- WealthCoins count
- Animated fill when XP is earned

---

## AVATAR SYSTEM

### 4.7 — Character Selection
`src/components/avatar/CharacterSelect.tsx`

8 base characters covering diverse representation:
- Young Professional (M/F)
- Parent / Family (M/F)
- Entrepreneur / Business Owner
- Student / Young Adult
- Senior / Grandparent

Each character: illustrated avatar (use SVG or emoji-based for MVP — real illustrated assets are Phase 7).

### 4.8 — Avatar Composer
`src/components/avatar/AvatarComposer.tsx`

Renders a full avatar with all equipped items:
- Base character
- Outfit (tier-unlocked)
- Accessory (badge/item)
- Background
- Aura effect (SVG/CSS animation, tier-based)
- Title badge below avatar

**Avatar state stored in profile.avatar_accessories JSON field.**

### 4.9 — Tier Skins (Auto-Applied)
`src/config/avatarTiers.ts`

```typescript
export const TIER_SKINS = {
  red:      { outfit: 'starter_hoodie',    background: 'city_room',      aura: 'none' },
  bronze:   { outfit: 'builder_casual',    background: 'studio_apt',     aura: 'warm_glow' },
  silver:   { outfit: 'investor_smart',    background: 'home_office',    aura: 'silver_shimmer' },
  gold:     { outfit: 'wealth_creator',    background: 'penthouse',      aura: 'golden_particles' },
  platinum: { outfit: 'elite_suit',        background: 'private_club',   aura: 'platinum_radiance' },
  diamond:  { outfit: 'diamond_legacy',    background: 'estate_library', aura: 'diamond_crown_glow' },
} as const
```

Tier skin auto-applies when Wealth Score crosses a tier threshold. Cannot be removed, but additional cosmetics can be layered on top.

### 4.10 — Avatar Wardrobe
`src/components/avatar/Wardrobe.tsx`

- Tabs: Outfits / Accessories / Backgrounds / Special Effects
- Each item: preview thumbnail, name, rarity, unlock condition or cost in WealthCoins
- "Equipped" badge on currently worn item
- "Locked" overlay on items not yet earned, with unlock condition shown
- "Buy" button on purchasable items (deducts WealthCoins)

### 4.11 — WealthCoins Store
`src/components/avatar/WealthCoinsStore.tsx`

- Balance display
- "Earn More" section showing which financial actions award coins
- Available items for purchase grouped by category
- Seasonal section: "Limited Time — Tax Season Bundle (expires April 15)"
- Transaction history: when coins were earned and spent

---

## Acceptance Criteria

- [ ] XP events fire correctly for all defined event types
- [ ] Level-up correctly unlocks features (features behind unlocked level are gated)
- [ ] Badge gallery shows earned badges with animation, locked badges greyed out
- [ ] Avatar correctly reflects tier skin when Wealth Score changes tier
- [ ] WealthCoins balance is accurate and persists to DB
- [ ] Purchasing an item deducts coins and equips the item to avatar
- [ ] Level-up modal fires with animation when level increases
- [ ] Daily challenges rotate every 24 hours
- [ ] XP progress bar animates when XP is earned
- [ ] `npm run build` passes, zero TypeScript errors

---

## Agent Prompts for This Phase

**Builder Agent (XP Engine):**
> "Read CLAUDE.md and docs/phases/phase-4-gamification.md. Build src/utils/xpEngine.ts and src/utils/levels.ts first. These are pure utility functions with no UI. Include full TypeScript types and JSDoc. Write tests immediately after."

**Builder Agent (Avatar System):**
> "Read CLAUDE.md and phase-4-gamification.md. Build the Avatar system: CharacterSelect.tsx, AvatarComposer.tsx, and src/config/avatarTiers.ts. For MVP, avatars can be SVG-based simple illustrations or styled emoji representations. Do not use placeholder boxes — make it look intentional and polished."

**Builder Agent (Gamification UI):**
> "Read CLAUDE.md and phase-4-gamification.md. Build BadgeGallery.tsx, DailyChallenge.tsx, LevelUpModal.tsx, and XpProgressBar.tsx. The LevelUpModal must use Motion for its animation. The XpProgressBar should be integrated into the Sidebar component."

---

## PM Requirements (Added from PM Audit — March 2026)

> *These sections were added during the PM Plugin Audit to address gaps in user stories, success metrics, non-goals, and open questions.*

### A. Non-Goals

- **Non-Goal:** Leaderboards comparing friends or users against each other. **Reason:** Community competition is Phase 5+; this phase focuses on individual progression and intrinsic motivation, not status hierarchy.
- **Non-Goal:** Monetary prizes or real cash rewards tied to XP/challenges. **Reason:** Adds regulatory complexity; WealthCoins are virtual currency only, not tied to financial value or gambling mechanics.
- **Non-Goal:** Facebook/Instagram-style public profiles. **Reason:** Anonymity is a community design principle (Phase 5); public profiles would compromise privacy. Personal profiles are household-only until Phase 7 sharing.
- **Non-Goal:** Gamification of debt accumulation (e.g., "level up by taking on more credit"). **Reason:** Contradicts our mission of building healthy wealth; only positive financial behaviors should earn XP.
- **Non-Goal:** Multiplayer or co-op challenges (e.g., "team up with a friend"). **Reason:** Adds social complexity and server scaling; single-user challenges only this phase. Household multiplayer (couple/family challenges) deferred to future phase.

### B. User Stories

**Story 1:** As a Young Adult (25-year-old first-time saver), I want to see immediate feedback when I connect my bank account so that I feel momentum in my wealth-building journey.
- **Acceptance:** Connecting first account triggers +50 XP notification, shows "Level 1 → Level 2 progress: 1/10" if starting from 0 XP, animation plays.
- **Edge case:** User connects account, disconnects, reconnects — should only award XP once (tracking prevents duplicates).

**Story 2:** As a First-Gen Builder (30, newly crossed 200 wealth score), I want my avatar to automatically update to the Bronze tier skin so that my digital identity reflects my real financial progress.
- **Acceptance:** Score crosses 200 → avatar outfit auto-changes to 'builder_casual', background to 'studio_apt', warm_glow aura appears within seconds.
- **Edge case:** User is mid-session when score crosses threshold — refresh should not be required, update happens in real time.

**Story 3:** As a Hustle Parent (45, diligent but easily distracted), I want the option to disable gamification animations (confetti, level-up modals) so that I can use WealthUp in focus mode without visual clutter.
- **Acceptance:** Settings toggle exists under "Preferences" → "Appearance". When OFF: XP still earned, level-ups still logged, but no modal/confetti/animation. Progress bar still visible.
- **Edge case:** Toggle changes mid-session — current animation queue should respect new setting immediately.

**Story 4:** As a Business Owner (52, aiming for Platinum), I want to see which badge I'm closest to earning so that I know what action to take next to keep momentum.
- **Acceptance:** Badge Gallery shows locked badges ranked by "steps to unlock" (e.g., "Score 550: 47 points away"). Tap a locked badge to see exact unlock condition and current progress.
- **Edge case:** Multiple badges at same distance — UI should highlight the most actionable one based on user's current tier.

**Story 5:** As a DINK Couple (both at Silver tier, exploring cosmetics), I want to spend my WealthCoins on an avatar accessory so that I can differentiate my household member's visual identity.
- **Acceptance:** Wardrobe shows 5+ accessories with coin costs. User can purchase if balance ≥ cost, coin deducted, item equipped to avatar, change visible immediately.
- **Edge case:** Insufficient coins for purchase — "Buy More" button appears showing which actions award coins (e.g., "Complete a tax strategy action = 100 XP = 10 WealthCoins").

**Story 6:** As a Multi-Gen Grandparent (68, moderate tech comfort), I want the daily challenges to feel achievable so that I return to the app every day without frustration.
- **Acceptance:** 3 challenges per day, at least 1 rated "Easy", average completion time <5 min. Streak counter encourages consecutive days.
- **Edge case:** User misses a day — streak resets, but UI acknowledges "start a new streak today" rather than punishing.

### C. Success Metrics

| Metric | Definition | Baseline | Target (90 days post-launch) | Data Source |
|--------|------------|----------|-----------------------------|----|
| **Level 2 Unlock Rate** | % of signups who reach Level 2 (500 XP) within 30 days | 0% | 65% | analytics event `level_unlocked` |
| **Daily Challenge Completion Rate** | % of daily active users who complete ≥1 challenge per session | 0% | 42% | `challenge_completed` event + DAU |
| **Badge Earn Frequency** | Avg badges earned per active user per week | 0 | 2.1 | `badge_earned` event / weekly active users |
| **Avatar Customization Rate** | % of active users who equip a non-default cosmetic item (skin/accessory) | 0% | 38% | `avatar_item_equipped` event / MAU |
| **WealthCoin Spend Rate** | Avg WealthCoins spent per active user per 30 days | 0 | 15 coins (1.5 items) | `wealthcoin_spent` event / MAU |

### D. Open Questions

| Question | Impact if Wrong | Owner | Status |
|----------|-----------------|-------|--------|
| Should gamification be optional/toggeable for users who find it patronizing (especially 40+)? | If always-on: older demographics may churn; if optional and hidden: engagement may drop. Need cohort analysis post-launch. | Product | OPEN |
| Should Junior profiles (under 18) have their own separate XP system and badge library? | If no: kids see adult content (e.g., "Tax Optimizer" badge). If yes: more complex code path + parental supervision flow needed. | Product | OPEN |
| Can WealthCoins be transferred between household members (e.g., couple or family)? | If yes: economies become complex (one person farms XP for shared pool). If no: frustration in multi-person households. | Product | OPEN |
| What happens to XP if a user reverts a financial action (e.g., sells investments after earning 25 XP per point improved)? | If XP refunded: complex state management, potential for gaming. If not refunded: feels unfair. Need clear policy. | Eng + Product | OPEN |
| Should level unlocks gate features or only celebrate milestones? | If gated (e.g., L3 unlocks Analytics): progression motivates feature access. If not gated: features always available, level is cosmetic only. Current spec is milestone-only; clarify intent. | Product | OPEN |
| What is the minimum viable streak requirement for Month Master badge? | If 30 consecutive days: very hard, low earners. If 30 days in a 60-day window: easier, more attainable. | Product | OPEN |

### E. Competitive Framing

Stash has a minimal badge system with no narrative; Acorns gamifies round-ups but offers no character customization. Neither has a progression system approaching WealthUp's depth. Traditional wealth apps (YNAB, Monarch Money) view gamification as optional fluff, while WealthUp places it at the core: XP, 7 levels, 50+ badges, avatars tied to wealth tiers, and a virtual currency marketplace.

WealthUp's gamification mirrors Duolingo's engagement model (daily streaks, progressive unlocks, character investment) rather than entertainment-focused games. The avatar system — where cosmetics are earned through financial milestones and tier skins auto-update — is entirely novel in wealth management. No competitor ties visual identity to Wealth Score progress, making WealthUp's avatar a daily reminder of achievement. The WealthCoins marketplace creates a contained virtual economy that incentivizes long-term engagement without real-money gambling or pay-to-win mechanics.
