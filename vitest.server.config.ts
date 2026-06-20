/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import path from 'path';

/**
 * vitest.server.config.ts
 * Vitest configuration for server integration tests.
 * Uses 'node' environment instead of 'jsdom' to allow native modules like better-sqlite3.
 *
 * Run with: vitest run --config vitest.server.config.ts
 */

export default defineConfig({
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(__dirname, '.') },
      { find: /^@wealthup\/shared\/(.*)$/, replacement: `${path.resolve(__dirname, 'packages/shared/src')}/$1` },
      { find: '@wealthup/shared', replacement: path.resolve(__dirname, 'packages/shared/src/index.ts') },
    ],
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['server/**/*.test.ts'],
    css: false,
  },
});
