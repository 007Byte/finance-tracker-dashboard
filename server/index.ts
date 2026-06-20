/**
 * server/index.ts
 * WealthUp Express API server.
 *
 * Start with: npm run server
 * Or alongside Vite: npm run dev:all
 * Phase 4: xpRoutes added (XP events, badges, gamification summary)
 * Phase 5: communityRoutes added (strategies, saved, challenges)
 * Phase 6: investmentRoutes added (saved, tracked, summary)
 * Phase 7: coachRoutes added (AI Wealth Coach backend proxy)
 *
 * Security fixes applied:
 *   M-2: Replaced hand-rolled in-memory Map rate limiter with rate-limiter-flexible
 *        (RateLimiterMemory for dev, drop-in swap to RateLimiterRedis for prod)
 *   L-1: Express trust proxy configured from TRUST_PROXY env var — prevents
 *        X-Forwarded-For spoofing; req.ip now correctly resolves the real client IP
 *        when behind a load balancer / reverse proxy
 *   IR-1: Sentry error tracking integration (opt-in via SENTRY_DSN env var)
 *   IR-4: Circuit breaker for Anthropic API in coachRoutes.ts (prevents cascade failure)
 *   IR-5: SQLite backup script at server/db/backup.ts (daily backups with rotation)
 */

import 'dotenv/config';
import express from 'express';
import { initDatabase } from './db/init.js';
import db from './db/client.js';
import { createApp } from './app.js';

const PORT = parseInt(process.env.PORT ?? '3001', 10);
const app = createApp();

// ─── Start ────────────────────────────────────────────────────────────────────
initDatabase();
const server = app.listen(PORT, () => {
  console.log(`\n🚀 WealthUp API server running on http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV ?? 'development'}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});

// ─── Graceful Shutdown ────────────────────────────────────────────────────────────
function gracefulShutdown(signal: string) {
  console.log(`\n⏹ Received ${signal}. Shutting down gracefully...`);
  server.close(() => {
    db.close();
    console.log('✅ Server closed. Database connection released.');
    process.exit(0);
  });
  // Force exit after 10 seconds
  setTimeout(() => {
    console.error('⚠️ Forced shutdown after timeout.');
    process.exit(1);
  }, 10_000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
