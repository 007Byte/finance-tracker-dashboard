/**
 * src/utils/validation.test.ts
 * Tests for Zod validation schemas.
 * Verifies M-1 fix: all schemas reject unknown keys (.strict()).
 */

import { describe, it, expect } from 'vitest';
import {
  SetupSchema,
  LoginSchema,
  ProfileSchema,
  PillarSchema,
  AccountSchema,
  TransactionSchema,
  GoalSchema,
  TaxVehicleSchema,
  CryptoWalletSchema,
  formatZodErrors,
} from './validation.js';

// ─── SetupSchema ──────────────────────────────────────────────────────────────

describe('SetupSchema', () => {
  const validSetup = {
    household_name: 'Test Family',
    household_type: 'family' as const,
    admin_display_name: 'John',
    pin: '1234',
    pin_confirm: '1234',
  };

  it('accepts valid setup data', () => {
    const result = SetupSchema.safeParse(validSetup);
    expect(result.success).toBe(true);
  });

  it('rejects mismatched PINs', () => {
    const result = SetupSchema.safeParse({ ...validSetup, pin_confirm: '5678' });
    expect(result.success).toBe(false);
  });

  it('rejects unknown keys (M-1 fix)', () => {
    const result = SetupSchema.safeParse({ ...validSetup, evil_field: 'injected' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid household type', () => {
    const result = SetupSchema.safeParse({ ...validSetup, household_type: 'invalid' });
    expect(result.success).toBe(false);
  });
});

// ─── LoginSchema ──────────────────────────────────────────────────────────────

describe('LoginSchema', () => {
  it('accepts valid login', () => {
    const result = LoginSchema.safeParse({
      household_id: '550e8400-e29b-41d4-a716-446655440000',
      pin: '1234',
    });
    expect(result.success).toBe(true);
  });

  it('rejects non-UUID household_id', () => {
    const result = LoginSchema.safeParse({ household_id: 'not-a-uuid', pin: '1234' });
    expect(result.success).toBe(false);
  });

  it('rejects unknown keys (M-1 fix)', () => {
    const result = LoginSchema.safeParse({
      household_id: '550e8400-e29b-41d4-a716-446655440000',
      pin: '1234',
      admin: true,
    });
    expect(result.success).toBe(false);
  });
});

// ─── CryptoWalletSchema (security-critical) ──────────────────────────────────

describe('CryptoWalletSchema', () => {
  const validWallet = {
    nickname: 'My BTC Wallet',
    chain: 'bitcoin' as const,
    wallet_address: 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
  };

  it('accepts valid wallet', () => {
    const result = CryptoWalletSchema.safeParse(validWallet);
    expect(result.success).toBe(true);
  });

  it('NEVER accepts private_key field (security)', () => {
    const result = CryptoWalletSchema.safeParse({
      ...validWallet,
      private_key: '5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ',
    });
    expect(result.success).toBe(false);
  });

  it('rejects wallet addresses with special characters', () => {
    const result = CryptoWalletSchema.safeParse({
      ...validWallet,
      wallet_address: 'bc1q<script>alert(1)</script>',
    });
    expect(result.success).toBe(false);
  });

  it('rejects unknown keys (M-1 fix)', () => {
    const result = CryptoWalletSchema.safeParse({
      ...validWallet,
      balance_usd: 50000,
    });
    expect(result.success).toBe(false);
  });
});

// ─── PillarSchema ─────────────────────────────────────────────────────────────

describe('PillarSchema', () => {
  it('accepts valid pillar', () => {
    const result = PillarSchema.safeParse({
      name: 'Salary',
      type: 'employment',
      monthly_amount: 5000,
      is_passive: false,
    });
    expect(result.success).toBe(true);
  });

  it('rejects negative amounts', () => {
    const result = PillarSchema.safeParse({
      name: 'Salary',
      type: 'employment',
      monthly_amount: -100,
      is_passive: false,
    });
    expect(result.success).toBe(false);
  });
});

// ─── TaxVehicleSchema ─────────────────────────────────────────────────────────

describe('TaxVehicleSchema', () => {
  it('accepts valid tax vehicle', () => {
    const result = TaxVehicleSchema.safeParse({
      type: 'roth_ira',
      institution: 'Vanguard',
      annual_contribution_limit: 7000,
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid vehicle type', () => {
    const result = TaxVehicleSchema.safeParse({
      type: 'crypto_ira',
      institution: 'Scam Inc',
      annual_contribution_limit: 999999,
    });
    expect(result.success).toBe(false);
  });
});

// ─── formatZodErrors ─────────────────────────────────────────────────────────

describe('formatZodErrors', () => {
  it('formats errors into field-keyed object', () => {
    const result = LoginSchema.safeParse({ household_id: 'bad', pin: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const formatted = formatZodErrors(result.error);
      expect(formatted).toHaveProperty('household_id');
      expect(formatted).toHaveProperty('pin');
    }
  });
});
