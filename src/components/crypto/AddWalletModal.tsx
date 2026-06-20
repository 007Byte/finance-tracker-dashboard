/**
 * src/components/crypto/AddWalletModal.tsx
 * Modal for adding a crypto wallet — PUBLIC address only.
 * Security: No private key field. Prominent notice that private keys are never required.
 */

import React, { useState } from 'react';
import { Shield, AlertTriangle } from 'lucide-react';
import { Modal, Button } from '../ui/index.js';
import { useCryptoWallets } from '../../hooks/useCryptoWallets.js';
import type { CryptoChain } from '../../types/index.js';

const CHAINS: Array<{ value: CryptoChain; label: string; icon: string; placeholder: string }> = [
  { value: 'bitcoin',   label: 'Bitcoin (BTC)',    icon: '₿',    placeholder: 'bc1q… or 1… or 3…' },
  { value: 'ethereum',  label: 'Ethereum (ETH)',   icon: 'Ξ',    placeholder: '0x…' },
  { value: 'solana',    label: 'Solana (SOL)',      icon: '◎',   placeholder: '7xKX… (base58)' },
  { value: 'polygon',   label: 'Polygon (MATIC)',  icon: '⬟',   placeholder: '0x…' },
  { value: 'bnb',       label: 'BNB Chain',        icon: 'BNB',  placeholder: '0x… or bnb1…' },
  { value: 'avalanche', label: 'Avalanche (AVAX)', icon: '🔺',   placeholder: '0x… or X-avax1…' },
  { value: 'other',     label: 'Other',            icon: '🪙',   placeholder: 'Enter public address' },
];

interface AddWalletModalProps {
  profileId?: string;
  onClose: () => void;
}

export function AddWalletModal({ profileId, onClose }: AddWalletModalProps) {
  const { addWallet } = useCryptoWallets(profileId);

  const [chain,    setChain]    = useState<CryptoChain>('bitcoin');
  const [address,  setAddress]  = useState('');
  const [nickname, setNickname] = useState('');
  const [balNative, setBalNative] = useState('');
  const [balUsd,   setBalUsd]   = useState('');
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  const selectedChain = CHAINS.find((c) => c.value === chain)!;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic address sanity check
    if (address.trim().length < 10) {
      setError('Please enter a valid public wallet address.');
      return;
    }

    setSaving(true);
    await addWallet({
      chain,
      wallet_address: address.trim(),
      nickname: nickname.trim() || `${selectedChain.label} Wallet`,
      balance_native: Number(balNative) || 0,
      balance_usd:    Number(balUsd) || 0,
    });
    setSaving(false);
    onClose();
  };

  return (
    <Modal open={true} onClose={onClose} title="Add Crypto Wallet" size="md">

      <div className="flex items-start gap-3 p-3 bg-slate-900 dark:bg-slate-800 rounded-xl">
        <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-slate-300 leading-relaxed">
          <span className="font-semibold text-white">Public address only.</span> WealthUp never requires, requests, or stores your private key or seed phrase. Only enter your public receiving address below.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Chain selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Blockchain</label>
          <div className="grid grid-cols-2 gap-2">
            {CHAINS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setChain(c.value)}
                className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-left transition-all ${
                  chain === c.value
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <span className="text-base font-bold">{c.icon}</span>
                <span className="text-xs font-medium text-slate-900 dark:text-white truncate">{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Public Wallet Address <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={selectedChain.placeholder}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          {error && (
            <div className="flex items-center gap-1.5 mt-1">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
              <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
        </div>

        {/* Nickname */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nickname</label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder={`My ${selectedChain.label} Wallet`}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Manual balance (until Phase 4 API sync) */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Balance (native)</label>
            <input
              type="number"
              value={balNative}
              onChange={(e) => setBalNative(e.target.value)}
              placeholder="0.00"
              min="0"
              step="any"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Value (USD)</label>
            <input
              type="number"
              value={balUsd}
              onChange={(e) => setBalUsd(e.target.value)}
              placeholder="0.00"
              min="0"
              step="any"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-500">Automatic balance sync via blockchain API is planned for Phase 4.</p>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} fullWidth>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving} fullWidth>
            {saving ? 'Adding…' : 'Add Wallet'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
