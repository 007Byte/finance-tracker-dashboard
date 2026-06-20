/**
 * apps/mobile/app/(tabs)/score.tsx
 *
 * Phase M-3: Wealth Score tab.
 * Ports the web WealthScoreScreen to React Native.
 * M-6: tablet layout — dial+progress side by side, breakdown+pillars side by side.
 */
import { useMemo, useCallback, useState, memo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Shield,
  Zap,
  Target,
  Wallet,
  PieChart,
  Receipt,
  Share2,
  MessageCircle,
} from 'lucide-react-native';

import { useRouter } from 'expo-router';
import {
  useWealthScore,
  usePillars,
  MOCK_ACCOUNTS,
  MOCK_TAX_VEHICLES,
  MOCK_PROFILE_FINANCIALS,
} from '@wealthup/shared';
import { Card } from '../../src/components/ui/Card';
import { useIsTablet } from '../../src/hooks/useIsTablet';

// ─── Score dial (pure-RN circular display) ────────────────────────────────────

interface ScoreDialProps {
  score: number;
  tierColor: string;
  tierLabel: string;
  tierEmoji: string;
}

const ScoreDial = memo(function ScoreDial({ score, tierColor, tierLabel, tierEmoji }: ScoreDialProps) {
  return (
    <View className="items-center py-6">
      <View
        className="w-44 h-44 rounded-full items-center justify-center"
        style={{ backgroundColor: `${tierColor}20`, borderWidth: 3, borderColor: `${tierColor}50` }}
      >
        <View
          className="w-36 h-36 rounded-full items-center justify-center"
          style={{ backgroundColor: '#0F172A', borderWidth: 8, borderColor: tierColor }}
        >
          <Text className="text-white text-4xl font-bold tracking-tight">{score}</Text>
          <Text className="text-slate-400 text-xs mt-0.5">/ 850</Text>
        </View>
      </View>
      <View
        className="flex-row items-center gap-2 mt-4 px-4 py-1.5 rounded-full"
        style={{ backgroundColor: `${tierColor}20` }}
      >
        <Text className="text-lg">{tierEmoji}</Text>
        <Text className="text-base font-bold" style={{ color: tierColor }}>{tierLabel}</Text>
      </View>
    </View>
  );
});
ScoreDial.displayName = 'ScoreDial';

// ─── Breakdown bar ────────────────────────────────────────────────────────────

interface BreakdownBarProps {
  label: string;
  score: number;
  weighted: number;
  maxWeighted: number;
  tip: string;
  icon: React.ReactNode;
}

function BreakdownBar({ label, score, weighted, maxWeighted, tip, icon }: BreakdownBarProps) {
  const [expanded, setExpanded] = useState(false);
  const pct = maxWeighted > 0 ? (weighted / maxWeighted) * 100 : 0;
  const color = score >= 70 ? '#10b981' : score >= 40 ? '#D97706' : '#ef4444';

  return (
    <TouchableOpacity
      onPress={() => setExpanded(v => !v)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${label} score: ${score} out of 100`}
      accessibilityHint="Double-tap to toggle improvement tip"
    >
      <View className="mb-3">
        <View className="flex-row items-center justify-between mb-1.5">
          <View className="flex-row items-center gap-2">
            {icon}
            <Text className="text-slate-300 text-sm font-medium">{label}</Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Text className="text-xs font-semibold" style={{ color }}>{score}/100</Text>
            <Text className="text-slate-500 text-xs">({weighted.toFixed(0)} pts)</Text>
          </View>
        </View>
        <View className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: 9999 }} />
        </View>
        {expanded && (
          <Text className="text-slate-500 text-xs mt-1.5 leading-4">{tip}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

// ─── Income pillar row ────────────────────────────────────────────────────────

interface PillarItem {
  id: string;
  name: string;
  pillar_type: string;
  monthly_amount: number;
  is_passive: boolean;
}

const PillarRow = memo(function PillarRow({ item }: { item: PillarItem }) {
  const typeColors: Record<string, string> = {
    employment:  '#3b82f6',
    business:    '#8b5cf6',
    investment:  '#10b981',
    rental:      '#D97706',
    royalty:     '#ec4899',
    pension:     '#06b6d4',
    government:  '#6366f1',
    freelance:   '#f59e0b',
  };
  const color = typeColors[item.pillar_type] ?? '#94a3b8';

  return (
    <View className="flex-row items-center py-3 border-b border-slate-800/60">
      <View className="w-2 h-8 rounded-full mr-3" style={{ backgroundColor: color }} />
      <View className="flex-1">
        <Text className="text-white text-sm font-medium" numberOfLines={1}>{item.name}</Text>
        <Text className="text-slate-500 text-xs mt-0.5 capitalize">{item.pillar_type}</Text>
      </View>
      <View className="items-end">
        <Text className="text-white text-sm font-semibold">
          ${item.monthly_amount.toLocaleString()}/mo
        </Text>
        {item.is_passive && (
          <View className="bg-emerald-500/10 px-1.5 py-0.5 rounded mt-0.5">
            <Text className="text-emerald-400 text-xs">Passive</Text>
          </View>
        )}
      </View>
    </View>
  );
});
PillarRow.displayName = 'PillarRow';

// ─── Score history row ────────────────────────────────────────────────────────

interface HistoryEntry { date: string; score: number; change: number; }

const HistoryRow = memo(function HistoryRow({ item, maxScore }: { item: HistoryEntry; maxScore: number }) {
  const pct = maxScore > 0 ? (item.score / maxScore) * 100 : 0;
  const isPositive = item.change >= 0;
  const label = new Date(item.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

  return (
    <View className="flex-row items-center py-2.5 border-b border-slate-800/40">
      <Text className="text-slate-500 text-xs w-12">{label}</Text>
      <View className="flex-1 mx-3 h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <View style={{ width: `${pct}%`, height: '100%', backgroundColor: '#059669', borderRadius: 9999 }} />
      </View>
      <Text className="text-white text-sm font-semibold w-10 text-right">{item.score}</Text>
      <Text className="text-xs w-12 text-right" style={{ color: isPositive ? '#10b981' : '#ef4444' }}>
        {isPositive ? '+' : ''}{item.change}
      </Text>
    </View>
  );
});
HistoryRow.displayName = 'HistoryRow';

// ─── Wealth Score screen ──────────────────────────────────────────────────────

const PROFILE_ID = 'demo-profile-admin';

const SCORE_HISTORY: HistoryEntry[] = [
  { date: '2025-08-01', score: 680, change:  0 },
  { date: '2025-09-01', score: 695, change: +15 },
  { date: '2025-10-01', score: 708, change: +13 },
  { date: '2025-11-01', score: 715, change:  +7 },
  { date: '2025-12-01', score: 721, change:  +6 },
  { date: '2026-01-01', score: 728, change:  +7 },
];

const BREAKDOWN_ICONS: Record<string, React.ReactNode> = {
  income:     <Zap        size={13} color="#D97706" />,
  savings:    <Wallet     size={13} color="#3b82f6" />,
  emergency:  <Shield     size={13} color="#10b981" />,
  debt:       <Receipt    size={13} color="#ef4444" />,
  investment: <TrendingUp size={13} color="#8b5cf6" />,
  tax:        <PieChart   size={13} color="#06b6d4" />,
};

export default function ScoreScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const { isTablet, contentPadding } = useIsTablet();

  const { pillars } = usePillars(PROFILE_ID);

  const profileAccounts    = useMemo(() => MOCK_ACCOUNTS.filter((a: { profile_id: string }) => a.profile_id === PROFILE_ID), []);
  const profileTaxVehicles = useMemo(() => MOCK_TAX_VEHICLES.filter((tv: { profile_id: string }) => tv.profile_id === PROFILE_ID), []);
  const profileFinancials  = useMemo(
    () => (MOCK_PROFILE_FINANCIALS as Record<string, { monthlyExpenses: number; monthlyInvestments: number }>)[PROFILE_ID]
       ?? { monthlyExpenses: 5128, monthlyInvestments: 900 },
    [],
  );

  const { score } = useWealthScore({
    pillars,
    accounts:           profileAccounts,
    taxVehicles:        profileTaxVehicles,
    monthlyExpenses:    profileFinancials.monthlyExpenses,
    monthlyInvestments: profileFinancials.monthlyInvestments,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  const maxWeighted = useMemo(
    () => Math.max(...Object.values(score.breakdown).map((s: { weighted: number }) => s.weighted)),
    [score.breakdown],
  );

  const previousScore = SCORE_HISTORY[SCORE_HISTORY.length - 2]?.score;
  const scoreDelta    = previousScore !== undefined ? score.total - previousScore : null;
  const maxHistoryScore = Math.max(...SCORE_HISTORY.map(h => h.score));

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: contentPadding }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="pt-5">
          <View className="flex-row items-center justify-between mb-1">
            <View>
              <Text className="text-white text-2xl font-bold tracking-tight">Wealth Score</Text>
              <Text className="text-slate-400 text-sm mt-0.5">Your financial health at a glance</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <TouchableOpacity
                className="w-9 h-9 bg-slate-800 rounded-xl items-center justify-center"
                onPress={() => router.push('/coach' as never)}
                accessibilityRole="button"
                accessibilityLabel="Open AI Coach"
                accessibilityHint="Opens the AI Wealth Coach chat"
              >
                <MessageCircle size={18} color="#059669" />
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-row items-center gap-1.5 bg-slate-800 px-3 py-2 rounded-xl"
                onPress={() => router.push('/share' as never)}
                accessibilityRole="button"
                accessibilityLabel="Share your Wealth Card"
                accessibilityHint="Opens the shareable Wealth Card screen"
              >
                <Share2 size={14} color="#94a3b8" />
                <Text className="text-slate-400 text-xs font-medium">Share</Text>
              </TouchableOpacity>
            </View>
          </View>
          {scoreDelta !== null && (
              <View
                className="flex-row items-center gap-1 px-3 py-1.5 rounded-full"
                style={{ backgroundColor: scoreDelta >= 0 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)' }}
              >
                {scoreDelta > 0  ? <TrendingUp   size={14} color="#10b981" /> :
                 scoreDelta < 0  ? <TrendingDown  size={14} color="#ef4444" /> :
                                    <Minus        size={14} color="#94a3b8" />}
                <Text className="text-sm font-bold" style={{ color: scoreDelta >= 0 ? '#10b981' : '#ef4444' }}>
                  {scoreDelta > 0 ? '+' : ''}{scoreDelta} pts
                </Text>
              </View>
            )}
          </View>

        {/* ── Row 1 (tablet): Score Dial + Progress card side by side ── */}
        <View style={{ flexDirection: isTablet ? 'row' : 'column', gap: isTablet ? 16 : 0, alignItems: isTablet ? 'flex-start' : 'stretch' }}>
          {/* Score Dial */}
          <View style={{ flex: isTablet ? 1 : undefined }}>
            <ScoreDial
              score={score.total}
              tierColor={score.tierColor}
              tierLabel={score.tierLabel}
              tierEmoji={score.tierEmoji}
            />
          </View>

          {/* Progress to next tier */}
          <View className="mb-5" style={{ flex: isTablet ? 1 : undefined, justifyContent: isTablet ? 'center' : undefined }}>
            <Card variant="elevated">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-slate-400 text-xs">Progress to {score.nextTierLabel}</Text>
                <Text className="text-white text-xs font-semibold">{score.pointsToNextTier} pts to go</Text>
              </View>
              <View className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <View
                  style={{
                    width: `${score.tierProgress * 100}%`,
                    height: '100%',
                    backgroundColor: score.tierColor,
                    borderRadius: 9999,
                  }}
                />
              </View>
              <Text className="text-slate-500 text-xs mt-2 leading-4">{score.topTip}</Text>
            </Card>
          </View>
        </View>

        {/* ── Row 2 (tablet): Score Breakdown + Income Pillars side by side ── */}
        <View style={{ flexDirection: isTablet ? 'row' : 'column', gap: isTablet ? 16 : 0, alignItems: isTablet ? 'flex-start' : 'stretch' }}>
          {/* Score Breakdown */}
          <View className="mb-5" style={{ flex: isTablet ? 1 : undefined }}>
            <Card variant="elevated">
              <Text className="text-white text-base font-bold mb-4">Score Breakdown</Text>
              {(Object.entries(score.breakdown) as [string, { score: number; weighted: number; tip: string }][]).map(([key, sub]) => (
                <BreakdownBar
                  key={key}
                  label={key.charAt(0).toUpperCase() + key.slice(1)}
                  score={sub.score}
                  weighted={sub.weighted}
                  maxWeighted={maxWeighted}
                  tip={sub.tip}
                  icon={BREAKDOWN_ICONS[key] ?? <Target size={13} color="#94a3b8" />}
                />
              ))}
              <Text className="text-slate-600 text-xs mt-2">Tap a row to see improvement tips</Text>
            </Card>
          </View>

          {/* Income Pillars */}
          <View className="mb-5" style={{ flex: isTablet ? 1 : undefined }}>
            <Card variant="elevated">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-white text-base font-bold">Income Pillars</Text>
                <View className="bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  <Text className="text-emerald-400 text-xs font-medium">{pillars.length} streams</Text>
                </View>
              </View>
              {pillars.length > 0 ? (
                pillars.map((p: PillarItem) => <PillarRow key={p.id} item={p} />)
              ) : (
                <View className="py-8 items-center">
                  <Text className="text-slate-500 text-sm text-center">No income pillars yet.</Text>
                  <Text className="text-slate-600 text-xs mt-1 text-center">Add income streams to improve your score.</Text>
                </View>
              )}
            </Card>
          </View>
        </View>

        {/* ── Row 3 (tablet): Score History + Risk Assessment side by side ── */}
        <View style={{ flexDirection: isTablet ? 'row' : 'column', gap: isTablet ? 16 : 0, alignItems: isTablet ? 'flex-start' : 'stretch' }}>
          {/* Score History */}
          <View className="mb-5" style={{ flex: isTablet ? 1 : undefined }}>
            <Card variant="elevated">
              <Text className="text-white text-base font-bold mb-3">Score History</Text>
              {[...SCORE_HISTORY].reverse().map(entry => (
                <HistoryRow key={entry.date} item={entry} maxScore={maxHistoryScore} />
              ))}
            </Card>
          </View>

          {/* Risk Assessment */}
          <View className="mb-5" style={{ flex: isTablet ? 1 : undefined }}>
            <Card variant="elevated">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-white text-base font-bold">Risk Assessment</Text>
              <View
                className="px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor:
                    score.riskRating === 'Low'      ? 'rgba(16,185,129,0.12)' :
                    score.riskRating === 'Medium'   ? 'rgba(217,119,6,0.12)'  :
                    score.riskRating === 'High'     ? 'rgba(239,68,68,0.12)'  :
                                                      'rgba(220,38,38,0.20)',
                }}
              >
                <Text
                  className="text-xs font-bold"
                  style={{
                    color:
                      score.riskRating === 'Low'    ? '#10b981' :
                      score.riskRating === 'Medium' ? '#D97706' :
                      score.riskRating === 'High'   ? '#ef4444' : '#DC2626',
                  }}
                >
                  {score.riskRating} Risk
                </Text>
              </View>
            </View>
            {(Object.entries(score.riskAxes) as [string, number][]).map(([axis, rating]) => {
              const label = axis.replace(/([A-Z])/g, ' $1').trim();
              const color = rating <= 2 ? '#10b981' : rating <= 3 ? '#D97706' : '#ef4444';
              return (
                <View key={axis} className="flex-row items-center justify-between mb-2">
                  <Text className="text-slate-400 text-xs capitalize flex-1">{label}</Text>
                  <View className="flex-row gap-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <View
                        key={i}
                        style={{
                          width: 12, height: 12, borderRadius: 3,
                          backgroundColor: i <= rating ? color : '#1E293B',
                        }}
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </Card>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
