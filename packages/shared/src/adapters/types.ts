/**
 * packages/shared/src/adapters/types.ts
 *
 * Platform adapter interfaces for WealthUp shared package.
 * Each adapter abstracts a platform-specific API so the shared business
 * logic can run on both web (Vite/React) and mobile (Expo/React Native).
 *
 * Implementations:
 *   Web:    packages/shared/src/adapters/web.ts
 *   Mobile: apps/mobile/src/adapters/native.ts  (Phase M-1)
 */

// ─── Storage Adapter ─────────────────────────────────────────────────────────
/**
 * Key-value string storage interface.
 *   Web:    localStorage
 *   Mobile: expo-secure-store (encrypted) or AsyncStorage
 */
export interface IStorageAdapter {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

// ─── Network Adapter ─────────────────────────────────────────────────────────
/**
 * Online status detection.
 *   Web:    window.navigator.onLine + 'online'/'offline' events
 *   Mobile: @react-native-community/netinfo
 */
export interface INetworkAdapter {
  isOnline(): boolean;
  addOnlineListener(handler: () => void): () => void;
  addOfflineListener(handler: () => void): () => void;
}

// ─── Env Adapter ─────────────────────────────────────────────────────────────
/**
 * Environment variable access.
 *   Web:    import.meta.env (Vite)
 *   Mobile: expo-constants (Constants.expoConfig.extra)
 */
export interface IEnvAdapter {
  get(key: string): string | undefined;
  require(key: string): string;
}

// ─── Crypto Adapter ──────────────────────────────────────────────────────────
/**
 * AES-256-GCM encryption / decryption.
 *   Web:    Web Crypto API (crypto.subtle)
 *   Mobile: expo-crypto + expo-secure-store
 */
export interface ICryptoAdapter {
  encrypt(plaintext: string): Promise<string | null>;
  decrypt(ciphertext: string): Promise<string | null>;
}

// ─── Adapter Registry ────────────────────────────────────────────────────────
/**
 * Composite adapter bag passed to platform-dependent hooks and services.
 * Hooks that need platform APIs accept this as a parameter or read it
 * from the WealthUpAdapterContext (provided at app root).
 */
export interface WealthUpAdapters {
  storage: IStorageAdapter;
  network: INetworkAdapter;
  env: IEnvAdapter;
  crypto: ICryptoAdapter;
}
