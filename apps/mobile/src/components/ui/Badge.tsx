/**
 * apps/mobile/src/components/ui/Badge.tsx
 *
 * Small badge / chip for tier labels, status indicators, and tags.
 */
import { View, Text } from 'react-native';

type BadgeVariant = 'emerald' | 'amber' | 'red' | 'blue' | 'purple' | 'slate' | 'teal';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'xs' | 'sm';
}

const VARIANT: Record<BadgeVariant, { bg: string; text: string }> = {
  emerald: { bg: 'bg-emerald-900/60', text: 'text-emerald-400' },
  amber:   { bg: 'bg-amber-900/60',   text: 'text-amber-400'   },
  red:     { bg: 'bg-red-900/60',     text: 'text-red-400'     },
  blue:    { bg: 'bg-blue-900/60',    text: 'text-blue-400'    },
  purple:  { bg: 'bg-purple-900/60',  text: 'text-purple-400'  },
  slate:   { bg: 'bg-slate-700',      text: 'text-slate-300'   },
  teal:    { bg: 'bg-teal-900/60',    text: 'text-teal-400'    },
};

export function Badge({ label, variant = 'slate', size = 'sm' }: BadgeProps) {
  const { bg, text } = VARIANT[variant];
  const padClass = size === 'xs' ? 'px-2 py-0.5' : 'px-3 py-1';
  const textClass = size === 'xs' ? 'text-xs font-medium' : 'text-sm font-medium';

  return (
    <View className={`${bg} ${padClass} rounded-full self-start`}>
      <Text className={`${text} ${textClass}`}>{label}</Text>
    </View>
  );
}
