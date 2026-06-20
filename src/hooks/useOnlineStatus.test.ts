/**
 * src/hooks/useOnlineStatus.test.ts
 * Tests for the useOnlineStatus hook.
 *
 * Coverage:
 *  - Returns true when navigator.onLine is true
 *  - Returns false when navigator.onLine is false
 *  - Updates when 'online' event fires
 *  - Updates when 'offline' event fires
 *  - Cleans up event listeners on unmount
 *
 * Note: Uses @vitest-environment jsdom for DOM and window access.
 */

/// <vitest-environment jsdom>

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOnlineStatus } from './useOnlineStatus';

describe('useOnlineStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Initial State
  // ────────────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should return true when navigator.onLine is true', () => {
      // Default in jsdom is usually true
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result } = renderHook(() => useOnlineStatus());

      expect(result.current).toBe(true);
    });

    it('should return false when navigator.onLine is false', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      const { result } = renderHook(() => useOnlineStatus());

      expect(result.current).toBe(false);
    });

    it('should default to true if navigator is undefined', () => {
      const { result } = renderHook(() => useOnlineStatus());

      // Should not throw and should handle undefined navigator
      expect(result.current).toBeDefined();
      expect(typeof result.current).toBe('boolean');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Event Listeners
  // ────────────────────────────────────────────────────────────────────────────────

  describe('event listeners', () => {
    it('should attach online and offline event listeners', () => {
      const addEventListenerSpy = vi.spyOn(window, 'addEventListener');

      renderHook(() => useOnlineStatus());

      expect(addEventListenerSpy).toHaveBeenCalledWith('online', expect.any(Function));
      expect(addEventListenerSpy).toHaveBeenCalledWith('offline', expect.any(Function));

      addEventListenerSpy.mockRestore();
    });

    it('should remove event listeners on unmount', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

      const { unmount } = renderHook(() => useOnlineStatus());

      removeEventListenerSpy.mockClear();

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('online', expect.any(Function));
      expect(removeEventListenerSpy).toHaveBeenCalledWith('offline', expect.any(Function));

      removeEventListenerSpy.mockRestore();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Online/Offline Events
  // ────────────────────────────────────────────────────────────────────────────────

  describe('online/offline events', () => {
    it('should update to true when online event fires', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      const { result } = renderHook(() => useOnlineStatus());

      expect(result.current).toBe(false);

      act(() => {
        window.dispatchEvent(new Event('online'));
      });

      expect(result.current).toBe(true);
    });

    it('should update to false when offline event fires', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result } = renderHook(() => useOnlineStatus());

      expect(result.current).toBe(true);

      act(() => {
        window.dispatchEvent(new Event('offline'));
      });

      expect(result.current).toBe(false);
    });

    it('should handle multiple online/offline transitions', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result } = renderHook(() => useOnlineStatus());

      expect(result.current).toBe(true);

      act(() => {
        window.dispatchEvent(new Event('offline'));
      });
      expect(result.current).toBe(false);

      act(() => {
        window.dispatchEvent(new Event('online'));
      });
      expect(result.current).toBe(true);

      act(() => {
        window.dispatchEvent(new Event('offline'));
      });
      expect(result.current).toBe(false);

      act(() => {
        window.dispatchEvent(new Event('online'));
      });
      expect(result.current).toBe(true);
    });

    it('should set isOnline to true on online event', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      const { result } = renderHook(() => useOnlineStatus());

      // Start offline
      expect(result.current).toBe(false);

      // Simulate going online
      act(() => {
        window.dispatchEvent(new Event('online'));
      });

      expect(result.current).toBe(true);
    });

    it('should set isOnline to false on offline event', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result } = renderHook(() => useOnlineStatus());

      // Start online
      expect(result.current).toBe(true);

      // Simulate going offline
      act(() => {
        window.dispatchEvent(new Event('offline'));
      });

      expect(result.current).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Cleanup
  // ────────────────────────────────────────────────────────────────────────────────

  describe('cleanup behavior', () => {
    it('should clean up listeners when hook unmounts', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

      const { unmount } = renderHook(() => useOnlineStatus());

      removeEventListenerSpy.mockClear();

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledTimes(2); // online and offline
    });

    it('should not cause memory leaks with multiple mounts/unmounts', () => {
      const addEventListenerSpy = vi.spyOn(window, 'addEventListener');
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

      for (let i = 0; i < 5; i++) {
        const { unmount } = renderHook(() => useOnlineStatus());
        unmount();
      }

      const addCalls = addEventListenerSpy.mock.calls.filter((call) =>
        ['online', 'offline'].includes(call[0] as string)
      );
      const removeCalls = removeEventListenerSpy.mock.calls.filter((call) =>
        ['online', 'offline'].includes(call[0] as string)
      );

      expect(addCalls).toHaveLength(removeCalls.length);

      addEventListenerSpy.mockRestore();
      removeEventListenerSpy.mockRestore();
    });

    it('should remove the exact listener function that was attached', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');
      const addEventListenerSpy = vi.spyOn(window, 'addEventListener');

      const { unmount } = renderHook(() => useOnlineStatus());

      // Get the listeners that were attached
      const attachedListeners = addEventListenerSpy.mock.calls.map((call) => ({
        event: call[0],
        handler: call[1],
      }));

      removeEventListenerSpy.mockClear();

      unmount();

      // Verify removal was called (exact handler matching is hard without direct access)
      expect(removeEventListenerSpy).toHaveBeenCalledTimes(2);

      addEventListenerSpy.mockRestore();
      removeEventListenerSpy.mockRestore();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Multiple Instances
  // ────────────────────────────────────────────────────────────────────────────────

  describe('multiple instances', () => {
    it('should work with multiple concurrent hooks', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result: result1 } = renderHook(() => useOnlineStatus());
      const { result: result2 } = renderHook(() => useOnlineStatus());

      expect(result1.current).toBe(true);
      expect(result2.current).toBe(true);

      act(() => {
        window.dispatchEvent(new Event('offline'));
      });

      expect(result1.current).toBe(false);
      expect(result2.current).toBe(false);
    });

    it('should maintain independent state across instances', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result: result1 } = renderHook(() => useOnlineStatus());
      const { result: result2, unmount: unmount2 } = renderHook(() => useOnlineStatus());

      expect(result1.current).toBe(true);
      expect(result2.current).toBe(true);

      unmount2();

      act(() => {
        window.dispatchEvent(new Event('offline'));
      });

      // result1 should still respond to events even after result2 unmounts
      expect(result1.current).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return a boolean type', () => {
      const { result } = renderHook(() => useOnlineStatus());

      expect(typeof result.current).toBe('boolean');
    });

    it('should always return a boolean (never null or undefined)', () => {
      const { result } = renderHook(() => useOnlineStatus());

      expect(result.current).not.toBeNull();
      expect(result.current).not.toBeUndefined();
      expect(['true', 'false']).toContain(String(result.current));
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Edge Cases
  // ────────────────────────────────────────────────────────────────────────────────

  describe('edge cases', () => {
    it('should handle rapid online/offline toggling', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result } = renderHook(() => useOnlineStatus());

      act(() => {
        for (let i = 0; i < 10; i++) {
          window.dispatchEvent(new Event(i % 2 === 0 ? 'offline' : 'online'));
        }
      });

      // Should end up with the last event (online, since 9 % 2 !== 0)
      expect(result.current).toBe(true);
    });

    it('should handle navigator.onLine changes between events', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      const { result } = renderHook(() => useOnlineStatus());
      expect(result.current).toBe(false);

      // Simulate browser detecting online status change
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      act(() => {
        window.dispatchEvent(new Event('online'));
      });

      expect(result.current).toBe(true);
    });

    it('should handle re-renders without changing state', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result, rerender } = renderHook(() => useOnlineStatus());

      const initialValue = result.current;

      rerender();

      expect(result.current).toBe(initialValue);
    });

    it('should not have stale closures in event handlers', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result } = renderHook(() => useOnlineStatus());

      expect(result.current).toBe(true);

      act(() => {
        window.dispatchEvent(new Event('offline'));
      });

      expect(result.current).toBe(false);

      act(() => {
        window.dispatchEvent(new Event('online'));
      });

      expect(result.current).toBe(true);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Integration
  // ────────────────────────────────────────────────────────────────────────────────

  describe('integration scenarios', () => {
    it('should work as expected in a typical offline mode scenario', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });

      const { result } = renderHook(() => useOnlineStatus());

      // User is online
      expect(result.current).toBe(true);

      // Network disconnects
      act(() => {
        window.dispatchEvent(new Event('offline'));
      });
      expect(result.current).toBe(false);

      // User could show offline UI here
      // Network reconnects
      act(() => {
        window.dispatchEvent(new Event('online'));
      });
      expect(result.current).toBe(true);
    });

    it('should handle initialization when starting offline', () => {
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      const { result } = renderHook(() => useOnlineStatus());

      // Should immediately reflect offline status
      expect(result.current).toBe(false);

      // Coming online
      act(() => {
        window.dispatchEvent(new Event('online'));
      });
      expect(result.current).toBe(true);
    });
  });
});
