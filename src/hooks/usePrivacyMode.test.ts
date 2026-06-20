/**
 * src/hooks/usePrivacyMode.test.ts
 * Tests for the usePrivacyMode hook.
 *
 * Coverage:
 *  - Initial state from localStorage
 *  - toggle function
 *  - enable function
 *  - disable function
 *  - Persistence to localStorage
 *  - Handles localStorage unavailable
 *  - Default to false if no localStorage data
 */

/// <vitest-environment jsdom>

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePrivacyMode } from './usePrivacyMode.js';

describe('usePrivacyMode', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Initial State
  // ────────────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should default to false when no localStorage data', () => {
      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(false);
    });

    it('should read from localStorage if available', () => {
      localStorage.setItem('wealthup_privacy_mode', 'true');

      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(true);
    });

    it('should handle localStorage value "false"', () => {
      localStorage.setItem('wealthup_privacy_mode', 'false');

      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(false);
    });

    it('should ignore invalid localStorage values', () => {
      localStorage.setItem('wealthup_privacy_mode', 'invalid');

      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(false);
    });

    it('should provide toggle, enable, disable functions', () => {
      const { result } = renderHook(() => usePrivacyMode());

      expect(typeof result.current.toggle).toBe('function');
      expect(typeof result.current.enable).toBe('function');
      expect(typeof result.current.disable).toBe('function');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Toggle Function
  // ────────────────────────────────────────────────────────────────────────────────

  describe('toggle', () => {
    it('should toggle from false to true', () => {
      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(false);

      act(() => {
        result.current.toggle();
      });

      expect(result.current.isPrivate).toBe(true);
    });

    it('should toggle from true to false', () => {
      localStorage.setItem('wealthup_privacy_mode', 'true');

      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(true);

      act(() => {
        result.current.toggle();
      });

      expect(result.current.isPrivate).toBe(false);
    });

    it('should toggle multiple times', () => {
      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(false);

      act(() => {
        result.current.toggle();
      });
      expect(result.current.isPrivate).toBe(true);

      act(() => {
        result.current.toggle();
      });
      expect(result.current.isPrivate).toBe(false);

      act(() => {
        result.current.toggle();
      });
      expect(result.current.isPrivate).toBe(true);
    });

    it('should persist toggled state to localStorage', () => {
      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.toggle();
      });

      const stored = localStorage.getItem('wealthup_privacy_mode');
      expect(stored).toBe('true');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Enable Function
  // ────────────────────────────────────────────────────────────────────────────────

  describe('enable', () => {
    it('should enable privacy mode', () => {
      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(false);

      act(() => {
        result.current.enable();
      });

      expect(result.current.isPrivate).toBe(true);
    });

    it('should enable from already enabled state', () => {
      localStorage.setItem('wealthup_privacy_mode', 'true');

      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(true);

      act(() => {
        result.current.enable();
      });

      expect(result.current.isPrivate).toBe(true);
    });

    it('should persist enabled state to localStorage', () => {
      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.enable();
      });

      const stored = localStorage.getItem('wealthup_privacy_mode');
      expect(stored).toBe('true');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Disable Function
  // ────────────────────────────────────────────────────────────────────────────────

  describe('disable', () => {
    it('should disable privacy mode', () => {
      localStorage.setItem('wealthup_privacy_mode', 'true');

      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(true);

      act(() => {
        result.current.disable();
      });

      expect(result.current.isPrivate).toBe(false);
    });

    it('should disable from already disabled state', () => {
      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(false);

      act(() => {
        result.current.disable();
      });

      expect(result.current.isPrivate).toBe(false);
    });

    it('should persist disabled state to localStorage', () => {
      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.disable();
      });

      const stored = localStorage.getItem('wealthup_privacy_mode');
      expect(stored).toBe('false');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // localStorage Persistence
  // ────────────────────────────────────────────────────────────────────────────────

  describe('localStorage persistence', () => {
    it('should save to localStorage on state change', () => {
      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.enable();
      });

      const stored = localStorage.getItem('wealthup_privacy_mode');
      expect(stored).toBe('true');
    });

    it('should sync state with localStorage across hooks', () => {
      const hook1 = renderHook(() => usePrivacyMode());

      act(() => {
        hook1.result.current.enable();
      });

      // New hook should read the updated localStorage value
      const hook2 = renderHook(() => usePrivacyMode());

      expect(hook2.result.current.isPrivate).toBe(true);
    });

    it('should update localStorage key correctly', () => {
      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.toggle();
      });

      const stored = localStorage.getItem('wealthup_privacy_mode');
      expect(stored).not.toBeNull();
    });

    it('should handle rapid state changes', () => {
      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.enable();
        result.current.disable();
        result.current.enable();
      });

      const stored = localStorage.getItem('wealthup_privacy_mode');
      expect(stored).toBe('true');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // localStorage Unavailable
  // ────────────────────────────────────────────────────────────────────────────────

  describe('localStorage unavailable', () => {
    it('should not throw when localStorage is unavailable on read', () => {
      const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('localStorage is not available');
      });

      expect(() => {
        renderHook(() => usePrivacyMode());
      }).not.toThrow();

      getItemSpy.mockRestore();
    });

    it('should not throw when localStorage is unavailable on write', () => {
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('localStorage is not available');
      });

      const { result } = renderHook(() => usePrivacyMode());

      expect(() => {
        act(() => {
          result.current.toggle();
        });
      }).not.toThrow();

      setItemSpy.mockRestore();
    });

    it('should default to false if localStorage read fails', () => {
      const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('localStorage is not available');
      });

      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current.isPrivate).toBe(false);

      getItemSpy.mockRestore();
    });

    it('should still allow state toggling if localStorage is unavailable', () => {
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('localStorage is not available');
      });

      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.toggle();
      });

      expect(result.current.isPrivate).toBe(true);

      setItemSpy.mockRestore();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Re-renders and Updates
  // ────────────────────────────────────────────────────────────────────────────────

  describe('re-renders and updates', () => {
    it('should maintain state through re-renders', () => {
      const { result, rerender } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.enable();
      });

      const stateBefore = result.current.isPrivate;

      rerender();

      expect(result.current.isPrivate).toBe(stateBefore);
    });

    it('should trigger re-render on state change', () => {
      const { result } = renderHook(() => usePrivacyMode());

      const initialState = result.current.isPrivate;

      act(() => {
        result.current.toggle();
      });

      expect(result.current.isPrivate).not.toBe(initialState);
    });

    it('should handle multiple hooks with different states', () => {
      const hook1 = renderHook(() => usePrivacyMode());

      act(() => {
        hook1.result.current.enable();
      });

      // At this point, hook1 is enabled and localStorage has true
      // New hook should read the same value
      const hook2 = renderHook(() => usePrivacyMode());

      expect(hook2.result.current.isPrivate).toBe(true);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return properly typed result', () => {
      const { result } = renderHook(() => usePrivacyMode());

      expect(result.current).toHaveProperty('isPrivate');
      expect(result.current).toHaveProperty('toggle');
      expect(result.current).toHaveProperty('enable');
      expect(result.current).toHaveProperty('disable');
    });

    it('isPrivate should always be a boolean', () => {
      const { result } = renderHook(() => usePrivacyMode());

      expect(typeof result.current.isPrivate).toBe('boolean');
    });

    it('should have callable functions', () => {
      const { result } = renderHook(() => usePrivacyMode());

      expect(typeof result.current.toggle).toBe('function');
      expect(typeof result.current.enable).toBe('function');
      expect(typeof result.current.disable).toBe('function');
    });

    it('functions should return undefined', () => {
      const { result } = renderHook(() => usePrivacyMode());

      let toggleReturn, enableReturn, disableReturn;

      act(() => {
        toggleReturn = result.current.toggle();
        enableReturn = result.current.enable();
        disableReturn = result.current.disable();
      });

      expect(toggleReturn).toBeUndefined();
      expect(enableReturn).toBeUndefined();
      expect(disableReturn).toBeUndefined();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Edge Cases
  // ────────────────────────────────────────────────────────────────────────────────

  describe('edge cases', () => {
    it('should handle enable called multiple times consecutively', () => {
      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.enable();
        result.current.enable();
        result.current.enable();
      });

      expect(result.current.isPrivate).toBe(true);
    });

    it('should handle disable called multiple times consecutively', () => {
      localStorage.setItem('wealthup_privacy_mode', 'true');

      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        result.current.disable();
        result.current.disable();
        result.current.disable();
      });

      expect(result.current.isPrivate).toBe(false);
    });

    it('should handle very rapid toggles', () => {
      const { result } = renderHook(() => usePrivacyMode());

      act(() => {
        for (let i = 0; i < 100; i++) {
          result.current.toggle();
        }
      });

      // After 100 toggles, should be even (back to false)
      expect(result.current.isPrivate).toBe(false);
    });
  });
});
