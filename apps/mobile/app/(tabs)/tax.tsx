/**
 * apps/mobile/app/(tabs)/tax.tsx
 *
 * Phase M-3: Tax & Crypto tab.
 * Two-view screen: Tax Vehicles / Crypto Wallets
 *
 * Features:
 *   - Toggle between Tax and Crypto views
 *   - Tax: vehicle cards with utilization bars, type badges
 *   - Crypto: wallet cards with chain, balance, and yield info
 *   - Pull-to-refresh on both views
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
import {
  ShieldCheck,
  TrendingUp,
  Wallet,
  AlertCircle,
  CheckCircle2,
  Link,
} from 'lucide-react-native';

import {
  useTaxVehicles,
  useCryptoWallets,
} from '@wealthup/shared';
import { Card } from '../../src/components/ui/Card';

// ─── Types ────────────────────────────────────────────────────────────────────

type TabView = 'tax' | 'crypto';

// ─── Tax vehicle card ─────────────────────────────────────────────────────────

const TAX_TYPE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  '401k':    { bg: 'rgba(59,130,246,0.12)',  text: '#3b82f6',  label: '401(k)' },
  'roth_ira':{ bg: 'rgba(16,185,129,0.12)',  text: '#10b981',  label: 'Roth IRA' },
  'trad_ira':{ bg: 'rgba(217,119,6,0.12)',   text: '#D97706',  label: 'Trad IRA' },
  'hsa':     { bg: 'rgba(236,72,153,0.12)',  text: '#ec4899',  label: 'HSA' },
  '529':     { bg: 'rgba(139,92,246,0.12)',  text: '#8b5cf6',  label: '529' },
  'sep_ira': { bg: 'rgba(6,182,212,0.12)',   text: '#06b6d4',  label: 'SEP IRA' },
  'simple_ira':{ bg:'rgba(99,102,241,0.12)', text: '#6366f1',  label: 'SIMPLE IRA' },
};

interface TaxVehicle {
  id: string;
  type: string;
  institution: string;
  annual_contribution_limit: number;
  ytd_contribution: number;
  balance: number;
  year: number;
}

function TaxVehicleCard({ vehicle }: { vehicle: TaxVehicle }) {
  const typeInfo = TAX_TYPE_COLORS[vehicle.type] ?? { bg: 'rgba(148,163,184,0.12)', text: '#94a3b8', label: vehicle.type.toUpperCase() };
  const utilPct  = vehicle.annual_contribution_limit > 0
    ? (vehicle.ytd_contribution / vehicle.annual_contribution_limit) * 100
    : 0;
  const remaining = vehicle.annual_contribution_limit - vehicle.ytd_contribution;
  const isMaxed   = utilPct >= 100;

  return (
    <Card variant="elevated" className="mb-3">
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <View className="px-2 py-0.5 rounded-md" style={{ backgroundColor: typeInfo.bg }}>
              <Text className="text-xs font-bold" style={{ color: typeInfo.text }}>{typeInfo.label}</Text>
            </View>
            {isMaxed && (
              <View className="px-2 py-0.5 bg-emerald-500/10 rounded-md">
                <Text className="text-emerald-400 text-xs font-medium">Maxed Out 🎯</Text>
              </View>
            )}
          </View>
          <Text className="text-white text-sm font-semibold">{vehicle.institution}</Text>
          <Text className="text-slate-500 text-xs mt-0.5">{vehicle.year} Tax Year</Text>
        </View>
        <View className="items-end">
          <Text className="text-white text-base font-bold">
            ${vehicle.balance.toLocaleString()}
          </Text>
          <Text className="text-slate-500 text-xs">Balance</Text>
        </View>
      </View>

      {/* Utilization bar */}
      <View className="mb-1">
        <View className="flex-row items-center justify-between mb-1">
          <Text className="text-slate-400 text-xs">
            ${vehicle.ytd_contribution.toLocaleString()} contributed
          </Text>
          <Text className="text-slate-400 text-xs">
            Limit: ${vehicle.annual_contribution_limit.toLocaleString()}
          </Text>
        </View>
        <View className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <View
            style={{
              width: `${Math.min(utilPct, 100)}%`,
              height: '100%',
              backgroundColor: isMaxed ? '#10b981' : utilPct > 80 ? '#D97706' : typeInfo.text,
              borderRadius: 9999,
            }}
          />
        </View>
      </View>

      <View className="flex-row items-center justify-between mt-2">
        <Text className="text-slate-500 text-xs">{utilPct.toFixed(0)}% utilized</Text>
        {remaining > 0 && (
          <View className="flex-row items-center gap-1">
            <AlertCircle size={11} color="#D97706" />
            <Text className="text-amber-500 text-xs">${remaining.toLocaleString()} remaining</Text>
          </View>
        )}
        {isMaxed && (
          <View className="flex-row items-center gap-1">
            <CheckCircle2 size={11} color="#10b981" />
            <Text className="text-emerald-400 text-xs">Fully funded</Text>
          </View>
        )}
      </View>
    </Card>
  );
}

// ─── Crypto wallet card ───────────────────────────────────────────────────────

const CHAIN_COLORS: Record<string, string> = {
  bitcoin:   '#f59e0b',
  ethereum:  '#8b5cf6',
  solana:    '#10b981',
  polygon:   '#7C3AED',
  avalanche: '#ef4444',
  bnb:       '#D97706',
  other:     '#64748b',
};

interface CryptoWallet {
  id: string;
  chain: string;
  nickname: string;
  wallet_address: string;
  balance_native: number;
  balance_usd: number;
}

function CryptoWalletCard({ wallet }: { wallet: CryptoWallet }) {
  const color  = CHAIN_COLORS[wallet.chain] ?? '#94a3b8';
  const addrShort = wallet.wallet_address.length > 10
    ? `${wallet.wallet_address.slice(0, 6)}…${wallet.wallet_address.slice(-4)}`
    : wallet.wallet_address;

  return (
    <Card variant="elevated" className="mb-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-row items-center gap-3 flex-1">
          <View className="w-10 h-10 rounded-xl items-center justify-center" style={{ backgroundColor: `${color}20` }}>
            <Wallet size={18} color={color} />
          </View>
          <View className="flex-1">
            <Text className="text-white text-sm font-semibold">{wallet.nickname}</Text>
            <View className="flex-row items-center gap-1.5 mt-0.5">
              <View className="px-1.5 py-0.5 rounded" style={{ backgroundColor: `${color}20` }}>
                <Text className="text-xs font-medium capitalize" style={{ color }}>{wallet.chain}</Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Link size={10} color="#64748b" />
                <Text className="text-slate-600 text-xs">{addrShort}</Text>
              </View>
            </View>
          </View>
        </View>
        <View className="items-end">
          <Text className="text-white text-base font-bold">
            ${wallet.balance_usd.toLocaleString()}
          </Text>
          <Text className="text-slate-500 text-xs">
            {wallet.balance_native.toFixed(4)} {wallet.chain.slice(0, 3).toUpperCase()}
          </Text>
        </View>
      </View>
    </Card>
  );
}

// ─── Tax & Crypto screen ──────────────────────────────────────────────────────

const PROFILE_ID = 'demo-profile-admin';

export default function TaxScreen() {
  const [activeTab,  setActiveTab]  = useState<TabView>('tax');
  const [refreshing, setRefreshing] = useState(false);

  const { vehicles }             = useTaxVehicles(PROFILE_ID);
  const { wallets }              = useCryptoWallets(PROFILE_ID);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  // Summary stats
  const taxStats = useMemo(() => {
    const totalContributed = vehicles.reduce((s: number, v: TaxVehicle) => s + v.ytd_contribution, 0);
    const totalLimit       = vehicles.reduce((s: number, v: TaxVehicle) => s + v.annual_contribution_limit, 0);
    const totalBalance     = vehicles.reduce((s: number, v: TaxVehicle) => s + v.balance, 0);
    const utilPct          = totalLimit > 0 ? (totalContributed / totalLimit) * 100 : 0;
    const maxedCount       = vehicles.filter((v: TaxVehicle) => v.ytd_contribution >= v.annual_contribution_limit).length;
    return { totalContributed, totalLimit, totalBalance, utilPct, maxedCount };
  }, [vehicles]);

  const cryptoStats = useMemo(() => {
    const totalUsd = wallets.reduce((s: number, w: CryptoWallet) => s + w.balance_usd, 0);
    return { totalUsd, walletCount: wallets.length };
  }, [wallets]);

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      {/* Header */}
      <View className="px-5 pt-5 pb-3">
        <Text className="text-white text-2xl font-bold tracking-tight">Tax & Crypto</Text>
        <Text className="text-slate-400 text-sm mt-0.5">Tax strategy and digital assets</Text>
      </View>

      {/* Tab toggle */}
      <View className="mx-5 mb-4">
        <View className="flex-row bg-slate-800 p-1 rounded-2xl">
          <TouchableOpacity
            className="flex-1 py-2.5 rounded-xl items-center"
            style={{ backgroundColor: activeTab === 'tax' ? '#059669' : 'transparent' }}
            onPress={() => setActiveTab('tax')}
            accessibilityLabel="Tax Vehicles tab"
          >
            <View className="flex-row items-center gap-2">
              <ShieldCheck size={15} color={activeTab === 'tax' ? '#fff' : '#64748b'} />
              <Text className="text-sm font-semibold" style={{ color: activeTab === 'tax' ? '#fff' : '#64748b' }}>
                Tax Vehicles
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 py-2.5 rounded-xl items-center"
            style={{ backgroundColor: activeTab === 'crypto' ? '#7C3AED' : 'transparent' }}
            onPress={() => setActiveTab('crypto')}
            accessibilityLabel="Crypto Wallets tab"
          >
            <View className="flex-row items-center gap-2">
              <Wallet size={15} color={activeTab === 'crypto' ? '#fff' : '#64748b'} />
              <Text className="text-sm font-semibold" style={{ color: activeTab === 'crypto' ? '#fff' : '#64748b' }}>
                Crypto
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'tax' ? (
          <>
            {/* Tax summary */}
            <Card variant="elevated" className="mb-4">
              <View className="flex-row items-center gap-3 mb-3">
                <View className="w-10 h-10 bg-emerald-500/10 rounded-full items-center justify-center">
                  <ShieldCheck size={18} color="#10b981" />
                </View>
                <View>
                  <Text className="text-slate-400 text-xs">Total Tax-Advantaged Balances</Text>
                  <Text className="text-white text-2xl font-bold">${taxStats.totalBalance.toLocaleString()}</Text>
                </View>
              </View>
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-slate-400 text-xs">
                  ${taxStats.totalContributed.toLocaleString()} / ${taxStats.totalLimit.toLocaleString()} contributed
                </Text>
                <Text className="text-white text-xs font-semibold">{taxStats.utilPct.toFixed(0)}% utilized</Text>
              </View>
              <View className="h-2 bg-slate-700 rounded-full overflow-hidden mb-2">
                <View
                  style={{
                    width: `${Math.min(taxStats.utilPct, 100)}%`,
                    height: '100%',
                    backgroundColor: taxStats.utilPct >= 90 ? '#10b981' : '#D97706',
                    borderRadius: 9999,
                  }}
                />
              </View>
              {taxStats.maxedCount > 0 && (
                <View className="flex-row items-center gap-1.5">
                  <CheckCircle2 size={13} color="#10b981" />
                  <Text className="text-emerald-400 text-xs">{taxStats.maxedCount} vehicle{taxStats.maxedCount > 1 ? 's' : ''} maxed out this year</Text>
                </View>
              )}
            </Card>

            {/* Vehicle list */}
            {(vehicles as TaxVehicle[]).map((v) => <TaxVehicleCard key={v.id} vehicle={v} />)}

            {vehicles.length === 0 && (
              <View className="items-center py-16">
                <Text className="text-3xl mb-3">🛡️</Text>
                <Text className="text-slate-400 text-sm">No tax vehicles added yet</Text>
                <Text className="text-slate-600 text-xs mt-1 text-center">Add a 401(k), IRA, or HSA to track your tax-advantaged savings</Text>
              </View>
            )}
          </>
        ) : (
          <>
            {/* Crypto summary */}
            <Card variant="elevated" className="mb-4">
              <View className="flex-row items-center gap-3 mb-2">
                <View className="w-10 h-10 rounded-full items-center justify-center" style={{ backgroundColor: 'rgba(124,58,237,0.12)' }}>
                  <Wallet size={18} color="#7C3AED" />
                </View>
                <View>
                  <Text className="text-slate-400 text-xs">Total Crypto Value</Text>
                  <Text className="text-white text-2xl font-bold">${cryptoStats.totalUsd.toLocaleString()}</Text>
                </View>
              </View>
              <Text className="text-slate-500 text-xs">{cryptoStats.walletCount} wallet{cryptoStats.walletCount !== 1 ? 's' : ''} connected · Read-only addresses only</Text>
            </Card>

            {/* Wallet list */}
            {(wallets as CryptoWallet[]).map((w) => <CryptoWalletCard key={w.id} wallet={w} />)}

            {wallets.length === 0 && (
              <View className="items-center py-16">
                <Text className="text-3xl mb-3">🔗</Text>
                <Text className="text-slate-400 text-sm">No wallets connected</Text>
                <Text className="text-slate-600 text-xs mt-1 text-center">Add a public wallet address to track your crypto portfolio</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
