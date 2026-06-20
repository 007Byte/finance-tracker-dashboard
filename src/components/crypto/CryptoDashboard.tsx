/**
 * src/components/crypto/CryptoDashboard.tsx
 * Crypto portfolio overview: total value, holdings table, wallet list, risk indicator.
 * Security: Never displays or requests private keys.
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, TrendingUp, TrendingDown, AlertTriangle, Shield, ExternalLink } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { useCryptoWallets } from '../../hooks/useCryptoWallets.js';
import { useCryptoYield } from '../../hooks/useCryptoYield.js';
import { usePillars } from '../../hooks/usePillars.js';
import { MOCK_CRYPTO_HOLDINGS } from '../../data/mockData.js';
import { AddWalletModal } from './AddWalletModal.js';
import { useProfile } from '../../context/ProfileContext.js';
import type { CryptoHolding } from '../../types/index.js';

const CHAIN_ICONS: Record<string, string> = {
  bitcoin: '₿', ethereum: 'Ξ', solana: '◎', polygon: 'MATIC', bnb: 'BNB', avalanche: 'AVAX', other: '🪙',
};

const CHAIN_COLORS: Record<string, string> = {
  bitcoin:  'text-amber-600  bg-amber-100  dark:bg-amber-900/30',
  ethereum: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30',
  solana:   'text-purple-600 bg-purple-100 dark:bg-purple-900/30',
  polygon:  'text-violet-600 bg-violet-100 dark:bg-violet-900/30',
  bnb:      'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30',
  avalanche:'text-red-600    bg-red-100    dark:bg-red-900/30',
  other:    'text-slate-600  bg-slate-100  dark:bg-slate-700',
};

function truncateAddress(addr: string): string {
  if (addr.length <= 16) return addr;
  return `${addr.slice(0, 8)}…${addr.slice(-6)}`;
}

interface HoldingRowProps { key?: React.Key | null; holding: CryptoHolding }
function HoldingRow({ holding }: HoldingRowProps) {
  const up = holding.change_24h_pct >= 0;
  return (
    <tr className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <span className={cn('w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold', CHAIN_COLORS[holding.chain])}>{CHAIN_ICONS[holding.chain]}</span>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{holding.coin}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{holding.symbol}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300 text-right">{holding.quantity.toLocaleString(undefined, { maximumFractionDigits: 4 })}</td>
      <td className="py-3 px-4 text-sm text-slate-700 dark:text-slate-300 text-right">${holding.current_price_usd.toLocaleString()}</td>
      <td className="py-3 px-4 text-sm font-semibold text-slate-900 dark:text-white text-right">${holding.total_value_usd.toLocaleString()}</td>
      <td className="py-3 px-4 text-right">
        <span className={cn('flex items-center justify-end gap-1 text-xs font-semibold', up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400')}>
          {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {up ? '+' : ''}{holding.change_24h_pct.toFixed(2)}%
        </span>
      </td>
    </tr>
  );
}

export function CryptoDashboard({ className }: { className?: string }) {
  const { activeProfile } = useProfile();
  const { wallets }       = useCryptoWallets(activeProfile?.id);
  const { pillars }       = usePillars(activeProfile?.id);
  const yieldData         = useCryptoYield(wallets, pillars);
  const [showModal, setShowModal] = useState(false);

  const holdings    = MOCK_CRYPTO_HOLDINGS; // Phase 4+ will derive from wallets via API
  const totalUsd    = wallets.reduce((s, w) => s + w.balance_usd, 0);
  const MOCK_NET_WORTH = 537_000; // from mockData accounts sum
  const cryptoPct   = MOCK_NET_WORTH > 0 ? (totalUsd / MOCK_NET_WORTH) * 100 : 0;
  const isHighConc  = cryptoPct > 10;

  return (
    <div className={cn('space-y-5', className)}>
      {/* Security notice banner */}
      <div className="flex items-start gap-3 p-4 bg-slate-900 dark:bg-slate-800 rounded-2xl">
        <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-white">Public Addresses Only</p>
          <p className="text-xs text-slate-400 mt-0.5">WealthUp stores only your public wallet address. Your private key and seed phrase are never required, requested, or stored.</p>
        </div>
      </div>

      {/* Portfolio summary */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Crypto Portfolio</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{wallets.length} wallet{wallets.length !== 1 ? 's' : ''} tracked</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Wallet
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Value</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">${totalUsd.toLocaleString()}</p>
          </div>
          <div className={cn('rounded-xl p-3 text-center', isHighConc ? 'bg-amber-50 dark:bg-amber-900/20' : 'bg-slate-50 dark:bg-slate-800/50')}>
            <p className="text-xs text-slate-500 dark:text-slate-400">% of Net Worth</p>
            <p className={cn('text-xl font-bold', isHighConc ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white')}>
              {cryptoPct.toFixed(1)}%
            </p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">Monthly Yield</p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              ${yieldData.monthlyYieldUsd.toFixed(0)}
            </p>
          </div>
        </div>

        {isHighConc && (
          <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Crypto represents {cryptoPct.toFixed(1)}% of your net worth. Most financial advisors recommend keeping crypto exposure below 5–10%.
            </p>
          </div>
        )}
      </Card>

      {/* Holdings table */}
      {holdings.length > 0 && (
        <Card className="p-0 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Holdings</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Prices are demo estimates — live prices require Phase 4 API integration</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4 text-left font-medium">Asset</th>
                  <th className="py-2.5 px-4 text-right font-medium">Quantity</th>
                  <th className="py-2.5 px-4 text-right font-medium">Price</th>
                  <th className="py-2.5 px-4 text-right font-medium">Value</th>
                  <th className="py-2.5 px-4 text-right font-medium">24h</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => <HoldingRow key={`${h.coin}-${h.wallet_id}`} holding={h} />)}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 dark:bg-slate-800/50">
                  <td colSpan={3} className="py-2.5 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300">Total</td>
                  <td className="py-2.5 px-4 text-sm font-bold text-slate-900 dark:text-white text-right">
                    ${holdings.reduce((s, h) => s + h.total_value_usd, 0).toLocaleString()}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      )}

      {/* Wallets list */}
      <Card className="p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Tracked Wallets</h3>
        {wallets.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-2xl mb-2">🔑</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">No wallets tracked yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Add a public address to start tracking your crypto portfolio.</p>
            <button onClick={() => setShowModal(true)} className="mt-3 px-4 py-2 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition-colors">
              Add Your First Wallet
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {wallets.map((wallet) => {
              const colorClass = CHAIN_COLORS[wallet.chain] ?? CHAIN_COLORS.other;
              const yieldW     = yieldData.byWallet.find((w) => w.wallet.id === wallet.id);
              return (
                <motion.div
                  key={wallet.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800"
                >
                  <span className={cn('w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0', colorClass)}>
                    {CHAIN_ICONS[wallet.chain]}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{wallet.nickname}</p>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{truncateAddress(wallet.wallet_address)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">${wallet.balance_usd.toLocaleString()}</p>
                    {yieldW && (
                      <p className="text-xs text-emerald-600 dark:text-emerald-400">+${yieldW.monthlyYieldUsd.toFixed(0)}/mo yield</p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </Card>

      {showModal && <AddWalletModal profileId={activeProfile?.id} onClose={() => setShowModal(false)} />}
    </div>
  );
}
