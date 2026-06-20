/**
 * src/components/avatar/AvatarScreen.tsx
 * Main avatar screen — left column shows the live avatar preview, right
 * shows tabs for Character Select, Wardrobe, and WealthCoins Store.
 *
 * Avatar state is stored in the user's profile.avatar_accessories JSON field.
 * Demo mode: in-memory mock state. Live mode: persisted via /api/profiles.
 */

import React, { useState } from 'react';
import { User, Shirt, Star, ChevronRight } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { AvatarComposer } from './AvatarComposer.js';
import { CharacterSelect } from './CharacterSelect.js';
import { Wardrobe } from './Wardrobe.js';
import { WealthCoinsStore } from './WealthCoinsStore.js';
import type { AvatarState, WealthTier } from '../../types/index.js';
import { TIER_SKINS, type WardrobeCategory, type WardrobeItem } from '../../config/avatarTiers.js';
import { useAuth } from '../../auth/useAuth.js';
import { IS_DEMO_MODE } from '../../config/demoMode.js';

type AvatarTab = 'character' | 'wardrobe' | 'store';

const TABS: { id: AvatarTab; label: string; icon: React.ElementType }[] = [
  { id: 'character', label: 'Character',    icon: User   },
  { id: 'wardrobe',  label: 'Wardrobe',     icon: Shirt  },
  { id: 'store',     label: 'Coins & Store',icon: Star   },
];

// Default demo avatar state
const DEFAULT_AVATAR: AvatarState = {
  character:  'young_pro_m',
  tier_skin:  'gold',
  outfit:     'wealth_creator',
  accessory:  null,
  background: 'penthouse',
  effect:     'golden_particles',
};

// Demo wealth score — in live mode this would come from WealthScoreContext
const DEMO_WEALTH_SCORE = 580;

export function AvatarScreen() {
  const { user } = useAuth();
  const currentXp     = user?.xp ?? 0;
  const currentCoins  = user?.wealth_coins ?? 0;
  const username      = user?.display_name ?? 'Walker';

  // Avatar state: in live mode would be loaded from profile.avatar_accessories
  const [avatar, setAvatar] = useState<AvatarState>(DEFAULT_AVATAR);
  const [activeTab, setActiveTab] = useState<AvatarTab>('character');

  // Derive tier from wealth score for wardrobe
  const wealthScore = IS_DEMO_MODE ? DEMO_WEALTH_SCORE : 0;

  // Keep tier_skin in sync with the tier skin matching the current wealth score
  const derivedTier = (() => {
    if (wealthScore >= 800) return 'diamond';
    if (wealthScore >= 700) return 'platinum';
    if (wealthScore >= 550) return 'gold';
    if (wealthScore >= 400) return 'investor';
    if (wealthScore >= 200) return 'builder';
    return 'starter';
  })() as WealthTier;

  const tierSkin = TIER_SKINS[derivedTier];

  const handleSelectCharacter = (characterId: string) => {
    setAvatar((prev) => ({ ...prev, character: characterId }));
  };

  const handleEquip = (category: WardrobeCategory, itemId: string) => {
    setAvatar((prev) => {
      const updates: Partial<AvatarState> = {};
      switch (category) {
        case 'outfit':     updates.outfit     = itemId;          break;
        case 'accessory':  updates.accessory  = itemId;          break;
        case 'background': updates.background = itemId;          break;
        case 'effect':     updates.effect     = itemId;          break;
      }
      return { ...prev, ...updates };
    });
  };

  const handlePurchase = (item: WardrobeItem) => {
    // In live mode: POST /api/wardrobe/purchase
    // For now: equip the item immediately in demo mode
    if (!IS_DEMO_MODE) return;
    handleEquip(item.category, item.id);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">My Avatar</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customize your identity. Your tier skin evolves automatically as your Wealth Score grows.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">

        {/* ── Left: Avatar Preview Panel ──────────────────────────────── */}
        <div className="space-y-4">
          <Card className={cn('p-6 flex flex-col items-center', tierSkin.bgColor)}>
            {/* Live avatar */}
            <AvatarComposer
              avatar={{ ...avatar, tier_skin: derivedTier }}
              xp={currentXp}
              username={username}
              size="xl"
              animated={true}
              showTitle={true}
            />
          </Card>

          {/* Tier info card */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{tierSkin.auraEmoji || '🎖️'}</span>
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{tierSkin.label} Tier</p>
                <p className="text-[10px] text-slate-400">Score range: {tierSkin.scoreRange}</p>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Your tier skin auto-upgrades when your Wealth Score crosses the next threshold.
            </p>

            {/* Next tier teaser */}
            {derivedTier !== 'diamond' && (() => {
              const tierList: WealthTier[] = ['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond'];
              const nextTierKey = tierList[tierList.indexOf(derivedTier) + 1] as WealthTier;
              const nextSkin = TIER_SKINS[nextTierKey];
              return (
                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                  <p className="text-[10px] text-slate-500">
                    Next: <strong className={nextSkin.accentColor}>{nextSkin.label}</strong> at {nextSkin.scoreRange.split('–')[0]} pts
                  </p>
                </div>
              );
            })()}
          </Card>

          {/* WealthCoins balance mini */}
          <Card className="p-3 bg-amber-50 dark:bg-amber-950/30">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-bold text-amber-700 dark:text-amber-400">
                {currentCoins.toLocaleString()} WealthCoins
              </span>
            </div>
          </Card>
        </div>

        {/* ── Right: Tabs ─────────────────────────────────────────────── */}
        <div>
          {/* Tab bar */}
          <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl mb-4 w-fit">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  activeTab === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'character' && (
            <CharacterSelect avatar={avatar} onSelect={handleSelectCharacter} />
          )}
          {activeTab === 'wardrobe' && (
            <Wardrobe
              avatar={avatar}
              coins={currentCoins}
              wealthScore={wealthScore}
              onEquip={handleEquip}
              onPurchase={handlePurchase}
            />
          )}
          {activeTab === 'store' && (
            <WealthCoinsStore
              coins={currentCoins}
              onPurchase={handlePurchase}
            />
          )}
        </div>
      </div>
    </div>
  );
}
