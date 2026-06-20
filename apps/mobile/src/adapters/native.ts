/**
 * apps/mobile/src/adapters/native.ts
 *
 * Native (Expo / React Native) implementations of the WealthUp platform adapters.
 * These replace the web implementations (localStorage, window events, Web Crypto, etc.)
 * with React Native equivalents.
 *
 * Phase M-0: Stubs that satisfy the adapter interfaces.
 * Phase M-1: Full implementations (expo-crypto for AES, expo-constants for env, etc.)
 */
import type {
  IStorageAdapter,
  INetworkAdapter,
  IEnvAdapter,
  ICryptoAdapter,
  WealthUpAdapters,
} from '@wealthup/shared/adapters/types';

// ─── Storage Adapter (expo-secure-store) ──────────────────────────────────────
// Phase M-1: Swap to expo-secure-store for sensitive keys

export const nativeStorageAdapter: IStorageAdapter = {
  getItem(key: string): string | null {
    // NOTE: expo-secure-store is async; in Phase M-1 this will return a Promise.
    // For now returning null as a synchronous stub.
    console.warn('[WealthUp] nativeStorageAdapter.getItem() is a stub — implement in Phase M-1');
    return null;
  },

  setItem(key: string, value: string): void {
    console.warn('[WealthUp] nativeStorageAdapter.setItem() is a stub — implement in Phase M-1');
  },

  removeItem(key: string): void {
    console.warn('[WealthUp] nativeStorageAdapter.removeItem() is a stub — implement in Phase M-1');
  },
};

// ─── Network Adapter (@react-native-community/netinfo) ───────────────────────

export const nativeNetworkAdapter: INetworkAdapter = {
  isOnline(): boolean {
    // Phase M-1: Use NetInfo.fetch() or subscribe
    return true; // Optimistic default
  },

  addOnlineListener(handler: () => void): () => void {
    // Phase M-1: NetInfo.addEventListener(state => { if (state.isConnected) handler() })
    return () => {};
  },

  addOfflineListener(handler: () => void): () => void {
    // Phase M-1: NetInfo.addEventListener(state => { if (!state.isConnected) handler() })
    return () => {};
  },
};

// ─── Env Adapter (expo-constants) ────────────────────────────────────────────

export const nativeEnvAdapter: IEnvAdapter = {
  get(key: string): string | undefined {
    // Phase M-1: Use Constants.expoConfig?.extra?.[key]
    return undefined;
  },

  require(key: string): string {
    const val = this.get(key);
    if (!val) throw new Error(`[WealthUp] Missing required env var: ${key}`);
    return val;
  },
};

// ─── Crypto Adapter (expo-crypto) ────────────────────────────────────────────

export const nativeCryptoAdapter: ICryptoAdapter = {
  async encrypt(_plaintext: string): Promise<string | null> {
    // Phase M-1: Use expo-crypto AES-256-GCM
    console.warn('[WealthUp] nativeCryptoAdapter.encrypt() is a stub — implement in Phase M-1');
    return null;
  },

  async decrypt(_ciphertext: string): Promise<string | null> {
    // Phase M-1: Use expo-crypto AES-256-GCM
    console.warn('[WealthUp] nativeCryptoAdapter.decrypt() is a stub — implement in Phase M-1');
    return null;
  },
};

// ─── Composite ───────────────────────────────────────────────────────────────

export const nativeAdapters: WealthUpAdapters = {
  storage: nativeStorageAdapter,
  network: nativeNetworkAdapter,
  env:     nativeEnvAdapter,
  crypto:  nativeCryptoAdapter,
};
