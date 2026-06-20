/**
 * apps/mobile/app/(tabs)/index.tsx
 *
 * Phase M-2: Dashboard screen.
 * Ports the web Dashboard component to React Native.
 *
 * Key differences vs web:
 *   - ScrollView + FlatList instead of div/table
 *   - victory-native AreaChart/BarChart instead of recharts
 *   - TouchableOpacity + Pressable instead of <button>
 *   - No DOM-specific APIs (no Blob, no URL.createObjectURL)
 *   - Pull-to-refresh via RefreshControl
 *   - SafeAreaView wraps the root
 */
import { useState, useCallback } from 'react';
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
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  CreditCard,
  TrendingUp,
  Activity,
  Download,
  Plus,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  List,
  PieChart,
  Target,
  Briefcase,
  MessageCircle,
} from 'lucide-react-native';

import { useAuth } from '@wealthup/shared';
import { Card }  from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { useIsTablet } from '../../src/hooks/useIsTablet';

// ─── Data (mirrors Dashboard.tsx web) ─────────────────────────────────────────

const cashFlowData = [
  { name: 'Aug',  income: 10495.93, expenses: 398.21  },
  { name: 'Sep',  income: 0,        expenses: 3514.41 },
  { name: 'Oct',  income: 8154.50,  expenses: 7349.91 },
  { name: 'Nov',  income: 8154.50,  expenses: 5943.72 },
  { name: 'Dec',  income: 8463.30,  expenses: 5172.80 },
  { name: 'Jan',  income: 9200.00,  expenses: 5128.30 },
];

const categoryData = [
  { name: 'Housing',        value: 8420, color: '#3b82f6' },
  { name: 'Dining Out',     value: 5830, color: '#f59e0b' },
  { name: 'Groceries',      value: 4990, color: '#10b981' },
  { name: 'Transportation', value: 3760, color: '#8b5cf6' },
  { name: 'Utilities',      value: 3420, color: '#06b6d4' },
  { name: 'Health',         value: 2310, color: '#ec4899' },
  { name: 'Vacation',       value: 2140, color: '#ef4444' },
  { name: 'Subscriptions',  value:  890, color: '#a3e635' },
  { name: 'Electronics',    value:  780, color: '#fb923c' },
  { name: 'Personal Care',  value:  650, color: '#6366f1' },
];

const recentTransactions = [
  { id: 1,  name: 'VA Monthly Pay',              category: 'Income',          amount:  9200.00, date: 'Jan 1 2026',  status: 'Completed' },
  { id: 2,  name: 'Monthly Rent — Positano 314', category: 'Housing',         amount: -1200.00, date: 'Jan 5 2026',  status: 'Completed' },
  { id: 3,  name: 'Groceries — S&R',             category: 'Groceries',       amount:  -187.60, date: 'Jan 8 2026',  status: 'Completed' },
  { id: 4,  name: 'Grab — Airport to BGC',       category: 'Transportation',  amount:   -18.50, date: 'Jan 12 2026', status: 'Completed' },
  { id: 5,  name: 'Dining — Local Restaurant',   category: 'Dining Out',      amount:   -38.40, date: 'Jan 15 2026', status: 'Completed' },
  { id: 6,  name: 'Spotify Premium',             category: 'Subscriptions',   amount:    -6.99, date: 'Jan 1 2026',  status: 'Completed' },
  { id: 7,  name: 'Medical Checkup',             category: 'Health',          amount:   -65.00, date: 'Jan 10 2026', status: 'Completed' },
  { id: 8,  name: 'Xfinity (US)',                category: 'Utilities',       amount:   -89.99, date: 'Jan 1 2026',  status: 'Completed' },
];

// ─── Stat card ─────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  change: string;
  positive: boolean;
  iconBg: string;
  iconColor: string;
  icon: React.ReactNode;
}

function StatCard({ label, value, change, positive, iconBg, iconColor, icon }: StatCardProps) {
  return (
    <Card variant="elevated" className="mr-4" style={{ width: 160, minHeight: 110 }}>
      <View className="flex-row items-center justify-between mb-3">
        <View className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: iconBg }}>
          {icon}
        </View>
        <View
          className="flex-row items-center px-2 py-0.5 rounded-full"
          style={{ backgroundColor: positive ? '#ECFDF5' : '#FEF2F2' }}
        >
          {positive
            ? <ArrowUpRight size={10} color="#059669" />
            : <ArrowDownRight size={10} color="#DC2626" />}
          <Text className="text-xs font-semibold ml-0.5" style={{ color: positive ? '#059669' : '#DC2626' }}>
            {change}
          </Text>
        </View>
      </View>
      <Text className="text-slate-400 text-xs mb-1" numberOfLines={1}>{label}</Text>
      <Text className="text-white text-xl font-bold" numberOfLines={1}>{value}</Text>
    </Card>
  );
}

// ─── Mini bar chart (native, no victory needed for simple bars) ────────────────

function MiniBarChart({ data: barData }: { data: typeof cashFlowData }) {
  const maxVal = Math.max(...barData.flatMap(d => [d.income, d.expenses]));
  return (
    <View className="flex-row items-end justify-between" style={{ height: 100 }}>
      {barData.map((d) => {
        const incomeH = maxVal > 0 ? (d.income / maxVal) * 88 : 0;
        const expH    = maxVal > 0 ? (d.expenses / maxVal) * 88 : 0;
        return (
          <View key={d.name} className="items-center flex-1 mx-0.5">
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
              <View style={{ width: 8, height: Math.max(incomeH, 2), backgroundColor: '#10b981', borderRadius: 2 }} />
              <View style={{ width: 8, height: Math.max(expH, 2), backgroundColor: '#ef4444', borderRadius: 2 }} />
            </View>
            <Text className="text-slate-500 text-xs mt-1">{d.name}</Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Category bar ─────────────────────────────────────────────────────────────

function CategoryBar({ name, value, color, maxValue }: { name: string; value: number; color: string; maxValue: number }) {
  const pct = maxValue > 0 ? (value / maxValue) * 100 : 0;
  return (
    <View className="mb-3">
      <View className="flex-row items-center justify-between mb-1">
        <View className="flex-row items-center gap-2">
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
          <Text className="text-slate-300 text-sm">{name}</Text>
        </View>
        <Text className="text-white text-sm font-semibold">${value.toLocaleString()}</Text>
      </View>
      <View className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: 9999 }} />
      </View>
    </View>
  );
}

// ─── Transaction row ──────────────────────────────────────────────────────────

interface TxItem { id: number; name: string; category: string; amount: number; date: string; status: string; }

function TransactionRow({ item }: { item: TxItem }) {
  const isIncome = item.amount > 0;
  return (
    <View className="flex-row items-center py-3 border-b border-slate-800">
      {/* Icon */}
      <View
        className="w-10 h-10 rounded-xl items-center justify-center mr-3"
        style={{ backgroundColor: isIncome ? 'rgba(16,185,129,0.1)' : 'rgba(148,163,184,0.1)' }}
      >
        {isIncome
          ? <ArrowUpRight size={18} color="#10b981" />
          : <ArrowDownRight size={18} color="#94a3b8" />}
      </View>

      {/* Name + category */}
      <View className="flex-1 mr-2">
        <Text className="text-white text-sm font-medium" numberOfLines={1}>{item.name}</Text>
        <Text className="text-slate-500 text-xs mt-0.5">{item.date}</Text>
      </View>

      {/* Badge + amount */}
      <View className="items-end">
        <Text
          className="text-sm font-bold"
          style={{ color: isIncome ? '#10b981' : '#f1f5f9' }}
        >
          {isIncome ? '+' : ''}
          {item.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
        </Text>
        <View
          className="mt-1 px-2 py-0.5 rounded-full"
          style={{ backgroundColor: item.status === 'Completed' ? 'rgba(16,185,129,0.1)' : 'rgba(217,119,6,0.1)' }}
        >
          <Text
            className="text-xs"
            style={{ color: item.status === 'Completed' ? '#10b981' : '#D97706' }}
          >
            {item.status}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ─── Dashboard screen ─────────────────────────────────────────────────────────

// ─── Quick-access nav row ─────────────────────────────────────────────────────

interface QuickNavItem { label: string; icon: React.ReactNode; route: string; color: string; }

function QuickNavRow({ items, marginHorizontal = 20 }: { items: QuickNavItem[]; marginHorizontal?: number }) {
  const router = useRouter();
  return (
    <View style={{ flexDirection: 'row', gap: 12, marginHorizontal, marginTop: 20 }}>
      {items.map(item => (
        <TouchableOpacity
          key={item.route}
          onPress={() => router.push(item.route as never)}
          className="flex-1 items-center py-3 rounded-2xl"
          style={{ backgroundColor: item.color }}
          accessibilityLabel={`Navigate to ${item.label}`}
        >
          {item.icon}
          <Text className="text-white text-xs font-medium mt-1.5">{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Dashboard screen ─────────────────────────────────────────────────────────

export default function DashboardScreen() {
  const { user, isDemoMode } = useAuth();
  const router = useRouter();

  const { contentPadding } = useIsTablet();

  const [showAllCategories, setShowAllCategories] = useState(false);
  const [refreshing,        setRefreshing]        = useState(false);

  const displayedCategories   = showAllCategories ? categoryData       : categoryData.slice(0, 5);
  const displayedTransactions = recentTransactions.slice(0, 5);
  const maxCategoryValue      = Math.max(...categoryData.map(c => c.value));

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulated refresh delay — Phase M-2+ will replace with real API call
    await new Promise(r => setTimeout(r, 800));
    setRefreshing(false);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <View className="pt-5 pb-4 flex-row items-center justify-between" style={{ paddingHorizontal: contentPadding }}>
          <View>
            <Text className="text-white text-2xl font-bold tracking-tight">Overview</Text>
            <Text className="text-slate-400 text-sm mt-0.5">
              {user ? `Welcome, ${user.display_name}` : 'Loading…'}
            </Text>
          </View>
          <View className="flex-row gap-3 items-center">
            {isDemoMode && <Badge label="Demo" variant="amber" size="xs" />}
            <TouchableOpacity
              className="w-9 h-9 bg-slate-800 rounded-xl items-center justify-center"
              accessibilityLabel="Export transactions"
              accessibilityRole="button"
            >
              <Download size={16} color="#94a3b8" />
            </TouchableOpacity>
            <TouchableOpacity
              className="w-9 h-9 bg-emerald-600 rounded-xl items-center justify-center"
              accessibilityLabel="Add transaction"
              accessibilityRole="button"
            >
              <Plus size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Stat cards (horizontal scroll) ──────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: contentPadding, paddingVertical: 4 }}
        >
          <StatCard
            label="2025 Net Savings"
            value="$13,646"
            change="+12.5%"
            positive
            iconBg="#ECFDF5"
            iconColor="#059669"
            icon={<DollarSign size={18} color="#059669" />}
          />
          <StatCard
            label="Avg Monthly Income"
            value="$8,259"
            change="+8.2%"
            positive
            iconBg="#EFF6FF"
            iconColor="#2563EB"
            icon={<TrendingUp size={18} color="#2563EB" />}
          />
          <StatCard
            label="Avg Monthly Expenses"
            value="$2,958"
            change="-2.4%"
            positive={false}
            iconBg="#FEF2F2"
            iconColor="#DC2626"
            icon={<CreditCard size={18} color="#DC2626" />}
          />
          <StatCard
            label="2025 Savings Rate"
            value="27.8%"
            change="+4.1%"
            positive
            iconBg="#F5F3FF"
            iconColor="#7C3AED"
            icon={<Activity size={18} color="#7C3AED" />}
          />
          <StatCard
            label="2025 Total Revenue"
            value="$49,138"
            change="+2.1%"
            positive
            iconBg="#FFFBEB"
            iconColor="#D97706"
            icon={<DollarSign size={18} color="#D97706" />}
          />
        </ScrollView>

        {/* ── Quick navigation ─────────────────────────────────────────────── */}
        <QuickNavRow marginHorizontal={contentPadding} items={[
          { label: 'Transactions', route: '/transactions', color: 'rgba(59,130,246,0.18)',  icon: <List      size={20} color="#3b82f6" /> },
          { label: 'Budgets',      route: '/budgets',      color: 'rgba(16,185,129,0.18)', icon: <PieChart   size={20} color="#10b981" /> },
          { label: 'Goals',        route: '/goals',        color: 'rgba(245,158,11,0.18)', icon: <Target     size={20} color="#f59e0b" /> },
          { label: 'Wealth',       route: '/wealth',       color: 'rgba(139,92,246,0.18)', icon: <Briefcase  size={20} color="#8b5cf6" /> },
          { label: 'AI Coach',     route: '/coach',        color: 'rgba(5,150,105,0.18)',  icon: <MessageCircle size={20} color="#059669" /> },
        ]} />

        {/* ── Cash Flow chart ──────────────────────────────────────────────── */}
        <View style={{ marginHorizontal: contentPadding, marginTop: 20 }}>
          <Card variant="elevated">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-base font-bold">Cash Flow</Text>
              <View className="flex-row gap-3">
                <View className="flex-row items-center gap-1">
                  <View className="w-2 h-2 rounded-full bg-emerald-500" />
                  <Text className="text-slate-400 text-xs">Income</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <View className="w-2 h-2 rounded-full bg-red-500" />
                  <Text className="text-slate-400 text-xs">Expenses</Text>
                </View>
              </View>
            </View>
            <MiniBarChart data={cashFlowData} />
          </Card>
        </View>

        {/* ── Spending by Category ─────────────────────────────────────────── */}
        <View style={{ marginHorizontal: contentPadding, marginTop: 16 }}>
          <Card variant="elevated">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-base font-bold">Spending by Category</Text>
              <TouchableOpacity onPress={() => setShowAllCategories(v => !v)}>
                <View className="flex-row items-center gap-1">
                  <Text className="text-emerald-500 text-sm font-medium">
                    {showAllCategories ? 'Less' : 'All'}
                  </Text>
                  {showAllCategories
                    ? <ChevronUp size={14} color="#10b981" />
                    : <ChevronDown size={14} color="#10b981" />}
                </View>
              </TouchableOpacity>
            </View>
            {displayedCategories.map(c => (
              <CategoryBar
                key={c.name}
                name={c.name}
                value={c.value}
                color={c.color}
                maxValue={maxCategoryValue}
              />
            ))}
          </Card>
        </View>

        {/* ── Recent Transactions ──────────────────────────────────────────── */}
        <View style={{ marginHorizontal: contentPadding, marginTop: 16 }}>
          <Card variant="elevated">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-white text-base font-bold">Recent Transactions</Text>
              <TouchableOpacity onPress={() => router.push('/transactions' as never)}>
                <View className="flex-row items-center gap-1">
                  <Text className="text-emerald-500 text-sm font-medium">View All</Text>
                  <ChevronRight size={14} color="#10b981" />
                </View>
              </TouchableOpacity>
            </View>

            {displayedTransactions.map(tx => (
              <TransactionRow key={tx.id} item={tx} />
            ))}

            {displayedTransactions.length === 0 && (
              <View className="py-8 items-center">
                <Text className="text-slate-500 text-sm">No transactions yet</Text>
              </View>
            )}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
