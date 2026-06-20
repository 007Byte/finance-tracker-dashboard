/**
 * src/context/PrivacyContext.tsx
 * React context that makes privacy mode available throughout the component tree.
 * Wrap <App> with <PrivacyProvider> so all components can call usePrivacy().
 */

import { createContext, useContext, ReactNode } from 'react';
import { usePrivacyMode } from '../hooks/usePrivacyMode.js';

interface PrivacyContextValue {
  isPrivate: boolean;
  toggle: () => void;
  enable: () => void;
  disable: () => void;
}

const PrivacyContext = createContext<PrivacyContextValue | null>(null);

export function PrivacyProvider({ children }: { children: ReactNode }) {
  const privacy = usePrivacyMode();
  return (
    <PrivacyContext.Provider value={privacy}>
      {children}
    </PrivacyContext.Provider>
  );
}

export function usePrivacy(): PrivacyContextValue {
  const ctx = useContext(PrivacyContext);
  if (!ctx) {
    throw new Error('usePrivacy must be used within a <PrivacyProvider>');
  }
  return ctx;
}
