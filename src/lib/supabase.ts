/**
 * Compatibility shim — lib/supabase.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/lib/supabase.ts
 */
export * from '@wealthup/shared/lib/supabase';
