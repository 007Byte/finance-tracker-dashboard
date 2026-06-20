/**
 * server/db/init.ts
 * Database initialization — runs all pending SQL migrations in order.
 * Safe to run multiple times (all migrations use IF NOT EXISTS / OR IGNORE).
 *
 * Usage:
 *   npm run db:init      (standalone)
 *   initDatabase()       (called automatically when server starts)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

export function initDatabase(): void {
  console.log('[DB] Initializing WealthUp database...');

  // Get all .sql migration files, sorted by filename
  const migrationFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  // Ensure schema_migrations table exists first (bootstrapping)
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Get already-applied migrations
  const applied = db
    .prepare('SELECT version FROM schema_migrations')
    .all()
    .map((row) => (row as { version: string }).version);

  let ran = 0;
  for (const file of migrationFiles) {
    const version = file.replace('.sql', '');
    if (applied.includes(version)) {
      console.log(`[DB] ✓ Already applied: ${version}`);
      continue;
    }

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf-8');

    // Run migration in a transaction for atomicity
    const runMigration = db.transaction(() => {
      db.exec(sql);
    });

    runMigration();
    console.log(`[DB] ✅ Applied migration: ${version}`);
    ran++;
  }

  if (ran === 0) {
    console.log('[DB] ✓ Database is up to date.');
  } else {
    console.log(`[DB] ✅ Applied ${ran} migration(s). Database ready.`);
  }
}

// Allow running as standalone script: tsx server/db/init.ts
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  initDatabase();
  process.exit(0);
}
