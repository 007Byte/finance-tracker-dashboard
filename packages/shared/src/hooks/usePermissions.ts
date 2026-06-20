/**
 * src/hooks/usePermissions.ts
 * Returns what the currently active profile is allowed to do.
 * Used to show/hide UI elements and guard routes.
 */

import { useMemo } from 'react';
import type { ProfileRole, ProfileType } from '../types/index.js';

interface Permissions {
  canViewAllProfiles: boolean;      // admin only
  canEditProfiles: boolean;         // admin only
  canAddProfiles: boolean;          // admin only
  canDeleteProfiles: boolean;       // admin only
  canViewFinancials: boolean;       // admin + contributor
  canAddTransactions: boolean;      // admin + contributor
  canEditBudgets: boolean;          // admin + contributor
  canViewCommunity: boolean;        // adults only (not juniors)
  canMakeContributions: boolean;    // all adults (grandparent-specific feature)
  canViewInvestments: boolean;      // admin + contributor
  canAccessTaxHub: boolean;         // admin only
  canAccessCrypto: boolean;         // admin + contributor (not juniors)
  canViewOtherScores: boolean;      // admin + contributor
  isJunior: boolean;                // child/junior role
  isGrandparent: boolean;           // grandparent profile type
  isAdmin: boolean;
}

export function usePermissions(
  role: ProfileRole | null,
  profileType: ProfileType | null
): Permissions {
  return useMemo<Permissions>(() => {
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
      canMakeContributions: isAdult, // grandparents can contribute to grandkids' goals
      canViewInvestments: isAdmin || isContributor,
      canAccessTaxHub: isAdmin,
      canAccessCrypto: isAdmin || isContributor,
      canViewOtherScores: isAdmin || isContributor,
      isJunior,
      isGrandparent,
      isAdmin,
    };
  }, [role, profileType]);
}
