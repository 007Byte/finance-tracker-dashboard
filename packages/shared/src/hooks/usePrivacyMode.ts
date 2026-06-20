/**
 * src/hooks/usePrivacyMode.ts
 * Global privacy mode toggle.
 * When enabled, all financial figures are blurred behind PrivacyMask components.
 *
 * State persists to localStorage so the preference survives page refreshes.
 * Non-sensitive preference data (on/off) — safe to store in localStorage.
 */

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'wealthup_privacy_mode';

export function usePrivacyMode() {
  const [isPrivate, setIsPrivate] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(isPrivate));
    } catch {
      // localStorage may be unavailable in some environments — silently ignore
    }
  }, [isPrivate]);

  const toggle = useCallback(() => setIsPrivate((prev) => !prev), []);
  const enable = useCallback(() => setIsPrivate(true), []);
  const disable = useCallback(() => setIsPrivate(false), []);

  return { isPrivate, toggle, enable, disable };
}
