/**
 * Compatibility shim — config/env.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/config/env.ts
 */
export * from '@wealthup/shared/config/env';
