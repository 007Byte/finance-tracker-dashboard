/**
 * packages/shared/src/adapters/web.ts
 *
 * Web (Vite / React / browser) implementations of the WealthUp platform adapters.
 * Imported by the web app's root provider (apps/web/src/App.tsx in the future,
 * currently src/App.tsx at the project root).
 *
 * Mobile adapters live in apps/mobile/src/adapters/native.ts (Phase M-1).
 */

import type {
  IStorageAdapter,
  INetworkAdapter,
  IEnvAdapter,
  ICryptoAdapter,
  WealthUpAdapters,
} from './types.js';

// ─── Storage Adapter (localStorage) ─────────────────────────────────────────

export const webStorageAdapter: IStorageAdapter = {
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null; // SSR / sandboxed environments
    }
  },
  setItem(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // localStorage may be blocked (private mode, storage quota, etc.)
    }
  },
  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // Silently ignore
    }
  },
};

// ─── Network Adapter (window events) ─────────────────────────────────────────

export const webNetworkAdapter: INetworkAdapter = {
  isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  },
  addOnlineListener(handler: () => void): () => void {
    window.addEventListener('online', handler);
    return () => window.removeEventListener('online', handler);
  },
  addOfflineListener(handler: () => void): () => void {
    window.addEventListener('offline', handler);
    return () => window.removeEventListener('offline', handler);
  },
};

// ─── Env Adapter (import.meta.env) ───────────────────────────────────────────

export const webEnvAdapter: IEnvAdapter = {
  get(key: string): string | undefined {
    // Vite exposes env vars via import.meta.env
    const env = import.meta.env as Record<string, string | undefined>;
    return env[key];
  },
  require(key: string): string {
    const env = import.meta.env as Record<string, string | undefined>;
    const value = env[key];
    if (!value || value.trim() === '') {
      throw new Error(
        `[WealthUp] Missing required environment variable: ${key}\n` +
        `Copy .env.example to .env and fill in the value.`
      );
    }
    return value.trim();
  },
};

// ─── Crypto Adapter (Web Crypto API) ─────────────────────────────────────────

const ALGORITHM = 'AES-GCM';
const KEY_LENGTH = 256;
const IV_LENGTH = 12;

let _keyPromise: Promise<CryptoKey> | null = null;

async function getKey(): Promise<CryptoKey | null> {
  if (!_keyPromise) {
    const hexKey = import.meta.env.VITE_ENCRYPTION_KEY as string | undefined;
    if (!hexKey) return null; // Dev no-op when key not set
    _keyPromise = crypto.subtle.importKey(
      'raw',
      Buffer.from(hexKey, 'hex'),
      { name: ALGORITHM, length: KEY_LENGTH },
      false,
      ['encrypt', 'decrypt']
    );
  }
  return _keyPromise;
}

export const webCryptoAdapter: ICryptoAdapter = {
  async encrypt(plaintext: string): Promise<string | null> {
    const key = await getKey();
    if (!key) return plaintext; // No-op in dev
    const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
    const encoded = new TextEncoder().encode(plaintext);
    const cipherBuf = await crypto.subtle.encrypt({ name: ALGORITHM, iv }, key, encoded);
    const combined = new Uint8Array(iv.byteLength + cipherBuf.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(cipherBuf), iv.byteLength);
    return Buffer.from(combined).toString('base64');
  },
  async decrypt(ciphertext: string): Promise<string | null> {
    const key = await getKey();
    if (!key) return ciphertext; // No-op in dev
    try {
      const buf = Buffer.from(ciphertext, 'base64');
      const iv = buf.subarray(0, IV_LENGTH);
      const data = buf.subarray(IV_LENGTH);
      const plainBuf = await crypto.subtle.decrypt({ name: ALGORITHM, iv }, key, data);
      return new TextDecoder().decode(plainBuf);
    } catch {
      return null; // Decryption failed (wrong key, corrupted data)
    }
  },
};

// ─── Composite Web Adapters ───────────────────────────────────────────────────

export const webAdapters: WealthUpAdapters = {
  storage: webStorageAdapter,
  network: webNetworkAdapter,
  env: webEnvAdapter,
  crypto: webCryptoAdapter,
};
