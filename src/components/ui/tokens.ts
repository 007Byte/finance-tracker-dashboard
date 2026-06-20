/**
 * src/components/ui/tokens.ts
 * WealthUp Design Tokens
 *
 * Central source of truth for colors, spacing, and semantic mappings.
 * Reference: CLAUDE.md UI/UX Standards section.
 *
 * Usage:
 *   import { colors, tierColors } from './ui/tokens';
 */

// ─── Semantic Color Palette ──────────────────────────────────────────────────

export const colors = {
  /** Primary / positive / success — Emerald */
  primary: '#059669',
  primaryLight: '#10B981',
  primaryDark: '#047857',

  /** Dark background — Slate 900 */
  dark: '#0F172A',

  /** Danger / loss — Red */
  danger: '#DC2626',
  dangerLight: '#EF4444',

  /** Warning / tax — Amber */
  warning: '#D97706',
  warningLight: '#F59E0B',

  /** Info / investment — Blue */
  info: '#2563EB',
  infoLight: '#3B82F6',

  /** Crypto — Purple */
  crypto: '#7C3AED',
  cryptoLight: '#8B5CF6',

  /** Family — Teal */
  family: '#0D9488',
  familyLight: '#14B8A6',

  /** Avatar / identity — Indigo */
  identity: '#4338CA',
  identityLight: '#6366F1',

  /** Community — Pink */
  community: '#DB2777',
  communityLight: '#EC4899',
} as const;

// ─── Wealth Tier Color Map ───────────────────────────────────────────────────

export const tierColors = {
  red:      { bg: '#DC2626', text: '#FEE2E2', label: 'Starter' },
  bronze:   { bg: '#D97706', text: '#FEF3C7', label: 'Builder' },
  silver:   { bg: '#64748B', text: '#F1F5F9', label: 'Investor' },
  gold:     { bg: '#B45309', text: '#FEF3C7', label: 'Wealth Creator' },
  platinum: { bg: '#7C3AED', text: '#EDE9FE', label: 'Elite' },
  diamond:  { bg: '#0F172A', text: '#F8FAFC', label: 'Legacy' },
} as const;

// ─── Tailwind Class Maps (for component usage) ──────────────────────────────

/** Maps feature areas to their Tailwind color classes */
export const featureColors = {
  wealthScore: 'text-emerald-600 dark:text-emerald-400',
  tax:         'text-amber-600 dark:text-amber-400',
  crypto:      'text-purple-600 dark:text-purple-400',
  investment:  'text-blue-600 dark:text-blue-400',
  gamification:'text-indigo-600 dark:text-indigo-400',
  avatar:      'text-pink-600 dark:text-pink-400',
  community:   'text-pink-700 dark:text-pink-400',
  family:      'text-teal-600 dark:text-teal-400',
  aiCoach:     'text-emerald-700 dark:text-emerald-400',
  danger:      'text-red-600 dark:text-red-400',
} as const;

/** Badge variant for each feature area */
export const featureBadgeVariant = {
  wealthScore: 'emerald',
  tax:         'amber',
  crypto:      'purple',
  investment:  'blue',
  gamification:'indigo',
  avatar:      'pink',
  community:   'pink',
  family:      'teal',
  aiCoach:     'emerald',
  danger:      'red',
} as const;

// ─── Debt Urgency Colors ─────────────────────────────────────────────────────

export const urgencyColors = {
  critical: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', flames: 3 },
  high:     { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', flames: 2 },
  medium:   { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400', flames: 1 },
  low:      { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', flames: 0 },
} as const;

// ─── Typography Scale ────────────────────────────────────────────────────────
// Enforced via tailwind.config.ts. This is the single source of truth for sizing.
//
// Usage in components:
//   - Use Tailwind font size utilities: text-xs, text-sm, text-base, text-lg, text-xl, text-2xl, text-3xl, text-4xl
//   - Line heights are automatically applied via Tailwind config
//   - Font weights: font-normal (400), font-medium (500), font-semibold (600), font-bold (700)
//
// Scale reference:
//   - text-xs   → 12px / 1rem line height   [captions, labels]
//   - text-sm   → 14px / 1.25rem line height [secondary text]
//   - text-base → 16px / 1.5rem line height  [body text, default]
//   - text-lg   → 18px / 1.75rem line height [emphasized text]
//   - text-xl   → 20px / 1.75rem line height [h4 / subsections]
//   - text-2xl  → 24px / 2rem line height   [h3 / sections]
//   - text-3xl  → 30px / 2.25rem line height [h2 / major sections]
//   - text-4xl  → 36px / 2.5rem line height  [h1 / page titles]
//
// Font weights:
//   - font-normal   → 400 (body text)
//   - font-medium   → 500 (emphasis)
//   - font-semibold → 600 (subheadings)
//   - font-bold     → 700 (headings, CTAs)

export const typography = {
  scales: {
    xs: { size: '0.75rem', lineHeight: '1rem', usage: 'captions, labels, meta text' },
    sm: { size: '0.875rem', lineHeight: '1.25rem', usage: 'secondary text, fine print' },
    base: { size: '1rem', lineHeight: '1.5rem', usage: 'body text, default' },
    lg: { size: '1.125rem', lineHeight: '1.75rem', usage: 'emphasized text, intro' },
    xl: { size: '1.25rem', lineHeight: '1.75rem', usage: 'h4, subsections' },
    '2xl': { size: '1.5rem', lineHeight: '2rem', usage: 'h3, section headings' },
    '3xl': { size: '1.875rem', lineHeight: '2.25rem', usage: 'h2, major sections' },
    '4xl': { size: '2.25rem', lineHeight: '2.5rem', usage: 'h1, page titles' },
  },
  weights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

// ─── Animation Presets ───────────────────────────────────────────────────────

export const animation = {
  /** Standard transition duration (ms) */
  duration: 300,
  /** Quick micro-interaction */
  fast: 150,
  /** Standard spring config for Motion */
  spring: { type: 'spring' as const, stiffness: 300, damping: 30 },
  /** Fade in from bottom */
  fadeInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3 },
  },
  /** Stagger children */
  staggerContainer: {
    animate: { transition: { staggerChildren: 0.05 } },
  },
} as const;
