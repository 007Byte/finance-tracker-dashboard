/**
 * src/hooks/useProfiles.ts
 * List, create, update, and delete household profiles.
 * Returns mock data automatically when VITE_DEMO_MODE=true.
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth, IS_DEMO_MODE } from '../auth/AuthContext.js';
import { API_BASE_URL } from '../config/env.js';
import { MOCK_PROFILES } from '../data/mockData.js';
import type { Profile } from '../types/index.js';

interface CreateProfileData {
  display_name: string;
  role: string;
  profile_type: string;
  avatar_character?: string;
  /** ISO timestamp recorded when a parent/guardian provided COPPA consent. Required for child profiles under 13. */
  coppa_consent_at?: string;
  /** Whether the child profile is for a child under 13 (triggers COPPA requirements). */
  is_under_13?: boolean;
}

interface UseProfilesResult {
  profiles: Profile[];
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
  createProfile: (data: CreateProfileData) => Promise<Profile | null>;
  updateProfile: (id: string, data: Partial<Profile>) => Promise<Profile | null>;
  deleteProfile: (id: string) => Promise<boolean>;
}

export function useProfiles(): UseProfilesResult {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>(IS_DEMO_MODE ? MOCK_PROFILES : []);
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

    fetch(`${API_BASE_URL}/api/profiles`, {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (json.ok) setProfiles(json.data as Profile[]);
        else setError(json.error);
      })
      .catch(() => { if (!cancelled) setError('Failed to load profiles'); })
      .finally(() => { if (!cancelled) setIsLoading(false); });

    return () => { cancelled = true; };
  }, [user, tick]);

  const createProfile = useCallback(
    async (data: CreateProfileData): Promise<Profile | null> => {
      if (IS_DEMO_MODE) {
        const newProfile: Profile = {
          id: `demo-profile-${Date.now()}`,
          household_id: 'demo-household-001',
          role: data.role as Profile['role'],
          profile_type: data.profile_type as Profile['profile_type'],
          display_name: data.display_name,
          avatar_character: data.avatar_character ?? '🦁',
          avatar_tier_skin: 'starter',
          avatar_accessories: {},
          wealth_score: 0,
          xp: 0,
          level: 1,
          created_at: new Date().toISOString(),
        };
        setProfiles((prev) => [...prev, newProfile]);
        return newProfile;
      }
      if (!user) return null;
      try {
        const res = await fetch(`${API_BASE_URL}/api/profiles`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (json.ok) { refresh(); return json.data as Profile; }
        setError(json.error); return null;
      } catch { setError('Failed to create profile'); return null; }
    },
    [user, refresh]
  );

  const updateProfile = useCallback(
    async (id: string, data: Partial<Profile>): Promise<Profile | null> => {
      if (IS_DEMO_MODE) {
        setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
        return null;
      }
      if (!user) return null;
      try {
        const res = await fetch(`${API_BASE_URL}/api/profiles/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (json.ok) { refresh(); return json.data as Profile; }
        setError(json.error); return null;
      } catch { setError('Failed to update profile'); return null; }
    },
    [user, refresh]
  );

  const deleteProfile = useCallback(
    async (id: string): Promise<boolean> => {
      if (IS_DEMO_MODE) {
        setProfiles((prev) => prev.filter((p) => p.id !== id));
        return true;
      }
      if (!user) return false;
      try {
        const res = await fetch(`${API_BASE_URL}/api/profiles/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${user.token}` },
        });
        const json = await res.json();
        if (json.ok) { refresh(); return true; }
        setError(json.error); return false;
      } catch { setError('Failed to delete profile'); return false; }
    },
    [user, refresh]
  );

  return { profiles, isLoading, error, refresh, createProfile, updateProfile, deleteProfile };
}
