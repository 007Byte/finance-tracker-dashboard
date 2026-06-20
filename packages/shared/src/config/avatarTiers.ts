/**
 * src/config/avatarTiers.ts
 * Avatar tier skin definitions tied to Wealth Score thresholds.
 * Tier skins auto-apply when the score crosses a tier boundary.
 * Additional cosmetics can be layered on top but tier skins cannot be removed.
 */

import type { WealthTier } from '../types/index.js';

export interface TierSkin {
  outfit: string;
  background: string;
  aura: string;
  auraEmoji: string;
  bgColor: string;        // Tailwind class for preview background
  accentColor: string;    // Tailwind class for tier accent text/border
  label: string;
  scoreRange: string;
}

export const TIER_SKINS: Record<WealthTier, TierSkin> = {
  starter: {
    outfit:      'starter_hoodie',
    background:  'city_room',
    aura:        'none',
    auraEmoji:   '',
    bgColor:     'bg-slate-100 dark:bg-slate-800',
    accentColor: 'text-slate-600 dark:text-slate-400',
    label:       'Starter',
    scoreRange:  '0 – 199',
  },
  builder: {
    outfit:      'builder_casual',
    background:  'studio_apt',
    aura:        'warm_glow',
    auraEmoji:   '🔶',
    bgColor:     'bg-orange-50 dark:bg-orange-950/30',
    accentColor: 'text-orange-700 dark:text-orange-400',
    label:       'Builder',
    scoreRange:  '200 – 399',
  },
  investor: {
    outfit:      'investor_smart',
    background:  'home_office',
    aura:        'silver_shimmer',
    auraEmoji:   '✨',
    bgColor:     'bg-slate-50 dark:bg-slate-900',
    accentColor: 'text-slate-500 dark:text-slate-300',
    label:       'Investor',
    scoreRange:  '400 – 549',
  },
  gold: {
    outfit:      'wealth_creator',
    background:  'penthouse',
    aura:        'golden_particles',
    auraEmoji:   '🌟',
    bgColor:     'bg-amber-50 dark:bg-amber-950/30',
    accentColor: 'text-amber-700 dark:text-amber-400',
    label:       'Wealth Creator',
    scoreRange:  '550 – 699',
  },
  platinum: {
    outfit:      'elite_suit',
    background:  'private_club',
    aura:        'platinum_radiance',
    auraEmoji:   '💫',
    bgColor:     'bg-sky-50 dark:bg-sky-950/30',
    accentColor: 'text-sky-700 dark:text-sky-400',
    label:       'Elite',
    scoreRange:  '700 – 799',
  },
  diamond: {
    outfit:      'diamond_legacy',
    background:  'estate_library',
    aura:        'diamond_crown_glow',
    auraEmoji:   '💎',
    bgColor:     'bg-indigo-50 dark:bg-indigo-950/30',
    accentColor: 'text-indigo-700 dark:text-indigo-400',
    label:       'Diamond Legacy',
    scoreRange:  '800 – 850',
  },
};

// ─── Base Characters ───────────────────────────────────────────────────────────

export interface BaseCharacter {
  id: string;
  name: string;
  emoji: string;
  description: string;
  bgGradient: string; // Tailwind gradient classes
  suggestedFor: string;
}

export const BASE_CHARACTERS: BaseCharacter[] = [
  {
    id: 'young_pro_m',
    name: 'Alex',
    emoji: '🧑‍💼',
    description: 'Young Professional',
    bgGradient: 'from-blue-400 to-indigo-500',
    suggestedFor: 'Young Adult, Single',
  },
  {
    id: 'young_pro_f',
    name: 'Maya',
    emoji: '👩‍💼',
    description: 'Young Professional',
    bgGradient: 'from-pink-400 to-purple-500',
    suggestedFor: 'Young Adult, Single',
  },
  {
    id: 'parent_m',
    name: 'Marcus',
    emoji: '👨‍👧',
    description: 'Family Parent',
    bgGradient: 'from-emerald-400 to-teal-500',
    suggestedFor: 'Family, Couple',
  },
  {
    id: 'parent_f',
    name: 'Sofia',
    emoji: '👩‍👦',
    description: 'Family Parent',
    bgGradient: 'from-rose-400 to-orange-500',
    suggestedFor: 'Family, Couple',
  },
  {
    id: 'entrepreneur',
    name: 'Jordan',
    emoji: '🧑‍🚀',
    description: 'Entrepreneur',
    bgGradient: 'from-amber-400 to-orange-500',
    suggestedFor: 'Business Owner',
  },
  {
    id: 'student',
    name: 'Casey',
    emoji: '🧑‍🎓',
    description: 'Student / Young Adult',
    bgGradient: 'from-cyan-400 to-blue-500',
    suggestedFor: 'Young Adult (18–25)',
  },
  {
    id: 'senior_m',
    name: 'Victor',
    emoji: '👴',
    description: 'Senior / Grandparent',
    bgGradient: 'from-slate-400 to-slate-600',
    suggestedFor: 'Senior, Multi-Gen',
  },
  {
    id: 'senior_f',
    name: 'Grace',
    emoji: '👵',
    description: 'Senior / Grandparent',
    bgGradient: 'from-violet-400 to-purple-500',
    suggestedFor: 'Senior, Multi-Gen',
  },
];

// ─── Wardrobe Items ────────────────────────────────────────────────────────────

export type WardrobeCategory = 'outfit' | 'accessory' | 'background' | 'effect';

export interface WardrobeItem {
  id: string;
  name: string;
  emoji: string;
  category: WardrobeCategory;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  unlockCondition: string;
  coinsPrice: number | null; // null = unlock only, not purchasable
  tierRequired: WealthTier | null;
}

export const WARDROBE_ITEMS: WardrobeItem[] = [
  // Outfits
  { id: 'starter_hoodie',   name: 'Starter Hoodie',      emoji: '👕',  category: 'outfit',      rarity: 'common',    unlockCondition: 'Default — always available',           coinsPrice: null,  tierRequired: null },
  { id: 'builder_casual',   name: 'Builder Casual',       emoji: '👔',  category: 'outfit',      rarity: 'common',    unlockCondition: 'Reach Builder tier (200+ score)',      coinsPrice: null,  tierRequired: 'builder' },
  { id: 'investor_smart',   name: 'Investor Smart',       emoji: '🥼',  category: 'outfit',      rarity: 'uncommon',  unlockCondition: 'Reach Investor tier (400+ score)',     coinsPrice: null,  tierRequired: 'investor' },
  { id: 'wealth_creator',   name: 'Wealth Creator Suit',  emoji: '💼',  category: 'outfit',      rarity: 'rare',      unlockCondition: 'Reach Gold tier (550+ score)',         coinsPrice: null,  tierRequired: 'gold' },
  { id: 'elite_suit',       name: 'Elite Suit',           emoji: '🎩',  category: 'outfit',      rarity: 'epic',      unlockCondition: 'Reach Platinum tier (700+ score)',     coinsPrice: null,  tierRequired: 'platinum' },
  { id: 'diamond_legacy',   name: 'Diamond Legacy Robe',  emoji: '👘',  category: 'outfit',      rarity: 'legendary', unlockCondition: 'Reach Diamond tier (800+ score)',      coinsPrice: null,  tierRequired: 'diamond' },
  { id: 'casual_weekend',   name: 'Weekend Casual',       emoji: '👗',  category: 'outfit',      rarity: 'common',    unlockCondition: 'Available for 50 WealthCoins',         coinsPrice: 50,    tierRequired: null },
  { id: 'crypto_hoodie',    name: 'Crypto Hoodie',        emoji: '🧥',  category: 'outfit',      rarity: 'uncommon',  unlockCondition: 'Add 3 crypto wallets',                 coinsPrice: 150,   tierRequired: null },

  // Accessories
  { id: 'crown',            name: 'Crown',                emoji: '👑',  category: 'accessory',   rarity: 'epic',      unlockCondition: 'Reach Level 6',                        coinsPrice: null,  tierRequired: null },
  { id: 'monocle',          name: 'Monocle',              emoji: '🧐',  category: 'accessory',   rarity: 'uncommon',  unlockCondition: 'Available for 100 WealthCoins',        coinsPrice: 100,   tierRequired: null },
  { id: 'sunglasses',       name: 'Cool Shades',          emoji: '😎',  category: 'accessory',   rarity: 'common',    unlockCondition: 'Available for 75 WealthCoins',         coinsPrice: 75,    tierRequired: null },
  { id: 'graduation_cap',   name: 'Graduation Cap',       emoji: '🎓',  category: 'accessory',   rarity: 'uncommon',  unlockCondition: 'Add a Junior profile',                 coinsPrice: null,  tierRequired: null },
  { id: 'diamond_ring',     name: 'Diamond Ring',         emoji: '💍',  category: 'accessory',   rarity: 'legendary', unlockCondition: 'Reach Diamond tier',                   coinsPrice: null,  tierRequired: 'diamond' },
  { id: 'top_hat',          name: 'Top Hat',              emoji: '🎩',  category: 'accessory',   rarity: 'rare',      unlockCondition: 'Available for 200 WealthCoins',        coinsPrice: 200,   tierRequired: null },

  // Backgrounds
  { id: 'city_room',        name: 'City Room',            emoji: '🏙️', category: 'background',  rarity: 'common',    unlockCondition: 'Default — always available',           coinsPrice: null,  tierRequired: null },
  { id: 'studio_apt',       name: 'Studio Apartment',     emoji: '🛋️', category: 'background',  rarity: 'common',    unlockCondition: 'Reach Builder tier',                   coinsPrice: null,  tierRequired: 'builder' },
  { id: 'home_office',      name: 'Home Office',          emoji: '🏠', category: 'background',  rarity: 'uncommon',  unlockCondition: 'Reach Investor tier',                  coinsPrice: null,  tierRequired: 'investor' },
  { id: 'penthouse',        name: 'Penthouse View',       emoji: '🌆', category: 'background',  rarity: 'rare',      unlockCondition: 'Reach Gold tier',                      coinsPrice: null,  tierRequired: 'gold' },
  { id: 'private_club',     name: 'Private Club',         emoji: '🏛️', category: 'background',  rarity: 'epic',      unlockCondition: 'Reach Platinum tier',                  coinsPrice: null,  tierRequired: 'platinum' },
  { id: 'estate_library',   name: 'Estate Library',       emoji: '📚', category: 'background',  rarity: 'legendary', unlockCondition: 'Reach Diamond tier',                   coinsPrice: null,  tierRequired: 'diamond' },
  { id: 'beach_villa',      name: 'Beach Villa',          emoji: '🏖️', category: 'background',  rarity: 'rare',      unlockCondition: 'Available for 300 WealthCoins',        coinsPrice: 300,   tierRequired: null },

  // Special Effects (Auras)
  { id: 'none',             name: 'No Effect',            emoji: '○',   category: 'effect',      rarity: 'common',    unlockCondition: 'Default — always available',           coinsPrice: null,  tierRequired: null },
  { id: 'warm_glow',        name: 'Warm Glow',            emoji: '🔶',  category: 'effect',      rarity: 'common',    unlockCondition: 'Reach Builder tier',                   coinsPrice: null,  tierRequired: 'builder' },
  { id: 'silver_shimmer',   name: 'Silver Shimmer',       emoji: '✨',  category: 'effect',      rarity: 'uncommon',  unlockCondition: 'Reach Investor tier',                  coinsPrice: null,  tierRequired: 'investor' },
  { id: 'golden_particles', name: 'Golden Particles',     emoji: '🌟',  category: 'effect',      rarity: 'rare',      unlockCondition: 'Reach Gold tier',                      coinsPrice: null,  tierRequired: 'gold' },
  { id: 'platinum_radiance',name: 'Platinum Radiance',    emoji: '💫',  category: 'effect',      rarity: 'epic',      unlockCondition: 'Reach Platinum tier',                  coinsPrice: null,  tierRequired: 'platinum' },
  { id: 'diamond_crown_glow',name: 'Diamond Crown Glow',  emoji: '💎',  category: 'effect',      rarity: 'legendary', unlockCondition: 'Reach Diamond tier',                   coinsPrice: null,  tierRequired: 'diamond' },
  { id: 'fire_aura',        name: 'Fire Aura',            emoji: '🔥',  category: 'effect',      rarity: 'rare',      unlockCondition: 'Maintain a 30-day streak',             coinsPrice: null,  tierRequired: null },
  { id: 'star_burst',       name: 'Star Burst',           emoji: '💥',  category: 'effect',      rarity: 'uncommon',  unlockCondition: 'Available for 250 WealthCoins',        coinsPrice: 250,   tierRequired: null },
];

/** Get all wardrobe items in a given category. */
export function getWardrobeByCategory(category: WardrobeCategory): WardrobeItem[] {
  return WARDROBE_ITEMS.filter((w) => w.category === category);
}
