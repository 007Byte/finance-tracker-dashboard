/**
 * Compatibility shim — hooks/useCryptoWallets.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/hooks/useCryptoWallets.ts
 */
export * from '@wealthup/shared/hooks/useCryptoWallets';
