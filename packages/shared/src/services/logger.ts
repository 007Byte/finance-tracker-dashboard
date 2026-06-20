/**
 * src/services/logger.ts
 * Structured logging utility for WealthUp.
 *
 * DESIGN:
 *  - Singleton logger with namespace-tagged messages
 *  - 4 levels: debug, info, warn, error
 *  - JSON-structured output in production, readable in dev
 *  - No PII: caller is responsible for sanitizing context data
 *  - Browser-safe: uses console.* under the hood
 *  - Future: swap transport for server-side logging or Sentry
 *
 * External log forwarding: Set VITE_LOG_ENDPOINT in .env to send WARN+ERROR
 * logs to Logtail (https://logtail.com), Datadog, or a custom endpoint.
 * Example: VITE_LOG_ENDPOINT=https://in.logtail.com/... (add Bearer token in custom header if needed)
 */

export enum LogLevel {
  DEBUG = 0,
  INFO  = 1,
  WARN  = 2,
  ERROR = 3,
}

interface LogEntry {
  level: string;
  namespace: string;
  message: string;
  context?: Record<string, unknown>;
  timestamp: string;
}

const LEVEL_NAMES: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: 'DEBUG',
  [LogLevel.INFO]:  'INFO',
  [LogLevel.WARN]:  'WARN',
  [LogLevel.ERROR]: 'ERROR',
};

const IS_DEV = typeof import.meta !== 'undefined'
  && import.meta.env?.DEV === true;

// Default: show INFO+ in production, DEBUG+ in dev
let _minLevel: LogLevel = IS_DEV ? LogLevel.DEBUG : LogLevel.INFO;

/** Set minimum log level globally. */
export function setLogLevel(level: LogLevel): void {
  _minLevel = level;
}

// ── PII redaction for context objects ────────────────────────────────────────
const PII_KEYS = new Set([
  'ssn', 'social_security', 'password', 'pin', 'token', 'secret',
  'api_key', 'apikey', 'api_secret', 'credit_card', 'card_number',
  'account_number', 'routing_number', 'dob', 'date_of_birth',
  'encryption_key', 'private_key', 'jwt', 'session_token',
]);

function redactContext(
  ctx: Record<string, unknown>,
  seen: WeakSet<object> = new WeakSet(),
): Record<string, unknown> {
  // Guard against circular references
  if (seen.has(ctx)) return { _circular: '[CIRCULAR]' };
  seen.add(ctx);

  const redacted: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(ctx)) {
    const lowerKey = key.toLowerCase().replace(/[^a-z_]/g, '');
    if (PII_KEYS.has(lowerKey)) {
      redacted[key] = '[REDACTED]';
    } else if (typeof value === 'string' && value.length > 200) {
      // Truncate excessively long strings that might contain PII
      redacted[key] = value.slice(0, 200) + '...[TRUNCATED]';
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      redacted[key] = redactContext(value as Record<string, unknown>, seen);
    } else {
      redacted[key] = value;
    }
  }
  return redacted;
}

function emit(level: LogLevel, namespace: string, message: string, context?: Record<string, unknown>): void {
  if (level < _minLevel) return;

  const safeContext = context ? redactContext(context) : undefined;

  const entry: LogEntry = {
    level: LEVEL_NAMES[level],
    namespace,
    message,
    ...(safeContext && Object.keys(safeContext).length > 0 && { context: safeContext }),
    timestamp: new Date().toISOString(),
  };

  if (IS_DEV) {
    // Readable format for dev console
    const prefix = `[${entry.level}][${namespace}]`;
    const args: unknown[] = [prefix, message];
    if (safeContext) args.push(safeContext);

    switch (level) {
      case LogLevel.DEBUG: console.debug(...args); break;
      case LogLevel.INFO:  console.info(...args); break;
      case LogLevel.WARN:  console.warn(...args); break;
      case LogLevel.ERROR: console.error(...args); break;
    }
  } else {
    // JSON for production (structured logging for log aggregators)
    switch (level) {
      case LogLevel.WARN:  console.warn(JSON.stringify(entry)); break;
      case LogLevel.ERROR: console.error(JSON.stringify(entry)); break;
      default:             console.log(JSON.stringify(entry)); break;
    }
  }

  // ── External log transport (IR-3) ──────────────────────────────────────────
  // Set VITE_LOG_ENDPOINT to a URL (e.g., Logtail, Datadog, or custom /api/logs)
  // to forward WARN and ERROR level logs to a centralized log service.
  if (level >= LogLevel.WARN && typeof import.meta !== 'undefined') {
    const endpoint = (import.meta.env as Record<string, unknown>)?.VITE_LOG_ENDPOINT as string | undefined;
    if (endpoint) {
      // Fire-and-forget — never let logging failure affect app behavior
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
        keepalive: true,  // survives page unload
      }).catch(() => { /* swallow intentionally */ });
    }
  }
}

export const logger = {
  debug(namespace: string, message: string, context?: Record<string, unknown>) {
    emit(LogLevel.DEBUG, namespace, message, context);
  },
  info(namespace: string, message: string, context?: Record<string, unknown>) {
    emit(LogLevel.INFO, namespace, message, context);
  },
  warn(namespace: string, message: string, context?: Record<string, unknown>) {
    emit(LogLevel.WARN, namespace, message, context);
  },
  error(namespace: string, message: string, context?: Record<string, unknown>) {
    emit(LogLevel.ERROR, namespace, message, context);
  },
};
