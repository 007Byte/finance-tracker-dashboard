/**
 * Compatibility shim — services/logger.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/services/logger.ts
 */
export * from '@wealthup/shared/services/logger';
