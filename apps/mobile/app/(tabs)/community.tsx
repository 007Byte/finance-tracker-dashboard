/**
 * apps/mobile/app/(tabs)/community.tsx
 *
 * Phase M-5/M-6: Community Hub tab.
 * M-5: initial implementation.
 * M-6: tablet layout (2-col grid), React.memo on StrategyCard, a11y pass.
 *
 * Sections:
 *   - Header with XP chip + share FAB
 *   - Tier filter chips (all + 6 tiers)
 *   - Category filter chips (7 categories)
 *   - Strategy cards FlatList (from SEEDED_STRATEGIES)
 *   - Share Strategy modal stub
 */
import { useState, useMemo, useCallback, memo } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  TrendingUp,
  Users,
  CheckCircle2,
  X,
  Send,
  Star,
  Zap,
} from 'lucide-react-native';

import {
  useAuth,
  useGamification,
  SEEDED_STRATEGIES,
} from '@wealthup/shared';
import { Card } from '../../src/components/ui/Card';
import { useIsTablet } from '../../src/hooks/useIsTablet';
import type { WealthTier, StrategyCategory } from '@wealthup/shared';

// ─── Tier config ──────────────────────────────────────────────────────────────

const TIER_FILTERS: { key: WealthTier | 'all'; label: string; emoji: string }[] = [
  { key: 'all',      label: 'All',      emoji: '🌐' },
  { key: 'starter',  label: 'Starter',  emoji: '🔴' },
  { key: 'builder',  label: 'Builder',  emoji: '🟠' },
  { key: 'investor', label: 'Investor', emoji: '⚪' },
  { key: 'gold',     label: 'Gold',     emoji: '🟡' },
  { key: 'platinum', label: 'Platinum', emoji: '🔵' },
  { key: 'diamond',  label: 'Diamond',  emoji: '💎' },
];

const CATEGORY_FILTERS: { key: StrategyCategory | 'all'; label: string }[] = [
  { key: 'all',        label: 'All' },
  { key: 'savings',    label: 'Savings' },
  { key: 'tax',        label: 'Tax' },
  { key: 'pillar',     label: 'Pillars' },
  { key: 'debt',       label: 'Debt' },
  { key: 'investment', label: 'Investing' },
  { key: 'crypto',     label: 'Crypto' },
  { key: 'protection', label: 'Protection' },
];

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  savings:    { bg: 'rgba(16,185,129,0.12)',  text: '#10b981' },
  tax:        { bg: 'rgba(6,182,212,0.12)',   text: '#06b6d4' },
  pillar:     { bg: 'rgba(217,119,6,0.12)',   text: '#D97706' },
  debt:       { bg: 'rgba(220,38,38,0.10)',   text: '#ef4444' },
  investment: { bg: 'rgba(139,92,246,0.12)',  text: '#8b5cf6' },
  crypto:     { bg: 'rgba(109,40,217,0.12)',  text: '#a855f7' },
  protection: { bg: 'rgba(59,130,246,0.12)',  text: '#3b82f6' },
};

const DIFFICULTY_COLOR: Record<string, string> = {
  easy:   '#10b981',
  medium: '#D97706',
  hard:   '#ef4444',
};

const TIER_HEX: Record<string, string> = {
  starter:  '#DC2626',
  builder:  '#D97706',
  investor: '#64748B',
  gold:     '#B45309',
  platinum: '#7C3AED',
  diamond:  '#4338CA',
};

// ─── Strategy Card ────────────────────────────────────────────────────────────

const StrategyCard = memo(function StrategyCard({
  strategy,
  flex = false,
}: {
  strategy: typeof SEEDED_STRATEGIES[number];
  /** Set true when rendered inside a multi-column FlatList so the card expands to fill the column. */
  flex?: boolean;
}) {
  const catColor = CATEGORY_COLORS[strategy.category] ?? { bg: 'rgba(148,163,184,0.12)', text: '#94a3b8' };
  const tierColor = TIER_HEX[strategy.tier] ?? '#94a3b8';
  const diffColor = DIFFICULTY_COLOR[strategy.difficulty] ?? '#94a3b8';

  return (
    <Card variant="elevated" className="mb-3" style={flex ? { flex: 1 } : undefined}>
      {/* Top row: category + difficulty + verified */}
      <View className="flex-row items-center justify-between mb-2 flex-wrap gap-1">
        <View className="flex-row items-center gap-1.5 flex-wrap">
          <View className="px-2 py-0.5 rounded-md" style={{ backgroundColor: catColor.bg }}>
            <Text className="text-xs font-bold capitalize" style={{ color: catColor.text }}>{strategy.category}</Text>
          </View>
          <View className="px-2 py-0.5 rounded-md" style={{ backgroundColor: `${tierColor}18` }}>
            <Text className="text-xs font-medium capitalize" style={{ color: tierColor }}>{strategy.tier}</Text>
          </View>
          <View className="px-2 py-0.5 rounded-md" style={{ backgroundColor: `${diffColor}18` }}>
            <Text className="text-xs capitalize" style={{ color: diffColor }}>{strategy.difficulty}</Text>
          </View>
        </View>
        {strategy.is_verified && (
          <View className="flex-row items-center gap-1">
            <CheckCircle2 size={12} color="#059669" />
            <Text className="text-emerald-500 text-xs">Verified</Text>
          </View>
        )}
      </View>

      {/* Title */}
      <Text className="text-white text-sm font-semibold leading-5 mb-1.5">{strategy.title}</Text>

      {/* Description (truncated) */}
      <Text className="text-slate-400 text-xs leading-4 mb-3" numberOfLines={3}>
        {strategy.description}
      </Text>

      {/* Bottom stats row */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-4">
          <View className="flex-row items-center gap-1">
            <TrendingUp size={12} color="#059669" />
            <Text className="text-emerald-400 text-xs font-medium">
              +{strategy.avg_score_improvement ?? 0} pts avg
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Users size={12} color="#64748b" />
            <Text className="text-slate-500 text-xs">{strategy.adoption_count.toLocaleString()}</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Star size={12} color="#64748b" />
            <Text className="text-slate-500 text-xs">{strategy.upvotes.toLocaleString()}</Text>
          </View>
        </View>
        <Text className="text-slate-600 text-xs">{strategy.time_to_results}</Text>
      </View>
    </Card>
  );
});
StrategyCard.displayName = 'StrategyCard';

// ─── Share Strategy Modal ──────────────────────────────────────────────────────

function ShareModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');

  const canSubmit = title.trim().length >= 10 && description.trim().length >= 20;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        className="flex-1 bg-[#0F172A]"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView className="flex-1">
          {/* Header */}
          <View className="flex-row items-center justify-between px-5 pt-4 pb-3">
            <Text className="text-white text-lg font-bold">Share a Strategy</Text>
            <TouchableOpacity
              className="w-8 h-8 bg-slate-800 rounded-full items-center justify-center"
              onPress={onClose}
              accessibilityLabel="Close share modal"
            >
              <X size={16} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Privacy note */}
            <View className="bg-slate-800/60 p-3 rounded-xl mb-5 flex-row items-start gap-2">
              <Text className="text-base">🕵️</Text>
              <Text className="text-slate-400 text-xs leading-4 flex-1">
                Your strategy will appear under your avatar and username — never your real name or specific dollar amounts. WealthUp removes all PII before publishing.
              </Text>
            </View>

            {/* Title */}
            <Text className="text-slate-400 text-xs uppercase tracking-wider font-medium mb-2">
              Strategy Title *
            </Text>
            <TextInput
              className="bg-slate-800 text-white rounded-xl px-4 py-3 mb-4 text-sm"
              placeholder="e.g. How I paid off $15k of debt in 8 months…"
              placeholderTextColor="#475569"
              value={title}
              onChangeText={setTitle}
              maxLength={120}
              accessibilityLabel="Strategy title"
            />

            {/* Description */}
            <Text className="text-slate-400 text-xs uppercase tracking-wider font-medium mb-2">
              Description *
            </Text>
            <TextInput
              className="bg-slate-800 text-white rounded-xl px-4 py-3 mb-1 text-sm"
              style={{ height: 120, textAlignVertical: 'top' }}
              placeholder="Describe what you did, how long it took, and what happened to your Wealth Score. Be specific but don't include account numbers or exact balances."
              placeholderTextColor="#475569"
              value={description}
              onChangeText={setDescription}
              multiline
              maxLength={800}
              accessibilityLabel="Strategy description"
            />
            <Text className="text-slate-600 text-xs text-right mb-5">{description.length}/800</Text>

            {/* XP reward note */}
            <View className="flex-row items-center gap-2 mb-6">
              <Zap size={14} color="#059669" />
              <Text className="text-emerald-400 text-xs">+100 XP when your strategy is published • +25 XP per adoption</Text>
            </View>

            {/* Submit */}
            <TouchableOpacity
              className="py-3.5 rounded-2xl items-center"
              style={{ backgroundColor: canSubmit ? '#059669' : 'rgba(5,150,105,0.3)' }}
              onPress={() => { if (canSubmit) onClose(); }}
              disabled={!canSubmit}
              accessibilityLabel="Submit strategy"
            >
              <View className="flex-row items-center gap-2">
                <Send size={15} color={canSubmit ? '#fff' : '#475569'} />
                <Text className="font-bold text-sm" style={{ color: canSubmit ? '#fff' : '#475569' }}>
                  Submit Strategy
                </Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Community screen ──────────────────────────────────────────────────────────

export default function CommunityScreen() {
  const { user } = useAuth();
  const { earnedCount } = useGamification(user?.xp ?? 0);
  const { cardColumns, contentPadding } = useIsTablet();

  const [tierFilter,     setTierFilter]     = useState<WealthTier | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<StrategyCategory | 'all'>('all');
  const [shareVisible,   setShareVisible]   = useState(false);
  const [refreshing,     setRefreshing]     = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 500));
    setRefreshing(false);
  }, []);

  const filteredStrategies = useMemo(() => {
    return SEEDED_STRATEGIES.filter((s) => {
      const tierMatch = tierFilter === 'all' || s.tier === tierFilter;
      const catMatch  = categoryFilter === 'all' || s.category === categoryFilter;
      return tierMatch && catMatch && s.is_active;
    });
  }, [tierFilter, categoryFilter]);

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
        <View>
          <Text className="text-white text-2xl font-bold tracking-tight">Community</Text>
          <Text className="text-slate-500 text-xs mt-0.5">Strategies · Challenges · Sharing</Text>
        </View>
        <TouchableOpacity
          className="flex-row items-center gap-1.5 bg-pink-500/15 px-3 py-2 rounded-xl"
          onPress={() => setShareVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Share a strategy"
        >
          <Send size={14} color="#ec4899" />
          <Text className="text-pink-400 text-sm font-semibold">Share</Text>
        </TouchableOpacity>
      </View>

      {/* Stats row */}
      <View className="flex-row gap-3 px-5 pb-3">
        <View className="flex-1 bg-slate-800/60 rounded-xl py-2 px-3">
          <Text className="text-emerald-400 text-base font-bold">{SEEDED_STRATEGIES.length}</Text>
          <Text className="text-slate-500 text-xs">Strategies</Text>
        </View>
        <View className="flex-1 bg-slate-800/60 rounded-xl py-2 px-3">
          <Text className="text-pink-400 text-base font-bold">
            {SEEDED_STRATEGIES.reduce((s, x) => s + x.adoption_count, 0).toLocaleString()}
          </Text>
          <Text className="text-slate-500 text-xs">Total Adoptions</Text>
        </View>
        <View className="flex-1 bg-slate-800/60 rounded-xl py-2 px-3">
          <Text className="text-amber-400 text-base font-bold">{earnedCount}</Text>
          <Text className="text-slate-500 text-xs">Badges Earned</Text>
        </View>
      </View>

      {/* Tier filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="pb-2"
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {TIER_FILTERS.map((t) => (
          <TouchableOpacity
            key={t.key}
            className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-xl"
            style={{
              backgroundColor: tierFilter === t.key ? '#DB2777' : 'rgba(30,41,59,0.8)',
            }}
            onPress={() => setTierFilter(t.key)}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${t.label} tier`}
            accessibilityState={{ selected: tierFilter === t.key }}
          >
            <Text style={{ fontSize: 12 }}>{t.emoji}</Text>
            <Text
              className="text-xs font-semibold"
              style={{ color: tierFilter === t.key ? '#fff' : '#64748b' }}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="pb-3"
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {CATEGORY_FILTERS.map((c) => (
          <TouchableOpacity
            key={c.key}
            className="px-3 py-1.5 rounded-xl"
            style={{
              backgroundColor: categoryFilter === c.key ? '#059669' : 'rgba(30,41,59,0.8)',
            }}
            onPress={() => setCategoryFilter(c.key)}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${c.label}`}
            accessibilityState={{ selected: categoryFilter === c.key }}
          >
            <Text
              className="text-xs font-semibold"
              style={{ color: categoryFilter === c.key ? '#fff' : '#64748b' }}
            >
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Strategy list */}
      <FlatList
        // key forces a full remount when numColumns changes (required by RN FlatList)
        key={`community-${cardColumns}`}
        data={filteredStrategies}
        numColumns={cardColumns}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <StrategyCard strategy={item} flex={cardColumns > 1} />}
        contentContainerStyle={{ paddingHorizontal: contentPadding, paddingBottom: 24 }}
        columnWrapperStyle={cardColumns > 1 ? { gap: 12 } : undefined}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        ListEmptyComponent={
          <View className="py-16 items-center">
            <Text className="text-4xl mb-3">🤝</Text>
            <Text className="text-white text-base font-semibold mb-1">No strategies yet</Text>
            <Text className="text-slate-500 text-sm text-center px-6">
              Try a different filter or be the first to share a strategy for this tier.
            </Text>
          </View>
        }
        ListHeaderComponent={
          <View className="flex-row items-center justify-between mb-3 mt-1">
            <Text className="text-slate-500 text-xs">
              {filteredStrategies.length} result{filteredStrategies.length !== 1 ? 's' : ''}
            </Text>
            <Text className="text-slate-600 text-xs">Sorted by impact</Text>
          </View>
        }
      />

      {/* Share modal */}
      <ShareModal visible={shareVisible} onClose={() => setShareVisible(false)} />
    </SafeAreaView>
  );
}
