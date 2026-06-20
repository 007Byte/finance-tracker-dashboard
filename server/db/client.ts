/**
 * server/db/client.ts
 * Singleton better-sqlite3 database client.
 * Import `db` anywhere in server code to get the typed database instance.
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : path.resolve(__dirname, '../../data/wealthup.db');

// Ensure the data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH, {
  verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
});

// Performance and safety settings
db.pragma('journal_mode = WAL');   // Write-Ahead Logging for concurrency
db.pragma('foreign_keys = ON');    // Enforce referential integrity
db.pragma('synchronous = NORMAL'); // Balance between safety and speed
db.pragma('busy_timeout = 5000');  // Wait up to 5s for locks instead of failing immediately
db.pragma('cache_size = -20000');  // 20MB cache (negative = KB)
db.pragma('temp_store = MEMORY');  // Keep temp tables in memory

export default db;
