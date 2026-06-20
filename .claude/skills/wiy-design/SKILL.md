---
name: wiy-design
description: >
  WealthUp (WIY) design system skill for building premium, cross-platform UI components. Use this skill whenever building, reviewing, or improving any UI component for the WealthUp app — web (React 19 + Tailwind CSS v4) or mobile (React Native + Expo + NativeWind v4). Triggers include: any component creation, screen build, dashboard design, chart/visualization work, gamification UI, financial data display, dark mode implementation, accessibility audit, or any request mentioning Wealth Score, XP bars, badge grids, income pillars, tier colors, or WealthUp-specific patterns. If you're touching any .tsx file in the WIY codebase, read this skill first.
---

# WealthUp Design System

WealthUp competes with Robinhood and Empower on design quality. Every component should feel premium, warm, and empowering — as if wealth-building is exciting rather than intimidating. The brand mantra is **"The Wealth Is Already In You"**: our job is to reveal it.

## Color System

These colors carry meaning. Use them intentionally — each domain has a color, and misusing them erodes the visual language users will learn to trust.

| Token | Hex | Meaning |
|---|---|---|
| Emerald | `#059669` | Primary brand / positive momentum / wealth growing |
| Slate-900 | `#0F172A` | Dark background — base of every dark-mode screen |
| Red | `#DC2626` | Danger, loss, debt, negative delta |
| Amber | `#D97706` | Warning, tax actions, things that need attention |
| Blue | `#2563EB` | Investment intelligence, financial info |
| Purple | `#7C3AED` | Crypto/digital assets — intentional, not decorative |
| Teal | `#0D9488` | Family features, household screens |
| Indigo | `#4338CA` | Avatar / identity system |
| Pink | `#DB2777` | Community Hub |

**Dark mode**: Every component must look great on Slate-900. Use `dark:` Tailwind variants on everything — there's no light-mode-only exception.

**Forbidden**: Pure `#000000` backgrounds. Neon glows. Purple gradients (purple is crypto — save it for that context). Inter font. Gradient text.

## Typography

System sans-serif stack only. No custom font loading — WIY prioritizes performance and consistency across devices.

```
Font weights in use: 400 (body), 500 (medium labels), 600 (semibold headings), 700 (bold emphasis)
```

Keep type hierarchy tight. A component with 3+ font sizes is usually doing too much.

## Platform Stack

### Web
- React 19 + TypeScript + Tailwind CSS v4
- `Card` from `./ui/Card`, `cn()` for conditional classes
- `shadcn/ui` for form elements and modals
- Lucide React for icons
- **Animation**: `motion` (Framer Motion v12 / `motion/react`) — spring physics, under 300ms
- **Charts**: Recharts + D3

### Mobile (React Native / Expo)
- Expo SDK 52 + NativeWind v4 (Tailwind class names in RN)
- `Pressable` over `TouchableOpacity` for all interactive elements
- **Animation**: `react-native-reanimated` v3 — `withSpring()`, `withTiming()`, `useAnimatedStyle()`
- **Charts**: Victory Native
- Touch targets: 44pt iOS / 48dp Android minimum — enforce with `min-h-[44px]` or `min-h-[48px]`

## Animation Philosophy

WIY uses spring physics — not linear easing. Springs feel alive; linear easing feels cheap.

**Web (Framer Motion):**
```tsx
import { motion } from "motion/react";

// Standard spring — use for cards, panels, modals
const spring = { type: "spring", stiffness: 100, damping: 20 };

// Fast micro-interaction — use for buttons, badges
const snappy = { type: "spring", stiffness: 300, damping: 30 };
```

**Mobile (Reanimated):**
```tsx
withSpring(toValue, { damping: 20, stiffness: 100 })
withTiming(toValue, { duration: 200, easing: Easing.out(Easing.quad) })
```

**Rules:**
- All meaningful transitions under 300ms
- Stagger list items with 40–60ms delay between each
- Respect `prefers-reduced-motion` on web: wrap in a `useReducedMotion()` check
- Never animate things that don't need it — motion should carry meaning

## Responsive Layout

Mobile-first. Design at 375px, then 768px, then 1280px+.

**Critical**: Use `min-h-[100dvh]` instead of `h-screen`. On mobile Safari and Android Chrome, `h-screen` collapses when the address bar hides/shows. `100dvh` adapts correctly.

```tsx
// ✅ Correct
<div className="min-h-[100dvh] bg-slate-900">

// ❌ Wrong — will clip on mobile
<div className="h-screen bg-slate-900">
```

## State Requirements

Every async operation needs all three states. Not having them is a UX bug.

1. **Skeleton loading** — match the shape of the real content (don't use a generic spinner for a card grid)
2. **Error state** — actionable message + retry affordance
3. **Empty state** — helpful, warm copy that guides next action ("Start by adding your first income pillar →")

## Accessibility

WCAG 2.2 AA minimum. Not aspirational — required.

- 4.5:1 contrast ratio on all text/background combos
- Semantic HTML on web: `<button>`, `<nav>`, `<main>`, `<section>`, `<article>`
- `aria-label` on icon-only buttons, interactive elements without visible text
- Mobile: `accessibilityRole`, `accessibilityLabel`, `accessibilityHint` on all interactive elements
- `prefers-reduced-motion` support: skip or scale down animations
- VoiceOver / TalkBack: test the financial data screens especially — screen readers need to understand "Wealth Score 647" in context

## Forbidden Patterns

These make WIY look generic or break UX. Avoid them completely.

- `h-screen` (use `min-h-[100dvh]`)
- 3-column generic card grids (use tier-appropriate layouts)
- Centered hero section layouts (feels like a marketing site, not an app)
- Inter font or any loaded web font
- Neon glows / drop shadows with full-opacity color
- Cookie-cutter stat boxes (number + label in a grid of 4) without narrative context
- Purple decorative elements (purple = crypto — reserve it for the Crypto tab)

---

## WIY-Specific Component Patterns

### Wealth Score Dial

SVG arc, range 0–850, fill color matches the tier.

```tsx
// Tier colors
const TIER_COLORS = {
  starter: "#DC2626",    // Red
  builder: "#D97706",    // Amber
  investor: "#2563EB",   // Blue / Silver
  wealthCreator: "#059669", // Emerald / Gold
  elite: "#7C3AED",      // Purple / Platinum
  legacy: "#4338CA",     // Indigo / Diamond
};

// SVG arc — always use strokeLinecap="round", never square ends
// Score label centered in the arc, tier label beneath it
// Animate arc fill on mount with spring physics
```

Display the score, the tier name, and the point gap to the next tier. Never show "out of 850" — it feels like a ceiling, not a goal.

### XP Progress Bar

```tsx
// Emerald fill on Slate track
<div className="w-full h-2 bg-slate-800 dark:bg-slate-700 rounded-full overflow-hidden">
  <motion.div
    className="h-full bg-emerald-500 rounded-full"
    initial={{ width: 0 }}
    animate={{ width: `${(xp / nextLevelXp) * 100}%` }}
    transition={{ type: "spring", stiffness: 60, damping: 20 }}
  />
</div>
<div className="flex justify-between text-xs text-slate-500 mt-1">
  <span>{xp.toLocaleString()} XP</span>
  <span>{nextLevelXp.toLocaleString()} XP</span>
</div>
```

Always show both current and next-level XP. Never truncate mid-animation.

### Level-Up Celebration Modal

Staggered fade-up sequence. The emotion matters — this is a real milestone.

```tsx
// Sequence: backdrop fade → card scale-up → icon bounce → title → subtitle → CTA
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 20 } }
};
```

Show: new level name, new XP threshold unlocked, any new badges earned. Include a "Share your milestone" CTA.

### Badge Grid

3 columns, icon + label + earned date. Unearned badges render at 40% opacity with a lock icon overlay.

```tsx
// Badge card — earned state
<div className="flex flex-col items-center gap-1 p-3 rounded-xl bg-slate-800">
  <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
    <BadgeIcon className="w-6 h-6 text-emerald-400" />
  </div>
  <span className="text-xs font-medium text-white text-center">{badge.name}</span>
  <span className="text-xs text-slate-500">{formatDate(badge.earnedAt)}</span>
</div>

// Unearned — wrap in opacity-40 + overlay lock icon
```

### Daily Challenge Card

Amber accent — this is the "urgency" color for time-sensitive actions.

```tsx
<Card className="border border-amber-500/20 bg-amber-950/20">
  <div className="flex items-center gap-2 mb-2">
    <Zap className="w-4 h-4 text-amber-500" />
    <span className="text-xs font-medium text-amber-400 uppercase tracking-wide">Today's Challenge</span>
  </div>
  {/* challenge content */}
  <div className="mt-3 text-xs text-slate-500">+{challenge.xp} XP • {hoursRemaining}h remaining</div>
</Card>
```

### Streak Counter

```tsx
<div className="flex items-center gap-1.5">
  <span className="text-lg">🔥</span>
  <span className="text-xl font-bold text-white">{streak}</span>
  <span className="text-sm text-slate-400">day streak</span>
</div>
```

### Income Pillar Stack

Horizontal bars, one per income pillar. Labels on the left, percentage on the right, bar fills from left.

```tsx
// Each pillar: icon + name | animated bar | percentage
// Bar color maps to pillar type (employment=emerald, rental=blue, investment=purple, etc.)
// Total diversification score shown at bottom
// Mobile: bars stack vertically, swipeable if > 5 pillars
```

### Financial Sensitivity

Never surface raw account numbers in the UI. Show tier-appropriate summaries:
- "Your savings rate: 28%" — not "You have $14,400 saved"
- "Your DTI: 32%" — not "You owe $48,000"
- "3 active income pillars" — not specific dollar amounts unless the user explicitly toggles "Show amounts"

This builds trust and protects users from shoulder-surfing.

---

## Component Checklist

Before shipping any component, verify:

- [ ] Dark mode works on Slate-900 background
- [ ] Mobile layout at 375px — no overflow, no clipped content
- [ ] All touch targets ≥ 44pt / 48dp
- [ ] Loading skeleton matches real content shape
- [ ] Error state renders with actionable copy
- [ ] Empty state renders with helpful guidance
- [ ] Animations respect `prefers-reduced-motion`
- [ ] Color usage matches the token system (no off-brand purple, no neon)
- [ ] Contrast ratio ≥ 4.5:1 on all text
- [ ] `aria-label` / `accessibilityLabel` on interactive elements

---

## Extended Reference

For deep-dives on specific domains, read these files when needed:

- `references/platform-specifics.md` — iOS HIG edge cases, Android Material 3 guidance, web WCAG 2.2 implementation
- `references/animation-library.md` — Complete spring parameter reference, stagger recipes, reduced-motion patterns
- `references/chart-patterns.md` — Recharts config for WIY financial charts, Victory Native equivalents

These references are loaded on demand — don't load them unless the task requires that specific depth.
