/**
 * src/components/avatar/AvatarComposer.tsx
 * Renders a complete avatar from equipped items.
 * Shows base character + tier skin + outfit/accessory/background/aura.
 *
 * MVP: emoji-based illustrated representation with CSS aura effects.
 * Phase 7 will swap in real illustrated art assets.
 */

import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../ui/Card.js';
import { BASE_CHARACTERS, TIER_SKINS, WARDROBE_ITEMS } from '../../config/avatarTiers.js';
import type { AvatarState } from '../../types/index.js';
import { getLevelForXp } from '../../types/index.js';

interface AvatarComposerProps {
  avatar: AvatarState;
  xp?: number;
  username?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  showTitle?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { container: 'w-16 h-20', emoji: 'text-4xl', title: 'text-[9px]' },
  md: { container: 'w-24 h-28', emoji: 'text-5xl', title: 'text-[10px]' },
  lg: { container: 'w-32 h-40', emoji: 'text-6xl', title: 'text-xs' },
  xl: { container: 'w-48 h-56', emoji: 'text-7xl', title: 'text-sm' },
};

// Aura CSS classes per effect id
const AURA_STYLES: Record<string, string> = {
  none:              '',
  warm_glow:         'shadow-[0_0_24px_8px_rgba(251,146,60,0.45)]',
  silver_shimmer:    'shadow-[0_0_24px_8px_rgba(148,163,184,0.5)]',
  golden_particles:  'shadow-[0_0_32px_12px_rgba(251,191,36,0.55)]',
  platinum_radiance: 'shadow-[0_0_36px_14px_rgba(99,179,237,0.55)]',
  diamond_crown_glow:'shadow-[0_0_40px_16px_rgba(129,140,248,0.65)]',
  fire_aura:         'shadow-[0_0_28px_10px_rgba(239,68,68,0.5)]',
  star_burst:        'shadow-[0_0_30px_10px_rgba(250,204,21,0.55)]',
};

// Animated aura ring for higher tiers
const AURA_RING_COLORS: Record<string, string> = {
  golden_particles:  'bg-amber-400/20',
  platinum_radiance: 'bg-sky-400/20',
  diamond_crown_glow:'bg-indigo-400/25',
  fire_aura:         'bg-red-500/20',
  star_burst:        'bg-yellow-400/20',
};

export function AvatarComposer({
  avatar,
  xp = 0,
  username,
  size = 'md',
  animated = true,
  showTitle = true,
  className,
}: AvatarComposerProps) {
  const sizes       = SIZE_MAP[size];
  const character   = BASE_CHARACTERS.find((c) => c.id === avatar.character) ?? BASE_CHARACTERS[0];
  const tierSkin    = TIER_SKINS[avatar.tier_skin as keyof typeof TIER_SKINS] ?? TIER_SKINS.starter;
  const bgItem      = WARDROBE_ITEMS.find((w) => w.id === avatar.background);
  const outfitItem  = WARDROBE_ITEMS.find((w) => w.id === avatar.outfit);
  const accessItem  = WARDROBE_ITEMS.find((w) => w.id === avatar.accessory);
  const effectItem  = WARDROBE_ITEMS.find((w) => w.id === avatar.effect);

  const effectId   = effectItem?.id ?? tierSkin.aura;
  const auraStyle  = AURA_STYLES[effectId] ?? '';
  const auraRing   = AURA_RING_COLORS[effectId];

  const levelDef   = getLevelForXp(xp);

  const avatarEl = (
    <div className={cn('relative flex flex-col items-center', className)}>
      {/* Background layer */}
      <div className={cn(
        'relative rounded-2xl overflow-hidden flex items-end justify-center',
        sizes.container,
        tierSkin.bgColor,
      )}>

        {/* Background emoji (decorative) */}
        {bgItem && (
          <span className="absolute top-1 right-1 text-sm opacity-60">{bgItem.emoji}</span>
        )}

        {/* Aura pulse ring (animated for high-tier effects) */}
        {auraRing && animated && (
          <motion.div
            className={cn('absolute inset-0 rounded-2xl', auraRing)}
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        {/* Main character emoji */}
        <div className={cn(
          'relative z-10 flex flex-col items-center justify-center w-full h-full select-none',
          auraStyle,
        )}>
          {/* Accessory (above character) */}
          {accessItem && (
            <span className="text-xs mb-0.5 z-20">{accessItem.emoji}</span>
          )}

          {/* Character */}
          <motion.span
            className={cn(sizes.emoji, 'leading-none')}
            animate={animated ? { y: [0, -3, 0] } : undefined}
            transition={animated ? { duration: 3, repeat: Infinity, ease: 'easeInOut' } : undefined}
          >
            {character.emoji}
          </motion.span>

          {/* Outfit emoji (overlay) */}
          {outfitItem && outfitItem.id !== 'starter_hoodie' && (
            <span className="text-xs mt-0.5 opacity-80">{outfitItem.emoji}</span>
          )}
        </div>

        {/* Tier aura emoji badge (top-left) */}
        {tierSkin.auraEmoji && (
          <span className="absolute top-1 left-1 text-xs z-20">{tierSkin.auraEmoji}</span>
        )}
      </div>

      {/* Name / title below avatar */}
      {showTitle && (
        <div className="mt-1.5 text-center">
          {username && (
            <p className={cn('font-semibold text-slate-800 dark:text-slate-200', sizes.title)}>
              {username}
            </p>
          )}
          <p className={cn('text-slate-500 dark:text-slate-400', sizes.title)}>
            {tierSkin.label} · Lv.{levelDef.level}
          </p>
        </div>
      )}
    </div>
  );

  return avatarEl;
}
