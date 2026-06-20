/**
 * src/hooks/useScoreHistory.ts
 * Returns score history data points for the active profile.
 * Demo mode: returns the matching entry from MOCK_SCORE_HISTORIES.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth, IS_DEMO_MODE } from '../auth/AuthContext.js';
import { API_BASE_URL } from '../config/env.js';
import { MOCK_SCORE_HISTORIES, MOCK_SCORE_HISTORY } from '../data/mockData.js';

export interface ScoreDataPoint {
  date: string;        // YYYY-MM-DD
  score: number;
  event?: string;      // optional milestone annotation
}

interface UseScoreHistoryResult {
  history: ScoreDataPoint[];
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

function getProfileHistory(profileId?: string): ScoreDataPoint[] {
  if (!profileId) return MOCK_SCORE_HISTORY; // fallback to Walker's
  return MOCK_SCORE_HISTORIES[profileId] ?? MOCK_SCORE_HISTORY;
}

export function useScoreHistory(profileId?: string): UseScoreHistoryResult {
  const { user } = useAuth();
  const [history, setHistory] = useState<ScoreDataPoint[]>(
    IS_DEMO_MODE ? getProfileHistory(profileId) : []
  );
  const [isLoading, setIsLoading] = useState(!IS_DEMO_MODE);
  const [error, setError] = useState<string | null>(null);
  const prevProfileId = useRef(profileId);

  // Re-set history when profileId changes in demo mode
  useEffect(() => {
    if (!IS_DEMO_MODE) return;
    if (prevProfileId.current === profileId) return;
    prevProfileId.current = profileId;
    setHistory(getProfileHistory(profileId));
  }, [profileId]);

  const refresh = useCallback(() => {
    if (IS_DEMO_MODE) {
      setHistory(getProfileHistory(profileId));
      setIsLoading(false);
      return;
    }
    if (!user) { setIsLoading(false); return; }

    setIsLoading(true);
    const pid = profileId ?? user.profile_id;
    fetch(`${API_BASE_URL}/api/score-history?profile_id=${pid}`, {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setHistory(json.data);
        else setError(json.error);
      })
      .catch(() => setError('Failed to load score history'))
      .finally(() => setIsLoading(false));
  }, [user, profileId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { history, isLoading, error, refresh };
}
