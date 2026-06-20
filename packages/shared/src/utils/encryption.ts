/**
 * src/utils/encryption.ts
 * AES-256-GCM encryption/decryption using the browser's Web Crypto API.
 * Used to encrypt sensitive data before storing locally (e.g., cached profile data).
 *
 * Key is derived from VITE_ENCRYPTION_KEY environment variable.
 * If no key is set, operations become no-ops in development to aid debugging.
 */

const ALGORITHM = 'AES-GCM';
const KEY_LENGTH = 256; // bits
const IV_LENGTH = 12;   // bytes — recommended for GCM

/**
 * Derives a CryptoKey from a hex string (ENCRYPTION_KEY env var).
 * Cached after first call.
 */
let _keyPromise: Promise<CryptoKey> | null = null;

async function getKey(): Promise<CryptoKey | null> {
  const rawKey = import.meta.env.VITE_ENCRYPTION_KEY as string | undefined;
  if (!rawKey) {
    if (import.meta.env.DEV) {
      console.warn(
        '[WealthUp] VITE_ENCRYPTION_KEY not set — encryption disabled in dev mode.'
      );
    }
    return null;
  }

  if (!_keyPromise) {
    _keyPromise = (async () => {
      const keyBytes = hexToBytes(rawKey.slice(0, 64)); // Use first 32 bytes (64 hex chars)
      return crypto.subtle.importKey(
        'raw',
        keyBytes,
        { name: ALGORITHM, length: KEY_LENGTH },
        false, // not extractable
        ['encrypt', 'decrypt']
      );
    })();
  }

  return _keyPromise;
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function bytesToBase64(bytes: Uint8Array): string {
  let str = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    str += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(str);
}

function base64ToBytes(b64: string): Uint8Array {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

/**
 * Encrypts a string value.
 * Returns base64-encoded "<iv>.<ciphertext>" or the original value if no key.
 */
export async function encrypt(plaintext: string): Promise<string> {
  const key = await getKey();
  if (!key) return plaintext; // No-op if no key (dev mode only)

  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encoded = new TextEncoder().encode(plaintext);

  const ciphertext = await crypto.subtle.encrypt({ name: ALGORITHM, iv }, key, encoded);

  const ivB64 = bytesToBase64(iv);
  const ctB64 = bytesToBase64(new Uint8Array(ciphertext));

  return `${ivB64}.${ctB64}`;
}

/**
 * Decrypts a string value produced by encrypt().
 * Returns the original value if no key or if value wasn't encrypted.
 */
export async function decrypt(encryptedValue: string): Promise<string> {
  const key = await getKey();
  if (!key) return encryptedValue; // No-op if no key

  const parts = encryptedValue.split('.');
  if (parts.length !== 2) return encryptedValue; // Not encrypted format

  const [ivB64, ctB64] = parts;

  try {
    const iv = base64ToBytes(ivB64);
    const ciphertext = base64ToBytes(ctB64);

    const decrypted = await crypto.subtle.decrypt({ name: ALGORITHM, iv }, key, ciphertext);
    return new TextDecoder().decode(decrypted);
  } catch {
    console.error('[Encryption] Decryption failed — data may be corrupted');
    return '';
  }
}

/**
 * Encrypts a number to a string.
 */
export async function encryptNumber(value: number): Promise<string> {
  return encrypt(String(value));
}

/**
 * Decrypts a string back to a number.
 */
export async function decryptNumber(encryptedValue: string): Promise<number> {
  const str = await decrypt(encryptedValue);
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

/**
 * Utility: generates a cryptographically secure random hex string.
 */
export function generateSecureHex(byteLength = 32): string {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
