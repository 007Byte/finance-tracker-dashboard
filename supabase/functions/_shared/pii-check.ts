/**
 * PII detection — shared across Edge Functions.
 * Server-side mirror of client-side PII patterns.
 *
 * SECURITY: All user-generated content MUST pass PII check before storage.
 */

const PII_PATTERNS = [
  /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/,                        // Phone numbers
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/,     // Email addresses
  /\b\d{3}-\d{2}-\d{4}\b/,                                     // SSN
  /\$\s?\d{1,3}(,\d{3}){2,}/,                                  // Dollar amounts ($X,XXX,XXX+)
  /\b(?:https?|ftp):\/\/\S+/i,                                  // URLs
  /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/,              // Credit card numbers
  /\b\d{8,17}\b/,                                              // Bank account numbers (8-17 digits)
  /\b0x[a-fA-F0-9]{40}\b/,                                    // Ethereum wallet address
  /\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b/,                     // Bitcoin address
  /\b[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/,  // JWT / API key pattern
];

export function hasPii(text: string): boolean {
  return PII_PATTERNS.some((p) => p.test(text));
}

/**
 * Sanitize text by stripping HTML tags and trimming whitespace.
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/<[^>]*>/g, '')   // Strip HTML tags
    .replace(/[<>"']/g, '')     // Strip dangerous chars
    .trim();
}
