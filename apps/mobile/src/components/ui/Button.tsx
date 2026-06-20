/**
 * apps/mobile/src/components/ui/Button.tsx
 *
 * Primary button component with haptic feedback on press.
 * Variants mirror the web design system.
 */
import { TouchableOpacity, Text, ActivityIndicator, type TouchableOpacityProps } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
type ButtonSize    = 'sm' | 'md' | 'lg';

interface ButtonProps extends TouchableOpacityProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  /** Extra Tailwind classes for the outer wrapper */
  className?: string;
}

const VARIANT_WRAPPER: Record<ButtonVariant, string> = {
  primary:   'bg-emerald-600 border border-emerald-500',
  secondary: 'bg-slate-700 border border-slate-600',
  danger:    'bg-red-800 border border-red-700',
  ghost:     'bg-transparent border border-transparent',
  outline:   'bg-transparent border border-emerald-600',
};

const VARIANT_TEXT: Record<ButtonVariant, string> = {
  primary:   'text-white',
  secondary: 'text-slate-100',
  danger:    'text-white',
  ghost:     'text-slate-300',
  outline:   'text-emerald-400',
};

const SIZE_WRAPPER: Record<ButtonSize, string> = {
  sm: 'px-3 py-2 rounded-xl',
  md: 'px-4 py-3 rounded-2xl',
  lg: 'px-6 py-4 rounded-2xl',
};

const SIZE_TEXT: Record<ButtonSize, string> = {
  sm: 'text-sm font-medium',
  md: 'text-base font-semibold',
  lg: 'text-lg font-bold',
};

export function Button({
  children,
  variant = 'primary',
  size    = 'md',
  isLoading = false,
  leftIcon,
  className = '',
  onPress,
  disabled,
  ...rest
}: ButtonProps) {
  async function handlePress(e: Parameters<NonNullable<typeof onPress>>[0]) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.(e);
  }

  const isDisabled = disabled || isLoading;

  return (
    <TouchableOpacity
      className={`flex-row items-center justify-center ${VARIANT_WRAPPER[variant]} ${SIZE_WRAPPER[size]} ${isDisabled ? 'opacity-50' : ''} ${className}`}
      onPress={handlePress}
      disabled={isDisabled}
      activeOpacity={0.75}
      accessibilityRole="button"
      {...rest}
    >
      {isLoading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#ffffff' : '#10B981'}
          className="mr-2"
        />
      ) : leftIcon ? (
        <>{leftIcon}</>
      ) : null}
      <Text className={`${VARIANT_TEXT[variant]} ${SIZE_TEXT[size]}`}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}
