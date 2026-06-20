/**
 * apps/mobile/app/gamification.tsx
 *
 * Phase M-4: Gamification screen.
 * Standalone screen linked from the Profile tab.
 *
 * Sections:
 *   - Header stats: streak, WealthCoins, XP level
 *   - XP progress bar to next level
 *   - Active daily challenges (SEEDED_CHALLENGES)
 *   - Badge gallery grid (all badges, earned highlighted, locked dimmed)
 *   - Level unlock roadmap
 */
import { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  Flame,
  Zap,
  Star,
  CheckCircle2,
  Lock,
  Trophy,
  Target,
} from 'lucide-react-native';

import {
  useAuth,
  useGamification,
  BADGE_REGISTRY,
  SEEDED_CHALLENGES,
  getXpProgress,
  LEVEL_UNLOCKS,
} from '@wealthup/shared';
import { Card } from '../src/components/ui/Card';
import { useIsTablet } from '../src/hooks/useIsTablet';

// ─── Types ────────────────────────────────────────────────────────────────────

type BadgeCategoryFilter =
  | 'all'
  | 'pillar'
  | 'score'
  | 'tax'
  | 'crypto'
  | 'family'
  | 'community'
  | 'streak'
  | 'security'
  | 'special';

// ─── Rarity colours (dark-mode only) ─────────────────────────────────────────

const RARITY_BG: Record<string, string> = {
  common:    'rgba(100,116,139,0.18)',
  uncommon:  'rgba(16,185,129,0.14)',
  rare:      'rgba(59,130,246,0.14)',
  epic:      'rgba(139,92,246,0.14)',
  legendary: 'rgba(217,119,6,0.18)',
};

const RARITY_TEXT: Record<string, string> = {
  common:    '#94a3b8',
  uncommon:  '#34d399',
  rare:      '#60a5fa',
  epic:      '#c084fc',
  legendary: '#fbbf24',
};

const RARITY_BORDER: Record<string, string> = {
  common:    'rgba(100,116,139,0.30)',
  uncommon:  'rgba(16,185,129,0.35)',
  rare:      'rgba(59,130,246,0.35)',
  epic:      'rgba(139,92,246,0.35)',
  legendary: 'rgba(217,119,6,0.45)',
};

// ─── XP Progress Card ─────────────────────────────────────────────────────────

function XpCard({ xp }: { xp: number }) {
  const progress = getXpProgress(xp);
  const unlocks  = LEVEL_UNLOCKS[progress.level + 1] ?? [];

  return (
    <Card variant="elevated" className="mb-4">
      {/* Level header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2">
          <View className="w-9 h-9 bg-amber-500/20 rounded-xl items-center justify-center">
            <Star size={18} color="#D97706" fill="#D97706" />
          </View>
          <View>
            <Text className="text-white text-base font-bold">Level {progress.level}</Text>
            <Text className="text-slate-500 text-xs">{progress.levelName}</Text>
          </View>
        </View>
        <View className="items-end">
          <Text className="text-white text-sm font-bold">{progress.currentXp.toLocaleString()} XP</Text>
          {!progress.isMaxLevel && (
            <Text className="text-slate-500 text-xs">{progress.xpToNext.toLocaleString()} to Level {progress.level + 1}</Text>
          )}
        </View>
      </View>

      {/* Progress bar */}
      <View className="h-3 bg-slate-700 rounded-full overflow-hidden mb-2">
        <View
          style={{
            width: `${progress.pct}%`,
            height: '100%',
            backgroundColor: '#D97706',
            borderRadius: 9999,
          }}
        />
      </View>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-slate-500 text-xs">
          {progress.xpIntoLevel.toLocaleString()} / {progress.isMaxLevel ? '∞' : progress.xpForLevel.toLocaleString()} XP
        </Text>
        <Text className="text-amber-400 text-xs font-medium">{progress.pct}%</Text>
      </View>

      {/* Next level unlocks */}
      {unlocks.length > 0 && (
        <View className="bg-slate-800/60 rounded-xl p-3">
          <Text className="text-slate-400 text-xs mb-2">🔓 Level {progress.level + 1} unlocks:</Text>
          <View className="flex-row flex-wrap gap-1.5">
            {unlocks.map((u) => (
              <View key={u} className="bg-emerald-500/10 px-2 py-0.5 rounded-md">
                <Text className="text-emerald-400 text-xs">{u}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </Card>
  );
}

// ─── Stats Row ────────────────────────────────────────────────────────────────

function StatsRow({ streakDays, wealthCoins, earnedCount, totalCount }: {
  streakDays: number;
  wealthCoins: number;
  earnedCount: number;
  totalCount: number;
}) {
  const stats = [
    { icon: <Flame size={18} color="#ef4444" />, value: `${streakDays}d`, label: 'Streak', color: '#ef4444' },
    { icon: <Text className="text-sm">🪙</Text>,  value: wealthCoins.toLocaleString(), label: 'WealthCoins', color: '#D97706' },
    { icon: <Trophy size={18} color="#D97706" />, value: `${earnedCount}/${totalCount}`, label: 'Badges', color: '#D97706' },
  ];

  return (
    <View className="flex-row gap-3 mb-4">
      {stats.map((s) => (
        <Card key={s.label} variant="elevated" className="flex-1">
          <View className="items-center py-1">
            {s.icon}
            <Text className="text-lg font-bold mt-1" style={{ color: s.color }}>{s.value}</Text>
            <Text className="text-slate-500 text-xs mt-0.5">{s.label}</Text>
          </View>
        </Card>
      ))}
    </View>
  );
}

// ─── Challenge Card ───────────────────────────────────────────────────────────

const CHALLENGE_CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  savings:    { bg: 'rgba(16,185,129,0.12)',  text: '#10b981' },
  pillar:     { bg: 'rgba(217,119,6,0.12)',   text: '#D97706' },
  tax:        { bg: 'rgba(6,182,212,0.12)',   text: '#06b6d4' },
  investment: { bg: 'rgba(139,92,246,0.12)',  text: '#8b5cf6' },
  protection: { bg: 'rgba(59,130,246,0.12)',  text: '#3b82f6' },
};

function ChallengeCard({
  challenge,
  isCompleted,
  onComplete,
}: {
  challenge: typeof SEEDED_CHALLENGES[number];
  isCompleted: boolean;
  onComplete: (id: string) => void;
}) {
  const catColor = CHALLENGE_CATEGORY_COLORS[challenge.category] ?? { bg: 'rgba(148,163,184,0.12)', text: '#94a3b8' };
  const endDate  = new Date(challenge.ends_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const daysLeft = Math.ceil((new Date(challenge.ends_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <Card variant="elevated" className="mb-3">
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1 pr-3">
          <View className="flex-row items-center gap-2 mb-1 flex-wrap">
            <View className="px-2 py-0.5 rounded-md" style={{ backgroundColor: catColor.bg }}>
              <Text className="text-xs font-bold capitalize" style={{ color: catColor.text }}>{challenge.category}</Text>
            </View>
            <View className="px-2 py-0.5 bg-slate-800 rounded-md">
              <Text className="text-slate-400 text-xs capitalize">{challenge.tier === 'all' ? 'All Tiers' : challenge.tier}</Text>
            </View>
          </View>
          <Text className="text-white text-sm font-semibold leading-5">{challenge.title}</Text>
        </View>
        {isCompleted && (
          <CheckCircle2 size={22} color="#10b981" />
        )}
      </View>

      <View className="flex-row items-center justify-between mt-1">
        <View className="flex-row items-center gap-3">
          <Text className="text-slate-500 text-xs">
            👥 {challenge.participant_count.toLocaleString()} joined
          </Text>
          <Text className="text-slate-500 text-xs">
            ⏳ {daysLeft > 0 ? `${daysLeft}d left` : `Ends ${endDate}`}
          </Text>
        </View>
        {!isCompleted && (
          <TouchableOpacity
            className="bg-emerald-500/15 px-3 py-1.5 rounded-lg"
            onPress={() => onComplete(challenge.id)}
            accessibilityRole="button"
            accessibilityLabel={`Mark ${challenge.title} as complete`}
          >
            <Text className="text-emerald-400 text-xs font-semibold">Mark Done</Text>
          </TouchableOpacity>
        )}
      </View>
    </Card>
  );
}

// ─── Badge Cell ───────────────────────────────────────────────────────────────

const BadgeCell = memo(function BadgeCell({ badge, earned }: { badge: typeof BADGE_REGISTRY[number]; earned: boolean }) {
  const bg     = earned ? RARITY_BG[badge.rarity]     : 'rgba(30,41,59,0.6)';
  const border = earned ? RARITY_BORDER[badge.rarity] : 'rgba(30,41,59,0.4)';
  const color  = earned ? RARITY_TEXT[badge.rarity]   : '#1e293b';

  return (
    <View
      className="flex-1 m-1 items-center py-3 rounded-2xl"
      style={{ backgroundColor: bg, borderWidth: 1, borderColor: border }}
    >
      <Text style={{ fontSize: 24, opacity: earned ? 1 : 0.25 }}>{badge.icon}</Text>
      <Text
        className="text-xs font-medium text-center mt-1 px-1"
        numberOfLines={2}
        style={{ color: earned ? '#e2e8f0' : '#334155' }}
      >
        {badge.name}
      </Text>
      <View className="mt-1 px-1.5 py-0.5 rounded" style={{ backgroundColor: `${color}22` }}>
        <Text className="text-xs capitalize" style={{ color: earned ? color : '#334155' }}>
          {badge.rarity}
        </Text>
      </View>
      {!earned && (
        <Lock size={10} color="#334155" style={{ marginTop: 2 }} />
      )}
    </View>
  );
});
BadgeCell.displayName = 'BadgeCell';

// ─── Category filter bar ──────────────────────────────────────────────────────

const BADGE_CATEGORIES: { key: BadgeCategoryFilter; label: string }[] = [
  { key: 'all',       label: 'All'       },
  { key: 'score',     label: 'Score'     },
  { key: 'pillar',    label: 'Pillars'   },
  { key: 'streak',    label: 'Streaks'   },
  { key: 'tax',       label: 'Tax'       },
  { key: 'crypto',    label: 'Crypto'    },
  { key: 'family',    label: 'Family'    },
  { key: 'community', label: 'Community' },
  { key: 'security',  label: 'Security'  },
  { key: 'special',   label: 'Special'   },
];

// ─── Gamification screen ──────────────────────────────────────────────────────

export default function GamificationScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { earnedBadgeIds, completedChallengeIds, completeDailyChallenge, streakDays, earnedCount, totalBadgeCount } =
    useGamification(user?.xp ?? 0);
  const { gridColumns, contentPadding } = useIsTablet();

  const [badgeCategoryFilter, setBadgeCategoryFilter] = useState<BadgeCategoryFilter>('all');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 500));
    setRefreshing(false);
  }, []);

  const filteredBadges = useMemo(() => {
    if (badgeCategoryFilter === 'all') return BADGE_REGISTRY;
    return BADGE_REGISTRY.filter((b) => b.category === badgeCategoryFilter);
  }, [badgeCategoryFilter]);

  // Group badges into rows sized by gridColumns (3 phone / 4 tablet / 5 largeTablet)
  const badgeRows = useMemo(() => {
    const rows: (typeof BADGE_REGISTRY)[] = [];
    for (let i = 0; i < filteredBadges.length; i += gridColumns) {
      rows.push(filteredBadges.slice(i, i + gridColumns));
    }
    return rows;
  }, [filteredBadges, gridColumns]);

  const activeChallenges = SEEDED_CHALLENGES.filter((c) => c.is_active);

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
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={20} color="#94a3b8" />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-white text-xl font-bold tracking-tight">Gamification</Text>
          <Text className="text-slate-500 text-xs">XP · Badges · Challenges</Text>
        </View>
        <View className="flex-row items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-xl">
          <Zap size={13} color="#10b981" />
          <Text className="text-emerald-400 text-sm font-bold">{user.xp.toLocaleString()} XP</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: contentPadding, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats row */}
        <StatsRow
          streakDays={streakDays}
          wealthCoins={user.wealth_coins ?? 0}
          earnedCount={earnedCount}
          totalCount={totalBadgeCount}
        />

        {/* XP Progress */}
        <XpCard xp={user.xp} />

        {/* Daily Challenges */}
        <View className="mb-1">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-2">
              <Target size={16} color="#D97706" />
              <Text className="text-white text-base font-bold">Active Challenges</Text>
            </View>
            <View className="bg-amber-500/10 px-2 py-0.5 rounded-full">
              <Text className="text-amber-400 text-xs font-medium">{activeChallenges.length} active</Text>
            </View>
          </View>

          {activeChallenges.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              isCompleted={completedChallengeIds.includes(challenge.id)}
              onComplete={completeDailyChallenge}
            />
          ))}
        </View>

        {/* Badge Gallery */}
        <View className="mt-3">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-2">
              <Trophy size={16} color="#D97706" />
              <Text className="text-white text-base font-bold">Badge Gallery</Text>
            </View>
            <Text className="text-slate-500 text-xs">{earnedCount} / {totalBadgeCount} earned</Text>
          </View>

          {/* Category filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-3"
            contentContainerStyle={{ gap: 8 }}
          >
            {BADGE_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.key}
                className="px-3 py-1.5 rounded-xl"
                style={{
                  backgroundColor: badgeCategoryFilter === cat.key ? '#059669' : 'rgba(30,41,59,0.8)',
                }}
                onPress={() => setBadgeCategoryFilter(cat.key)}
                accessibilityRole="button"
                accessibilityLabel={`Filter badges by ${cat.label}`}
                accessibilityState={{ selected: badgeCategoryFilter === cat.key }}
              >
                <Text
                  className="text-xs font-semibold"
                  style={{ color: badgeCategoryFilter === cat.key ? '#fff' : '#64748b' }}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Badge grid — responsive columns (phone: 3, tablet: 4, large tablet: 5) */}
          {badgeRows.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row">
              {row.map((badge) => (
                <BadgeCell
                  key={badge.id}
                  badge={badge}
                  earned={earnedBadgeIds.has(badge.id)}
                />
              ))}
              {/* Pad incomplete last row to maintain grid alignment */}
              {row.length < gridColumns &&
                Array.from({ length: gridColumns - row.length }).map((_, i) => (
                  <View key={`pad-${i}`} className="flex-1 m-1" />
                ))}
            </View>
          ))}

          {filteredBadges.length === 0 && (
            <View className="py-10 items-center">
              <Text className="text-3xl mb-2">🏅</Text>
              <Text className="text-slate-400 text-sm">No badges in this category</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
