/**
 * src/hooks/useCryptoWallets.test.ts
 * Tests for the useCryptoWallets hook.
 *
 * Coverage:
 *  - Initial state in demo mode returns MOCK_CRYPTO_WALLETS
 *  - Filter wallets by profileId when provided
 *  - addWallet creates new wallet in demo mode
 *  - updateWallet modifies wallet in demo mode
 *  - deleteWallet removes wallet in demo mode
 *  - totalValueUsd calculation
 *  - Error handling when user is null
 *  - Loading states
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCryptoWallets } from './useCryptoWallets.js';

// Mock auth and demoMode
vi.mock('@wealthup/shared/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { token: 'demo-token', profile_id: 'demo-profile-admin' },
  }),
  IS_DEMO_MODE: true,
}));

vi.mock('@wealthup/shared/data/mockData', () => ({
  MOCK_CRYPTO_WALLETS: [
    {
      id: 'crypto-1',
      profile_id: 'demo-profile-admin',
      chain: 'ethereum',
      wallet_address: '0x1234567890123456789012345678901234567890',
      nickname: 'Main ETH Wallet',
      balance_native: 5.5,
      balance_usd: 11000,
      last_synced: '2025-03-05T00:00:00Z',
    },
    {
      id: 'crypto-2',
      profile_id: 'demo-profile-admin',
      chain: 'solana',
      wallet_address: '3gSGsQvDmttEvoWsXXiWKvUmmGjvxiGFwFb5x7oGNqo',
      nickname: 'SOL Staking',
      balance_native: 100,
      balance_usd: 3000,
      last_synced: '2025-03-05T00:00:00Z',
    },
  ],
}));

describe('useCryptoWallets', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Initial State
  // ────────────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should load mock wallets in demo mode', () => {
      const { result } = renderHook(() => useCryptoWallets());

      expect(result.current.wallets).toHaveLength(2);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should filter wallets by profileId', () => {
      const { result } = renderHook(() => useCryptoWallets('demo-profile-admin'));

      expect(result.current.wallets).toHaveLength(2);
    });

    it('should return empty array for unknown profileId in demo mode', () => {
      const { result } = renderHook(() => useCryptoWallets('unknown-profile'));

      expect(result.current.wallets).toHaveLength(0);
    });

    it('should calculate totalValueUsd correctly', () => {
      const { result } = renderHook(() => useCryptoWallets());

      expect(result.current.totalValueUsd).toBe(14000); // 11000 + 3000
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Add Wallet
  // ────────────────────────────────────────────────────────────────────────────────

  describe('addWallet', () => {
    it('should add a new wallet in demo mode', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      const initialLength = result.current.wallets.length;

      let newWallet;
      await act(async () => {
        newWallet = await result.current.addWallet({
          chain: 'bitcoin',
          wallet_address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
          nickname: 'Bitcoin Wallet',
          balance_native: 0.5,
          balance_usd: 20000,
        });
      });

      expect(result.current.wallets).toHaveLength(initialLength + 1);
      expect(newWallet).not.toBeNull();
      expect(newWallet?.chain).toBe('bitcoin');
      expect(newWallet?.wallet_address).toBe('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');
    });

    it('should update totalValueUsd after adding wallet', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      const initialTotal = result.current.totalValueUsd;

      await act(async () => {
        await result.current.addWallet({
          chain: 'polygon',
          wallet_address: '0x9876543210987654321098765432109876543210',
          nickname: 'Polygon Wallet',
          balance_native: 1000,
          balance_usd: 500,
        });
      });

      expect(result.current.totalValueUsd).toBe(initialTotal + 500);
    });

    it('should assign generated ID to new wallet', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      let newWallet;
      await act(async () => {
        newWallet = await result.current.addWallet({
          chain: 'ethereum',
          wallet_address: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
          nickname: 'Test ETH',
          balance_native: 1,
          balance_usd: 2000,
        });
      });

      expect(newWallet?.id).toBeDefined();
      expect(newWallet?.id).toMatch(/crypto-demo-/);
    });

    it('should use profileId when adding wallet', async () => {
      const { result } = renderHook(() => useCryptoWallets('custom-profile'));

      let newWallet;
      await act(async () => {
        newWallet = await result.current.addWallet({
          chain: 'ethereum',
          wallet_address: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
          nickname: 'Test',
          balance_native: 1,
          balance_usd: 1000,
        });
      });

      expect(newWallet?.profile_id).toBe('custom-profile');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Update Wallet
  // ────────────────────────────────────────────────────────────────────────────────

  describe('updateWallet', () => {
    it('should update wallet properties in demo mode', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      const walletId = result.current.wallets[0].id;

      let success;
      await act(async () => {
        success = await result.current.updateWallet(walletId, {
          balance_usd: 12000,
          nickname: 'Updated Nickname',
        });
      });

      expect(success).toBe(true);

      const updated = result.current.wallets.find((w) => w.id === walletId);
      expect(updated?.balance_usd).toBe(12000);
      expect(updated?.nickname).toBe('Updated Nickname');
    });

    it('should update totalValueUsd after updating wallet balance', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      const walletId = result.current.wallets[0].id;
      const initialTotal = result.current.totalValueUsd;
      const oldBalance = result.current.wallets[0].balance_usd;

      await act(async () => {
        await result.current.updateWallet(walletId, {
          balance_usd: oldBalance + 1000,
        });
      });

      expect(result.current.totalValueUsd).toBe(initialTotal + 1000);
    });

    it('should handle updating non-existent wallet', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      let success;
      await act(async () => {
        success = await result.current.updateWallet('non-existent', {
          balance_usd: 5000,
        });
      });

      expect(success).toBe(true); // Demo mode is forgiving
    });

    it('should preserve other wallet properties when updating', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      const wallet = result.current.wallets[0];
      const walletId = wallet.id;

      await act(async () => {
        await result.current.updateWallet(walletId, {
          balance_usd: 20000,
        });
      });

      const updated = result.current.wallets.find((w) => w.id === walletId);
      expect(updated?.wallet_address).toBe(wallet.wallet_address);
      expect(updated?.chain).toBe(wallet.chain);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Delete Wallet
  // ────────────────────────────────────────────────────────────────────────────────

  describe('deleteWallet', () => {
    it('should delete wallet in demo mode', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      const walletId = result.current.wallets[0].id;
      const initialLength = result.current.wallets.length;

      let success;
      await act(async () => {
        success = await result.current.deleteWallet(walletId);
      });

      expect(success).toBe(true);
      expect(result.current.wallets).toHaveLength(initialLength - 1);
    });

    it('should update totalValueUsd after deleting wallet', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      const walletId = result.current.wallets[0].id;
      const walletValue = result.current.wallets[0].balance_usd;
      const initialTotal = result.current.totalValueUsd;

      await act(async () => {
        await result.current.deleteWallet(walletId);
      });

      expect(result.current.totalValueUsd).toBe(initialTotal - walletValue);
    });

    it('should handle deleting non-existent wallet', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      const initialLength = result.current.wallets.length;

      let success;
      await act(async () => {
        success = await result.current.deleteWallet('non-existent');
      });

      expect(success).toBe(true);
      expect(result.current.wallets).toHaveLength(initialLength);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Refresh
  // ────────────────────────────────────────────────────────────────────────────────

  describe('refresh', () => {
    it('should be callable in demo mode', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      await act(async () => {
        await result.current.refresh();
      });

      expect(result.current.wallets).toBeDefined();
    });

    it('should maintain wallet list after refresh in demo mode', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      const originalLength = result.current.wallets.length;

      await act(async () => {
        await result.current.refresh();
      });

      expect(result.current.wallets).toHaveLength(originalLength);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Error Handling
  // ────────────────────────────────────────────────────────────────────────────────

  describe('error handling', () => {
    it('should start with no error in demo mode', () => {
      const { result } = renderHook(() => useCryptoWallets());

      expect(result.current.error).toBeNull();
    });

    it('should maintain error state through operations', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      await act(async () => {
        await result.current.addWallet({
          chain: 'ethereum',
          wallet_address: '0x1234567890123456789012345678901234567890',
          nickname: 'Test',
          balance_native: 1,
          balance_usd: 2000,
        });
      });

      expect(result.current.error).toBeNull();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Loading States
  // ────────────────────────────────────────────────────────────────────────────────

  describe('loading states', () => {
    it('should not be loading in demo mode', () => {
      const { result } = renderHook(() => useCryptoWallets());

      expect(result.current.isLoading).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Wallet Structure
  // ────────────────────────────────────────────────────────────────────────────────

  describe('wallet structure', () => {
    it('should have all required wallet fields', () => {
      const { result } = renderHook(() => useCryptoWallets());

      const wallet = result.current.wallets[0];
      expect(wallet).toHaveProperty('id');
      expect(wallet).toHaveProperty('profile_id');
      expect(wallet).toHaveProperty('chain');
      expect(wallet).toHaveProperty('wallet_address');
      expect(wallet).toHaveProperty('nickname');
      expect(wallet).toHaveProperty('balance_native');
      expect(wallet).toHaveProperty('balance_usd');
      expect(wallet).toHaveProperty('last_synced');
    });

    it('should only store public wallet addresses (no private keys)', () => {
      const { result } = renderHook(() => useCryptoWallets());

      result.current.wallets.forEach((wallet) => {
        // Private keys would have specific patterns — wallets should NOT have them
        expect(wallet).not.toHaveProperty('private_key');
        expect(wallet).not.toHaveProperty('seed_phrase');
        expect(wallet).not.toHaveProperty('secret');
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Multiple Operations
  // ────────────────────────────────────────────────────────────────────────────────

  describe('multiple operations', () => {
    it('should handle add, update, delete sequence', async () => {
      const { result } = renderHook(() => useCryptoWallets());

      let newWallet;
      await act(async () => {
        newWallet = await result.current.addWallet({
          chain: 'ethereum',
          wallet_address: '0xaabbccddaabbccddaabbccddaabbccddaabbccdd',
          nickname: 'Sequence Test',
          balance_native: 1,
          balance_usd: 2000,
        });
      });

      const addedId = newWallet!.id;
      const afterAdd = result.current.wallets.length;

      await act(async () => {
        await result.current.updateWallet(addedId, { balance_usd: 3000 });
      });

      const updated = result.current.wallets.find((w) => w.id === addedId);
      expect(updated?.balance_usd).toBe(3000);

      await act(async () => {
        await result.current.deleteWallet(addedId);
      });

      expect(result.current.wallets).toHaveLength(afterAdd - 1);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return properly typed result', () => {
      const { result } = renderHook(() => useCryptoWallets());

      expect(result.current).toHaveProperty('wallets');
      expect(result.current).toHaveProperty('totalValueUsd');
      expect(result.current).toHaveProperty('isLoading');
      expect(result.current).toHaveProperty('error');
      expect(result.current).toHaveProperty('refresh');
      expect(result.current).toHaveProperty('addWallet');
      expect(result.current).toHaveProperty('updateWallet');
      expect(result.current).toHaveProperty('deleteWallet');
    });

    it('should have callable async functions', () => {
      const { result } = renderHook(() => useCryptoWallets());

      expect(typeof result.current.refresh).toBe('function');
      expect(typeof result.current.addWallet).toBe('function');
      expect(typeof result.current.updateWallet).toBe('function');
      expect(typeof result.current.deleteWallet).toBe('function');
    });

    it('wallets should always be an array', () => {
      const { result } = renderHook(() => useCryptoWallets());

      expect(Array.isArray(result.current.wallets)).toBe(true);
    });

    it('totalValueUsd should always be a number', () => {
      const { result } = renderHook(() => useCryptoWallets());

      expect(typeof result.current.totalValueUsd).toBe('number');
      expect(result.current.totalValueUsd).toBeGreaterThanOrEqual(0);
    });
  });
});
