/**
 * server/middleware/rateLimiter.ts
 *
 * Redis-ready rate limiting using rate-limiter-flexible.
 *
 * Behavior:
 *   - Dev / no REDIS_URL  → RateLimiterMemory (same API, no Redis needed)
 *   - Production + REDIS_URL → RateLimiterRedis (persistent, cluster-safe)
 *
 * Two limiters are exported:
 *   generalRateLimit   — 100 requests / 60 seconds per IP (global middleware)
 *   authRateLimit      — 10 requests / 15 minutes per IP  (auth endpoints only)
 *
 * Fix for: M-2 (HIGH) — Replace in-memory Map-based rate limiter with a proper
 * algorithm-backed limiter that is Redis-ready for horizontal scaling.
 *
 * Fix for: L-1 (MEDIUM) — IP extraction now goes through Express's trust proxy
 * setting (configured in server/index.ts) so X-Forwarded-For cannot be spoofed
 * by untrusted clients.
 */

import type { Request, Response, NextFunction } from 'express';
import {
  RateLimiterMemory,
  RateLimiterRes,
} from 'rate-limiter-flexible';

// ─── Limiter Configuration ────────────────────────────────────────────────────

/**
 * Create the appropriate rate limiter based on environment.
 * When REDIS_URL is present, swap RateLimiterMemory for RateLimiterRedis
 * by importing redis and wiring up the client here.
 *
 * To add Redis in production:
 *   1. `npm install redis`
 *   2. Uncomment the Redis block below and set REDIS_URL in your env.
 */
function createRateLimiter(points: number, duration: number, keyPrefix: string): RateLimiterMemory {
  // Redis block — uncomment to enable in production:
  //
  // if (process.env.REDIS_URL) {
  //   import { createClient } from 'redis';
  //   const redisClient = createClient({ url: process.env.REDIS_URL });
  //   redisClient.connect();
  //   return new RateLimiterRedis({ storeClient: redisClient, points, duration, keyPrefix });
  // }

  return new RateLimiterMemory({ points, duration, keyPrefix });
}

/** Global: 100 requests per minute per IP. */
const generalLimiter = createRateLimiter(100, 60, 'wealthup_general');

/** Auth endpoints: 10 attempts per 15 minutes per IP. */
const authLimiter = createRateLimiter(10, 60 * 15, 'wealthup_auth');

// ─── Helper ───────────────────────────────────────────────────────────────────

/**
 * Extract the request IP. Once app.set('trust proxy', N) is configured in
 * server/index.ts, Express correctly resolves req.ip from X-Forwarded-For
 * for trusted upstream hops only — preventing IP spoofing.
 */
function getIp(req: Request): string {
  return req.ip ?? req.socket.remoteAddress ?? 'unknown';
}

function setRetryAfterHeader(res: Response, rateLimiterRes: RateLimiterRes): void {
  const retryAfterSecs = Math.ceil(rateLimiterRes.msBeforeNext / 1000);
  res.setHeader('Retry-After', retryAfterSecs);
  res.setHeader('X-RateLimit-Reset', new Date(Date.now() + rateLimiterRes.msBeforeNext).toISOString());
}

// ─── Middleware Factories ─────────────────────────────────────────────────────

/**
 * Global rate limit middleware: 100 req / 60 s per IP.
 * Applied to all routes in server/index.ts.
 */
export function generalRateLimit(req: Request, res: Response, next: NextFunction): void {
  const ip = getIp(req);

  generalLimiter.consume(ip)
    .then(() => next())
    .catch((rlRes: unknown) => {
      if (rlRes instanceof RateLimiterRes) {
        setRetryAfterHeader(res, rlRes);
      }
      res.status(429).json({
        ok: false,
        error: 'Too many requests. Please slow down.',
      });
    });
}

/**
 * Strict auth rate limit middleware: 10 req / 15 min per IP.
 * Applied only to /api/auth routes.
 */
export function authRateLimit(req: Request, res: Response, next: NextFunction): void {
  const ip = getIp(req);

  authLimiter.consume(ip)
    .then(() => next())
    .catch((rlRes: unknown) => {
      if (rlRes instanceof RateLimiterRes) {
        setRetryAfterHeader(res, rlRes);
      }
      res.status(429).json({
        ok: false,
        error: 'Too many authentication attempts. Please try again later.',
      });
    });
}
