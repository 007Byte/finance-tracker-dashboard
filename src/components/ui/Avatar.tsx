/**
 * src/components/ui/Avatar.tsx
 * Avatar component for displaying user profiles with initials or image.
 *
 * Features:
 * - Shows initials when no image provided
 * - Consistent color from name hash
 * - Optional tier-based colored ring
 * - Multiple sizes: sm (32px), md (40px), lg (56px), xl (80px)
 * - WCAG compliant: role="img", aria-label
 * - Dark mode support
 */

import { type ReactNode } from 'react';
import type { WealthTier } from '../../types/index.js';
import { cn } from './Card.js';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  src?: string;
  tier?: WealthTier;
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

const ringClasses = {
  sm: 'ring-2',
  md: 'ring-2',
  lg: 'ring-4',
  xl: 'ring-4',
};

const tierRingColors: Record<WealthTier, string> = {
  starter: 'ring-slate-600 dark:ring-slate-400',
  builder: 'ring-orange-600 dark:ring-orange-400',
  investor: 'ring-slate-500 dark:ring-slate-300',
  gold: 'ring-yellow-500 dark:ring-yellow-400',
  platinum: 'ring-purple-600 dark:ring-purple-400',
  diamond: 'ring-cyan-500 dark:ring-cyan-300',
};

const bgColorPalette = [
  'bg-red-500',
  'bg-orange-500',
  'bg-yellow-500',
  'bg-green-500',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-purple-500',
  'bg-pink-500',
];

const darkBgColorPalette = [
  'dark:bg-red-600',
  'dark:bg-orange-600',
  'dark:bg-yellow-600',
  'dark:bg-green-600',
  'dark:bg-blue-600',
  'dark:bg-indigo-600',
  'dark:bg-purple-600',
  'dark:bg-pink-600',
];

/**
 * Generate a consistent hash from a string.
 * Used to derive background color from name.
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Extract initials from name.
 * Examples: "John Doe" => "JD", "Alice" => "A"
 */
function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '?';

  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function Avatar({
  name,
  size = 'md',
  src,
  tier,
  className,
}: AvatarProps): ReactNode {
  const initials = getInitials(name);
  const colorIndex = hashString(name) % bgColorPalette.length;
  const bgColor = bgColorPalette[colorIndex];
  const darkBgColor = darkBgColorPalette[colorIndex];

  const ringColor = tier ? tierRingColors[tier] : 'ring-slate-200 dark:ring-slate-700';

  return (
    <div
      role="img"
      aria-label={name}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold text-white',
        sizeClasses[size],
        ringClasses[size],
        ringColor,
        src ? '' : cn(bgColor, darkBgColor),
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt={name || 'User avatar'}
          className="w-full h-full rounded-full object-cover"
        />
      ) : (
        initials
      )}
    </div>
  );
}
