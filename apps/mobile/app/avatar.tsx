/**
 * apps/mobile/app/avatar.tsx
 *
 * Phase M-4: Avatar customisation screen.
 * Standalone screen linked from the Profile tab avatar tap.
 *
 * Sections:
 *   - Live avatar preview (current character + outfit + effect)
 *   - Tab toggle: Characters / Wardrobe
 *   - Characters: grid of BASE_CHARACTERS, current selection highlighted
 *   - Wardrobe: category tabs (Outfit / Accessory / Background / Effect),
 *     grid of items — earned/unlocked highlighted, locked dimmed
 */
import { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Lock, Shirt, Package } from 'lucide-react-native';

import {
  useAuth,
  BASE_CHARACTERS,
  WARDROBE_ITEMS,
  TIER_SKINS,
} from '@wealthup/shared';
import { Card } from '../src/components/ui/Card';
import { useIsTablet } from '../src/hooks/useIsTablet';
import type { WealthTier } from '@wealthup/shared';
import type { WardrobeCategory } from '@wealthup/shared';

// ─── Rarity helpers ───────────────────────────────────────────────────────────

const RARITY_COLOR: Record<string, string> = {
  common:    '#94a3b8',
  uncommon:  '#34d399',
  rare:      '#60a5fa',
  epic:      '#c084fc',
  legendary: '#fbbf24',
};

const RARITY_BG: Record<string, string> = {
  common:    'rgba(100,116,139,0.12)',
  uncommon:  'rgba(16,185,129,0.12)',
  rare:      'rgba(59,130,246,0.12)',
  epic:      'rgba(139,92,246,0.12)',
  legendary: 'rgba(217,119,6,0.16)',
};

// ─── Tier color map ───────────────────────────────────────────────────────────

const TIER_HEX: Record<WealthTier, string> = {
  starter:  '#DC2626',
  builder:  '#D97706',
  investor: '#64748B',
  gold:     '#B45309',
  platinum: '#7C3AED',
  diamond:  '#0F172A',
};

// ─── Avatar Preview Card ──────────────────────────────────────────────────────

function AvatarPreview({
  emoji,
  tier,
  tierLabel,
  auraEmoji,
  displayName,
  level,
}: {
  emoji: string;
  tier: WealthTier;
  tierLabel: string;
  auraEmoji: string;
  displayName: string;
  level: number;
}) {
  const tierColor = TIER_HEX[tier] ?? '#94a3b8';
  const tierSkin  = TIER_SKINS[tier];

  return (
    <Card variant="elevated" className="mb-4">
      <View className="items-center py-6">
        {/* Aura ring */}
        <View
          className="w-28 h-28 rounded-full items-center justify-center mb-3"
          style={{
            backgroundColor: `${tierColor}18`,
            borderWidth: 4,
            borderColor: tierColor,
          }}
        >
          {/* Aura emoji overlay */}
          {auraEmoji ? (
            <View className="absolute top-0 right-0">
              <Text style={{ fontSize: 16 }}>{auraEmoji}</Text>
            </View>
          ) : null}
          <Text style={{ fontSize: 52 }}>{emoji}</Text>
        </View>

        <Text className="text-white text-lg font-bold">{displayName}</Text>

        {/* Tier badge */}
        <View
          className="flex-row items-center gap-1.5 mt-2 px-3 py-1 rounded-full"
          style={{ backgroundColor: `${tierColor}20` }}
        >
          <Text style={{ fontSize: 13 }}>{tierSkin.auraEmoji || '⚡'}</Text>
          <Text className="text-sm font-semibold" style={{ color: tierColor }}>
            {tierLabel} · Level {level}
          </Text>
        </View>

        {/* Background label */}
        <Text className="text-slate-600 text-xs mt-2">{tierSkin.background.replace(/_/g, ' ')}</Text>
      </View>
    </Card>
  );
}

// ─── Character Cell ───────────────────────────────────────────────────────────

function CharacterCell({
  character,
  isSelected,
  onSelect,
}: {
  character: typeof BASE_CHARACTERS[number];
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <TouchableOpacity
      className="flex-1 m-1.5 items-center py-4 rounded-2xl"
      style={{
        backgroundColor: isSelected ? 'rgba(5,150,105,0.15)' : 'rgba(30,41,59,0.6)',
        borderWidth: 2,
        borderColor: isSelected ? '#059669' : 'rgba(51,65,85,0.6)',
      }}
      onPress={() => onSelect(character.id)}
      accessibilityLabel={`Select ${character.name} character`}
    >
      <Text style={{ fontSize: 32 }}>{character.emoji}</Text>
      <Text className="text-white text-xs font-semibold mt-1.5">{character.name}</Text>
      <Text className="text-slate-500 text-xs mt-0.5 text-center px-1" numberOfLines={2}>
        {character.description}
      </Text>
      <Text className="text-slate-600 text-xs mt-0.5 text-center px-1" numberOfLines={2}>
        {character.suggestedFor}
      </Text>
      {isSelected && (
        <View className="mt-1.5 bg-emerald-500/20 px-2 py-0.5 rounded-full">
          <Text className="text-emerald-400 text-xs font-bold">Active</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Wardrobe Cell ────────────────────────────────────────────────────────────

function WardrobeCell({
  item,
  isEquipped,
  isUnlocked,
}: {
  item: typeof WARDROBE_ITEMS[number];
  isEquipped: boolean;
  isUnlocked: boolean;
}) {
  const rarityColor = RARITY_COLOR[item.rarity] ?? '#94a3b8';
  const rarityBg    = RARITY_BG[item.rarity]    ?? 'rgba(148,163,184,0.08)';

  return (
    <View
      className="flex-1 m-1.5 items-center py-3 rounded-2xl"
      style={{
        backgroundColor: isEquipped ? 'rgba(5,150,105,0.15)' : isUnlocked ? rarityBg : 'rgba(15,23,42,0.5)',
        borderWidth: 1.5,
        borderColor: isEquipped ? '#059669' : isUnlocked ? `${rarityColor}55` : 'rgba(30,41,59,0.5)',
        opacity: isUnlocked ? 1 : 0.45,
      }}
    >
      <View className="relative">
        <Text style={{ fontSize: 28, opacity: isUnlocked ? 1 : 0.3 }}>{item.emoji}</Text>
        {!isUnlocked && (
          <View className="absolute -bottom-0.5 -right-0.5 bg-slate-900 rounded-full p-0.5">
            <Lock size={8} color="#475569" />
          </View>
        )}
      </View>
      <Text
        className="text-xs font-medium text-center mt-1.5 px-0.5"
        style={{ color: isUnlocked ? '#e2e8f0' : '#334155' }}
        numberOfLines={2}
      >
        {item.name}
      </Text>
      <View
        className="mt-1 px-1.5 py-0.5 rounded-md"
        style={{ backgroundColor: isUnlocked ? `${rarityColor}22` : 'transparent' }}
      >
        <Text
          className="text-xs capitalize"
          style={{ color: isUnlocked ? rarityColor : '#334155' }}
        >
          {item.rarity}
        </Text>
      </View>
      {item.coinsPrice && isUnlocked && (
        <Text className="text-slate-500 text-xs mt-0.5">🪙 {item.coinsPrice}</Text>
      )}
      {isEquipped && (
        <View className="mt-1 bg-emerald-500/20 px-1.5 py-0.5 rounded-full">
          <Text className="text-emerald-400 text-xs font-bold">Equipped</Text>
        </View>
      )}
    </View>
  );
}

// ─── Avatar screen ────────────────────────────────────────────────────────────

type MainTab = 'characters' | 'wardrobe';
const WARDROBE_CATEGORIES: { key: WardrobeCategory; label: string; icon: string }[] = [
  { key: 'outfit',     label: 'Outfits',     icon: '👔' },
  { key: 'accessory',  label: 'Accessories', icon: '🎩' },
  { key: 'background', label: 'Backgrounds', icon: '🏙️' },
  { key: 'effect',     label: 'Effects',     icon: '✨' },
];

export default function AvatarScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const { gridColumns, contentPadding, isTablet } = useIsTablet();
  const charCols = isTablet ? 3 : 2;

  const [mainTab,         setMainTab]         = useState<MainTab>('characters');
  const [wardrobeCategory, setWardrobeCategory] = useState<WardrobeCategory>('outfit');
  const [selectedCharId,  setSelectedCharId]  = useState<string>(
    user?.avatar_character === '🧑‍💼' ? 'young_pro_m' : 'young_pro_m',
  );
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 500));
    setRefreshing(false);
  }, []);

  // Current character info
  const selectedChar = useMemo(
    () => BASE_CHARACTERS.find((c) => c.id === selectedCharId) ?? BASE_CHARACTERS[0],
    [selectedCharId],
  );

  // Wardrobe items filtered by category
  const wardrobeItems = useMemo(
    () => WARDROBE_ITEMS.filter((w) => w.category === wardrobeCategory),
    [wardrobeCategory],
  );

  // Determine current tier for preview
  const userTier = (user?.avatar_tier_skin as WealthTier) ?? 'starter';
  const tierSkin = TIER_SKINS[userTier];

  // Group characters: 2 cols on phone, 3 on tablet
  const characterRows = useMemo(() => {
    const rows: (typeof BASE_CHARACTERS)[] = [];
    for (let i = 0; i < BASE_CHARACTERS.length; i += charCols) {
      rows.push(BASE_CHARACTERS.slice(i, i + charCols));
    }
    return rows;
  }, [charCols]);

  // Group wardrobe items by responsive grid columns (3/4/5)
  const wardrobeRows = useMemo(() => {
    const rows: (typeof WARDROBE_ITEMS)[] = [];
    for (let i = 0; i < wardrobeItems.length; i += gridColumns) {
      rows.push(wardrobeItems.slice(i, i + gridColumns));
    }
    return rows;
  }, [wardrobeItems, gridColumns]);

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-[#0F172A] items-center justify-center">
        <Text className="text-slate-400">Loading…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-3 gap-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-9 h-9 bg-slate-800 rounded-xl items-center justify-center"
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={20} color="#94a3b8" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-white text-xl font-bold tracking-tight">Avatar</Text>
          <Text className="text-slate-500 text-xs">Customise your identity</Text>
        </View>
        <View className="bg-amber-500/10 px-3 py-1.5 rounded-xl flex-row items-center gap-1.5">
          <Text className="text-sm">🪙</Text>
          <Text className="text-amber-400 text-sm font-bold">{(user.wealth_coins ?? 0).toLocaleString()}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: contentPadding, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Live preview */}
        <AvatarPreview
          emoji={selectedChar.emoji}
          tier={userTier}
          tierLabel={tierSkin.label}
          auraEmoji={tierSkin.auraEmoji}
          displayName={user.display_name}
          level={user.level}
        />

        {/* Main tab toggle */}
        <View className="bg-slate-800 p-1 rounded-2xl mb-5">
          <View className="flex-row">
            <TouchableOpacity
              className="flex-1 py-2.5 rounded-xl items-center flex-row justify-center gap-2"
              style={{ backgroundColor: mainTab === 'characters' ? '#059669' : 'transparent' }}
              onPress={() => setMainTab('characters')}
              accessibilityLabel="Characters tab"
            >
              <Package size={15} color={mainTab === 'characters' ? '#fff' : '#64748b'} />
              <Text className="text-sm font-semibold" style={{ color: mainTab === 'characters' ? '#fff' : '#64748b' }}>
                Characters
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 py-2.5 rounded-xl items-center flex-row justify-center gap-2"
              style={{ backgroundColor: mainTab === 'wardrobe' ? '#7C3AED' : 'transparent' }}
              onPress={() => setMainTab('wardrobe')}
              accessibilityLabel="Wardrobe tab"
            >
              <Shirt size={15} color={mainTab === 'wardrobe' ? '#fff' : '#64748b'} />
              <Text className="text-sm font-semibold" style={{ color: mainTab === 'wardrobe' ? '#fff' : '#64748b' }}>
                Wardrobe
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {mainTab === 'characters' ? (
          <>
            <Text className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-3">
              Choose your character
            </Text>
            {characterRows.map((row, rowIndex) => (
              <View key={rowIndex} className="flex-row">
                {row.map((char) => (
                  <CharacterCell
                    key={char.id}
                    character={char}
                    isSelected={selectedCharId === char.id}
                    onSelect={setSelectedCharId}
                  />
                ))}
                {row.length < charCols &&
                  Array.from({ length: charCols - row.length }).map((_, i) => (
                    <View key={`charpad-${i}`} className="flex-1 m-1.5" />
                  ))}
              </View>
            ))}
          </>
        ) : (
          <>
            {/* Wardrobe category tabs */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-4"
              contentContainerStyle={{ gap: 8 }}
            >
              {WARDROBE_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.key}
                  className="flex-row items-center gap-1.5 px-3 py-2 rounded-xl"
                  style={{
                    backgroundColor: wardrobeCategory === cat.key ? '#7C3AED' : 'rgba(30,41,59,0.8)',
                  }}
                  onPress={() => setWardrobeCategory(cat.key)}
                  accessibilityLabel={`View ${cat.label}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: wardrobeCategory === cat.key }}
                >
                  <Text style={{ fontSize: 13 }}>{cat.icon}</Text>
                  <Text
                    className="text-xs font-semibold"
                    style={{ color: wardrobeCategory === cat.key ? '#fff' : '#64748b' }}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-3">
              {WARDROBE_CATEGORIES.find((c) => c.key === wardrobeCategory)?.label ?? 'Items'}
            </Text>

            {wardrobeRows.map((row, rowIndex) => (
              <View key={rowIndex} className="flex-row">
                {row.map((item) => {
                  // Determine if unlocked based on tier requirement vs current tier
                  const tierOrder: WealthTier[] = ['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond'];
                  const userTierIndex = tierOrder.indexOf(userTier);
                  const reqTierIndex  = item.tierRequired ? tierOrder.indexOf(item.tierRequired) : -1;
                  const isUnlocked    = reqTierIndex === -1 || userTierIndex >= reqTierIndex;
                  const isEquipped    = tierSkin.outfit === item.id || tierSkin.background === item.id || tierSkin.aura === item.id;

                  return (
                    <WardrobeCell
                      key={item.id}
                      item={item}
                      isEquipped={isEquipped}
                      isUnlocked={isUnlocked}
                    />
                  );
                })}
                {row.length < gridColumns &&
                  Array.from({ length: gridColumns - row.length }).map((_, i) => (
                    <View key={`pad-${i}`} className="flex-1 m-1.5" />
                  ))}
              </View>
            ))}

            {wardrobeItems.length === 0 && (
              <View className="py-10 items-center">
                <Text className="text-3xl mb-2">👔</Text>
                <Text className="text-slate-400 text-sm">No items in this category</Text>
              </View>
            )}

            {/* Tier unlock note */}
            <Card variant="elevated" className="mt-4">
              <View className="flex-row items-start gap-3">
                <Text className="text-2xl">🔓</Text>
                <View className="flex-1">
                  <Text className="text-white text-sm font-semibold">Unlock more cosmetics</Text>
                  <Text className="text-slate-500 text-xs mt-1 leading-4">
                    Improve your Wealth Score to unlock tier-based outfits, backgrounds, and effects. Purchasable items use WealthCoins — earn them by completing goals and challenges.
                  </Text>
                </View>
              </View>
            </Card>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
