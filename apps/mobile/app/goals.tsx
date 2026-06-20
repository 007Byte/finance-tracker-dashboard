/**
 * apps/mobile/app/goals.tsx
 *
 * Phase M-2: Goals tracking screen.
 * Ports the web Goals component to React Native.
 *
 * Features:
 *   - Summary header (overall progress, stats)
 *   - Goal cards with circular/linear progress
 *   - Status chips: On Track / Behind / Completed
 *   - Pull-to-refresh
 */
import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  Shield,
  Home,
  Plane,
  Car,
  Target,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react-native';
import { Card } from '../src/components/ui/Card';
import { Badge } from '../src/components/ui/Badge';

// ─── Types + Data ─────────────────────────────────────────────────────────────

type GoalStatus = 'On Track' | 'Behind' | 'Completed';
type GoalColor  = 'emerald' | 'blue' | 'amber' | 'purple';

interface Goal {
  id: number;
  name: string;
  iconName: 'shield' | 'home' | 'plane' | 'car' | 'target';
  category: string;
  target: number;
  current: number;
  date: string;
  status: GoalStatus;
  color: GoalColor;
  monthlyContribution: number;
}

const goalsData: Goal[] = [
  {
    id: 1,
    name: 'Emergency Fund',
    iconName: 'shield',
    category: 'Safety',
    target: 20000,
    current: 15500,
    date: '2024-12-31',
    status: 'On Track',
    color: 'emerald',
    monthlyContribution: 500,
  },
  {
    id: 2,
    name: 'House Down Payment',
    iconName: 'home',
    category: 'Housing',
    target: 80000,
    current: 32000,
    date: '2026-06-01',
    status: 'Behind',
    color: 'blue',
    monthlyContribution: 1200,
  },
  {
    id: 3,
    name: 'Japan Vacation',
    iconName: 'plane',
    category: 'Travel',
    target: 8000,
    current: 2400,
    date: '2025-04-01',
    status: 'On Track',
    color: 'amber',
    monthlyContribution: 400,
  },
  {
    id: 4,
    name: 'New Car',
    iconName: 'car',
    category: 'Vehicle',
    target: 35000,
    current: 35000,
    date: '2023-11-15',
    status: 'Completed',
    color: 'purple',
    monthlyContribution: 0,
  },
];

// ─── Color map ────────────────────────────────────────────────────────────────

const COLOR_MAP: Record<GoalColor, { bar: string; badge: string; light: string; text: string }> = {
  emerald: { bar: '#059669', badge: '#10b981', light: 'rgba(16,185,129,0.10)', text: '#10b981' },
  blue:    { bar: '#2563EB', badge: '#3b82f6', light: 'rgba(59,130,246,0.10)', text: '#3b82f6' },
  amber:   { bar: '#D97706', badge: '#f59e0b', light: 'rgba(245,158,11,0.10)', text: '#f59e0b' },
  purple:  { bar: '#7C3AED', badge: '#8b5cf6', light: 'rgba(139,92,246,0.10)', text: '#8b5cf6' },
};

// ─── Icon helper ──────────────────────────────────────────────────────────────

function GoalIcon({ name, size, color }: { name: Goal['iconName']; size: number; color: string }) {
  switch (name) {
    case 'shield': return <Shield size={size} color={color} />;
    case 'home':   return <Home   size={size} color={color} />;
    case 'plane':  return <Plane  size={size} color={color} />;
    case 'car':    return <Car    size={size} color={color} />;
    default:       return <Target size={size} color={color} />;
  }
}

// ─── Status chip ──────────────────────────────────────────────────────────────

function StatusChip({ status }: { status: GoalStatus }) {
  if (status === 'Completed') {
    return (
      <View className="flex-row items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-full">
        <CheckCircle2 size={11} color="#10b981" />
        <Text className="text-emerald-400 text-xs font-medium">Completed</Text>
      </View>
    );
  }
  if (status === 'Behind') {
    return (
      <View className="flex-row items-center gap-1 bg-red-500/10 px-2 py-0.5 rounded-full">
        <AlertCircle size={11} color="#ef4444" />
        <Text className="text-red-400 text-xs font-medium">Behind</Text>
      </View>
    );
  }
  return (
    <View className="flex-row items-center gap-1 bg-blue-500/10 px-2 py-0.5 rounded-full">
      <Clock size={11} color="#3b82f6" />
      <Text className="text-blue-400 text-xs font-medium">On Track</Text>
    </View>
  );
}

// ─── Goal card ────────────────────────────────────────────────────────────────

function GoalCard({ goal }: { goal: Goal }) {
  const colors = COLOR_MAP[goal.color];
  const pct    = Math.min((goal.current / goal.target) * 100, 100);
  const remaining = goal.target - goal.current;

  return (
    <Card variant="elevated" className="mb-4">
      {/* Top row */}
      <View className="flex-row items-start justify-between mb-4">
        <View className="flex-row items-center gap-3 flex-1">
          <View className="w-11 h-11 rounded-2xl items-center justify-center" style={{ backgroundColor: colors.light }}>
            <GoalIcon name={goal.iconName} size={20} color={colors.text} />
          </View>
          <View className="flex-1">
            <Text className="text-white text-base font-semibold" numberOfLines={1}>{goal.name}</Text>
            <Text className="text-slate-500 text-xs mt-0.5">{goal.category}</Text>
          </View>
        </View>
        <StatusChip status={goal.status} />
      </View>

      {/* Amounts */}
      <View className="flex-row items-end justify-between mb-2">
        <View>
          <Text className="text-slate-500 text-xs mb-0.5">Saved</Text>
          <Text className="text-white text-lg font-bold">
            ${goal.current.toLocaleString()}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-slate-500 text-xs mb-0.5">Target</Text>
          <Text className="text-slate-400 text-base font-semibold">
            ${goal.target.toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View className="h-2 bg-slate-700 rounded-full overflow-hidden mb-2">
        <View
          style={{
            width: `${pct}%`,
            height: '100%',
            backgroundColor: goal.status === 'Behind' ? '#ef4444' : colors.bar,
            borderRadius: 9999,
          }}
        />
      </View>

      {/* Footer */}
      <View className="flex-row items-center justify-between mt-1">
        <Text className="text-slate-500 text-xs">{pct.toFixed(0)}% complete</Text>
        <View className="flex-row items-center gap-3">
          {goal.status !== 'Completed' && remaining > 0 && (
            <Text className="text-slate-500 text-xs">${remaining.toLocaleString()} to go</Text>
          )}
          {goal.monthlyContribution > 0 && (
            <View className="flex-row items-center gap-1">
              <TrendingUp size={11} color="#64748b" />
              <Text className="text-slate-500 text-xs">+${goal.monthlyContribution}/mo</Text>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}

// ─── Goals screen ─────────────────────────────────────────────────────────────

export default function GoalsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  const stats = useMemo(() => {
    const totalTarget  = goalsData.reduce((s, g) => s + g.target,  0);
    const totalSaved   = goalsData.reduce((s, g) => s + g.current, 0);
    const completed    = goalsData.filter(g => g.status === 'Completed').length;
    const onTrack      = goalsData.filter(g => g.status === 'On Track').length;
    const behind       = goalsData.filter(g => g.status === 'Behind').length;
    const overallPct   = (totalSaved / totalTarget) * 100;
    return { totalTarget, totalSaved, completed, onTrack, behind, overallPct };
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="px-5 pt-3 pb-4">
          <View className="flex-row items-center gap-3 mb-4">
            <TouchableOpacity
              onPress={() => router.back()}
              className="w-9 h-9 bg-slate-800 rounded-xl items-center justify-center"
              accessibilityLabel="Go back"
              accessibilityRole="button"
            >
              <ChevronLeft size={20} color="#94a3b8" />
            </TouchableOpacity>
            <Text className="text-white text-xl font-bold">Goals</Text>
          </View>

          {/* Summary */}
          <Card variant="elevated" className="mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <View>
                <Text className="text-slate-400 text-xs mb-0.5">Overall Progress</Text>
                <Text className="text-white text-2xl font-bold">{stats.overallPct.toFixed(0)}%</Text>
                <Text className="text-slate-500 text-xs mt-0.5">
                  ${stats.totalSaved.toLocaleString()} of ${stats.totalTarget.toLocaleString()}
                </Text>
              </View>
              <View className="items-end gap-1">
                <View className="flex-row items-center gap-1">
                  <CheckCircle2 size={13} color="#10b981" />
                  <Text className="text-slate-400 text-xs">{stats.completed} completed</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Clock size={13} color="#3b82f6" />
                  <Text className="text-slate-400 text-xs">{stats.onTrack} on track</Text>
                </View>
                {stats.behind > 0 && (
                  <View className="flex-row items-center gap-1">
                    <AlertCircle size={13} color="#ef4444" />
                    <Text className="text-slate-400 text-xs">{stats.behind} behind</Text>
                  </View>
                )}
              </View>
            </View>
            <View className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <View
                style={{
                  width: `${stats.overallPct}%`,
                  height: '100%',
                  backgroundColor: '#059669',
                  borderRadius: 9999,
                }}
              />
            </View>
          </Card>
        </View>

        {/* Goal cards */}
        <View className="px-5">
          {goalsData.map(goal => (
            <GoalCard key={goal.id} goal={goal} />
          ))}

          {/* Empty state */}
          {goalsData.length === 0 && (
            <View className="items-center py-20">
              <Text className="text-4xl mb-4">🎯</Text>
              <Text className="text-slate-400 text-base font-medium">No goals yet</Text>
              <Text className="text-slate-600 text-sm mt-2 text-center">
                Add your first financial goal to start tracking your progress
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
