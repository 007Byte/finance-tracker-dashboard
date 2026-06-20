/**
 * Compatibility shim — services/aiCoach.ts
 *
 * Business logic lives in @wealthup/shared.
 * This file re-exports everything so existing imports in src/ keep working
 * without needing to update every component file.
 *
 * @see packages/shared/src/services/aiCoach.ts
 */
export * from '@wealthup/shared/services/aiCoach';
