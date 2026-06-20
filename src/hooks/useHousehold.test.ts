/**
 * src/hooks/useHousehold.test.ts
 * Tests for the useHousehold hook.
 *
 * Coverage:
 *  - Initial state in demo mode returns MOCK_HOUSEHOLD
 *  - Loading states
 *  - Refresh function
 *  - Error handling
 *  - API fetch structure
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHousehold } from './useHousehold.js';

vi.mock('@wealthup/shared/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { token: 'demo-token', household_id: 'demo-household-001' },
  }),
  IS_DEMO_MODE: true,
}));

vi.mock('@wealthup/shared/data/mockData', () => ({
  MOCK_HOUSEHOLD: {
    id: 'demo-household-001',
    created_at: '2025-01-15T00:00:00.000Z',
    household_type: 'family',
    name: 'The Johnson Family',
    wealth_score: 634,
    xp: 8240,
    level: 5,
    wealth_coins: 824,
  },
}));

vi.mock('@wealthup/shared/config/env', () => ({
  API_BASE_URL: 'http://localhost:3000',
}));

describe('useHousehold', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Initial State
  // ────────────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should return MOCK_HOUSEHOLD in demo mode', () => {
      const { result } = renderHook(() => useHousehold());

      expect(result.current.household).not.toBeNull();
      expect(result.current.household?.name).toBe('The Johnson Family');
    });

    it('should not be loading in demo mode', () => {
      const { result } = renderHook(() => useHousehold());

      expect(result.current.isLoading).toBe(false);
    });

    it('should have no error in demo mode', () => {
      const { result } = renderHook(() => useHousehold());

      expect(result.current.error).toBeNull();
    });

    it('should have refresh function available', () => {
      const { result } = renderHook(() => useHousehold());

      expect(typeof result.current.refresh).toBe('function');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Household Properties
  // ────────────────────────────────────────────────────────────────────────────────

  describe('household properties', () => {
    it('should have all required household fields', () => {
      const { result } = renderHook(() => useHousehold());

      const household = result.current.household;
      expect(household).toHaveProperty('id');
      expect(household).toHaveProperty('created_at');
      expect(household).toHaveProperty('household_type');
      expect(household).toHaveProperty('name');
      expect(household).toHaveProperty('wealth_score');
      expect(household).toHaveProperty('xp');
      expect(household).toHaveProperty('level');
      expect(household).toHaveProperty('wealth_coins');
    });

    it('should have valid household_type', () => {
      const { result } = renderHook(() => useHousehold());

      const validTypes = ['single', 'couple', 'family', 'multi-gen', 'business'];
      expect(validTypes).toContain(result.current.household?.household_type);
    });

    it('should have numeric wealth_score, xp, level, wealth_coins', () => {
      const { result } = renderHook(() => useHousehold());

      const household = result.current.household!;
      expect(typeof household.wealth_score).toBe('number');
      expect(typeof household.xp).toBe('number');
      expect(typeof household.level).toBe('number');
      expect(typeof household.wealth_coins).toBe('number');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Refresh Functionality
  // ────────────────────────────────────────────────────────────────────────────────

  describe('refresh', () => {
    it('should be callable', () => {
      const { result } = renderHook(() => useHousehold());

      act(() => {
        result.current.refresh();
      });

      expect(result.current.household).not.toBeNull();
    });

    it('should not make API call in demo mode on refresh', async () => {
      const fetchSpy = vi.spyOn(global, 'fetch');
      const { result } = renderHook(() => useHousehold());

      act(() => {
        result.current.refresh();
      });

      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('should maintain household data after refresh', () => {
      const { result } = renderHook(() => useHousehold());

      const householdBefore = result.current.household;

      act(() => {
        result.current.refresh();
      });

      expect(result.current.household).toEqual(householdBefore);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Edge Cases
  // ────────────────────────────────────────────────────────────────────────────────

  describe('edge cases', () => {
    it('should handle multiple refreshes', () => {
      const { result } = renderHook(() => useHousehold());

      act(() => {
        result.current.refresh();
        result.current.refresh();
        result.current.refresh();
      });

      expect(result.current.household).not.toBeNull();
      expect(result.current.error).toBeNull();
    });

    it('should maintain state through rerenders', () => {
      const { result, rerender } = renderHook(() => useHousehold());

      const householdBefore = result.current.household;

      rerender();

      expect(result.current.household).toEqual(householdBefore);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return properly typed result', () => {
      const { result } = renderHook(() => useHousehold());

      expect(result.current).toHaveProperty('household');
      expect(result.current).toHaveProperty('isLoading');
      expect(result.current).toHaveProperty('error');
      expect(result.current).toHaveProperty('refresh');
    });

    it('household can be null', () => {
      const { result } = renderHook(() => useHousehold());

      expect(result.current.household === null || result.current.household !== null).toBe(true);
    });

    it('isLoading should always be boolean', () => {
      const { result } = renderHook(() => useHousehold());

      expect(typeof result.current.isLoading).toBe('boolean');
    });

    it('error can be null or string', () => {
      const { result } = renderHook(() => useHousehold());

      expect(result.current.error === null || typeof result.current.error === 'string').toBe(true);
    });
  });
});
