/**
 * src/services/apiClient.ts
 * Shared API client with automatic retry, timeout, and error normalization.
 *
 * Features:
 *  - Exponential backoff retry (configurable attempts + base delay)
 *  - Request timeout (default 15s)
 *  - Automatic JSON parsing with type-safe response
 *  - Offline detection (skips request if navigator.onLine is false)
 *  - Structured error types for consistent handling
 *
 * SECURITY: Never sends credentials in URL params — always via headers.
 */

import { API_BASE_URL } from '../config/env.js';
import { logger, LogLevel } from './logger.js';

// ─── Error Types ─────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
    public retryable: boolean,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class OfflineError extends Error {
  constructor() {
    super('No internet connection');
    this.name = 'OfflineError';
  }
}

export class TimeoutError extends Error {
  constructor(public timeoutMs: number) {
    super(`Request timed out after ${timeoutMs}ms`);
    this.name = 'TimeoutError';
  }
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

interface RequestOptions {
  /** HTTP method (default: GET) */
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** Request body (auto-serialized to JSON) */
  body?: unknown;
  /** Auth token (sent as Bearer header) */
  token?: string;
  /** Custom headers */
  headers?: Record<string, string>;
  /** Timeout in ms (default: 15000) */
  timeout?: number;
  /** Max retry attempts for retryable errors (default: 3) */
  maxRetries?: number;
  /** Base delay for exponential backoff in ms (default: 1000) */
  retryBaseDelay?: number;
  /** Skip retry even for retryable errors */
  noRetry?: boolean;
  /** AbortSignal for manual cancellation */
  signal?: AbortSignal;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Status codes that indicate a retryable server error. */
const RETRYABLE_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

function isRetryable(status: number): boolean {
  return RETRYABLE_STATUSES.has(status);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── Main API Function ───────────────────────────────────────────────────────

/**
 * Make an API request with retry, timeout, and offline awareness.
 *
 * @param path - API path (e.g., '/api/pillars'). Prepended with API_BASE_URL.
 * @param opts - Request options
 * @returns Parsed JSON response
 * @throws {OfflineError} if device is offline
 * @throws {TimeoutError} if request exceeds timeout
 * @throws {ApiError} for HTTP error responses (after retries exhausted)
 */
export async function apiRequest<T = unknown>(
  path: string,
  opts: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const {
    method = 'GET',
    body,
    token,
    headers: extraHeaders = {},
    timeout = 15_000,
    maxRetries = 3,
    retryBaseDelay = 1_000,
    noRetry = false,
    signal: externalSignal,
  } = opts;

  // Offline check
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    logger.warn('apiClient', 'Request blocked — device is offline', { path });
    throw new OfflineError();
  }

  const url = `${API_BASE_URL}${path}`;
  const headers: Record<string, string> = {
    ...extraHeaders,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let lastError: Error | null = null;
  const attempts = noRetry ? 1 : maxRetries;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    // If caller passes an external signal, abort when it fires
    const onExternalAbort = () => controller.abort();
    externalSignal?.addEventListener('abort', onExternalAbort);

    try {
      const res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);

      // Parse JSON (handle empty responses gracefully)
      let json: ApiResponse<T>;
      const text = await res.text();
      try {
        json = text ? JSON.parse(text) : { ok: res.ok };
      } catch {
        json = { ok: false, error: 'Invalid server response' };
      }

      // Success
      if (res.ok && json.ok !== false) {
        if (attempt > 1) {
          logger.info('apiClient', `Request succeeded on attempt ${attempt}`, { path, method });
        }
        return json;
      }

      // Non-retryable client error (4xx except 408, 429)
      if (!isRetryable(res.status)) {
        throw new ApiError(
          json.error ?? `HTTP ${res.status}`,
          res.status,
          json.error ?? 'client_error',
          false,
        );
      }

      // Retryable error — log and continue loop
      lastError = new ApiError(
        json.error ?? `HTTP ${res.status}`,
        res.status,
        json.error ?? 'server_error',
        true,
      );

      logger.warn('apiClient', `Retryable error (attempt ${attempt}/${attempts})`, {
        path,
        status: res.status,
        error: json.error,
      });
    } catch (err) {
      clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);

      if (err instanceof ApiError) throw err; // already classified

      if (err instanceof DOMException && err.name === 'AbortError') {
        if (externalSignal?.aborted) throw err; // caller cancelled
        lastError = new TimeoutError(timeout);
        logger.warn('apiClient', `Request timed out (attempt ${attempt}/${attempts})`, {
          path,
          timeoutMs: timeout,
        });
      } else {
        // Network error (retryable)
        lastError = err instanceof Error ? err : new Error(String(err));
        logger.warn('apiClient', `Network error (attempt ${attempt}/${attempts})`, {
          path,
          error: lastError.message,
        });
      }
    }

    // Exponential backoff before next attempt
    if (attempt < attempts) {
      const delay = retryBaseDelay * Math.pow(2, attempt - 1);
      const jitter = delay * 0.2 * Math.random();
      await sleep(delay + jitter);
    }
  }

  // All retries exhausted
  logger.error('apiClient', `All ${attempts} attempts failed`, { path, method });
  throw lastError ?? new Error('Request failed');
}

// ─── Convenience Methods ─────────────────────────────────────────────────────

export const api = {
  get<T = unknown>(path: string, token?: string, opts?: Omit<RequestOptions, 'method' | 'token'>) {
    return apiRequest<T>(path, { ...opts, method: 'GET', token });
  },
  post<T = unknown>(path: string, body: unknown, token?: string, opts?: Omit<RequestOptions, 'method' | 'token' | 'body'>) {
    return apiRequest<T>(path, { ...opts, method: 'POST', body, token });
  },
  patch<T = unknown>(path: string, body: unknown, token?: string, opts?: Omit<RequestOptions, 'method' | 'token' | 'body'>) {
    return apiRequest<T>(path, { ...opts, method: 'PATCH', body, token });
  },
  delete<T = unknown>(path: string, token?: string, opts?: Omit<RequestOptions, 'method' | 'token'>) {
    return apiRequest<T>(path, { ...opts, method: 'DELETE', token });
  },
};
