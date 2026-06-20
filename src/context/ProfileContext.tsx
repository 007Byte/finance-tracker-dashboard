/**
 * src/context/ProfileContext.tsx
 * Tracks the currently active profile being viewed.
 * Allows switching between household members.
 */

import {
  createContext, useContext, useState, useCallback,
  useEffect, useMemo, ReactNode,
} from 'react';
import { useAuth } from '../auth/useAuth.js';
import { useProfiles } from '../hooks/useProfiles.js';
import { usePermissions } from '../hooks/usePermissions.js';
import type { Profile, ProfileRole, ProfileType } from '../types/index.js';

interface ProfileContextValue {
  activeProfile: Profile | null;
  profiles: Profile[];
  isLoading: boolean;
  switchProfile: (profileId: string) => void;
  permissions: ReturnType<typeof usePermissions>;
  refresh: () => void;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { profiles, isLoading, refresh } = useProfiles();
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);

  // Default to the authenticated user's own profile
  useEffect(() => {
    if (user && profiles.length > 0 && !activeProfileId) {
      const own = profiles.find((p) => p.id === user.profile_id);
      setActiveProfileId(own?.id ?? profiles[0].id);
    }
  }, [user, profiles, activeProfileId]);

  // Memoize activeProfile lookup to O(n) done once per render instead of on every consumer access
  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? null,
    [profiles, activeProfileId]
  );

  const switchProfile = useCallback((profileId: string) => {
    setActiveProfileId(profileId);
  }, []);

  const permissions = usePermissions(
    (activeProfile?.role ?? null) as ProfileRole | null,
    (activeProfile?.profile_type ?? null) as ProfileType | null
  );

  return (
    <ProfileContext.Provider
      value={{ activeProfile, profiles, isLoading, switchProfile, permissions, refresh }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used within a <ProfileProvider>');
  return ctx;
}
