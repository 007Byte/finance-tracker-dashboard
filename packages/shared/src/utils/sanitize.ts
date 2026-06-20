/**
 * src/utils/sanitize.ts
 * Input sanitization helpers.
 * Strips dangerous content before it reaches the database or AI prompts.
 */

/**
 * Strips all HTML tags from a string.
 * Prevents XSS via user-supplied content.
 */
export function stripHtml(input: string): string {
  return input.replace(/<[^>]*>/g, '').trim();
}

/**
 * Removes characters that could be used in SQL injection attempts.
 * Note: We use parameterized queries (better-sqlite3's .prepare().run()),
 * so this is a defense-in-depth measure — not the primary protection.
 */
export function sanitizeSql(input: string): string {
  return input
    .replace(/['";\\]/g, '')   // Remove SQL metacharacters
    .replace(/--/g, '')        // Remove comment sequences
    .replace(/\/\*/g, '')      // Remove block comment start
    .replace(/\*\//g, '')      // Remove block comment end
    .trim();
}

/**
 * Sanitizes a display name (usernames, household names, etc.)
 * Allows: letters, numbers, spaces, hyphens, apostrophes.
 */
export function sanitizeDisplayName(input: string): string {
  return input
    .replace(/[^a-zA-Z0-9\s\-'\.]/g, '')
    .slice(0, 64)
    .trim();
}

/**
 * Sanitizes financial description text.
 * Allows alphanumeric + common punctuation, strips HTML.
 */
export function sanitizeDescription(input: string): string {
  return stripHtml(input)
    .replace(/[<>'"\\]/g, '')
    .slice(0, 256)
    .trim();
}

/**
 * Validates and sanitizes a wallet address.
 * Only allows alphanumeric characters (covers BTC, ETH, SOL, etc.)
 */
export function sanitizeWalletAddress(input: string): string {
  return input.replace(/[^a-zA-Z0-9]/g, '').slice(0, 128);
}

/**
 * Prepares text for use in an AI prompt.
 * Removes any potential prompt injection patterns.
 * NEVER include raw PII — pass aggregated data only.
 */
export function sanitizeForAiPrompt(input: string): string {
  return stripHtml(input)
    .replace(/\n{3,}/g, '\n\n')                                              // Collapse excessive newlines
    .replace(/[<>]/g, '')                                                    // Strip angle brackets
    .replace(/system:|assistant:|user:/gi, '')                               // Remove role injection attempts
    .replace(/\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/g, '[SSN REDACTED]')       // SSN patterns (XXX-XX-XXXX)
    .replace(/\b\d{4}[-.\s]?\d{4}[-.\s]?\d{4}[-.\s]?\d{4}\b/g, '[CARD REDACTED]') // Credit card numbers
    .replace(/\b\d{9,18}\b/g, '[ACCOUNT REDACTED]')                         // Bank account numbers
    .replace(/\$[\d,]+(?:\.\d{2})?\b/g, '[AMOUNT REDACTED]')                // Dollar amounts ($X,XXX.XX)
    .slice(0, 2000)
    .trim();
}

/**
 * Ensures a number is within a valid financial range.
 */
export function sanitizeAmount(value: unknown): number {
  const num = typeof value === 'string' ? parseFloat(value) : Number(value);
  if (!isFinite(num)) return 0;
  // Cap at $999 billion to prevent overflow
  return Math.min(Math.max(num, -999_000_000_000), 999_000_000_000);
}

/**
 * Validates an email address format (basic check).
 */
export function isValidEmail(email: string): boolean {
  // RFC 5321 compliant + rejects injection chars (' " < > ; \)
  // Requires at least one dot in domain (e.g., user@domain.com)
  return /^[a-zA-Z0-9.!#$%&*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(email);
}

/**
 * Validates a crypto wallet address format.
 * Checks basic format constraints per chain.
 */
export function isValidWalletAddress(address: string, chain: string): boolean {
  const cleaned = address.trim();
  switch (chain) {
    case 'bitcoin':
      return /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(cleaned) ||
             /^bc1[a-zA-HJ-NP-Z0-9]{39,59}$/.test(cleaned); // Bech32
    case 'ethereum':
    case 'polygon':
    case 'bnb':
    case 'avalanche':
      return /^0x[a-fA-F0-9]{40}$/.test(cleaned);
    case 'solana':
      return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(cleaned);
    default:
      return cleaned.length >= 10 && cleaned.length <= 128;
  }
}
