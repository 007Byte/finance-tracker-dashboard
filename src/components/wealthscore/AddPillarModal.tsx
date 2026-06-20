/**
 * src/components/wealthscore/AddPillarModal.tsx
 * Modal for adding a new income stream (pillar).
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, DollarSign, Lock, Zap } from 'lucide-react';
import { cn } from '../ui/Card.js';
import type { IncomePillar } from '../../types/index.js';

interface AddPillarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: Omit<IncomePillar, 'id' | 'profile_id' | 'created_at'>) => Promise<void>;
}

const PILLAR_TYPES = [
  { value: 'employment',   label: 'Employment',    icon: '💼', desc: 'Salary or wages from a job' },
  { value: 'freelance',    label: 'Freelance',     icon: '🖥️', desc: 'Contract or gig work income' },
  { value: 'rental',       label: 'Rental',        icon: '🏠', desc: 'Rental property income' },
  { value: 'dividends',    label: 'Dividends',     icon: '📈', desc: 'Stock or fund dividend payments' },
  { value: 'interest',     label: 'Interest',      icon: '🏦', desc: 'Savings account or bond interest' },
  { value: 'royalties',    label: 'Royalties',     icon: '🎵', desc: 'Book, music, or patent royalties' },
  { value: 'crypto_yield', label: 'Crypto Yield',  icon: '🔗', desc: 'DeFi staking, lending rewards' },
  { value: 'business',     label: 'Business',      icon: '🏢', desc: 'Business profit distributions' },
  { value: 'pension',      label: 'Pension',       icon: '🧓', desc: 'Pension or retirement payments' },
  { value: 'other',        label: 'Other',         icon: '💡', desc: 'Any other income source' },
] as const;

type PillarType = typeof PILLAR_TYPES[number]['value'];

export function AddPillarModal({ isOpen, onClose, onAdd }: AddPillarModalProps) {
  const [type, setType] = useState<PillarType>('employment');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [isPassive, setIsPassive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Auto-set passive toggle based on pillar type
  const handleTypeChange = (newType: PillarType) => {
    setType(newType);
    const passiveTypes = ['rental', 'dividends', 'interest', 'royalties', 'crypto_yield', 'pension'];
    setIsPassive(passiveTypes.includes(newType));
    const typeLabel = PILLAR_TYPES.find((t) => t.value === newType)?.label ?? '';
    if (!name) setName(typeLabel);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const amountNum = parseFloat(amount);
    if (!name.trim()) { setError('Please enter a name for this income stream.'); return; }
    if (isNaN(amountNum) || amountNum <= 0) { setError('Please enter a valid monthly amount.'); return; }
    if (amountNum > 999_999) { setError('Amount seems unusually high. Please double-check.'); return; }

    setIsSubmitting(true);
    try {
      await onAdd({ type, name: name.trim(), monthly_amount: amountNum, is_passive: isPassive });
      // Reset
      setType('employment');
      setName('');
      setAmount('');
      setIsPassive(false);
      onClose();
    } catch {
      setError('Failed to add income stream. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-3xl shadow-2xl z-50 overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-pillar-title"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 id="add-pillar-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  Add Income Stream
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Each stream diversifies your Wealth Score
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                aria-label="Close Add Income Stream dialog"
              >
                <X className="w-4 h-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Pillar type grid */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">
                  Income Type
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {PILLAR_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => handleTypeChange(t.value)}
                      title={t.desc}
                      className={cn(
                        'flex flex-col items-center gap-1 px-1 py-2 rounded-xl text-center transition-all',
                        type === t.value
                          ? 'bg-emerald-50 dark:bg-emerald-900/30 ring-2 ring-emerald-500'
                          : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700'
                      )}
                    >
                      <span className="text-lg leading-none" role="img" aria-label={t.label}>{t.icon}</span>
                      <span className={cn(
                        'text-[10px] font-medium leading-tight',
                        type === t.value ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-400'
                      )}>
                        {t.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <label htmlFor="pillar-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                  Stream Name
                </label>
                <input
                  id="pillar-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Software Engineer Salary"
                  maxLength={64}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                />
              </div>

              {/* Monthly Amount */}
              <div>
                <label htmlFor="pillar-amount" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                  Monthly Amount
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    id="pillar-amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    min="1"
                    max="999999"
                    step="0.01"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>

              {/* Passive toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                <div className="flex items-center gap-3">
                  {isPassive ? <Lock className="w-4 h-4 text-emerald-500" /> : <Zap className="w-4 h-4 text-blue-500" />}
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {isPassive ? 'Passive Income' : 'Active Income'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isPassive ? 'Earns without your direct time' : 'Requires your time and effort'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPassive}
                  onClick={() => setIsPassive(!isPassive)}
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative',
                    isPassive ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                  )}
                >
                  <span className={cn(
                    'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform',
                    isPassive ? 'translate-x-5' : 'translate-x-0.5'
                  )} />
                </button>
              </div>

              {/* Error */}
              {error && (
                <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-4 py-2.5 rounded-xl">
                  {error}
                </p>
              )}

              {/* Submit */}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-sm font-semibold text-white transition-colors"
                >
                  {isSubmitting ? 'Adding...' : 'Add Stream +100 XP'}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
