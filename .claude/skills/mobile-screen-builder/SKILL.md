---
name: mobile-screen-builder
description: "Build React Native screens for WealthUp mobile app following established patterns. Use this skill whenever creating a new mobile screen, porting a web component to React Native, building a mobile UI component, or when the user says 'build screen', 'create screen', 'port to mobile', 'mobile version of', 'RN component', 'React Native screen', 'build the mobile [screen name]', or references any Phase M-0 through M-6 task. Also trigger when discussing mobile navigation, NativeWind styling, Victory Native charts, or Reanimated animations for WealthUp. This skill ensures every mobile screen follows WealthUp's exact patterns, imports from the shared package, uses the correct design tokens, and integrates properly with Expo Router navigation."
---

# Mobile Screen Builder — WealthUp React Native

This skill builds React Native screens for WealthUp's Expo mobile app. Every screen follows a consistent pattern: shared business logic from `@wealthup/shared`, NativeWind styling with the WealthUp design system, Expo Router navigation, and platform-appropriate UI components.

## Architecture Context

WealthUp is a monorepo with three packages:

```
packages/shared/     — Pure TypeScript (types, utils, hooks, config, services)
apps/web/            — React + Vite web app (existing)
apps/mobile/         — Expo React Native app (being built)
```

Mobile screens import ALL business logic from `@wealthup/shared`. They NEVER duplicate calculation logic, type definitions, or data access patterns. The shared package is the single source of truth.

## Screen Template

Every mobile screen follows this exact structure. Read `references/screen-template.md` for the full annotated template with imports, styling patterns, and navigation setup.

```typescript
// 1. React + React Native imports
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useState, useEffect } from 'react';

// 2. Expo imports
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

// 3. Animation imports (only if needed)
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

// 4. Shared package imports (ALWAYS from @wealthup/shared)
import { useWealthScore, useGamification } from '@wealthup/shared/hooks';
import type { Profile, WealthTier } from '@wealthup/shared/types';
import { calculateScore } from '@wealthup/shared/utils/wealthScore';

// 5. Local mobile components
import { Card } from '~/components/ui/Card';
import { ScreenWrapper } from '~/components/ui/ScreenWrapper';

// 6. Component definition with explicit return type
export default function ScoreScreen() {
  // State declarations
  // Shared hook usage
  // Event handlers
  // Return JSX
}
```

## Design System — NativeWind Classes

WealthUp uses these exact design tokens via NativeWind. Never hardcode colors — always use the class names.

### Colors
| Purpose | Class | Hex |
|---------|-------|-----|
| Primary / positive | `bg-emerald-600`, `text-emerald-600` | #059669 |
| Dark / text | `bg-slate-900`, `text-slate-900` | #0F172A |
| Danger / loss | `bg-red-600`, `text-red-600` | #DC2626 |
| Warning / tax | `bg-amber-600`, `text-amber-600` | #D97706 |
| Info / investment | `bg-blue-600`, `text-blue-600` | #2563EB |
| Crypto | `bg-purple-600`, `text-purple-600` | #7C3AED |
| Family | `bg-teal-500`, `text-teal-500` | #0D9488 |
| Avatar / identity | `bg-indigo-600`, `text-indigo-600` | #4338CA |
| Community | `bg-pink-600`, `text-pink-600` | #DB2777 |

### Common Patterns
```
Card: "bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm"
Screen bg: "flex-1 bg-slate-50 dark:bg-slate-900"
Header text: "text-2xl font-bold text-slate-900 dark:text-white"
Body text: "text-base text-slate-600 dark:text-slate-300"
Muted text: "text-sm text-slate-400 dark:text-slate-500"
Button primary: "bg-emerald-600 rounded-xl py-3 px-6 items-center"
Button text: "text-white font-semibold text-base"
Section spacing: "mb-6"
```

### Dark Mode
Every component MUST support dark mode using `dark:` variants. This is non-negotiable — the web app already has full dark mode support and mobile must match.

## Navigation — Expo Router

WealthUp mobile uses file-based routing via Expo Router. Read `references/navigation-map.md` for the full route structure.

### Bottom Tabs (5 tabs)
| Tab | Route | Icon (Lucide) |
|-----|-------|---------------|
| Home | `/(tabs)/index` | LayoutDashboard |
| Score | `/(tabs)/score` | TrendingUp |
| Coach | `/(tabs)/coach` | MessageCircle |
| Community | `/(tabs)/community` | Users |
| Profile | `/(tabs)/profile` | User |

### Navigation Patterns
```typescript
// Push to a detail screen
const router = useRouter();
router.push('/score/breakdown');

// Present a modal (bottom sheet style)
router.push('/crypto/add-wallet');

// Go back
router.back();
```

## Chart Replacement Guide

When porting a web screen that uses charts, replace as follows:

| Web Library | Mobile Replacement | Notes |
|-------------|-------------------|-------|
| Recharts LineChart | Victory Native VictoryLine | Same data format |
| Recharts BarChart | Victory Native VictoryBar | Same data format |
| Recharts PieChart | Victory Native VictoryPie | Same data format |
| Recharts RadarChart | Victory Native VictoryPolarAxis | Needs data restructure |
| D3 custom SVG | react-native-svg | Manual path rendering |
| D3-Sankey | @shopify/react-native-skia | Custom Skia paths |
| Canvas API | react-native-skia | Use makeImageSnapshot for export |

## Animation Replacement Guide

| Web (Framer Motion) | Mobile (Reanimated) |
|---------------------|---------------------|
| `motion.div` with `animate` | `Animated.View` with `useAnimatedStyle` |
| `AnimatePresence` | Moti `AnimatePresence` |
| `whileHover` / `whileTap` | `Pressable` + `withSpring` on press |
| `transition: { type: "spring" }` | `withSpring({ damping: 15 })` |
| `initial` / `animate` opacity | `FadeIn` / `FadeOut` entering/exiting |
| `layoutId` shared layout | `Layout.springify()` |

## Haptic Feedback Integration

Gamification events MUST include haptic feedback:
```typescript
import * as Haptics from 'expo-haptics';

// Level up — strong success
await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

// Badge unlock — heavy impact
await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

// XP gain — light tap
await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

// Button press — selection
await Haptics.selectionAsync();
```

## Security Rules (Inherited from CLAUDE.md)

These apply to EVERY mobile screen:
1. No hardcoded credentials or API keys — use Expo Constants / app.config.js
2. Token storage via expo-secure-store only — never AsyncStorage for auth tokens
3. No PII in AI prompts — use the shared aiCoach service which strips PII
4. Junior Profile screens get extra data minimization
5. Community features use avatar + username only — never real names

## Screen Building Process

1. **Identify the web source** — find the corresponding web component(s) in `apps/web/src/components/`
2. **Extract shared logic** — verify all business logic is in `@wealthup/shared`, port if not
3. **Build the mobile UI** — new JSX using React Native primitives + NativeWind
4. **Add navigation** — wire into Expo Router file structure
5. **Add animations** — replace Framer Motion with Reanimated equivalents
6. **Add haptics** — wire gamification events to haptic feedback
7. **Add loading/error/empty states** — every async operation needs all three
8. **Test on device** — verify on iOS and Android via Expo development build
9. **Run phase gate** — use the phase-gate skill to verify build health

## Reference Files

- `references/screen-template.md` — Full annotated screen template with all imports
- `references/navigation-map.md` — Complete Expo Router file structure and route definitions
