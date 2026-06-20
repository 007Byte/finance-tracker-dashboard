/**
 * src/hooks/useCryptoWallets.ts
 * CRUD hook for crypto wallet records.
 * Security: NEVER requests or stores private keys or seed phrases.
 * Only public wallet addresses are stored.
 * Demo mode: in-memory operations on MOCK_CRYPTO_WALLETS.
 */

import { useState, useCallback } from 'react';
import { useAuth, IS_DEMO_MODE } from '../auth/AuthContext.js';
import { MOCK_CRYPTO_WALLETS } from '../data/mockData.js';
import type { CryptoWallet, CryptoChain } from '../types/index.js';

export interface NewCryptoWallet {
  chain: CryptoChain;
  wallet_address: string;  // PUBLIC address only
  nickname: string;
  balance_native: number;
  balance_usd: number;
}

export function useCryptoWallets(profileId?: string) {
  const { user } = useAuth();

  const [wallets, setWallets] = useState<CryptoWallet[]>(() => {
    if (IS_DEMO_MODE) {
      return MOCK_CRYPTO_WALLETS.filter((w) => !profileId || w.profile_id === profileId);
    }
    return [];
  });
  const [isLoading, setIsLoading] = useState(!IS_DEMO_MODE);
  const [error, setError]         = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (IS_DEMO_MODE) return;
    if (!user) return;
    setIsLoading(true);
    try {
      const params = profileId ? `?profile_id=${profileId}` : '';
      const res = await fetch(`/api/crypto-wallets${params}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const json = await res.json();
      if (json.ok) setWallets(json.data);
      else setError(json.error);
    } catch {
      setError('Failed to load wallets');
    } finally {
      setIsLoading(false);
    }
  }, [user, profileId]);

  const addWallet = useCallback(async (data: NewCryptoWallet): Promise<CryptoWallet | null> => {
    if (IS_DEMO_MODE) {
      const newWallet: CryptoWallet = {
        id: `crypto-demo-${Date.now()}`,
        profile_id: profileId ?? 'demo-profile-admin',
        last_synced: new Date().toISOString(),
        ...data,
      };
      setWallets((prev) => [...prev, newWallet]);
      return newWallet;
    }
    if (!user) return null;
    try {
      const res = await fetch('/api/crypto-wallets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ ...data, profile_id: profileId }),
      });
      const json = await res.json();
      if (json.ok) { await refresh(); return json.data; }
      setError(json.error);
      return null;
    } catch {
      setError('Failed to add wallet');
      return null;
    }
  }, [user, profileId, refresh]);

  const updateWallet = useCallback(async (id: string, updates: Partial<CryptoWallet>): Promise<boolean> => {
    if (IS_DEMO_MODE) {
      setWallets((prev) => prev.map((w) => w.id === id ? { ...w, ...updates } : w));
      return true;
    }
    if (!user) return false;
    try {
      const res = await fetch(`/api/crypto-wallets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(updates),
      });
      const json = await res.json();
      if (json.ok) { await refresh(); return true; }
      setError(json.error);
      return false;
    } catch {
      setError('Failed to update wallet');
      return false;
    }
  }, [user, refresh]);

  const deleteWallet = useCallback(async (id: string): Promise<boolean> => {
    if (IS_DEMO_MODE) {
      setWallets((prev) => prev.filter((w) => w.id !== id));
      return true;
    }
    if (!user) return false;
    try {
      const res = await fetch(`/api/crypto-wallets/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const json = await res.json();
      if (json.ok) { await refresh(); return true; }
      setError(json.error);
      return false;
    } catch {
      setError('Failed to delete wallet');
      return false;
    }
  }, [user, refresh]);

  const totalValueUsd = wallets.reduce((sum, w) => sum + w.balance_usd, 0);

  return { wallets, totalValueUsd, isLoading, error, refresh, addWallet, updateWallet, deleteWallet };
}
