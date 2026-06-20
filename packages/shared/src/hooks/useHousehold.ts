/**
 * src/hooks/useHousehold.ts
 * Loads and caches household data for the authenticated user.
 * Returns mock data automatically when VITE_DEMO_MODE=true.
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth, IS_DEMO_MODE } from '../auth/AuthContext.js';
import { API_BASE_URL } from '../config/env.js';
import { MOCK_HOUSEHOLD } from '../data/mockData.js';
import type { Household } from '../types/index.js';

interface UseHouseholdResult {
  household: Household | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useHousehold(): UseHouseholdResult {
  const { user } = useAuth();
  const [household, setHousehold] = useState<Household | null>(IS_DEMO_MODE ? MOCK_HOUSEHOLD : null);
  const [isLoading, setIsLoading] = useState(!IS_DEMO_MODE);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => {
    if (IS_DEMO_MODE) return;
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (IS_DEMO_MODE || !user) { setIsLoading(false); return; }

    let cancelled = false;
    setIsLoading(true);

    fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (json.ok) {
          setHousehold({
            id: user.household_id,
            created_at: '',
            household_type: json.data.household_type,
            name: json.data.household_name,
            wealth_score: json.data.wealth_score ?? 0,
            xp: json.data.xp ?? 0,
            level: json.data.level ?? 1,
            wealth_coins: json.data.wealth_coins ?? 0,
          });
        } else {
          setError(json.error);
        }
      })
      .catch(() => { if (!cancelled) setError('Failed to load household data'); })
      .finally(() => { if (!cancelled) setIsLoading(false); });

    return () => { cancelled = true; };
  }, [user, tick]);

  return { household, isLoading, error, refresh };
}
