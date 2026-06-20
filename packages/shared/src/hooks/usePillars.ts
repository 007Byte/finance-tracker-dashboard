/**
 * src/hooks/usePillars.ts
 * CRUD operations for income pillars.
 * Demo mode: operates entirely in-memory using MOCK_PILLARS.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { useAuth, IS_DEMO_MODE } from '../auth/AuthContext.js';
import { API_BASE_URL } from '../config/env.js';
import { MOCK_PILLARS } from '../data/mockData.js';
import type { IncomePillar } from '../types/index.js';

interface UsePillarsResult {
  pillars: IncomePillar[];
  isLoading: boolean;
  error: string | null;
  addPillar: (data: Omit<IncomePillar, 'id' | 'profile_id' | 'created_at'>) => Promise<IncomePillar | null>;
  updatePillar: (id: string, data: Partial<IncomePillar>) => Promise<boolean>;
  deletePillar: (id: string) => Promise<boolean>;
  refresh: () => void;
}

export function usePillars(profileId?: string): UsePillarsResult {
  const { user } = useAuth();

  // In demo mode, derive pillars from MOCK_PILLARS filtered by profileId.
  // We track the last profileId to detect changes and re-filter accordingly.
  const [pillars, setPillars] = useState<IncomePillar[]>(
    IS_DEMO_MODE ? MOCK_PILLARS.filter((p) => !profileId || p.profile_id === profileId) : []
  );
  const [isLoading, setIsLoading] = useState(!IS_DEMO_MODE);
  const [error, setError] = useState<string | null>(null);
  const prevProfileId = useRef(profileId);

  // Re-filter pillars when profileId changes in demo mode.
  // This handles the case where profileId is undefined on first render
  // (before ProfileContext resolves) and becomes a real ID on re-render.
  useEffect(() => {
    if (!IS_DEMO_MODE) return;
    if (prevProfileId.current === profileId) return;
    prevProfileId.current = profileId;
    setPillars(MOCK_PILLARS.filter((p) => !profileId || p.profile_id === profileId));
  }, [profileId]);

  const refresh = useCallback(() => {
    if (IS_DEMO_MODE) {
      // In demo mode, refresh re-applies the filter from source data
      setPillars(MOCK_PILLARS.filter((p) => !profileId || p.profile_id === profileId));
      return;
    }
    if (!user) return;

    setIsLoading(true);
    const pid = profileId ?? user.profile_id;
    fetch(`${API_BASE_URL}/api/pillars?profile_id=${pid}`, {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setPillars(json.data);
        else setError(json.error);
      })
      .catch(() => setError('Failed to load income pillars'))
      .finally(() => setIsLoading(false));
  }, [user, profileId]);

  const addPillar = useCallback(
    async (data: Omit<IncomePillar, 'id' | 'profile_id' | 'created_at'>): Promise<IncomePillar | null> => {
      if (IS_DEMO_MODE) {
        const newPillar: IncomePillar = {
          ...data,
          id: `demo-pillar-${Date.now()}`,
          profile_id: profileId ?? 'demo-profile-admin',
          created_at: new Date().toISOString(),
        };
        setPillars((prev) => [...prev, newPillar]);
        return newPillar;
      }

      if (!user) return null;
      try {
        const res = await fetch(`${API_BASE_URL}/api/pillars`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ ...data, profile_id: profileId ?? user.profile_id }),
        });
        const json = await res.json();
        if (json.ok) {
          setPillars((prev) => [...prev, json.data]);
          return json.data;
        }
        setError(json.error);
        return null;
      } catch {
        setError('Failed to add income pillar');
        return null;
      }
    },
    [user, profileId]
  );

  const updatePillar = useCallback(
    async (id: string, data: Partial<IncomePillar>): Promise<boolean> => {
      if (IS_DEMO_MODE) {
        setPillars((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
        return true;
      }

      if (!user) return false;
      try {
        const res = await fetch(`${API_BASE_URL}/api/pillars/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (json.ok) {
          setPillars((prev) => prev.map((p) => (p.id === id ? { ...p, ...json.data } : p)));
          return true;
        }
        setError(json.error);
        return false;
      } catch {
        setError('Failed to update pillar');
        return false;
      }
    },
    [user]
  );

  const deletePillar = useCallback(
    async (id: string): Promise<boolean> => {
      if (IS_DEMO_MODE) {
        setPillars((prev) => prev.filter((p) => p.id !== id));
        return true;
      }

      if (!user) return false;
      try {
        const res = await fetch(`${API_BASE_URL}/api/pillars/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${user.token}` },
        });
        const json = await res.json();
        if (json.ok) {
          setPillars((prev) => prev.filter((p) => p.id !== id));
          return true;
        }
        setError(json.error);
        return false;
      } catch {
        setError('Failed to delete pillar');
        return false;
      }
    },
    [user]
  );

  return { pillars, isLoading, error, addPillar, updatePillar, deletePillar, refresh };
}
