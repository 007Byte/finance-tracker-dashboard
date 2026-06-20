/**
 * src/utils/validation.ts
 * Zod-based form validation schemas.
 * Install: npm install zod
 *
 * Each schema returns a typed result — use .safeParse() for safe validation.
 */

import { z } from 'zod';
import type { HouseholdType } from '../types/index.js';

// ─────────────────────────────────────────────
// Reusable field validators
// ─────────────────────────────────────────────

const pinField = z
  .string()
  .regex(
    /^(\d{4,12}|.{8,64})$/,
    'PIN must be 4–12 digits or a password of 8–64 characters'
  );

const displayNameField = z
  .string()
  .min(2, 'Display name must be at least 2 characters')
  .max(64, 'Display name must be 64 characters or fewer')
  .regex(/^[a-zA-Z0-9\s\-'.]+$/, 'Display name contains invalid characters');

const amountField = z
  .number()
  .finite('Amount must be a valid number')
  .min(-999_000_000_000, 'Amount is too low')
  .max(999_000_000_000, 'Amount is too high');

// ─────────────────────────────────────────────
// Auth Schemas
// ─────────────────────────────────────────────

export const SetupSchema = z.object({
  household_name: z
    .string()
    .min(2, 'Household name must be at least 2 characters')
    .max(64, 'Household name must be 64 characters or fewer'),
  household_type: z.enum(['single', 'couple', 'family', 'multi_gen', 'business'] as const),
  admin_display_name: displayNameField,
  pin: pinField,
  pin_confirm: pinField,
}).strict().refine((data) => data.pin === data.pin_confirm, {
  message: 'PINs do not match',
  path: ['pin_confirm'],
});

export type SetupFormData = z.infer<typeof SetupSchema>;

export const LoginSchema = z.object({
  household_id: z.string().uuid('Invalid household ID'),
  pin: pinField,
}).strict();

export type LoginFormData = z.infer<typeof LoginSchema>;

// ─────────────────────────────────────────────
// Profile Schemas
// ─────────────────────────────────────────────

export const ProfileSchema = z.object({
  display_name: displayNameField,
  role: z.enum(['admin', 'viewer', 'contributor', 'junior'] as const),
  profile_type: z.enum(['adult', 'child', 'grandparent'] as const),
}).strict();

export type ProfileFormData = z.infer<typeof ProfileSchema>;

// ─────────────────────────────────────────────
// Income Pillar Schemas
// ─────────────────────────────────────────────

export const PillarSchema = z.object({
  name: z
    .string()
    .min(2, 'Pillar name must be at least 2 characters')
    .max(64, 'Pillar name must be 64 characters or fewer'),
  type: z.enum([
    'employment', 'freelance', 'rental', 'dividends', 'interest',
    'royalties', 'crypto_yield', 'business', 'pension', 'other',
  ] as const),
  monthly_amount: amountField.min(0, 'Monthly amount must be positive'),
  is_passive: z.boolean(),
}).strict();

export type PillarFormData = z.infer<typeof PillarSchema>;

// ─────────────────────────────────────────────
// Account Schemas
// ─────────────────────────────────────────────

export const AccountSchema = z.object({
  nickname: z.string().min(2).max(64),
  institution: z.string().min(2).max(128),
  type: z.enum([
    'checking', 'savings', 'investment', 'retirement', 'crypto', 'real_estate', 'other',
  ] as const),
  balance: amountField,
  currency: z.string().length(3, 'Currency must be a 3-letter code (e.g. USD)').default('USD'),
  is_asset: z.boolean().default(true),
}).strict();

export type AccountFormData = z.infer<typeof AccountSchema>;

// ─────────────────────────────────────────────
// Transaction Schemas
// ─────────────────────────────────────────────

export const TransactionSchema = z.object({
  amount: amountField,
  category: z.string().min(1).max(64),
  description: z.string().min(1).max(256),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  is_recurring: z.boolean().default(false),
  account_id: z.string().uuid(),
}).strict();

export type TransactionFormData = z.infer<typeof TransactionSchema>;

// ─────────────────────────────────────────────
// Goal Schemas
// ─────────────────────────────────────────────

export const GoalSchema = z.object({
  name: z.string().min(2).max(128),
  target_amount: amountField.min(1, 'Goal target must be at least $1'),
  current_amount: amountField.min(0).default(0),
  target_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  category: z.string().min(1).max(64),
}).strict();

export type GoalFormData = z.infer<typeof GoalSchema>;

// ─────────────────────────────────────────────
// Tax Vehicle Schema
// ─────────────────────────────────────────────

export const TaxVehicleSchema = z.object({
  type: z.enum([
    '401k', 'roth_ira', 'traditional_ira', 'hsa', '529',
    'solo_401k', 'sep_ira', 'ugma_utma', 'other',
  ] as const),
  institution: z.string().min(2).max(128),
  annual_contribution_limit: amountField.min(0, 'Limit must be non-negative'),
  ytd_contribution: amountField.min(0, 'YTD contribution must be non-negative').optional(),
  balance: amountField.min(0, 'Balance must be non-negative').optional(),
  year: z.number().int().min(2000).max(2100).optional(),
}).strict();

export type TaxVehicleFormData = z.infer<typeof TaxVehicleSchema>;

// ─────────────────────────────────────────────
// Crypto Wallet Schema
// ─────────────────────────────────────────────

export const CryptoWalletSchema = z.object({
  nickname: z.string().min(2).max(64),
  chain: z.enum([
    'bitcoin', 'ethereum', 'solana', 'polygon', 'bnb', 'avalanche', 'other',
  ] as const),
  wallet_address: z
    .string()
    .min(10, 'Wallet address is too short')
    .max(128, 'Wallet address is too long')
    .regex(/^[a-zA-Z0-9]+$/, 'Wallet address can only contain letters and numbers'),
  // SECURITY: Never accept private_key as a field — it must not exist in this schema
}).strict();

export type CryptoWalletFormData = z.infer<typeof CryptoWalletSchema>;

// ─────────────────────────────────────────────
// Helper: format Zod errors for display
// ─────────────────────────────────────────────

export function formatZodErrors(
  errors: z.ZodError
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of errors.issues) {
    const key = issue.path.join('.');
    result[key] = issue.message;
  }
  return result;
}

export { z };
export type { HouseholdType };
