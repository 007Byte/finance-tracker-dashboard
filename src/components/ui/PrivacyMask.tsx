/**
 * src/components/ui/PrivacyMask.tsx
 * Wraps any financial figure and blurs it when privacy mode is enabled.
 *
 * Usage:
 *   <PrivacyMask>$12,450.00</PrivacyMask>
 *   <PrivacyMask placeholder="••••••">$12,450.00</PrivacyMask>
 */

import { ReactNode } from 'react';
import { usePrivacy } from '../../context/PrivacyContext.js';
import { cn } from './Card.js';

interface PrivacyMaskProps {
  children: ReactNode;
  /** Custom placeholder shown when private mode is on (default: blurred span) */
  placeholder?: string;
  className?: string;
  /** If true, shows ••••• text instead of blur */
  useText?: boolean;
}

export function PrivacyMask({
  children,
  placeholder = '•••••',
  className,
  useText = false,
}: PrivacyMaskProps) {
  const { isPrivate } = usePrivacy();

  if (!isPrivate) {
    return <span className={className}>{children}</span>;
  }

  if (useText) {
    return (
      <span
        className={cn('text-slate-400 dark:text-slate-600 select-none', className)}
        aria-label="Hidden for privacy"
        aria-hidden="false"
      >
        {placeholder}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'blur-sm select-none pointer-events-none transition-all duration-200',
        className
      )}
      aria-label="Hidden for privacy"
      title="Privacy mode is on — click the eye icon to reveal"
    >
      {children}
    </span>
  );
}

/**
 * PrivacyAmount — Convenience wrapper for currency values.
 * Formats the number and applies privacy mask.
 *
 * Usage:
 *   <PrivacyAmount value={12450.50} />
 *   <PrivacyAmount value={12450.50} currency="EUR" />
 */
interface PrivacyAmountProps {
  value: number;
  currency?: string;
  className?: string;
  compact?: boolean; // Use compact notation (12.4K, 1.2M)
}

export function PrivacyAmount({
  value,
  currency = 'USD',
  className,
  compact = false,
}: PrivacyAmountProps) {
  const formatted = compact
    ? formatCompact(value, currency)
    : new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);

  return <PrivacyMask className={className}>{formatted}</PrivacyMask>;
}

function formatCompact(value: number, currency: string): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const symbol = currency === 'USD' ? '$' : currency;

  if (abs >= 1_000_000_000) return `${sign}${symbol}${(abs / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${symbol}${abs.toFixed(2)}`;
}
