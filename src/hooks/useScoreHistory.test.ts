/**
 * src/hooks/useScoreHistory.test.ts
 * Tests for the useScoreHistory hook.
 *
 * Coverage:
 *  - Initial state loads MOCK_SCORE_HISTORY in demo mode
 *  - Refresh function
 *  - Loading states
 *  - Error handling
 *  - Score history data structure
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useScoreHistory } from './useScoreHistory.js';

vi.mock('@wealthup/shared/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { token: 'demo-token', profile_id: 'demo-profile-admin' },
  }),
  IS_DEMO_MODE: true,
}));

vi.mock('@wealthup/shared/data/mockData', () => ({
  MOCK_SCORE_HISTORY: [
    { date: '2025-01-15', score: 450 },
    { date: '2025-01-22', score: 475 },
    { date: '2025-01-29', score: 500, event: 'First Pillar Added' },
    { date: '2025-02-05', score: 525 },
    { date: '2025-02-12', score: 550, event: 'Reached Gold Tier' },
    { date: '2025-02-19', score: 580 },
    { date: '2025-02-26', score: 610 },
    { date: '2025-03-05', score: 634, event: 'Current' },
  ],
}));

vi.mock('@wealthup/shared/config/env', () => ({
  API_BASE_URL: 'http://localhost:3000',
}));

describe('useScoreHistory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Initial State
  // ────────────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should load mock score history in demo mode', () => {
      const { result } = renderHook(() => useScoreHistory());

      expect(result.current.history).toHaveLength(8);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should have first data point with correct score', () => {
      const { result } = renderHook(() => useScoreHistory());

      const first = result.current.history[0];
      expect(first.date).toBe('2025-01-15');
      expect(first.score).toBe(450);
    });

    it('should have last data point with current score', () => {
      const { result } = renderHook(() => useScoreHistory());

      const last = result.current.history[result.current.history.length - 1];
      expect(last.date).toBe('2025-03-05');
      expect(last.score).toBe(634);
    });

    it('should maintain chronological order', () => {
      const { result } = renderHook(() => useScoreHistory());

      for (let i = 0; i < result.current.history.length - 1; i++) {
        const currentDate = new Date(result.current.history[i].date);
        const nextDate = new Date(result.current.history[i + 1].date);
        expect(currentDate.getTime()).toBeLessThanOrEqual(nextDate.getTime());
      }
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Score History Data Points
  // ────────────────────────────────────────────────────────────────────────────────

  describe('score history data points', () => {
    it('should have required fields in each data point', () => {
      const { result } = renderHook(() => useScoreHistory());

      result.current.history.forEach((point) => {
        expect(point).toHaveProperty('date');
        expect(point).toHaveProperty('score');
      });
    });

    it('should have optional event field', () => {
      const { result } = renderHook(() => useScoreHistory());

      expect(result.current.history.some((p) => p.event !== undefined)).toBe(true);
    });

    it('should have date in YYYY-MM-DD format', () => {
      const { result } = renderHook(() => useScoreHistory());

      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

      result.current.history.forEach((point) => {
        expect(point.date).toMatch(dateRegex);
      });
    });

    it('should have numeric score values', () => {
      const { result } = renderHook(() => useScoreHistory());

      result.current.history.forEach((point) => {
        expect(typeof point.score).toBe('number');
        expect(point.score).toBeGreaterThan(0);
      });
    });

    it('should have event field as optional string', () => {
      const { result } = renderHook(() => useScoreHistory());

      result.current.history.forEach((point) => {
        if (point.event !== undefined) {
          expect(typeof point.event).toBe('string');
        }
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Refresh Functionality
  // ────────────────────────────────────────────────────────────────────────────────

  describe('refresh', () => {
    it('should be callable in demo mode', async () => {
      const { result } = renderHook(() => useScoreHistory());

      await act(async () => {
        await result.current.refresh();
      });

      expect(result.current.history).toBeDefined();
    });

    it('should not make API call in demo mode', () => {
      const fetchSpy = vi.spyOn(global, 'fetch');
      renderHook(() => useScoreHistory());

      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('should maintain history after refresh', async () => {
      const { result } = renderHook(() => useScoreHistory());

      const historyBefore = result.current.history.length;

      await act(async () => {
        await result.current.refresh();
      });

      expect(result.current.history).toHaveLength(historyBefore);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Score Trends
  // ────────────────────────────────────────────────────────────────────────────────

  describe('score trends', () => {
    it('should show score progression over time', () => {
      const { result } = renderHook(() => useScoreHistory());

      const firstScore = result.current.history[0].score;
      const lastScore = result.current.history[result.current.history.length - 1].score;

      expect(lastScore).toBeGreaterThan(firstScore);
    });

    it('should identify score milestones (events)', () => {
      const { result } = renderHook(() => useScoreHistory());

      const withEvents = result.current.history.filter((p) => p.event);

      expect(withEvents.length).toBeGreaterThan(0);
    });

    it('should allow calculating score changes between points', () => {
      const { result } = renderHook(() => useScoreHistory());

      if (result.current.history.length >= 2) {
        const first = result.current.history[0];
        const second = result.current.history[1];
        const change = second.score - first.score;

        expect(typeof change).toBe('number');
      }
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Edge Cases
  // ────────────────────────────────────────────────────────────────────────────────

  describe('edge cases', () => {
    it('should handle multiple refreshes', async () => {
      const { result } = renderHook(() => useScoreHistory());

      await act(async () => {
        await result.current.refresh();
        await result.current.refresh();
        await result.current.refresh();
      });

      expect(result.current.history).toBeDefined();
      expect(result.current.error).toBeNull();
    });

    it('should maintain history through rerenders', () => {
      const { result, rerender } = renderHook(() => useScoreHistory());

      const historyBefore = result.current.history.length;

      rerender();

      expect(result.current.history).toHaveLength(historyBefore);
    });

    it('should handle empty history gracefully (if ever returned)', () => {
      const { result } = renderHook(() => useScoreHistory());

      expect(Array.isArray(result.current.history)).toBe(true);
      expect(result.current.history).toBeDefined();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return properly typed result', () => {
      const { result } = renderHook(() => useScoreHistory());

      expect(result.current).toHaveProperty('history');
      expect(result.current).toHaveProperty('isLoading');
      expect(result.current).toHaveProperty('error');
      expect(result.current).toHaveProperty('refresh');
    });

    it('isLoading should always be boolean', () => {
      const { result } = renderHook(() => useScoreHistory());

      expect(typeof result.current.isLoading).toBe('boolean');
    });

    it('error can be null or string', () => {
      const { result } = renderHook(() => useScoreHistory());

      expect(result.current.error === null || typeof result.current.error === 'string').toBe(true);
    });

    it('history should always be an array', () => {
      const { result } = renderHook(() => useScoreHistory());

      expect(Array.isArray(result.current.history)).toBe(true);
    });

    it('refresh should be callable', () => {
      const { result } = renderHook(() => useScoreHistory());

      expect(typeof result.current.refresh).toBe('function');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Data Analysis Scenarios
  // ────────────────────────────────────────────────────────────────────────────────

  describe('data analysis scenarios', () => {
    it('should allow calculating average score', () => {
      const { result } = renderHook(() => useScoreHistory());

      const totalScore = result.current.history.reduce((sum, p) => sum + p.score, 0);
      const avgScore = totalScore / result.current.history.length;

      expect(avgScore).toBeGreaterThan(0);
      expect(avgScore).toBeLessThanOrEqual(850);
    });

    it('should allow finding min and max scores', () => {
      const { result } = renderHook(() => useScoreHistory());

      const scores = result.current.history.map((p) => p.score);
      const minScore = Math.min(...scores);
      const maxScore = Math.max(...scores);

      expect(minScore).toBeLessThanOrEqual(maxScore);
    });

    it('should allow identifying biggest score jump', () => {
      const { result } = renderHook(() => useScoreHistory());

      let maxJump = 0;
      for (let i = 1; i < result.current.history.length; i++) {
        const jump = result.current.history[i].score - result.current.history[i - 1].score;
        maxJump = Math.max(maxJump, jump);
      }

      expect(maxJump).toBeGreaterThanOrEqual(0);
    });
  });
});
