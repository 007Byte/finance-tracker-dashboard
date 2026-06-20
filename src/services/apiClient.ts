/**
 * Compatibility shim — services/apiClient.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/services/apiClient.ts
 */
export * from '@wealthup/shared/services/apiClient';
