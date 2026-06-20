/**
 * Compatibility shim — types/index.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/types/index.ts
 */
export * from '@wealthup/shared/types/index';
