/**
 * Compatibility shim — config/demoMode.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/config/demoMode.ts
 */
export * from '@wealthup/shared/config/demoMode';
