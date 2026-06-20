/**
 * server/app.ts
 * Express app factory for server/index.ts and testing.
 * Exports the configured Express application without starting a server.
 */

import express from 'express';
import db from './db/client.js';
import authRoutes from './auth/authRoutes.js';
import profileRoutes from './profiles/profileRoutes.js';
import pillarRoutes from './pillars/pillarRoutes.js';
import taxRoutes from './tax/taxRoutes.js';
import cryptoRoutes from './crypto/cryptoRoutes.js';
import xpRoutes from './gamification/xpRoutes.js';
import communityRoutes from './community/communityRoutes.js';
import investmentRoutes from './investments/investmentRoutes.js';
import coachRoutes from './aicoach/coachRoutes.js';
import { generalRateLimit, authRateLimit } from './middleware/rateLimiter.js';

let _sentryCapture: ((err: Error, context?: Record<string, unknown>) => void) | null = null;

if (process.env.SENTRY_DSN) {
  // Dynamic import for optional Sentry dependency
  const sentryModule = '@sentry/node';
  // @vite-ignore
  import(sentryModule).then((Sentry) => {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV ?? 'development',
      tracesSampleRate: 0.1,
    });
    _sentryCapture = (err, context) => Sentry.captureException(err, { extra: context });
  }).catch(() => {
    // Sentry not installed, continue without it
  });
}

export function captureError(err: Error, context?: Record<string, unknown>): void {
  _sentryCapture?.(err, context);
}

export function createApp(): express.Express {
  const app = express();

  // ─── Trust Proxy (L-1 Fix) ─────────────────────────────────────────────────
  if (process.env.TRUST_PROXY) {
    const hops = parseInt(process.env.TRUST_PROXY, 10);
    app.set('trust proxy', isNaN(hops) ? process.env.TRUST_PROXY : hops);
  }

  // ─── Security Headers ──────────────────────────────────────────────────────────
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    );
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://*.supabase.co"
    );
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // ─── CORS (dev only — lock down in production) ─────────────────────────────────
  app.use((req, res, next) => {
    const allowedOrigins =
      process.env.NODE_ENV === 'production'
        ? [process.env.APP_URL ?? '']
        : ['http://localhost:3000', 'http://localhost:5173'];

    const origin = req.headers.origin ?? '';
    if (allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Credentials', 'true');

    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // ─── Body Parsing ──────────────────────────────────────────────────────────────
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: false, limit: '10kb' }));

  // ─── Request Timeout ──────────────────────────────────────────────────────────
  app.use((_req, res, next) => {
    res.setTimeout(30_000, () => {
      res.status(408).json({ ok: false, error: 'Request timeout' });
    });
    next();
  });

  // ─── Rate Limiting (M-2 Fix: rate-limiter-flexible, Redis-ready) ─────────────
  app.use(generalRateLimit);

  // ─── Routes ───────────────────────────────────────────────────────────────────
  app.use('/api/auth', authRateLimit, authRoutes);
  app.use('/api/profiles', profileRoutes);
  app.use('/api/pillars', pillarRoutes);
  app.use('/api/tax-vehicles', taxRoutes);
  app.use('/api/crypto-wallets', cryptoRoutes);
  app.use('/api/xp-events', xpRoutes);
  app.use('/api/badges', xpRoutes);
  app.use('/api/gamification', xpRoutes);
  app.use('/api/community', communityRoutes);
  app.use('/api/investments', investmentRoutes);
  app.use('/api/coach', coachRoutes);

  // Health check
  app.get('/api/health', (_req, res) => {
    try {
      const result = db.prepare('SELECT 1 as ok').get() as { ok: number } | undefined;
      if (!result || result.ok !== 1) throw new Error('DB check failed');
      res.json({ ok: true, data: { status: 'healthy', db: 'connected', timestamp: new Date().toISOString() } });
    } catch {
      res.status(503).json({ ok: false, error: 'Database unavailable' });
    }
  });

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ ok: false, error: 'Endpoint not found' });
  });

  // ─── Error Handler ────────────────────────────────────────────────────────────
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[Server Error]', err.message);
    captureError(err);
    const message =
      process.env.NODE_ENV === 'development' ? err.message : 'Internal server error';
    res.status(500).json({ ok: false, error: message });
  });

  return app;
}
