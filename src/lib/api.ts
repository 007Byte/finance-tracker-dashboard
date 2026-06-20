/**
 * Compatibility shim — lib/api.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/lib/api.ts
 */
export * from '@wealthup/shared/lib/api';
