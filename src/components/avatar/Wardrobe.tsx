/**
 * src/components/avatar/Wardrobe.tsx
 * 4-tab wardrobe: Outfits / Accessories / Backgrounds / Effects.
 * Items are grouped by rarity, locked items show unlock condition.
 * Purchasable items show a Buy button (deducts WealthCoins via callback).
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Lock, CheckCircle2, ShoppingBag, Shirt, Star, Image, Sparkles } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import {
  WARDROBE_ITEMS,
  TIER_SKINS,
  type WardrobeCategory,
  type WardrobeItem,
} from '../../config/avatarTiers.js';
import type { AvatarState, WealthTier } from '../../types/index.js';

interface WardrobeProps {
  avatar: AvatarState;
  coins: number;
  wealthScore: number;
  onEquip: (category: WardrobeCategory, itemId: string) => void;
  onPurchase: (item: WardrobeItem) => void;
  className?: string;
}

type WardrobeTab = WardrobeCategory;

const TABS: { id: WardrobeTab; label: string; icon: React.ElementType }[] = [
  { id: 'outfit',     label: 'Outfits',     icon: Shirt      },
  { id: 'accessory',  label: 'Accessories', icon: Star       },
  { id: 'background', label: 'Backgrounds', icon: Image      },
  { id: 'effect',     label: 'Effects',     icon: Sparkles   },
];

const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };
const RARITY_COLORS = {
  common:    'text-slate-500  bg-slate-100  dark:bg-slate-800',
  uncommon:  'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30',
  rare:      'text-blue-600   bg-blue-50    dark:bg-blue-900/30',
  epic:      'text-purple-600 bg-purple-50  dark:bg-purple-900/30',
  legendary: 'text-amber-600  bg-amber-50   dark:bg-amber-900/30',
};

// Derive which tier the user is at based on score
function scoreToTier(score: number): WealthTier {
  if (score >= 800) return 'diamond';
  if (score >= 700) return 'platinum';
  if (score >= 550) return 'gold';
  if (score >= 400) return 'investor';
  if (score >= 200) return 'builder';
  return 'starter';
}

const TIER_ORDER: WealthTier[] = ['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond'];

function isTierUnlocked(required: WealthTier | null, userTier: WealthTier): boolean {
  if (required === null) return true;
  return TIER_ORDER.indexOf(userTier) >= TIER_ORDER.indexOf(required);
}

export function Wardrobe({ avatar, coins, wealthScore, onEquip, onPurchase, className }: WardrobeProps) {
  const [activeTab, setActiveTab] = useState<WardrobeTab>('outfit');
  const userTier = scoreToTier(wealthScore);

  // Memoize filtered and sorted items to avoid re-filtering on every render
  const items = useMemo(
    () => WARDROBE_ITEMS
      .filter((w) => w.category === activeTab)
      .sort((a, b) => RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity]),
    [activeTab]
  );

  // Current equipped item for this category
  const equippedId = (() => {
    switch (activeTab) {
      case 'outfit':     return avatar.outfit;
      case 'accessory':  return avatar.accessory ?? '';
      case 'background': return avatar.background;
      case 'effect':     return avatar.effect;
      default:           return '';
    }
  })();

  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-900 dark:text-white">Wardrobe</h3>
        <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
          <Star className="w-3.5 h-3.5" />
          <span className="text-sm font-bold">{coins.toLocaleString()} WC</span>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all',
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            )}
          >
            <tab.icon className="w-3 h-3" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Items grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {items.map((item) => {
          const isEquipped  = equippedId === item.id;
          const tierUnlocked = isTierUnlocked(item.tierRequired, userTier);
          const canBuy      = item.coinsPrice !== null && coins >= item.coinsPrice;
          const isPurchasable = item.coinsPrice !== null;
          const isLocked    = !tierUnlocked && !isPurchasable;

          return (
            <motion.div
              key={item.id}
              whileHover={!isLocked ? { scale: 1.04 } : undefined}
              className={cn(
                'relative flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all text-center cursor-pointer',
                isEquipped
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                  : isLocked
                    ? 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 opacity-50 cursor-not-allowed'
                    : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700'
              )}
              onClick={() => {
                if (!isLocked && tierUnlocked && !isPurchasable) {
                  onEquip(activeTab, item.id);
                } else if (isPurchasable && tierUnlocked && !isEquipped && canBuy) {
                  onPurchase(item);
                }
              }}
              title={isLocked ? item.unlockCondition : undefined}
            >
              {/* Lock overlay */}
              {isLocked && (
                <Lock className="absolute top-1 right-1 w-3 h-3 text-slate-400" />
              )}

              {/* Equipped check */}
              {isEquipped && (
                <CheckCircle2 className="absolute top-1 right-1 w-3.5 h-3.5 text-indigo-500" />
              )}

              {/* Item emoji */}
              <span className="text-2xl leading-none">{item.emoji}</span>

              {/* Item name */}
              <p className="text-[9px] font-semibold text-slate-700 dark:text-slate-300 leading-tight">
                {item.name}
              </p>

              {/* Rarity badge */}
              <span className={cn('text-[8px] px-1.5 py-0.5 rounded-full font-medium capitalize', RARITY_COLORS[item.rarity])}>
                {item.rarity}
              </span>

              {/* Buy button or price */}
              {isPurchasable && !isEquipped && (
                <button
                  onClick={(e) => { e.stopPropagation(); if (canBuy) onPurchase(item); }}
                  disabled={!canBuy}
                  className={cn(
                    'text-[9px] px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5',
                    canBuy
                      ? 'bg-amber-500 text-white hover:bg-amber-600'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-700'
                  )}
                >
                  <ShoppingBag className="w-2 h-2" />
                  {item.coinsPrice} WC
                </button>
              )}

              {/* Unlock condition tooltip for purchasable locked items */}
              {isPurchasable && !tierUnlocked && (
                <p className="text-[8px] text-slate-400 leading-tight">{item.unlockCondition}</p>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Tier skin info */}
      <div className="mt-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
        <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium">
          🎖️ <strong>{TIER_SKINS[userTier as keyof typeof TIER_SKINS]?.label ?? 'Starter'} Tier Skin</strong> auto-applied — your outfit, background &amp; aura upgrade as your Wealth Score grows.
        </p>
      </div>
    </Card>
  );
}
