/**
 * apps/mobile/app/share.tsx
 *
 * Phase M-5: WealthCard share screen.
 * Accessible from the Score tab "Share Score" button.
 *
 * Shows a styled WealthCard preview (score, tier, level, avatar emoji,
 * XP, streak, top badge) with share and copy-link actions.
 *
 * In demo mode: copies a placeholder URL to clipboard (no actual share).
 * In production: would use expo-sharing to share an image export.
 */
import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  Share2,
  Copy,
  Trophy,
  Zap,
  Flame,
  Star,
} from 'lucide-react-native';

import {
  useAuth,
  useGamification,
  BADGE_REGISTRY,
  getXpProgress,
  TIER_SKINS,
} from '@wealthup/shared';
import { Card } from '../src/components/ui/Card';
import { useIsTablet } from '../src/hooks/useIsTablet';
import type { WealthTier } from '@wealthup/shared';

// ─── Tier colours ──────────────────────────────────────────────────────────────

const TIER_HEX: Record<WealthTier, string> = {
  starter:  '#DC2626',
  builder:  '#D97706',
  investor: '#64748B',
  gold:     '#B45309',
  platinum: '#7C3AED',
  diamond:  '#4338CA',
};

const TIER_GRADIENT_START: Record<WealthTier, string> = {
  starter:  '#1c0707',
  builder:  '#1c1007',
  investor: '#0d1117',
  gold:     '#1a1200',
  platinum: '#130a1f',
  diamond:  '#070b1a',
};

// ─── WealthCard component ──────────────────────────────────────────────────────

function WealthCard({
  displayName,
  avatarEmoji,
  wealthScore,
  tier,
  level,
  xp,
  streakDays,
  topBadgeEmoji,
  topBadgeName,
}: {
  displayName: string;
  avatarEmoji: string;
  wealthScore: number;
  tier: WealthTier;
  level: number;
  xp: number;
  streakDays: number;
  topBadgeEmoji: string;
  topBadgeName: string;
}) {
  const tierColor  = TIER_HEX[tier];
  const tierSkin   = TIER_SKINS[tier];
  const bgStart    = TIER_GRADIENT_START[tier];
  const xpProgress = getXpProgress(xp);

  return (
    <View
      className="rounded-3xl overflow-hidden mx-2"
      style={{
        backgroundColor: bgStart,
        borderWidth: 1.5,
        borderColor: `${tierColor}50`,
        shadowColor: tierColor,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
        elevation: 12,
      }}
    >
      {/* Top header bar */}
      <View
        className="px-5 pt-5 pb-4"
        style={{ borderBottomWidth: 1, borderBottomColor: `${tierColor}25` }}
      >
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-slate-500 text-xs uppercase tracking-widest font-bold">WealthUp</Text>
            <Text className="text-slate-600 text-xs mt-0.5">Wealth Card</Text>
          </View>
          <View
            className="px-3 py-1 rounded-full"
            style={{ backgroundColor: `${tierColor}25`, borderWidth: 1, borderColor: `${tierColor}55` }}
          >
            <Text className="text-xs font-bold" style={{ color: tierColor }}>
              {tierSkin.auraEmoji} {tierSkin.label}
            </Text>
          </View>
        </View>

        {/* Avatar + name */}
        <View className="flex-row items-center gap-4">
          <View
            className="w-16 h-16 rounded-2xl items-center justify-center"
            style={{ backgroundColor: `${tierColor}20`, borderWidth: 2, borderColor: `${tierColor}60` }}
          >
            <Text style={{ fontSize: 34 }}>{avatarEmoji}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-white text-lg font-bold">{displayName}</Text>
            <View className="flex-row items-center gap-1.5 mt-0.5">
              <Star size={12} color={tierColor} fill={tierColor} />
              <Text className="text-sm font-semibold" style={{ color: tierColor }}>Level {level}</Text>
              <Text className="text-slate-600 text-xs">· {xpProgress.levelName}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Score section */}
      <View className="px-5 py-5">
        <Text className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-1">Wealth Score</Text>
        <Text className="font-bold" style={{ fontSize: 56, color: tierColor, lineHeight: 60 }}>
          {wealthScore}
        </Text>
        <Text className="text-slate-500 text-xs">out of 850</Text>

        {/* Score bar */}
        <View className="h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
          <View
            style={{
              width: `${(wealthScore / 850) * 100}%`,
              height: '100%',
              backgroundColor: tierColor,
              borderRadius: 9999,
            }}
          />
        </View>
      </View>

      {/* Stats row */}
      <View
        className="flex-row px-5 pb-5"
        style={{ borderTopWidth: 1, borderTopColor: `${tierColor}20`, paddingTop: 16 }}
      >
        {/* XP */}
        <View className="flex-1 items-center">
          <View className="flex-row items-center gap-1 mb-0.5">
            <Zap size={12} color="#059669" />
            <Text className="text-emerald-400 text-base font-bold">{xp.toLocaleString()}</Text>
          </View>
          <Text className="text-slate-600 text-xs">Total XP</Text>
        </View>

        {/* Divider */}
        <View className="w-px bg-slate-800 mx-2" />

        {/* Streak */}
        <View className="flex-1 items-center">
          <View className="flex-row items-center gap-1 mb-0.5">
            <Flame size={12} color="#ef4444" />
            <Text className="text-red-400 text-base font-bold">{streakDays}d</Text>
          </View>
          <Text className="text-slate-600 text-xs">Streak</Text>
        </View>

        {/* Divider */}
        <View className="w-px bg-slate-800 mx-2" />

        {/* Top badge */}
        <View className="flex-1 items-center">
          <Text style={{ fontSize: 18, lineHeight: 22 }}>{topBadgeEmoji}</Text>
          <Text className="text-slate-600 text-xs text-center mt-0.5" numberOfLines={1}>{topBadgeName}</Text>
        </View>
      </View>

      {/* Footer */}
      <View
        className="px-5 py-3"
        style={{ borderTopWidth: 1, borderTopColor: `${tierColor}15` }}
      >
        <Text className="text-slate-700 text-xs text-center">
          wealthup.app · Building wealth, one pillar at a time
        </Text>
      </View>
    </View>
  );
}

// ─── Share screen ──────────────────────────────────────────────────────────────

const SHARE_OPTIONS = [
  { id: 'native',    icon: <Share2 size={18} color="#059669" />,   label: 'Share',      bg: 'rgba(5,150,105,0.12)',  text: '#059669' },
  { id: 'copy',      icon: <Copy size={18} color="#3b82f6" />,     label: 'Copy Link',  bg: 'rgba(59,130,246,0.12)', text: '#3b82f6' },
];

export default function ShareScreen() {
  const router  = useRouter();
  const { user } = useAuth();
  const { earnedBadges, allBadges, streakDays } = useGamification(user?.xp ?? 0);
  const [shared, setShared] = useState(false);
  const { contentPadding, maxContentWidth, isTablet } = useIsTablet();

  const userTier      = (user?.avatar_tier_skin as WealthTier) ?? 'starter';
  const wealthScore   = user?.wealth_score ?? 420;
  const displayName   = user?.display_name ?? 'WealthUp User';
  const avatarEmoji   = user?.avatar_character ?? '🧑‍💼';
  const level         = user?.level ?? 3;
  const xp            = user?.xp ?? 1800;

  // Find the rarest earned badge for the card
  const rarityOrder: Record<string, number> = { legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
  const topBadge = earnedBadges
    .map((eb) => allBadges.find((b) => b.id === eb.badge_id))
    .filter(Boolean)
    .sort((a, b) => (rarityOrder[b!.rarity] ?? 0) - (rarityOrder[a!.rarity] ?? 0))[0]
    ?? BADGE_REGISTRY[0];

  const handleShare = useCallback(async (type: string) => {
    const shareUrl   = `https://wealthup.app/card/${user?.id ?? 'demo'}`;
    const shareText  = `My WealthUp Wealth Score is ${wealthScore}/${850} (${userTier} tier · Level ${level})! 💰 Building real wealth one pillar at a time.`;

    if (type === 'native') {
      try {
        await Share.share({ message: `${shareText}\n${shareUrl}`, url: shareUrl, title: 'My WealthUp Wealth Card' });
        setShared(true);
      } catch {
        // User cancelled or error — no action needed
      }
    } else if (type === 'copy') {
      // In a real app we'd use expo-clipboard here.
      Alert.alert('Link Copied', shareUrl, [{ text: 'OK' }]);
      setShared(true);
    }
  }, [user, wealthScore, userTier, level]);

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
          accessibilityRole="button"
        >
          <ChevronLeft size={20} color="#94a3b8" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-white text-xl font-bold tracking-tight">Share Your Card</Text>
          <Text className="text-slate-500 text-xs">Show off your wealth-building progress</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* WealthCard preview — centered with max-width on tablet */}
        <View style={{ paddingHorizontal: contentPadding, marginBottom: 24, marginTop: 8 }}>
          <View style={isTablet ? { maxWidth: maxContentWidth, alignSelf: 'center', width: '100%' } : undefined}>
          <WealthCard
            displayName={displayName}
            avatarEmoji={avatarEmoji}
            wealthScore={wealthScore}
            tier={userTier}
            level={level}
            xp={xp}
            streakDays={streakDays}
            topBadgeEmoji={topBadge?.icon ?? '🏅'}
            topBadgeName={topBadge?.name ?? 'Badge'}
          />
          </View>
        </View>

        {/* Privacy note */}
        <View className="mb-5 bg-slate-800/60 rounded-2xl p-4 flex-row items-start gap-3" style={{ marginHorizontal: contentPadding }}>
          <Text className="text-xl">🛡️</Text>
          <View className="flex-1">
            <Text className="text-white text-sm font-semibold mb-1">Privacy Protected</Text>
            <Text className="text-slate-400 text-xs leading-4">
              Your Wealth Card shows only your score, tier, level, and avatar — never your account details, exact balances, or personal information.
            </Text>
          </View>
        </View>

        {/* Share options */}
        <View style={{ paddingHorizontal: contentPadding }}>
          <Text className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-3">Share via</Text>
          <View className="flex-row gap-3 mb-5">
            {SHARE_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                className="flex-1 flex-row items-center justify-center gap-2 py-3.5 rounded-2xl"
                style={{ backgroundColor: opt.bg, borderWidth: 1, borderColor: `${opt.text}40` }}
                onPress={() => handleShare(opt.id)}
                accessibilityLabel={opt.label}
                accessibilityRole="button"
              >
                {opt.icon}
                <Text className="text-sm font-bold" style={{ color: opt.text }}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {shared && (
            <View className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex-row items-center gap-3">
              <Text className="text-xl">🎉</Text>
              <View className="flex-1">
                <Text className="text-emerald-400 text-sm font-semibold">Shared!</Text>
                <Text className="text-slate-500 text-xs mt-0.5">Thanks for spreading the word about WealthUp.</Text>
              </View>
            </View>
          )}
        </View>

        {/* Achievement section */}
        <View style={{ paddingHorizontal: contentPadding, marginTop: 20 }}>
          <Card variant="elevated">
            <View className="flex-row items-center gap-3 mb-3">
              <Trophy size={16} color="#D97706" />
              <Text className="text-white text-sm font-bold">Your Achievement</Text>
            </View>
            <View className="flex-row items-center justify-between">
              <View className="flex-row gap-4">
                <View>
                  <Text className="text-white text-lg font-bold">{earnedBadges.length}</Text>
                  <Text className="text-slate-500 text-xs">Badges</Text>
                </View>
                <View>
                  <Text className="text-white text-lg font-bold">{xp.toLocaleString()}</Text>
                  <Text className="text-slate-500 text-xs">Total XP</Text>
                </View>
                <View>
                  <Text className="text-white text-lg font-bold">{streakDays}d</Text>
                  <Text className="text-slate-500 text-xs">Streak</Text>
                </View>
              </View>
              <View
                className="px-3 py-1.5 rounded-xl"
                style={{ backgroundColor: `${TIER_HEX[userTier]}20` }}
              >
                <Text className="text-xs font-bold capitalize" style={{ color: TIER_HEX[userTier] }}>
                  {TIER_SKINS[userTier].label}
                </Text>
              </View>
            </View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
