/**
 * apps/mobile/app/wealth.tsx
 *
 * Phase M-2: Wealth Management screen.
 * Ports the web WealthManagement component to React Native.
 *
 * Features:
 *   - Portfolio summary header (total value, gain/loss)
 *   - Market movers horizontal scroll
 *   - Holdings list (FlatList) with asset category filter
 *   - Pull-to-refresh
 */
import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  TrendingUp,
  TrendingDown,
  Briefcase,
} from 'lucide-react-native';
import { Card } from '../src/components/ui/Card';

// ─── Types + Data ─────────────────────────────────────────────────────────────

interface Holding {
  symbol: string;
  name: string;
  category: string;
  shares?: number;
  value: number;
  cost_basis: number;
  gain_loss: number;
  gain_loss_pct: number;
}

interface MarketMover {
  symbol: string;
  name: string;
  change: number;
  price: number;
  isPositive: boolean;
}

const marketMovers: MarketMover[] = [
  { symbol: 'TSLA', name: 'Tesla',     change: -3.43, price: 185.20, isPositive: false },
  { symbol: 'AMZN', name: 'Amazon',    change:  3.20, price: 145.12, isPositive: true  },
  { symbol: 'AAPL', name: 'Apple',     change:  1.15, price: 178.45, isPositive: true  },
  { symbol: 'MSFT', name: 'Microsoft', change:  0.59, price: 390.11, isPositive: true  },
  { symbol: 'NVDA', name: 'NVIDIA',    change: -1.24, price: 850.20, isPositive: false },
  { symbol: 'GOOGL', name: 'Alphabet', change:  2.15, price: 140.85, isPositive: true  },
  { symbol: 'META', name: 'Meta',      change:  4.32, price: 325.50, isPositive: true  },
];

const holdings: Holding[] = [
  { symbol: 'AAPL', name: 'Apple Inc.',              category: 'Stock',    shares: 50,  value:  8922.50, cost_basis:  7500.00, gain_loss:  1422.50, gain_loss_pct: 18.97  },
  { symbol: 'MSFT', name: 'Microsoft Corp.',         category: 'Stock',    shares: 25,  value:  9752.75, cost_basis:  8250.00, gain_loss:  1502.75, gain_loss_pct: 18.22  },
  { symbol: 'AMZN', name: 'Amazon.com Inc.',         category: 'Stock',    shares: 40,  value:  5804.80, cost_basis:  4800.00, gain_loss:  1004.80, gain_loss_pct: 20.93  },
  { symbol: 'TSLA', name: 'Tesla Inc.',              category: 'Stock',    shares: 20,  value:  3704.00, cost_basis:  4500.00, gain_loss:  -796.00, gain_loss_pct: -17.69 },
  { symbol: 'VOO',  name: 'Vanguard S&P 500 ETF',   category: 'ETF',      shares: 100, value: 42850.00, cost_basis: 38500.00, gain_loss:  4350.00, gain_loss_pct: 11.30  },
  { symbol: 'VTI',  name: 'Vanguard Total Stock',   category: 'ETF',      shares: 80,  value: 28560.00, cost_basis: 25000.00, gain_loss:  3560.00, gain_loss_pct: 14.24  },
  { symbol: 'AGG',  name: 'iShares Core Bond ETF',  category: 'Bond ETF', shares: 200, value: 22400.00, cost_basis: 22000.00, gain_loss:   400.00, gain_loss_pct:  1.82  },
  { symbol: 'BND',  name: 'Vanguard Total Bond',    category: 'Bond',                  value: 15250.00, cost_basis: 15000.00, gain_loss:   250.00, gain_loss_pct:  1.67  },
  { symbol: 'BTC',  name: 'Bitcoin',                category: 'Crypto',                value: 28500.00, cost_basis: 22000.00, gain_loss:  6500.00, gain_loss_pct: 29.55  },
  { symbol: 'ETH',  name: 'Ethereum',               category: 'Crypto',                value: 18750.00, cost_basis: 15000.00, gain_loss:  3750.00, gain_loss_pct: 25.00  },
];

const CATEGORIES = ['All', 'Stock', 'ETF', 'Bond ETF', 'Bond', 'Crypto'];

// ─── Market mover chip ────────────────────────────────────────────────────────

function MoverChip({ mover }: { mover: MarketMover }) {
  return (
    <View
      className="mr-3 px-3 py-2.5 rounded-2xl"
      style={{ backgroundColor: mover.isPositive ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', minWidth: 90 }}
    >
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-white text-sm font-bold">{mover.symbol}</Text>
        {mover.isPositive
          ? <TrendingUp size={13} color="#10b981" />
          : <TrendingDown size={13} color="#ef4444" />}
      </View>
      <Text className="text-slate-400 text-xs mb-1">${mover.price.toFixed(2)}</Text>
      <Text className="text-xs font-semibold" style={{ color: mover.isPositive ? '#10b981' : '#ef4444' }}>
        {mover.isPositive ? '+' : ''}{mover.change.toFixed(2)}%
      </Text>
    </View>
  );
}

// ─── Holding row ──────────────────────────────────────────────────────────────

function HoldingRow({ item }: { item: Holding }) {
  const isPositive = item.gain_loss >= 0;

  return (
    <View className="flex-row items-center py-3.5 border-b border-slate-800/60">
      {/* Symbol badge */}
      <View className="w-11 h-11 bg-slate-800 rounded-xl items-center justify-center mr-3 flex-shrink-0">
        <Text className="text-white text-xs font-bold" numberOfLines={1}>
          {item.symbol.slice(0, 4)}
        </Text>
      </View>

      {/* Name + category */}
      <View className="flex-1 mr-2">
        <Text className="text-white text-sm font-medium" numberOfLines={1}>{item.name}</Text>
        <View className="flex-row items-center gap-2 mt-0.5">
          <View className="bg-slate-800 px-1.5 py-0.5 rounded">
            <Text className="text-slate-500 text-xs">{item.category}</Text>
          </View>
          {item.shares && (
            <Text className="text-slate-600 text-xs">{item.shares} shares</Text>
          )}
        </View>
      </View>

      {/* Value + gain */}
      <View className="items-end">
        <Text className="text-white text-sm font-semibold">
          ${item.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </Text>
        <View
          className="flex-row items-center gap-0.5 mt-0.5"
          style={{ backgroundColor: isPositive ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}
        >
          {isPositive
            ? <TrendingUp size={10} color="#10b981" />
            : <TrendingDown size={10} color="#ef4444" />}
          <Text className="text-xs font-semibold ml-0.5" style={{ color: isPositive ? '#10b981' : '#ef4444' }}>
            {isPositive ? '+' : ''}{item.gain_loss_pct.toFixed(2)}%
          </Text>
        </View>
      </View>
    </View>
  );
}

// ─── Wealth screen ────────────────────────────────────────────────────────────

export default function WealthScreen() {
  const router   = useRouter();
  const [category,   setCategory]   = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  const filtered = useMemo(() =>
    category === 'All' ? holdings : holdings.filter(h => h.category === category),
    [category]
  );

  const summary = useMemo(() => {
    const totalValue    = holdings.reduce((s, h) => s + h.value,      0);
    const totalCost     = holdings.reduce((s, h) => s + h.cost_basis, 0);
    const totalGainLoss = totalValue - totalCost;
    const gainLossPct   = (totalGainLoss / totalCost) * 100;
    return { totalValue, totalGainLoss, gainLossPct };
  }, []);

  const renderItem = useCallback(({ item }: ListRenderItemInfo<Holding>) => <HoldingRow item={item} />, []);
  const keyExtractor = useCallback((item: Holding) => item.symbol, []);

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      {/* Fixed header section */}
      <View className="px-5 pt-3 pb-2">
        {/* Nav header */}
        <View className="flex-row items-center gap-3 mb-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-9 h-9 bg-slate-800 rounded-xl items-center justify-center"
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <ChevronLeft size={20} color="#94a3b8" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold">Wealth Management</Text>
        </View>

        {/* Portfolio summary */}
        <Card variant="elevated" className="mb-4">
          <View className="flex-row items-center gap-3 mb-3">
            <View className="w-10 h-10 bg-blue-500/10 rounded-full items-center justify-center">
              <Briefcase size={18} color="#3b82f6" />
            </View>
            <View>
              <Text className="text-slate-400 text-xs">Total Portfolio Value</Text>
              <Text className="text-white text-2xl font-bold">
                ${summary.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-1.5">
            {summary.totalGainLoss >= 0
              ? <TrendingUp size={14} color="#10b981" />
              : <TrendingDown size={14} color="#ef4444" />}
            <Text
              className="text-sm font-semibold"
              style={{ color: summary.totalGainLoss >= 0 ? '#10b981' : '#ef4444' }}
            >
              {summary.totalGainLoss >= 0 ? '+' : ''}
              ${Math.abs(summary.totalGainLoss).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
            <Text className="text-slate-500 text-sm">
              ({summary.gainLossPct >= 0 ? '+' : ''}{summary.gainLossPct.toFixed(2)}%) all time
            </Text>
          </View>
        </Card>
      </View>

      {/* Market movers */}
      <View className="mb-2">
        <Text className="text-white text-sm font-semibold px-5 mb-2">Market Movers</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {marketMovers.map(m => <MoverChip key={m.symbol} mover={m} />)}
        </ScrollView>
      </View>

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 10 }}
      >
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            onPress={() => setCategory(cat)}
            className="mr-2 px-3 py-1.5 rounded-full"
            style={{ backgroundColor: category === cat ? '#059669' : '#1E293B' }}
            accessibilityLabel={`Filter by ${cat}`}
            accessibilityRole="button"
            accessibilityState={{ selected: category === cat }}
          >
            <Text className="text-xs font-medium" style={{ color: category === cat ? '#fff' : '#94a3b8' }}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Holdings list */}
      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        ListHeaderComponent={
          <View className="flex-row items-center justify-between pb-2 border-b border-slate-800 mb-1">
            <Text className="text-slate-500 text-xs uppercase tracking-wider">Holding</Text>
            <Text className="text-slate-500 text-xs uppercase tracking-wider">Value / Gain</Text>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center py-16">
            <Text className="text-3xl mb-3">📊</Text>
            <Text className="text-slate-400 text-sm">No holdings in this category</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
