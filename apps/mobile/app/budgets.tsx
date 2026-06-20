/**
 * apps/mobile/app/budgets.tsx
 *
 * Phase M-2: Budget tracking screen.
 * Ports the web Budgets component to React Native.
 *
 * Features:
 *   - Summary header (total budgeted vs spent, % used)
 *   - Grouped budget categories with per-item progress bars
 *   - Over-budget items highlighted in red
 *   - Pull-to-refresh
 *   - FlatList for performance
 */
import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react-native';
import { Card } from '../src/components/ui/Card';

// ─── Data ─────────────────────────────────────────────────────────────────────

interface BudgetItem {
  id: number;
  name: string;
  budgeted: number;
  spent: number;
  period: 'Monthly' | 'Annual';
}

interface BudgetGroup {
  group: string;
  color: string;
  items: BudgetItem[];
}

const budgetData: BudgetGroup[] = [
  {
    group: 'Housing',
    color: '#3b82f6',
    items: [
      { id: 1,  name: 'Rent/Mortgage',   budgeted: 1200, spent: 1200, period: 'Monthly' },
      { id: 2,  name: 'Property Tax',    budgeted:  150, spent:    0, period: 'Annual'  },
      { id: 3,  name: 'Home Maintenance',budgeted:  200, spent:   85, period: 'Monthly' },
    ],
  },
  {
    group: 'Utilities & Bills',
    color: '#06b6d4',
    items: [
      { id: 4,  name: 'Electricity',     budgeted:  95, spent:  95, period: 'Monthly' },
      { id: 5,  name: 'Internet',        budgeted:  28, spent:  28, period: 'Monthly' },
      { id: 6,  name: 'Water & Sewage',  budgeted:  50, spent:  65, period: 'Monthly' },
      { id: 7,  name: 'Phone Bill',      budgeted:  40, spent:  40, period: 'Monthly' },
    ],
  },
  {
    group: 'Food & Dining',
    color: '#10b981',
    items: [
      { id: 8,  name: 'Groceries',       budgeted: 500, spent: 420, period: 'Monthly' },
      { id: 9,  name: 'Dining Out',      budgeted: 200, spent: 240, period: 'Monthly' },
      { id: 10, name: 'Coffee & Snacks', budgeted:  75, spent:  62, period: 'Monthly' },
    ],
  },
  {
    group: 'Transportation',
    color: '#f59e0b',
    items: [
      { id: 11, name: 'Grab/Taxi',       budgeted: 100, spent:  78, period: 'Monthly' },
      { id: 12, name: 'Gas/Fuel',        budgeted: 150, spent: 130, period: 'Monthly' },
      { id: 13, name: 'Car Maintenance', budgeted: 100, spent:  42, period: 'Monthly' },
      { id: 14, name: 'Car Insurance',   budgeted:  85, spent:  85, period: 'Monthly' },
    ],
  },
  {
    group: 'Health & Wellness',
    color: '#ec4899',
    items: [
      { id: 15, name: 'Health Insurance',         budgeted:  85, spent:  85, period: 'Monthly' },
      { id: 16, name: 'Medical/Dental',           budgeted: 150, spent: 120, period: 'Monthly' },
      { id: 17, name: 'Pharmacy & Supplements',   budgeted:  50, spent:  45, period: 'Monthly' },
      { id: 18, name: 'Fitness Membership',       budgeted:  45, spent:  45, period: 'Monthly' },
    ],
  },
  {
    group: 'Entertainment & Personal',
    color: '#8b5cf6',
    items: [
      { id: 19, name: 'Streaming Services', budgeted:  25, spent:  25, period: 'Monthly' },
      { id: 20, name: 'Movies & Hobbies',   budgeted: 100, spent:  65, period: 'Monthly' },
      { id: 21, name: 'Personal Care',      budgeted:  60, spent:  55, period: 'Monthly' },
      { id: 22, name: 'Shopping',           budgeted: 150, spent: 180, period: 'Monthly' },
    ],
  },
  {
    group: 'Savings & Investments',
    color: '#06d6a0',
    items: [
      { id: 23, name: 'Emergency Fund',     budgeted: 300, spent: 300, period: 'Monthly' },
      { id: 24, name: 'Retirement Fund',    budgeted: 400, spent: 400, period: 'Monthly' },
      { id: 25, name: 'Investment Account', budgeted: 200, spent: 200, period: 'Monthly' },
    ],
  },
];

// ─── Budget item row ──────────────────────────────────────────────────────────

function BudgetItemRow({ item, color }: { item: BudgetItem; color: string }) {
  const pct       = item.budgeted > 0 ? Math.min((item.spent / item.budgeted) * 100, 100) : 0;
  const isOver    = item.spent > item.budgeted;
  const remaining = item.budgeted - item.spent;

  return (
    <View className="mb-3">
      <View className="flex-row items-center justify-between mb-1">
        <View className="flex-row items-center gap-2 flex-1">
          {isOver
            ? <AlertCircle size={13} color="#ef4444" />
            : <CheckCircle2 size={13} color="#10b981" />}
          <Text className="text-slate-300 text-sm flex-1" numberOfLines={1}>{item.name}</Text>
          <View className="bg-slate-800 px-1.5 py-0.5 rounded ml-2">
            <Text className="text-slate-500 text-xs">{item.period}</Text>
          </View>
        </View>
      </View>
      <View className="flex-row items-center justify-between mb-1.5">
        <Text className="text-slate-500 text-xs">${item.spent.toLocaleString()} spent</Text>
        <Text className="text-slate-500 text-xs">of ${item.budgeted.toLocaleString()}</Text>
      </View>
      <View className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <View
          style={{
            width: `${pct}%`,
            height: '100%',
            backgroundColor: isOver ? '#ef4444' : color,
            borderRadius: 9999,
          }}
        />
      </View>
      {isOver && (
        <Text className="text-red-400 text-xs mt-1">
          ${Math.abs(remaining).toLocaleString()} over budget
        </Text>
      )}
    </View>
  );
}

// ─── Budget group ─────────────────────────────────────────────────────────────

function BudgetGroupCard({ group }: { group: BudgetGroup }) {
  const [expanded, setExpanded] = useState(true);

  const totalBudgeted = group.items.reduce((s, i) => s + i.budgeted, 0);
  const totalSpent    = group.items.reduce((s, i) => s + i.spent,    0);
  const pct           = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;
  const hasOverBudget = group.items.some(i => i.spent > i.budgeted);

  return (
    <Card variant="elevated" className="mb-3">
      <TouchableOpacity
        className="flex-row items-center justify-between"
        onPress={() => setExpanded(v => !v)}
        accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${group.group}`}
      >
        <View className="flex-row items-center gap-3 flex-1">
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: group.color }} />
          <Text className="text-white text-sm font-semibold">{group.group}</Text>
          {hasOverBudget && (
            <View className="bg-red-500/10 px-1.5 py-0.5 rounded">
              <Text className="text-red-400 text-xs">Over</Text>
            </View>
          )}
        </View>
        <View className="flex-row items-center gap-3">
          <Text className="text-slate-400 text-xs">${totalSpent} / ${totalBudgeted}</Text>
          {expanded
            ? <ChevronUp size={16} color="#64748b" />
            : <ChevronDown size={16} color="#64748b" />}
        </View>
      </TouchableOpacity>

      {/* Group progress bar */}
      <View className="h-1 bg-slate-700 rounded-full overflow-hidden mt-3">
        <View
          style={{
            width: `${Math.min(pct, 100)}%`,
            height: '100%',
            backgroundColor: hasOverBudget ? '#ef4444' : group.color,
            borderRadius: 9999,
          }}
        />
      </View>

      {expanded && (
        <View className="mt-4">
          {group.items.map(item => (
            <BudgetItemRow key={item.id} item={item} color={group.color} />
          ))}
        </View>
      )}
    </Card>
  );
}

// ─── Budgets screen ───────────────────────────────────────────────────────────

export default function BudgetsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  const totals = useMemo(() => {
    const allItems = budgetData.flatMap(g => g.items);
    const budgeted = allItems.reduce((s, i) => s + i.budgeted, 0);
    const spent    = allItems.reduce((s, i) => s + i.spent,    0);
    const overCount = allItems.filter(i => i.spent > i.budgeted).length;
    return { budgeted, spent, overCount, pct: (spent / budgeted) * 100 };
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      {/* Header */}
      <View className="px-5 pt-3 pb-4">
        <View className="flex-row items-center gap-3 mb-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-9 h-9 bg-slate-800 rounded-xl items-center justify-center"
            accessibilityLabel="Go back"
          >
            <ChevronLeft size={20} color="#94a3b8" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold">Budgets</Text>
        </View>

        {/* Summary card */}
        <Card variant="elevated" className="mb-2">
          <View className="flex-row items-center justify-between mb-3">
            <View>
              <Text className="text-slate-400 text-xs mb-0.5">Monthly Budget Used</Text>
              <Text className="text-white text-2xl font-bold">{totals.pct.toFixed(0)}%</Text>
            </View>
            <View className="items-end">
              <Text className="text-slate-400 text-xs mb-0.5">
                ${totals.spent.toLocaleString()} of ${totals.budgeted.toLocaleString()}
              </Text>
              {totals.overCount > 0 && (
                <View className="flex-row items-center gap-1 mt-1">
                  <AlertCircle size={12} color="#ef4444" />
                  <Text className="text-red-400 text-xs">{totals.overCount} over budget</Text>
                </View>
              )}
            </View>
          </View>
          <View className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <View
              style={{
                width: `${Math.min(totals.pct, 100)}%`,
                height: '100%',
                backgroundColor: totals.pct > 100 ? '#ef4444' : totals.pct > 85 ? '#D97706' : '#059669',
                borderRadius: 9999,
              }}
            />
          </View>
        </Card>
      </View>

      <FlatList
        data={budgetData}
        keyExtractor={item => item.group}
        renderItem={({ item }) => <BudgetGroupCard group={item} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
