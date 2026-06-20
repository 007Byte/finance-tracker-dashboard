#!/usr/bin/env node
/**
 * server/db/backup.ts
 * SQLite database backup script.
 *
 * Usage:
 *   Run manually: npx tsx server/db/backup.ts
 *   Or schedule via cron: 0 2 * * * cd /path/to/project && npx tsx server/db/backup.ts
 *
 * IR-5 Infrastructure Fix:
 *   Creates daily backups of the SQLite database and rotates old backups.
 *   Keeps only the last 7 backups to avoid disk space issues.
 */

import fs from 'fs';
import path from 'path';

// Determine DB path (mirrors server/db/client.ts)
const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : path.resolve(process.cwd(), 'data/wealthup.db');

// Backup directory next to the DB file
const BACKUP_DIR = path.join(path.dirname(DB_PATH), 'backups');
const MAX_BACKUPS = 7;

/**
 * Format a date as YYYY-MM-DD-HHmmss
 */
function formatTimestamp(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day}-${hours}${minutes}${seconds}`;
}

/**
 * Extract the timestamp from a backup filename.
 * Returns the timestamp string or null if not a valid backup file.
 */
function extractTimestamp(filename: string): string | null {
  const match = filename.match(/^wealthup-(\d{4}-\d{2}-\d{2}-\d{6})\.db$/);
  return match ? match[1] : null;
}

/**
 * Create a backup of the database and rotate old backups.
 */
async function createBackup(): Promise<void> {
  const timestamp = new Date();
  const timestampStr = formatTimestamp(timestamp);

  try {
    // Check if DB file exists
    if (!fs.existsSync(DB_PATH)) {
      console.error(`[Backup] Error: Database file not found at ${DB_PATH}`);
      process.exit(1);
    }

    // Create backup directory if it doesn't exist
    if (!fs.existsSync(BACKUP_DIR)) {
      fs.mkdirSync(BACKUP_DIR, { recursive: true });
      console.log(`[Backup] Created backup directory: ${BACKUP_DIR}`);
    }

    // Copy DB file to backups directory
    const backupFilename = `wealthup-${timestampStr}.db`;
    const backupPath = path.join(BACKUP_DIR, backupFilename);

    fs.copyFileSync(DB_PATH, backupPath);
    const stats = fs.statSync(backupPath);
    console.log(`[Backup] ✅ Successfully created backup: ${backupFilename} (${(stats.size / 1024 / 1024).toFixed(2)} MB) at ${timestamp.toISOString()}`);

    // List all backups and rotate if necessary
    const files = fs.readdirSync(BACKUP_DIR).filter((f) => {
      const ts = extractTimestamp(f);
      return ts !== null;
    });

    files.sort();

    if (files.length > MAX_BACKUPS) {
      const filesToDelete = files.slice(0, files.length - MAX_BACKUPS);
      for (const file of filesToDelete) {
        const filePath = path.join(BACKUP_DIR, file);
        fs.unlinkSync(filePath);
        console.log(`[Backup] 🗑️  Deleted old backup: ${file}`);
      }
      console.log(`[Backup] Rotated backups: kept last ${MAX_BACKUPS}, deleted ${filesToDelete.length}`);
    }

    console.log(`[Backup] 📦 Current backups (${files.length}/${MAX_BACKUPS}): ${files.join(', ')}`);
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error(`[Backup] ❌ Failed to create backup: ${errMsg}`);
    process.exit(1);
  }
}

// Run immediately
createBackup().catch(() => {
  // Error already logged
  process.exit(1);
});
