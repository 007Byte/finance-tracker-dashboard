/**
 * Compatibility shim — config/tierInvestments.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/config/tierInvestments.ts
 */
export * from '@wealthup/shared/config/tierInvestments';
