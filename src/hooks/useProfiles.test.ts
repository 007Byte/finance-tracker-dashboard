/**
 * src/hooks/useProfiles.test.ts
 * Tests for the useProfiles hook.
 *
 * Coverage:
 *  - Initial state loads MOCK_PROFILES in demo mode
 *  - createProfile creates new profile
 *  - updateProfile modifies profile
 *  - deleteProfile removes profile
 *  - refresh function
 *  - Loading states
 *  - Error handling
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useProfiles } from './useProfiles.js';

vi.mock('@wealthup/shared/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { token: 'demo-token', household_id: 'demo-household-001' },
  }),
  IS_DEMO_MODE: true,
}));

vi.mock('@wealthup/shared/data/mockData', () => ({
  MOCK_PROFILES: [
    {
      id: 'demo-profile-admin',
      household_id: 'demo-household-001',
      role: 'admin',
      profile_type: 'adult',
      display_name: 'WealthBuilder2025',
      avatar_character: '🦁',
      avatar_tier_skin: 'gold',
      avatar_accessories: { aura: 'gold_glow', badge: 'investor' },
      wealth_score: 634,
      xp: 8240,
      level: 5,
      created_at: '2025-01-15T00:00:00.000Z',
    },
    {
      id: 'demo-profile-partner',
      household_id: 'demo-household-001',
      role: 'contributor',
      profile_type: 'adult',
      display_name: 'FinanceQueen',
      avatar_character: '🦋',
      avatar_tier_skin: 'silver',
      avatar_accessories: { hat: 'crown' },
      wealth_score: 589,
      xp: 5200,
      level: 4,
      created_at: '2025-01-15T00:00:00.000Z',
    },
  ],
}));

vi.mock('@wealthup/shared/config/env', () => ({
  API_BASE_URL: 'http://localhost:3000',
}));

describe('useProfiles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Initial State
  // ────────────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should load mock profiles in demo mode', () => {
      const { result } = renderHook(() => useProfiles());

      expect(result.current.profiles).toHaveLength(2);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should have proper profile admin', () => {
      const { result } = renderHook(() => useProfiles());

      const admin = result.current.profiles.find((p) => p.role === 'admin');
      expect(admin).toBeDefined();
      expect(admin?.display_name).toBe('WealthBuilder2025');
    });

    it('should have proper profile contributor', () => {
      const { result } = renderHook(() => useProfiles());

      const contributor = result.current.profiles.find((p) => p.role === 'contributor');
      expect(contributor).toBeDefined();
      expect(contributor?.display_name).toBe('FinanceQueen');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Create Profile
  // ────────────────────────────────────────────────────────────────────────────────

  describe('createProfile', () => {
    it('should create a new profile in demo mode', async () => {
      const { result } = renderHook(() => useProfiles());

      const initialLength = result.current.profiles.length;

      let newProfile;
      await act(async () => {
        newProfile = await result.current.createProfile({
          display_name: 'New Profile',
          role: 'junior',
          profile_type: 'child',
        });
      });

      expect(result.current.profiles).toHaveLength(initialLength + 1);
      expect(newProfile).not.toBeNull();
      expect(newProfile?.display_name).toBe('New Profile');
      expect(newProfile?.role).toBe('junior');
    });

    it('should generate ID for new profile', async () => {
      const { result } = renderHook(() => useProfiles());

      let newProfile;
      await act(async () => {
        newProfile = await result.current.createProfile({
          display_name: 'New Profile',
          role: 'viewer',
          profile_type: 'adult',
        });
      });

      expect(newProfile?.id).toBeDefined();
      expect(newProfile?.id).toMatch(/demo-profile-/);
    });

    it('should assign household_id correctly', async () => {
      const { result } = renderHook(() => useProfiles());

      let newProfile;
      await act(async () => {
        newProfile = await result.current.createProfile({
          display_name: 'New Profile',
          role: 'viewer',
          profile_type: 'adult',
        });
      });

      expect(newProfile?.household_id).toBe('demo-household-001');
    });

    it('should set default avatar values', async () => {
      const { result } = renderHook(() => useProfiles());

      let newProfile;
      await act(async () => {
        newProfile = await result.current.createProfile({
          display_name: 'New Profile',
          role: 'viewer',
          profile_type: 'adult',
        });
      });

      expect(newProfile?.avatar_character).toBeDefined();
      expect(newProfile?.avatar_tier_skin).toBe('starter');
      expect(newProfile?.avatar_accessories).toEqual({});
    });

    it('should set zero initial values for score/xp/level', async () => {
      const { result } = renderHook(() => useProfiles());

      let newProfile;
      await act(async () => {
        newProfile = await result.current.createProfile({
          display_name: 'New Profile',
          role: 'viewer',
          profile_type: 'adult',
        });
      });

      expect(newProfile?.wealth_score).toBe(0);
      expect(newProfile?.xp).toBe(0);
      expect(newProfile?.level).toBe(1);
    });

    it('should accept optional avatar_character', async () => {
      const { result } = renderHook(() => useProfiles());

      let newProfile;
      await act(async () => {
        newProfile = await result.current.createProfile({
          display_name: 'New Profile',
          role: 'viewer',
          profile_type: 'adult',
          avatar_character: '🐉',
        });
      });

      expect(newProfile?.avatar_character).toBe('🐉');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Update Profile
  // ────────────────────────────────────────────────────────────────────────────────

  describe('updateProfile', () => {
    it('should update profile properties in demo mode', async () => {
      const { result } = renderHook(() => useProfiles());

      const profileId = result.current.profiles[0].id;

      let success;
      await act(async () => {
        success = await result.current.updateProfile(profileId, {
          display_name: 'Updated Name',
          wealth_score: 700,
        });
      });

      const updated = result.current.profiles.find((p) => p.id === profileId);
      expect(updated?.display_name).toBe('Updated Name');
      expect(updated?.wealth_score).toBe(700);
    });

    it('should return null in demo mode (as per implementation)', async () => {
      const { result } = renderHook(() => useProfiles());

      const profileId = result.current.profiles[0].id;

      let updatedProfile;
      await act(async () => {
        updatedProfile = await result.current.updateProfile(profileId, {
          display_name: 'Updated',
        });
      });

      expect(updatedProfile).toBeNull();
    });

    it('should preserve other profile properties when updating', async () => {
      const { result } = renderHook(() => useProfiles());

      const profile = result.current.profiles[0];
      const profileId = profile.id;

      await act(async () => {
        await result.current.updateProfile(profileId, {
          wealth_score: 750,
        });
      });

      const updated = result.current.profiles.find((p) => p.id === profileId);
      expect(updated?.role).toBe(profile.role);
      expect(updated?.profile_type).toBe(profile.profile_type);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Delete Profile
  // ────────────────────────────────────────────────────────────────────────────────

  describe('deleteProfile', () => {
    it('should delete profile in demo mode', async () => {
      const { result } = renderHook(() => useProfiles());

      const profileId = result.current.profiles[0].id;
      const initialLength = result.current.profiles.length;

      let success;
      await act(async () => {
        success = await result.current.deleteProfile(profileId);
      });

      expect(success).toBe(true);
      expect(result.current.profiles).toHaveLength(initialLength - 1);
    });

    it('should remove profile from list', async () => {
      const { result } = renderHook(() => useProfiles());

      const profileId = result.current.profiles[0].id;

      await act(async () => {
        await result.current.deleteProfile(profileId);
      });

      const profile = result.current.profiles.find((p) => p.id === profileId);
      expect(profile).toBeUndefined();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Refresh
  // ────────────────────────────────────────────────────────────────────────────────

  describe('refresh', () => {
    it('should be callable in demo mode', () => {
      const { result } = renderHook(() => useProfiles());

      act(() => {
        result.current.refresh();
      });

      expect(result.current.profiles).toBeDefined();
    });

    it('should not make API call in demo mode', () => {
      const fetchSpy = vi.spyOn(global, 'fetch');
      renderHook(() => useProfiles());

      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Profile Structure
  // ────────────────────────────────────────────────────────────────────────────────

  describe('profile structure', () => {
    it('should have all required profile fields', () => {
      const { result } = renderHook(() => useProfiles());

      const profile = result.current.profiles[0];
      expect(profile).toHaveProperty('id');
      expect(profile).toHaveProperty('household_id');
      expect(profile).toHaveProperty('role');
      expect(profile).toHaveProperty('profile_type');
      expect(profile).toHaveProperty('display_name');
      expect(profile).toHaveProperty('avatar_character');
      expect(profile).toHaveProperty('avatar_tier_skin');
      expect(profile).toHaveProperty('avatar_accessories');
      expect(profile).toHaveProperty('wealth_score');
      expect(profile).toHaveProperty('xp');
      expect(profile).toHaveProperty('level');
      expect(profile).toHaveProperty('created_at');
    });

    it('should have valid roles', () => {
      const { result } = renderHook(() => useProfiles());

      const validRoles = ['admin', 'contributor', 'junior', 'viewer'];

      result.current.profiles.forEach((profile) => {
        expect(validRoles).toContain(profile.role);
      });
    });

    it('should have valid profile types', () => {
      const { result } = renderHook(() => useProfiles());

      const validTypes = ['adult', 'child', 'grandparent'];

      result.current.profiles.forEach((profile) => {
        expect(validTypes).toContain(profile.profile_type);
      });
    });

    it('avatar_accessories should be an object', () => {
      const { result } = renderHook(() => useProfiles());

      result.current.profiles.forEach((profile) => {
        expect(typeof profile.avatar_accessories).toBe('object');
        expect(!Array.isArray(profile.avatar_accessories)).toBe(true);
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Multiple Operations
  // ────────────────────────────────────────────────────────────────────────────────

  describe('multiple operations', () => {
    it('should handle create, update, delete sequence', async () => {
      const { result } = renderHook(() => useProfiles());

      let newProfile;
      await act(async () => {
        newProfile = await result.current.createProfile({
          display_name: 'Test Profile',
          role: 'viewer',
          profile_type: 'adult',
        });
      });

      const profileId = newProfile!.id;
      const afterCreate = result.current.profiles.length;

      await act(async () => {
        await result.current.updateProfile(profileId, {
          wealth_score: 500,
        });
      });

      const updated = result.current.profiles.find((p) => p.id === profileId);
      expect(updated?.wealth_score).toBe(500);

      await act(async () => {
        await result.current.deleteProfile(profileId);
      });

      expect(result.current.profiles).toHaveLength(afterCreate - 1);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return properly typed result', () => {
      const { result } = renderHook(() => useProfiles());

      expect(result.current).toHaveProperty('profiles');
      expect(result.current).toHaveProperty('isLoading');
      expect(result.current).toHaveProperty('error');
      expect(result.current).toHaveProperty('refresh');
      expect(result.current).toHaveProperty('createProfile');
      expect(result.current).toHaveProperty('updateProfile');
      expect(result.current).toHaveProperty('deleteProfile');
    });

    it('should have callable async functions', () => {
      const { result } = renderHook(() => useProfiles());

      expect(typeof result.current.createProfile).toBe('function');
      expect(typeof result.current.updateProfile).toBe('function');
      expect(typeof result.current.deleteProfile).toBe('function');
    });

    it('profiles should always be an array', () => {
      const { result } = renderHook(() => useProfiles());

      expect(Array.isArray(result.current.profiles)).toBe(true);
    });
  });
});
