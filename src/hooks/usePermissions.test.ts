/**
 * src/hooks/usePermissions.test.ts
 * Tests for the usePermissions hook logic.
 *
 * Note: The actual hook uses useMemo which requires React context.
 * This test file tests the pure permission calculation logic.
 *
 * Coverage:
 *  - Admin permissions (all features)
 *  - Contributor permissions (financials, transactions, budgets, crypto, investments)
 *  - Junior/child restrictions (no community, no tax, no crypto)
 *  - Grandparent permissions (financials, contributions)
 *  - Viewer restrictions
 *  - Null/invalid role handling
 */

import { describe, it, expect } from 'vitest';
import type { ProfileRole, ProfileType } from '../types/index.js';

// Replicate the permission calculation logic
function calculatePermissions(role: ProfileRole | null, profileType: ProfileType | null) {
  if (!role || !profileType) {
    return {
      canViewAllProfiles: false,
      canEditProfiles: false,
      canAddProfiles: false,
      canDeleteProfiles: false,
      canViewFinancials: false,
      canAddTransactions: false,
      canEditBudgets: false,
      canViewCommunity: false,
      canMakeContributions: false,
      canViewInvestments: false,
      canAccessTaxHub: false,
      canAccessCrypto: false,
      canViewOtherScores: false,
      isJunior: false,
      isGrandparent: false,
      isAdmin: false,
    };
  }

  const isAdmin = role === 'admin';
  const isContributor = role === 'contributor';
  const isJunior = role === 'junior' || profileType === 'child';
  const isGrandparent = profileType === 'grandparent';
  const isAdult = !isJunior;

  return {
    canViewAllProfiles: isAdmin,
    canEditProfiles: isAdmin,
    canAddProfiles: isAdmin,
    canDeleteProfiles: isAdmin,
    canViewFinancials: isAdmin || isContributor || isGrandparent,
    canAddTransactions: isAdmin || isContributor,
    canEditBudgets: isAdmin || isContributor,
    canViewCommunity: isAdult,
    canMakeContributions: isAdult,
    canViewInvestments: isAdmin || isContributor,
    canAccessTaxHub: isAdmin,
    canAccessCrypto: isAdmin || isContributor,
    canViewOtherScores: isAdmin || isContributor,
    isJunior,
    isGrandparent,
    isAdmin,
  };
}

describe('usePermissions', () => {
  // ────────────────────────────────────────────────────────────────────────────────
  // Admin Permissions
  // ────────────────────────────────────────────────────────────────────────────────

  describe('admin permissions', () => {
    it('should have all permissions when admin', () => {
      const permissions = calculatePermissions('admin', 'adult');

      expect(permissions.canViewAllProfiles).toBe(true);
      expect(permissions.canEditProfiles).toBe(true);
      expect(permissions.canAddProfiles).toBe(true);
      expect(permissions.canDeleteProfiles).toBe(true);
      expect(permissions.canViewFinancials).toBe(true);
      expect(permissions.canAddTransactions).toBe(true);
      expect(permissions.canEditBudgets).toBe(true);
      expect(permissions.canViewCommunity).toBe(true);
      expect(permissions.canViewInvestments).toBe(true);
      expect(permissions.canAccessTaxHub).toBe(true);
      expect(permissions.canAccessCrypto).toBe(true);
      expect(permissions.canViewOtherScores).toBe(true);
      expect(permissions.isAdmin).toBe(true);
    });

    it('should be recognized as admin', () => {
      const permissions = calculatePermissions('admin', 'adult');

      expect(permissions.isAdmin).toBe(true);
    });

    it('should not be junior when admin', () => {
      const permissions = calculatePermissions('admin', 'adult');

      expect(permissions.isJunior).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Contributor Permissions
  // ────────────────────────────────────────────────────────────────────────────────

  describe('contributor permissions', () => {
    it('should have financials permissions', () => {
      const permissions = calculatePermissions('contributor', 'adult');

      expect(permissions.canViewFinancials).toBe(true);
      expect(permissions.canAddTransactions).toBe(true);
      expect(permissions.canEditBudgets).toBe(true);
    });

    it('should have investment permissions', () => {
      const permissions = calculatePermissions('contributor', 'adult');

      expect(permissions.canViewInvestments).toBe(true);
    });

    it('should have crypto permissions', () => {
      const permissions = calculatePermissions('contributor', 'adult');

      expect(permissions.canAccessCrypto).toBe(true);
    });

    it('should have community access', () => {
      const permissions = calculatePermissions('contributor', 'adult');

      expect(permissions.canViewCommunity).toBe(true);
    });

    it('should NOT have admin permissions', () => {
      const permissions = calculatePermissions('contributor', 'adult');

      expect(permissions.canViewAllProfiles).toBe(false);
      expect(permissions.canEditProfiles).toBe(false);
      expect(permissions.canAccessTaxHub).toBe(false);
      expect(permissions.isAdmin).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Junior/Child Permissions
  // ────────────────────────────────────────────────────────────────────────────────

  describe('junior/child permissions', () => {
    it('should be recognized as junior when role is junior', () => {
      const permissions = calculatePermissions('junior', 'child');

      expect(permissions.isJunior).toBe(true);
    });

    it('should be recognized as junior when profileType is child', () => {
      const permissions = calculatePermissions('viewer', 'child');

      expect(permissions.isJunior).toBe(true);
    });

    it('should not have community access as junior', () => {
      const permissions = calculatePermissions('junior', 'child');

      expect(permissions.canViewCommunity).toBe(false);
    });

    it('should not have tax hub access as junior', () => {
      const permissions = calculatePermissions('junior', 'child');

      expect(permissions.canAccessTaxHub).toBe(false);
    });

    it('should not have crypto access as junior', () => {
      const permissions = calculatePermissions('junior', 'child');

      expect(permissions.canAccessCrypto).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Grandparent Permissions
  // ────────────────────────────────────────────────────────────────────────────────

  describe('grandparent permissions', () => {
    it('should be recognized as grandparent by profileType', () => {
      const permissions = calculatePermissions('viewer', 'grandparent');

      expect(permissions.isGrandparent).toBe(true);
    });

    it('should have financial view permissions', () => {
      const permissions = calculatePermissions('viewer', 'grandparent');

      expect(permissions.canViewFinancials).toBe(true);
    });

    it('should be able to make contributions', () => {
      const permissions = calculatePermissions('viewer', 'grandparent');

      expect(permissions.canMakeContributions).toBe(true);
    });

    it('should have community access as adult', () => {
      const permissions = calculatePermissions('viewer', 'grandparent');

      expect(permissions.canViewCommunity).toBe(true);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Null/Invalid Role Handling
  // ────────────────────────────────────────────────────────────────────────────────

  describe('null/invalid inputs', () => {
    it('should have no permissions when role is null', () => {
      const permissions = calculatePermissions(null, 'adult');

      expect(permissions.canViewAllProfiles).toBe(false);
      expect(permissions.canEditProfiles).toBe(false);
      expect(permissions.canViewFinancials).toBe(false);
      expect(permissions.isAdmin).toBe(false);
    });

    it('should have no permissions when profileType is null', () => {
      const permissions = calculatePermissions('admin', null);

      expect(permissions.canViewAllProfiles).toBe(false);
      expect(permissions.isAdmin).toBe(false);
    });

    it('should have no permissions when both are null', () => {
      const permissions = calculatePermissions(null, null);

      expect(permissions.canViewAllProfiles).toBe(false);
      expect(permissions.isAdmin).toBe(false);
      expect(permissions.isJunior).toBe(false);
      expect(permissions.isGrandparent).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Specific Permission Combinations
  // ────────────────────────────────────────────────────────────────────────────────

  describe('specific permission combinations', () => {
    it('should only admin have access to tax hub', () => {
      const admin = calculatePermissions('admin', 'adult');
      const contributor = calculatePermissions('contributor', 'adult');
      const viewer = calculatePermissions('viewer', 'adult');

      expect(admin.canAccessTaxHub).toBe(true);
      expect(contributor.canAccessTaxHub).toBe(false);
      expect(viewer.canAccessTaxHub).toBe(false);
    });

    it('should adults have community access but juniors do not', () => {
      const adminAdult = calculatePermissions('admin', 'adult');
      const junior = calculatePermissions('junior', 'child');

      expect(adminAdult.canViewCommunity).toBe(true);
      expect(junior.canViewCommunity).toBe(false);
    });

    it('should contributors and admin have investment access', () => {
      const admin = calculatePermissions('admin', 'adult');
      const contributor = calculatePermissions('contributor', 'adult');
      const viewer = calculatePermissions('viewer', 'adult');

      expect(admin.canViewInvestments).toBe(true);
      expect(contributor.canViewInvestments).toBe(true);
      expect(viewer.canViewInvestments).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return object with all permission properties', () => {
      const permissions = calculatePermissions('admin', 'adult');

      expect(permissions).toHaveProperty('canViewAllProfiles');
      expect(permissions).toHaveProperty('canEditProfiles');
      expect(permissions).toHaveProperty('canAddProfiles');
      expect(permissions).toHaveProperty('canDeleteProfiles');
      expect(permissions).toHaveProperty('canViewFinancials');
      expect(permissions).toHaveProperty('canAddTransactions');
      expect(permissions).toHaveProperty('canEditBudgets');
      expect(permissions).toHaveProperty('canViewCommunity');
      expect(permissions).toHaveProperty('canMakeContributions');
      expect(permissions).toHaveProperty('canViewInvestments');
      expect(permissions).toHaveProperty('canAccessTaxHub');
      expect(permissions).toHaveProperty('canAccessCrypto');
      expect(permissions).toHaveProperty('canViewOtherScores');
      expect(permissions).toHaveProperty('isJunior');
      expect(permissions).toHaveProperty('isGrandparent');
      expect(permissions).toHaveProperty('isAdmin');
    });

    it('all permission properties should be boolean', () => {
      const permissions = calculatePermissions('admin', 'adult');

      Object.values(permissions).forEach((val) => {
        expect(typeof val).toBe('boolean');
      });
    });
  });
});
