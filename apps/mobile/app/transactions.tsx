/**
 * apps/mobile/app/transactions.tsx
 *
 * Phase M-2: Full Transactions screen.
 * Accessed by navigating from the Dashboard "View All" link.
 *
 * Features:
 *   - FlatList of transactions with pull-to-refresh
 *   - Search bar (client-side filter)
 *   - Category filter chips (horizontal scroll)
 *   - Income / Expense toggle
 *   - Empty state when no results
 */
import { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowUpRight,
  ArrowDownRight,
  Search,
  X,
  ChevronLeft,
} from 'lucide-react-native';

// ─── Types ────────────────────────────────────────────────────────────────────

type TxType = 'expense' | 'income';

interface Transaction {
  id: number;
  description: string;
  date: string;
  category: string;
  amountUSD: number;
  type: TxType;
  status: 'Completed' | 'Pending';
}

// ─── Dataset (subset of Transactions.tsx web) ─────────────────────────────────

const allTransactions: Transaction[] = [
  { id: 1,   description: 'VA Monthly Pay',               date: '2026-01-01', category: 'Income',         amountUSD:  9200.00, type: 'income',  status: 'Completed' },
  { id: 2,   description: 'VA Monthly Pay',               date: '2025-12-01', category: 'Income',         amountUSD:  8463.30, type: 'income',  status: 'Completed' },
  { id: 3,   description: 'Monthly Rent — Positano 314',  date: '2026-01-05', category: 'Housing',        amountUSD: -1200.00, type: 'expense', status: 'Completed' },
  { id: 4,   description: 'Monthly Rent — Positano 314',  date: '2025-12-05', category: 'Housing',        amountUSD: -1200.00, type: 'expense', status: 'Completed' },
  { id: 5,   description: 'Groceries — S&R',              date: '2026-01-08', category: 'Groceries',      amountUSD:  -187.60, type: 'expense', status: 'Completed' },
  { id: 6,   description: 'Landers Superstore',           date: '2026-01-09', category: 'Groceries',      amountUSD:  -210.30, type: 'expense', status: 'Completed' },
  { id: 7,   description: 'Weekly Market',                date: '2026-01-11', category: 'Groceries',      amountUSD:   -42.10, type: 'expense', status: 'Completed' },
  { id: 8,   description: 'Grab — Airport to BGC',        date: '2026-01-12', category: 'Transportation', amountUSD:   -18.50, type: 'expense', status: 'Completed' },
  { id: 9,   description: 'Jollibee — Lunch',             date: '2026-01-14', category: 'Dining Out',     amountUSD:   -12.60, type: 'expense', status: 'Completed' },
  { id: 10,  description: 'Dining — Local Restaurant',    date: '2026-01-15', category: 'Dining Out',     amountUSD:   -38.40, type: 'expense', status: 'Completed' },
  { id: 11,  description: 'Haircut — Salon',              date: '2026-01-16', category: 'Personal Care',  amountUSD:   -15.00, type: 'expense', status: 'Completed' },
  { id: 12,  description: 'Weekend Trip — Airbnb',        date: '2026-01-17', category: 'Vacation',       amountUSD:  -185.00, type: 'expense', status: 'Completed' },
  { id: 13,  description: 'Medical Checkup',              date: '2026-01-10', category: 'Health',         amountUSD:   -65.00, type: 'expense', status: 'Completed' },
  { id: 14,  description: 'Pharmacy — Mercury Drug',      date: '2026-01-18', category: 'Health',         amountUSD:   -22.30, type: 'expense', status: 'Completed' },
  { id: 15,  description: 'Xfinity (US)',                 date: '2026-01-01', category: 'Utilities',      amountUSD:   -89.99, type: 'expense', status: 'Completed' },
  { id: 16,  description: 'Monthly Electricity Bill',     date: '2026-01-20', category: 'Utilities',      amountUSD:   -95.40, type: 'expense', status: 'Completed' },
  { id: 17,  description: 'Spotify Premium',              date: '2026-01-01', category: 'Subscriptions',  amountUSD:    -6.99, type: 'expense', status: 'Completed' },
  { id: 18,  description: 'Netflix',                      date: '2026-01-01', category: 'Subscriptions',  amountUSD:   -15.99, type: 'expense', status: 'Completed' },
  { id: 19,  description: 'VA Monthly Pay',               date: '2025-11-01', category: 'Income',         amountUSD:  8154.50, type: 'income',  status: 'Completed' },
  { id: 20,  description: 'VA Monthly Pay',               date: '2025-10-01', category: 'Income',         amountUSD:  8154.50, type: 'income',  status: 'Completed' },
  { id: 21,  description: 'Monthly Rent — Oct',           date: '2025-10-05', category: 'Housing',        amountUSD: -1200.00, type: 'expense', status: 'Completed' },
  { id: 22,  description: 'Groceries — Oct',              date: '2025-10-10', category: 'Groceries',      amountUSD:  -150.40, type: 'expense', status: 'Completed' },
  { id: 23,  description: 'Gas / Fuel',                   date: '2025-10-15', category: 'Transportation', amountUSD:   -75.00, type: 'expense', status: 'Completed' },
  { id: 24,  description: 'Health Insurance',             date: '2025-10-01', category: 'Health',         amountUSD:   -85.00, type: 'expense', status: 'Completed' },
  { id: 25,  description: 'Dining — October',             date: '2025-10-20', category: 'Dining Out',     amountUSD:   -58.50, type: 'expense', status: 'Completed' },
];

const ALL_CATEGORIES = ['All', 'Income', 'Housing', 'Groceries', 'Transportation', 'Dining Out', 'Health', 'Utilities', 'Subscriptions', 'Personal Care', 'Vacation'];

// ─── Transaction row ──────────────────────────────────────────────────────────

function TxRow({ item }: { item: Transaction }) {
  const isIncome = item.type === 'income';
  const formattedDate = item.date.slice(5).replace('-', '/'); // "01/01" from "2026-01-01"
  const year = item.date.slice(0, 4);

  return (
    <View className="flex-row items-center py-3.5 border-b border-slate-800/60">
      <View
        className="w-10 h-10 rounded-xl items-center justify-center mr-3 flex-shrink-0"
        style={{ backgroundColor: isIncome ? 'rgba(16,185,129,0.12)' : 'rgba(148,163,184,0.10)' }}
      >
        {isIncome
          ? <ArrowUpRight size={18} color="#10b981" />
          : <ArrowDownRight size={18} color="#94a3b8" />}
      </View>

      <View className="flex-1 mr-2">
        <Text className="text-white text-sm font-medium" numberOfLines={1}>{item.description}</Text>
        <View className="flex-row items-center gap-2 mt-0.5">
          <View className="bg-slate-800 px-2 py-0.5 rounded-md">
            <Text className="text-slate-400 text-xs">{item.category}</Text>
          </View>
          <Text className="text-slate-600 text-xs">{formattedDate} {year}</Text>
        </View>
      </View>

      <View className="items-end">
        <Text
          className="text-sm font-bold"
          style={{ color: isIncome ? '#10b981' : '#f1f5f9' }}
        >
          {isIncome ? '+' : ''}
          {item.amountUSD.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
        </Text>
        <View
          className="mt-0.5 px-2 py-0.5 rounded-full"
          style={{ backgroundColor: item.status === 'Completed' ? 'rgba(16,185,129,0.08)' : 'rgba(217,119,6,0.08)' }}
        >
          <Text className="text-xs" style={{ color: item.status === 'Completed' ? '#10b981' : '#D97706' }}>
            {item.status}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ─── Transactions screen ──────────────────────────────────────────────────────

type FilterType = 'all' | 'income' | 'expense';

export default function TransactionsScreen() {
  const router = useRouter();

  const [search,       setSearch]      = useState('');
  const [category,     setCategory]    = useState('All');
  const [filter,       setFilter]      = useState<FilterType>('all');
  const [refreshing,   setRefreshing]  = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  const filtered = useMemo(() => {
    return allTransactions.filter(tx => {
      const matchesSearch   = !search || tx.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'All' || tx.category === category;
      const matchesFilter   = filter === 'all' || tx.type === filter;
      return matchesSearch && matchesCategory && matchesFilter;
    });
  }, [search, category, filter]);

  const totalIncome   = useMemo(() => filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amountUSD, 0),  [filtered]);
  const totalExpenses = useMemo(() => filtered.filter(t => t.type === 'expense').reduce((s, t) => s + Math.abs(t.amountUSD), 0), [filtered]);

  const renderItem = useCallback(({ item }: ListRenderItemInfo<Transaction>) => <TxRow item={item} />, []);
  const keyExtractor = useCallback((item: Transaction) => String(item.id), []);

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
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
          <Text className="text-white text-xl font-bold">Transactions</Text>
        </View>

        {/* Summary row */}
        <View className="flex-row gap-3 mb-4">
          <View className="flex-1 bg-emerald-500/10 rounded-2xl px-4 py-3">
            <Text className="text-emerald-400 text-xs mb-1">Income</Text>
            <Text className="text-emerald-400 text-lg font-bold">
              +{totalIncome.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
            </Text>
          </View>
          <View className="flex-1 bg-red-500/10 rounded-2xl px-4 py-3">
            <Text className="text-red-400 text-xs mb-1">Expenses</Text>
            <Text className="text-red-400 text-lg font-bold">
              -{totalExpenses.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
            </Text>
          </View>
        </View>

        {/* Search */}
        <View className="flex-row items-center bg-slate-800 rounded-2xl px-4 h-11 mb-3">
          <Search size={16} color="#64748b" />
          <TextInput
            className="flex-1 ml-3 text-white text-sm"
            placeholder="Search transactions…"
            placeholderTextColor="#64748b"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} accessibilityLabel="Clear search" accessibilityRole="button">
              <X size={16} color="#64748b" />
            </TouchableOpacity>
          )}
        </View>

        {/* Type filter */}
        <View className="flex-row gap-2 mb-3">
          {(['all', 'income', 'expense'] as FilterType[]).map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              className="px-4 py-1.5 rounded-full"
              style={{ backgroundColor: filter === f ? '#059669' : '#1E293B' }}
              accessibilityLabel={`Filter by ${f}`}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === f }}
            >
              <Text className="text-sm font-medium capitalize" style={{ color: filter === f ? '#fff' : '#94a3b8' }}>
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}
      >
        {ALL_CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            onPress={() => setCategory(cat)}
            className="mr-2 px-3 py-1.5 rounded-full"
            style={{ backgroundColor: category === cat ? '#0F4C35' : '#1E293B', borderWidth: 1, borderColor: category === cat ? '#059669' : 'transparent' }}
            accessibilityLabel={`Filter by ${cat}`}
            accessibilityRole="button"
            accessibilityState={{ selected: category === cat }}
          >
            <Text className="text-xs font-medium" style={{ color: category === cat ? '#10b981' : '#94a3b8' }}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* List */}
      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Text className="text-4xl mb-4">🔍</Text>
            <Text className="text-slate-400 text-base font-medium">No transactions found</Text>
            <Text className="text-slate-600 text-sm mt-2 text-center">
              Try adjusting your search or filters
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
