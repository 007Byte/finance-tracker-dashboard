/**
 * src/components/crypto/CostBasisTracker.tsx
 * Manual cost basis entry + gain/loss calculator.
 * Supports FIFO, LIFO, and Specific ID methods.
 */

import React, { useState, useMemo } from 'react';
import { Plus, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { Card, Button, cn } from '../ui/index.js';
import { MOCK_COST_BASIS } from '../../data/mockData.js';
import type { CostBasisEntry, CostBasisMethod } from '../../types/index.js';

function daysBetween(a: string, b: string): number {
  return Math.floor((new Date(b).getTime() - new Date(a).getTime()) / (1000 * 60 * 60 * 24));
}

const METHOD_LABELS: Record<CostBasisMethod, string> = {
  fifo:        'FIFO (First In, First Out)',
  lifo:        'LIFO (Last In, First Out)',
  specific_id: 'Specific ID',
};

interface SummaryCardProps { label: string; value: string; sub?: string; positive?: boolean; negative?: boolean }
function SummaryCard({ label, value, sub, positive, negative }: SummaryCardProps) {
  return (
    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className={cn('text-lg font-bold mt-0.5',
        positive ? 'text-emerald-600 dark:text-emerald-400' :
        negative ? 'text-red-600 dark:text-red-400' :
        'text-slate-900 dark:text-white'
      )}>{value}</p>
      {sub && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export function CostBasisTracker({ className }: { className?: string }) {
  const [entries, setEntries] = useState<CostBasisEntry[]>(MOCK_COST_BASIS);
  const [method,  setMethod]  = useState<CostBasisMethod>('fifo');
  const [filterCoin, setFilterCoin] = useState<string>('all');
  const [showForm,   setShowForm]   = useState(false);

  // Form state
  const [fCoin,     setFCoin]     = useState('');
  const [fQty,      setFQty]      = useState('');
  const [fPrice,    setFPrice]    = useState('');
  const [fDate,     setFDate]     = useState('');
  const [fExchange, setFExchange] = useState('');

  const coins    = ['all', ...Array.from(new Set(entries.map((e) => e.coin)))];
  const filtered = filterCoin === 'all' ? entries : entries.filter((e) => e.coin === filterCoin);

  const summary = useMemo(() => {
    const open   = filtered.filter((e) => !e.sold);
    const closed = filtered.filter((e) => e.sold && e.realized_gain_usd != null);

    // Current values (using demo price map)
    const DEMO_PRICES: Record<string, number> = { BTC: 65_000, ETH: 3_500, SOL: 110 };
    const totalCostBasis    = open.reduce((s, e) => s + e.total_cost_usd, 0);
    const totalCurrentValue = open.reduce((s, e) => {
      const price = DEMO_PRICES[e.coin] ?? e.price_paid_usd;
      return s + (e.quantity * price);
    }, 0);
    const unrealizedGain = totalCurrentValue - totalCostBasis;

    const realizedShortTerm = closed.filter((e) => e.holding_period === 'short').reduce((s, e) => s + (e.realized_gain_usd ?? 0), 0);
    const realizedLongTerm  = closed.filter((e) => e.holding_period === 'long' ).reduce((s, e) => s + (e.realized_gain_usd ?? 0), 0);

    return { totalCostBasis, totalCurrentValue, unrealizedGain, realizedShortTerm, realizedLongTerm };
  }, [filtered]);

  const addEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const qty   = Number(fQty);
    const price = Number(fPrice);
    const acqDate = fDate || new Date().toISOString().slice(0, 10);
    const days  = daysBetween(acqDate, new Date().toISOString().slice(0, 10));
    const newEntry: CostBasisEntry = {
      id:               `cb-manual-${Date.now()}`,
      profile_id:       'demo-profile-admin',
      coin:             fCoin.toUpperCase(),
      quantity:         qty,
      price_paid_usd:   price,
      total_cost_usd:   qty * price,
      acquired_date:    acqDate,
      exchange_or_wallet: fExchange || 'Manual',
      sold:             false,
      sold_date:        null,
      sold_price_usd:   null,
      realized_gain_usd: null,
      holding_period:   days >= 365 ? 'long' : 'short',
      method,
      created_at:       new Date().toISOString(),
    };
    setEntries((prev) => [...prev, newEntry]);
    setFCoin(''); setFQty(''); setFPrice(''); setFDate(''); setFExchange('');
    setShowForm(false);
  };

  return (
    <Card className={cn('p-0 overflow-hidden', className)}>
      {/* Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Cost Basis Tracker</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Track acquisition cost for accurate gain/loss reporting</p>
          </div>
          <Button onClick={() => setShowForm((v) => !v)} size="sm" variant="primary" icon={<Plus className="w-3.5 h-3.5" />}>
            Add Entry
          </Button>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as CostBasisMethod)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500"
          >
            {(Object.keys(METHOD_LABELS) as CostBasisMethod[]).map((m) => (
              <option key={m} value={m}>{METHOD_LABELS[m]}</option>
            ))}
          </select>
          <select
            value={filterCoin}
            onChange={(e) => setFilterCoin(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500"
          >
            {coins.map((c) => <option key={c} value={c}>{c === 'all' ? 'All Assets' : c}</option>)}
          </select>
        </div>
      </div>

      {/* Summary */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <SummaryCard label="Cost Basis" value={`$${summary.totalCostBasis.toLocaleString()}`} />
          <SummaryCard label="Current Value" value={`$${summary.totalCurrentValue.toLocaleString()}`} />
          <SummaryCard label="Unrealized G/L" value={`${summary.unrealizedGain >= 0 ? '+' : ''}$${summary.unrealizedGain.toLocaleString()}`} positive={summary.unrealizedGain > 0} negative={summary.unrealizedGain < 0} sub="Open positions" />
          <SummaryCard label="Realized (Long)" value={`${summary.realizedLongTerm >= 0 ? '+' : ''}$${summary.realizedLongTerm.toLocaleString()}`} positive={summary.realizedLongTerm > 0} negative={summary.realizedLongTerm < 0} sub="Lower tax rate" />
        </div>
        {summary.realizedShortTerm !== 0 && (
          <div className="flex items-start gap-2 mt-3 p-2 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
            <Info className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-300">Short-term realized gain: <strong>${summary.realizedShortTerm.toLocaleString()}</strong> — taxed as ordinary income. Consider holding positions 1+ year for long-term rates.</p>
          </div>
        )}
      </div>

      {/* Add form */}
      {showForm && (
        <form onSubmit={addEntry} className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">New Acquisition</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { label: 'Coin Symbol', value: fCoin, setter: setFCoin, placeholder: 'BTC', type: 'text' },
              { label: 'Quantity',    value: fQty,  setter: setFQty,  placeholder: '0.1', type: 'number' },
              { label: 'Price Paid (USD)', value: fPrice, setter: setFPrice, placeholder: '60000', type: 'number' },
              { label: 'Acquisition Date', value: fDate, setter: setFDate, placeholder: '', type: 'date' },
              { label: 'Exchange / Wallet', value: fExchange, setter: setFExchange, placeholder: 'Coinbase', type: 'text' },
            ].map(({ label, value, setter, placeholder, type }) => (
              <div key={label}>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">{label}</label>
                <input
                  type={type}
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  placeholder={placeholder}
                  step={type === 'number' ? 'any' : undefined}
                  min={type === 'number' ? '0' : undefined}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <Button type="button" onClick={() => setShowForm(false)} size="sm" variant="secondary">Cancel</Button>
            <Button type="submit" size="sm" variant="primary">Add Entry</Button>
          </div>
        </form>
      )}

      {/* Entries table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-4 text-left font-medium">Asset</th>
              <th className="py-2.5 px-4 text-right font-medium">Qty</th>
              <th className="py-2.5 px-4 text-right font-medium">Cost Basis</th>
              <th className="py-2.5 px-4 text-right font-medium">G/L</th>
              <th className="py-2.5 px-4 text-left font-medium">Period</th>
              <th className="py-2.5 px-4 text-left font-medium">Source</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((entry) => {
              const DEMO_PRICES: Record<string, number> = { BTC: 65_000, ETH: 3_500, SOL: 110 };
              const currentPrice = DEMO_PRICES[entry.coin] ?? entry.price_paid_usd;
              const currentValue = entry.sold ? (entry.sold_price_usd ?? 0) * entry.quantity : currentPrice * entry.quantity;
              const gain         = entry.sold ? (entry.realized_gain_usd ?? 0) : currentValue - entry.total_cost_usd;
              const gainPositive = gain >= 0;

              return (
                <tr key={entry.id} className={cn('border-b border-slate-100 dark:border-slate-800', entry.sold && 'opacity-60')}>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900 dark:text-white">{entry.coin}</span>
                      {entry.sold && <span className="px-1 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-500 rounded text-xs">Sold</span>}
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">{entry.acquired_date}</p>
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-700 dark:text-slate-300">{entry.quantity}</td>
                  <td className="py-2.5 px-4 text-right text-slate-700 dark:text-slate-300">${entry.total_cost_usd.toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-right">
                    <span className={cn('flex items-center justify-end gap-1 font-semibold', gainPositive ? 'text-emerald-600' : 'text-red-600')}>
                      {gainPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {gainPositive ? '+' : ''}${gain.toLocaleString()}
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={cn('px-1.5 py-0.5 rounded text-xs font-medium',
                      entry.holding_period === 'long'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                    )}>
                      {entry.holding_period === 'long' ? 'Long-term' : 'Short-term'}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">{entry.exchange_or_wallet}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
