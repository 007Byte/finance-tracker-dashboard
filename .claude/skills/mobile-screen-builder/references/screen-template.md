# WealthUp Mobile Screen Template

## Full Annotated Template

```typescript
// ─── 1. React + React Native imports ───
import { View, Text, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useState, useEffect, useCallback } from 'react';

// ─── 2. Expo imports ───
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';

// ─── 3. Animation imports (only include if screen has animations) ───
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  FadeIn,
  FadeOut,
  Layout,
} from 'react-native-reanimated';
import { MotiView } from 'moti';

// ─── 4. Chart imports (only include if screen has charts) ───
import {
  VictoryChart,
  VictoryLine,
  VictoryAxis,
  VictoryTheme,
} from 'victory-native';

// ─── 5. Icon imports ───
import { TrendingUp, ChevronRight, AlertCircle } from 'lucide-react-native';

// ─── 6. Shared package imports — ALWAYS from @wealthup/shared ───
import { useWealthScore } from '@wealthup/shared/hooks';
import type { WealthTier, ScoreBreakdown } from '@wealthup/shared/types';
import { getWealthTier } from '@wealthup/shared/utils/wealthScore';
import { formatCurrency } from '@wealthup/shared/utils/formatting';

// ─── 7. Local mobile components ───
import { Card } from '~/components/ui/Card';
import { ScreenWrapper } from '~/components/ui/ScreenWrapper';
import { LoadingSkeleton } from '~/components/ui/LoadingSkeleton';
import { ErrorState } from '~/components/ui/ErrorState';
import { EmptyState } from '~/components/ui/EmptyState';

// ─── Component ───
export default function ScoreScreen() {
  // ── State ──
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  // ── Shared hooks (business logic from shared package) ──
  const { score, breakdown, loading, error, refetch } = useWealthScore();

  // ── Derived values ──
  const tier = score ? getWealthTier(score.total) : null;

  // ── Pull to refresh ──
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // ── Event handlers ──
  const handleBreakdownPress = () => {
    Haptics.selectionAsync();
    router.push('/score/breakdown');
  };

  // ── Loading state ──
  if (loading) {
    return (
      <ScreenWrapper>
        <LoadingSkeleton lines={6} />
      </ScreenWrapper>
    );
  }

  // ── Error state ──
  if (error) {
    return (
      <ScreenWrapper>
        <ErrorState
          message="Unable to load your Wealth Score"
          onRetry={refetch}
        />
      </ScreenWrapper>
    );
  }

  // ── Empty state ──
  if (!score) {
    return (
      <ScreenWrapper>
        <EmptyState
          icon={TrendingUp}
          title="No Score Yet"
          description="Connect an account or add income pillars to calculate your Wealth Score."
          actionLabel="Get Started"
          onAction={() => router.push('/score/pillars')}
        />
      </ScreenWrapper>
    );
  }

  // ── Main render ──
  return (
    <ScreenWrapper>
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="px-4 pt-4 pb-2">
          <Text className="text-2xl font-bold text-slate-900 dark:text-white">
            Wealth Score
          </Text>
          <Text className="text-sm text-slate-400 dark:text-slate-500 mt-1">
            Updated just now
          </Text>
        </View>

        {/* Score Card */}
        <Animated.View entering={FadeIn.duration(300)} className="px-4 mb-6">
          <Card className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
            <Text className="text-6xl font-bold text-emerald-600 text-center">
              {score.total}
            </Text>
            <Text className="text-base text-slate-500 text-center mt-2">
              {tier?.name} Tier
            </Text>
          </Card>
        </Animated.View>

        {/* Drill-down row */}
        <Pressable
          onPress={handleBreakdownPress}
          className="mx-4 mb-4 bg-white dark:bg-slate-800 rounded-xl p-4 flex-row items-center justify-between shadow-sm active:opacity-70"
        >
          <View className="flex-row items-center">
            <TrendingUp size={20} className="text-emerald-600 mr-3" />
            <Text className="text-base font-medium text-slate-900 dark:text-white">
              Score Breakdown
            </Text>
          </View>
          <ChevronRight size={20} className="text-slate-400" />
        </Pressable>

        {/* Bottom spacing for tab bar */}
        <View className="h-24" />
      </ScrollView>
    </ScreenWrapper>
  );
}
```

## ScreenWrapper Component Pattern

Every screen wraps in `ScreenWrapper` for consistent safe area handling:

```typescript
// ~/components/ui/ScreenWrapper.tsx
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ScreenWrapperProps {
  children: React.ReactNode;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}

export function ScreenWrapper({ children, edges = ['top'] }: ScreenWrapperProps) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-slate-50 dark:bg-slate-900">
      {children}
    </SafeAreaView>
  );
}
```

## Card Component Pattern

```typescript
// ~/components/ui/Card.tsx
import { View, type ViewProps } from 'react-native';
import { cn } from '~/utils/cn';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <View
      className={cn('bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm', className)}
      {...props}
    >
      {children}
    </View>
  );
}
```

## Common Mobile Patterns

### Bottom Sheet Modal
```typescript
// Use @gorhom/bottom-sheet for modals
import BottomSheet from '@gorhom/bottom-sheet';

const snapPoints = useMemo(() => ['50%', '90%'], []);
```

### FlatList for Long Lists (replaces VirtualList)
```typescript
<FlatList
  data={transactions}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <TransactionRow transaction={item} />}
  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
  ListEmptyComponent={<EmptyState title="No transactions" />}
  showsVerticalScrollIndicator={false}
  contentContainerStyle={{ paddingBottom: 100 }}
/>
```

### Victory Native Chart
```typescript
const chartTheme = {
  ...VictoryTheme.material,
  axis: {
    style: {
      tickLabels: { fill: '#94A3B8', fontSize: 10 },
      grid: { stroke: '#E2E8F0', strokeDasharray: '4,4' },
    },
  },
};

<VictoryChart theme={chartTheme} height={220} padding={{ top: 20, bottom: 40, left: 50, right: 20 }}>
  <VictoryLine
    data={scoreHistory}
    x="date"
    y="score"
    style={{ data: { stroke: '#059669', strokeWidth: 2 } }}
  />
  <VictoryAxis dependentAxis />
  <VictoryAxis />
</VictoryChart>
```
