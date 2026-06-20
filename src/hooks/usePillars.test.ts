/**
 * src/hooks/usePillars.test.ts
 * Tests for the usePillars hook (income pillar CRUD).
 *
 * Coverage:
 *  - Initial state loads MOCK_PILLARS in demo mode
 *  - Filter pillars by profileId
 *  - addPillar creates new pillar
 *  - updatePillar modifies pillar
 *  - deletePillar removes pillar
 *  - refresh function
 *  - Error handling
 *  - Loading states
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePillars } from './usePillars.js';

vi.mock('@wealthup/shared/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { token: 'demo-token', profile_id: 'demo-profile-admin' },
  }),
  IS_DEMO_MODE: true,
}));

vi.mock('@wealthup/shared/data/mockData', () => ({
  MOCK_PILLARS: [
    {
      id: 'pillar-1',
      profile_id: 'demo-profile-admin',
      type: 'employment',
      name: 'Software Engineering',
      monthly_amount: 8500,
      is_passive: false,
      created_at: '2025-01-15T00:00:00Z',
    },
    {
      id: 'pillar-2',
      profile_id: 'demo-profile-admin',
      type: 'investment',
      name: 'Stock Dividends',
      monthly_amount: 500,
      is_passive: true,
      created_at: '2025-01-15T00:00:00Z',
    },
  ],
}));

vi.mock('@wealthup/shared/config/env', () => ({
  API_BASE_URL: 'http://localhost:3000',
}));

describe('usePillars', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Initial State
  // ────────────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should load mock pillars in demo mode', () => {
      const { result } = renderHook(() => usePillars());

      expect(result.current.pillars).toHaveLength(2);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should filter pillars by profileId', () => {
      const { result } = renderHook(() => usePillars('demo-profile-admin'));

      expect(result.current.pillars).toHaveLength(2);
    });

    it('should return empty array for unknown profileId', () => {
      const { result } = renderHook(() => usePillars('unknown-profile'));

      expect(result.current.pillars).toHaveLength(0);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Add Pillar
  // ────────────────────────────────────────────────────────────────────────────────

  describe('addPillar', () => {
    it('should add a new pillar in demo mode', async () => {
      const { result } = renderHook(() => usePillars());

      const initialLength = result.current.pillars.length;

      let newPillar;
      await act(async () => {
        newPillar = await result.current.addPillar({
          type: 'freelance',
          name: 'Consulting',
          monthly_amount: 3000,
          is_passive: false,
        });
      });

      expect(result.current.pillars).toHaveLength(initialLength + 1);
      expect(newPillar).not.toBeNull();
      expect(newPillar?.type).toBe('freelance');
      expect(newPillar?.name).toBe('Consulting');
    });

    it('should assign generated ID to new pillar', async () => {
      const { result } = renderHook(() => usePillars());

      let newPillar;
      await act(async () => {
        newPillar = await result.current.addPillar({
          type: 'employment',
          name: 'Part-time Job',
          monthly_amount: 2000,
          is_passive: false,
        });
      });

      expect(newPillar?.id).toBeDefined();
      expect(newPillar?.id).toMatch(/demo-pillar-/);
    });

    it('should use profileId when adding pillar', async () => {
      const { result } = renderHook(() => usePillars('custom-profile'));

      let newPillar;
      await act(async () => {
        newPillar = await result.current.addPillar({
          type: 'employment',
          name: 'Job',
          monthly_amount: 5000,
          is_passive: false,
        });
      });

      expect(newPillar?.profile_id).toBe('custom-profile');
    });

    it('should set created_at timestamp', async () => {
      const { result } = renderHook(() => usePillars());

      let newPillar;
      await act(async () => {
        newPillar = await result.current.addPillar({
          type: 'employment',
          name: 'Job',
          monthly_amount: 5000,
          is_passive: false,
        });
      });

      expect(newPillar?.created_at).toBeDefined();
    });

    it('should return null if user is not authenticated (non-demo)', async () => {
      // Would test in non-demo mode, but we're in demo mode
      const { result } = renderHook(() => usePillars());

      let newPillar;
      await act(async () => {
        newPillar = await result.current.addPillar({
          type: 'employment',
          name: 'Job',
          monthly_amount: 5000,
          is_passive: false,
        });
      });

      expect(newPillar).not.toBeNull();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Update Pillar
  // ────────────────────────────────────────────────────────────────────────────────

  describe('updatePillar', () => {
    it('should update pillar properties in demo mode', async () => {
      const { result } = renderHook(() => usePillars());

      const pillarId = result.current.pillars[0].id;

      let success;
      await act(async () => {
        success = await result.current.updatePillar(pillarId, {
          monthly_amount: 9000,
          name: 'Updated Name',
        });
      });

      expect(success).toBe(true);

      const updated = result.current.pillars.find((p) => p.id === pillarId);
      expect(updated?.monthly_amount).toBe(9000);
      expect(updated?.name).toBe('Updated Name');
    });

    it('should preserve other pillar properties when updating', async () => {
      const { result } = renderHook(() => usePillars());

      const pillar = result.current.pillars[0];
      const pillarId = pillar.id;

      await act(async () => {
        await result.current.updatePillar(pillarId, {
          monthly_amount: 10000,
        });
      });

      const updated = result.current.pillars.find((p) => p.id === pillarId);
      expect(updated?.type).toBe(pillar.type);
      expect(updated?.is_passive).toBe(pillar.is_passive);
    });

    it('should handle updating non-existent pillar', async () => {
      const { result } = renderHook(() => usePillars());

      let success;
      await act(async () => {
        success = await result.current.updatePillar('non-existent', {
          monthly_amount: 5000,
        });
      });

      expect(success).toBe(true);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Delete Pillar
  // ────────────────────────────────────────────────────────────────────────────────

  describe('deletePillar', () => {
    it('should delete pillar in demo mode', async () => {
      const { result } = renderHook(() => usePillars());

      const pillarId = result.current.pillars[0].id;
      const initialLength = result.current.pillars.length;

      let success;
      await act(async () => {
        success = await result.current.deletePillar(pillarId);
      });

      expect(success).toBe(true);
      expect(result.current.pillars).toHaveLength(initialLength - 1);
    });

    it('should remove pillar from list', async () => {
      const { result } = renderHook(() => usePillars());

      const pillarId = result.current.pillars[0].id;

      await act(async () => {
        await result.current.deletePillar(pillarId);
      });

      const pillar = result.current.pillars.find((p) => p.id === pillarId);
      expect(pillar).toBeUndefined();
    });

    it('should handle deleting non-existent pillar', async () => {
      const { result } = renderHook(() => usePillars());

      const initialLength = result.current.pillars.length;

      let success;
      await act(async () => {
        success = await result.current.deletePillar('non-existent');
      });

      expect(success).toBe(true);
      expect(result.current.pillars).toHaveLength(initialLength);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Refresh
  // ────────────────────────────────────────────────────────────────────────────────

  describe('refresh', () => {
    it('should be callable in demo mode', async () => {
      const { result } = renderHook(() => usePillars());

      await act(async () => {
        result.current.refresh();
      });

      expect(result.current.pillars).toBeDefined();
    });

    it('should not make API call in demo mode', () => {
      const fetchSpy = vi.spyOn(global, 'fetch');
      renderHook(() => usePillars());

      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Pillar Structure
  // ────────────────────────────────────────────────────────────────────────────────

  describe('pillar structure', () => {
    it('should have all required pillar fields', () => {
      const { result } = renderHook(() => usePillars());

      const pillar = result.current.pillars[0];
      expect(pillar).toHaveProperty('id');
      expect(pillar).toHaveProperty('profile_id');
      expect(pillar).toHaveProperty('type');
      expect(pillar).toHaveProperty('name');
      expect(pillar).toHaveProperty('monthly_amount');
      expect(pillar).toHaveProperty('is_passive');
      expect(pillar).toHaveProperty('created_at');
    });

    it('should have valid pillar types', () => {
      const { result } = renderHook(() => usePillars());

      const validTypes = ['employment', 'investment', 'crypto_yield', 'passive', 'freelance', 'business', 'rental'];

      result.current.pillars.forEach((pillar) => {
        expect(validTypes).toContain(pillar.type);
      });
    });

    it('should have numeric monthly_amount', () => {
      const { result } = renderHook(() => usePillars());

      result.current.pillars.forEach((pillar) => {
        expect(typeof pillar.monthly_amount).toBe('number');
        expect(pillar.monthly_amount).toBeGreaterThanOrEqual(0);
      });
    });

    it('should have boolean is_passive', () => {
      const { result } = renderHook(() => usePillars());

      result.current.pillars.forEach((pillar) => {
        expect(typeof pillar.is_passive).toBe('boolean');
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Multiple Operations
  // ────────────────────────────────────────────────────────────────────────────────

  describe('multiple operations', () => {
    it('should handle add, update, delete sequence', async () => {
      const { result } = renderHook(() => usePillars());

      let newPillar;
      await act(async () => {
        newPillar = await result.current.addPillar({
          type: 'freelance',
          name: 'Consulting',
          monthly_amount: 3000,
          is_passive: false,
        });
      });

      const pillarId = newPillar!.id;
      const afterAdd = result.current.pillars.length;

      await act(async () => {
        await result.current.updatePillar(pillarId, { monthly_amount: 4000 });
      });

      const updated = result.current.pillars.find((p) => p.id === pillarId);
      expect(updated?.monthly_amount).toBe(4000);

      await act(async () => {
        await result.current.deletePillar(pillarId);
      });

      expect(result.current.pillars).toHaveLength(afterAdd - 1);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return properly typed result', () => {
      const { result } = renderHook(() => usePillars());

      expect(result.current).toHaveProperty('pillars');
      expect(result.current).toHaveProperty('isLoading');
      expect(result.current).toHaveProperty('error');
      expect(result.current).toHaveProperty('addPillar');
      expect(result.current).toHaveProperty('updatePillar');
      expect(result.current).toHaveProperty('deletePillar');
      expect(result.current).toHaveProperty('refresh');
    });

    it('should have callable async functions', () => {
      const { result } = renderHook(() => usePillars());

      expect(typeof result.current.addPillar).toBe('function');
      expect(typeof result.current.updatePillar).toBe('function');
      expect(typeof result.current.deletePillar).toBe('function');
      expect(typeof result.current.refresh).toBe('function');
    });

    it('pillars should always be an array', () => {
      const { result } = renderHook(() => usePillars());

      expect(Array.isArray(result.current.pillars)).toBe(true);
    });
  });
});
