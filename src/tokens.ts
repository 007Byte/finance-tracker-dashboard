/**
 * src/tokens.ts
 * WealthUp Design Token Constants — single source of truth.
 *
 * Usage in components:
 *   import { colors, spacing, font, radius, motion } from '../tokens';
 *   style={{ color: colors.gold, background: colors.bgCard }}
 *
 * These values mirror the CSS custom properties in index.css (--wu-*).
 * When changing a value, update BOTH here and in index.css.
 */

// ─── Color Tokens ────────────────────────────────────────────────────────────

export const colors = {
  // Backgrounds
  bg:         '#070b17',
  bgCard:     'rgba(255, 255, 255, 0.04)',
  bgCardGold: 'rgba(8, 12, 24, 0.75)',
  bgOverlay:  'rgba(8, 12, 24, 0.96)',

  // Borders
  border:       'rgba(255, 255, 255, 0.08)',
  borderGold:   'rgba(212, 175, 55, 0.22)',
  borderSubtle: 'rgba(255, 255, 255, 0.06)',
  borderStrong: 'rgba(255, 255, 255, 0.12)',

  // Brand / accent
  gold:        '#D4AF37',
  goldBright:  '#FFD700',
  goldMuted:   'rgba(212, 175, 55, 0.15)',

  // Semantic
  green:       '#10b981',
  greenDark:   '#059669',
  greenMuted:  'rgba(16, 185, 129, 0.10)',
  blue:        '#3b82f6',
  blueMuted:   'rgba(59, 130, 246, 0.15)',
  purple:      '#8b5cf6',
  purpleMuted: 'rgba(139, 92, 246, 0.15)',
  red:         '#ef4444',
  redMuted:    'rgba(239, 68, 68, 0.15)',
  amber:       '#f59e0b',
  amberMuted:  'rgba(245, 158, 11, 0.15)',
  teal:        '#0d9488',
  indigo:      '#4338ca',
  pink:        '#db2777',

  // Text
  textPrimary:   'rgba(255, 255, 255, 0.87)',
  textSecondary: 'rgba(255, 255, 255, 0.55)',
  textTertiary:  'rgba(255, 255, 255, 0.35)',
  textDisabled:  'rgba(255, 255, 255, 0.25)',
  textInverted:  '#070b17',

  // Tier / wealth level colors
  tier: {
    starter:      '#94a3b8',  // Red tier  (0–199)
    builder:      '#cd7f32',  // Bronze    (200–399)
    investor:     '#9ca3af',  // Silver    (400–549)
    wealthCreator:'#D4AF37',  // Gold      (550–699)
    elite:        '#e2e8f0',  // Platinum  (700–799)
    legacy:       '#67e8f9',  // Diamond   (800–850)
  },
} as const;

// ─── Typography Tokens ───────────────────────────────────────────────────────

export const font = {
  // Size scale (px values used via inline styles)
  size: {
    xxs:  '9px',
    xs:   '10px',
    sm:   '11px',
    base: '12px',
    md:   '13px',
    lg:   '14px',
    xl:   '16px',
    '2xl':'18px',
    '3xl':'20px',
    '4xl':'24px',
  },
  // Weight
  weight: {
    normal:   400,
    medium:   500,
    semibold: 600,
    bold:     700,
  },
  // Letter spacing
  tracking: {
    tight:  '-0.01em',
    normal: '0',
    wide:   '0.05em',
    wider:  '0.10em',
    widest: '0.12em',  // used on ALL-CAPS section labels
  },
} as const;

// ─── Spacing Tokens ──────────────────────────────────────────────────────────

export const spacing = {
  0:    '0px',
  px:   '1px',
  0.5:  '2px',
  1:    '4px',
  1.5:  '6px',
  2:    '8px',
  2.5:  '10px',
  3:    '12px',
  4:    '16px',
  5:    '20px',
  6:    '24px',
  8:    '32px',
  10:   '40px',
  12:   '48px',
} as const;

// ─── Border Radius Tokens ────────────────────────────────────────────────────

export const radius = {
  sm:   '6px',
  md:   '10px',
  lg:   '14px',
  xl:   '18px',
  '2xl':'24px',
  full: '9999px',
} as const;

// ─── Motion Tokens ───────────────────────────────────────────────────────────

export const motion = {
  duration: {
    instant: '0ms',
    fast:    '100ms',
    normal:  '150ms',
    slow:    '250ms',
    page:    '300ms',
  },
  easing: {
    default: 'cubic-bezier(0.4, 0, 0.2, 1)',
    spring:  'cubic-bezier(0.34, 1.56, 0.64, 1)',
    out:     'cubic-bezier(0, 0, 0.2, 1)',
    in:      'cubic-bezier(0.4, 0, 1, 1)',
  },
  // Framer Motion spring presets
  spring: {
    snappy:  { type: 'spring', stiffness: 400, damping: 30 } as const,
    bouncy:  { type: 'spring', stiffness: 300, damping: 20 } as const,
    smooth:  { type: 'spring', stiffness: 200, damping: 30 } as const,
  },
} as const;

// ─── Layout Tokens ───────────────────────────────────────────────────────────

export const layout = {
  sidebarWidth:   '192px',
  headerHeight:   '56px',
  contentMaxWidth:'1440px',
  cardPadding:    '24px',
  pagePadding:    '24px',
} as const;

// ─── Shadow Tokens ───────────────────────────────────────────────────────────

export const shadow = {
  card:    '0 1px 3px rgba(0, 0, 0, 0.4)',
  popover: '0 16px 48px rgba(0, 0, 0, 0.6)',
  gold:    '0 0 24px rgba(212, 175, 55, 0.15)',
  glow: {
    green:  '0 0 20px rgba(16, 185, 129, 0.2)',
    gold:   '0 0 20px rgba(212, 175, 55, 0.2)',
    blue:   '0 0 20px rgba(59, 130, 246, 0.2)',
  },
} as const;
