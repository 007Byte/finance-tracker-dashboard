/**
 * src/components/ui/OfflineBanner.tsx
 * Persistent banner shown when the device is offline.
 * Auto-hides when connectivity is restored.
 */

import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js';
import { cn } from './Card.js';

interface OfflineBannerProps {
  className?: string;
}

export function OfflineBanner({ className }: OfflineBannerProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="alert"
      className={cn(
        'fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-2 px-4 py-2',
        'bg-amber-600 text-white text-sm font-medium shadow-lg',
        className,
      )}
    >
      <WifiOff className="w-4 h-4" aria-hidden="true" />
      You're offline — changes will sync when connection is restored
    </div>
  );
}
