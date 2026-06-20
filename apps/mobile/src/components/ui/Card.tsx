/**
 * apps/mobile/src/components/ui/Card.tsx
 *
 * Mobile Card component — NativeWind counterpart of the web Card component.
 * Supports the same visual variants used across the WealthUp design system.
 */
import { View, type ViewProps } from 'react-native';
import type { ReactNode } from 'react';

type CardVariant = 'default' | 'elevated' | 'glass' | 'danger' | 'success' | 'warning' | 'crypto';

interface CardProps extends ViewProps {
  children: ReactNode;
  variant?: CardVariant;
  /** Extra Tailwind classes */
  className?: string;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default:  'bg-slate-800 border border-slate-700',
  elevated: 'bg-slate-800 border border-slate-700 shadow-lg',
  glass:    'bg-slate-800/80 border border-slate-600',
  danger:   'bg-red-950 border border-red-800',
  success:  'bg-emerald-950 border border-emerald-800',
  warning:  'bg-amber-950 border border-amber-800',
  crypto:   'bg-purple-950 border border-purple-800',
};

export function Card({ children, variant = 'default', className = '', style, ...rest }: CardProps) {
  return (
    <View
      className={`rounded-2xl p-4 ${VARIANT_CLASSES[variant]} ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </View>
  );
}
