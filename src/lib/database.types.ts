/**
 * Compatibility shim — lib/database.types.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/lib/database.types.ts
 */
export * from '@wealthup/shared/lib/database.types';
