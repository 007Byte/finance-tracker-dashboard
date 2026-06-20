/**
 * src/components/avatar/WealthCoinsStore.tsx
 * WealthCoins balance display, earn-more guide, purchasable items,
 * seasonal bundles, and coin transaction history.
 */

import React, { useState } from 'react';
import { Star, Zap, ArrowRightLeft, ChevronDown, ChevronUp, TrendingUp, Flame, Target, Bitcoin } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { WARDROBE_ITEMS, type WardrobeItem } from '../../config/avatarTiers.js';
import { XP_EVENTS, calculateCoins } from '../../utils/xpEngine.js';

interface CoinTransaction {
  id: string;
  type: 'earned' | 'spent';
  amount: number;
  description: string;
  date: string;
}

interface WealthCoinsStoreProps {
  coins: number;
  onPurchase: (item: WardrobeItem) => void;
  className?: string;
}

// Demo transaction history
const MOCK_TRANSACTIONS: CoinTransaction[] = [
  { id: '1', type: 'earned', amount: 15, description: 'Daily challenge completed',    date: '2026-03-04' },
  { id: '2', type: 'earned', amount: 10, description: 'Added income pillar',           date: '2026-03-03' },
  { id: '3', type: 'spent',  amount: 75, description: 'Purchased Cool Shades',         date: '2026-03-02' },
  { id: '4', type: 'earned', amount: 5,  description: 'Daily check-in streak bonus',   date: '2026-03-02' },
  { id: '5', type: 'earned', amount: 50, description: 'Completed beneficiary audit',   date: '2026-03-01' },
  { id: '6', type: 'earned', amount: 15, description: 'Improved Wealth Score +3 pts',  date: '2026-02-28' },
  { id: '7', type: 'earned', amount: 5,  description: 'Daily check-in',                date: '2026-02-27' },
];

// How to earn coins guide
const EARN_GUIDE = [
  { label: 'Connect an account',    icon: ArrowRightLeft, coins: calculateCoins(XP_EVENTS.CONNECT_ACCOUNT) },
  { label: 'Add an income pillar',  icon: TrendingUp,     coins: calculateCoins(XP_EVENTS.ADD_INCOME_PILLAR) },
  { label: 'Hit a savings goal',    icon: Target,         coins: calculateCoins(XP_EVENTS.HIT_SAVINGS_GOAL) },
  { label: 'Daily check-in streak', icon: Flame,          coins: calculateCoins(XP_EVENTS.DAILY_CHECKIN) },
  { label: 'Complete tax action',   icon: Zap,            coins: calculateCoins(XP_EVENTS.COMPLETE_TAX_ACTION) },
  { label: 'Add crypto wallet',     icon: Bitcoin,        coins: calculateCoins(XP_EVENTS.ADD_CRYPTO_WALLET) },
];

// Purchasable items grouped by category
const PURCHASABLE = WARDROBE_ITEMS.filter((w) => w.coinsPrice !== null);

// Seasonal bundle (mock)
const SEASONAL = [
  { id: 'tax_season_bundle', name: 'Tax Season Bundle', emoji: '📊', price: 300, expires: 'April 15', description: '3 items: CPA Hat, Ledger Background, Gold Quill Effect' },
];

export function WealthCoinsStore({ coins, onPurchase, className }: WealthCoinsStoreProps) {
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className={cn('space-y-4', className)}>

      {/* Balance card */}
      <Card className="p-5 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mb-1">Your WealthCoins</p>
            <div className="flex items-baseline gap-2">
              <Star className="w-6 h-6 text-amber-500" />
              <span className="text-4xl font-black text-amber-700 dark:text-amber-300">
                {coins.toLocaleString()}
              </span>
            </div>
            <p className="text-[10px] text-amber-600/70 dark:text-amber-400/60 mt-1">
              Earned from financial progress · Never expire
            </p>
          </div>
          <div className="text-5xl opacity-20">💰</div>
        </div>
      </Card>

      {/* How to earn more */}
      <Card className="p-5">
        <h3 className="font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500" />
          Earn More Coins
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          1 WealthCoin is earned for every 10 XP. Complete these actions to earn coins:
        </p>
        <div className="grid grid-cols-2 gap-2">
          {EARN_GUIDE.map((g) => (
            <div key={g.label} className="flex items-center gap-2 p-2.5 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
              <g.icon className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-medium text-slate-700 dark:text-slate-300 truncate">{g.label}</p>
              </div>
              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 flex-shrink-0">
                +{g.coins}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Seasonal bundle */}
      <Card className="p-5 border-2 border-dashed border-amber-300 dark:border-amber-700">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm">⏰</span>
          <h3 className="font-bold text-amber-700 dark:text-amber-400">Limited Time Offer</h3>
          <span className="ml-auto text-[10px] text-amber-600 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full font-medium">
            Expires April 15
          </span>
        </div>
        {SEASONAL.map((s) => (
          <div key={s.id} className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
            <span className="text-3xl">{s.emoji}</span>
            <div className="flex-1">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{s.name}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">{s.description}</p>
            </div>
            <button
              disabled={coins < s.price}
              className={cn(
                'flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors',
                coins >= s.price
                  ? 'bg-amber-500 text-white hover:bg-amber-600'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-700'
              )}
            >
              {s.price} WC
            </button>
          </div>
        ))}
      </Card>

      {/* Items for sale */}
      <Card className="p-5">
        <h3 className="font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-500" />
          Marketplace
        </h3>
        <div className="space-y-2">
          {PURCHASABLE.map((item) => {
            const canAfford = coins >= (item.coinsPrice ?? 0);
            return (
              <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <span className="text-2xl">{item.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.name}</p>
                  <p className="text-[10px] text-slate-400 capitalize">{item.rarity} {item.category}</p>
                </div>
                <button
                  onClick={() => onPurchase(item)}
                  disabled={!canAfford}
                  className={cn(
                    'flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors',
                    canAfford
                      ? 'bg-amber-500 text-white hover:bg-amber-600'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-700'
                  )}
                >
                  <Star className="w-3 h-3" />
                  {item.coinsPrice}
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Transaction history */}
      <Card className="p-5">
        <button
          onClick={() => setShowHistory((v) => !v)}
          className="w-full flex items-center justify-between text-left"
        >
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-slate-400" />
            Coin History
          </h3>
          {showHistory
            ? <ChevronUp className="w-4 h-4 text-slate-400" />
            : <ChevronDown className="w-4 h-4 text-slate-400" />
          }
        </button>

        {showHistory && (
          <div className="mt-3 space-y-2">
            {MOCK_TRANSACTIONS.map((tx) => (
              <div key={tx.id} className="flex items-center gap-3 py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
                <div className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
                  tx.type === 'earned'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                    : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                )}>
                  {tx.type === 'earned' ? '+' : '−'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-700 dark:text-slate-300 truncate">{tx.description}</p>
                  <p className="text-[10px] text-slate-400">{tx.date}</p>
                </div>
                <span className={cn(
                  'text-xs font-bold flex-shrink-0',
                  tx.type === 'earned' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                )}>
                  {tx.type === 'earned' ? '+' : '−'}{tx.amount} WC
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
