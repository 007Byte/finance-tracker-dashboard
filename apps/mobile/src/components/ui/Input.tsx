/**
 * apps/mobile/src/components/ui/Input.tsx
 *
 * Styled text input matching the WealthUp dark design system.
 */
import { View, Text, TextInput, type TextInputProps } from 'react-native';
import type { ReactNode } from 'react';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  style,
  ...rest
}: InputProps) {
  return (
    <View className="w-full">
      {label && (
        <Text className="text-slate-300 text-sm font-medium mb-1.5">{label}</Text>
      )}

      <View
        className={`flex-row items-center bg-slate-800 border rounded-xl px-4 ${
          error ? 'border-red-600' : 'border-slate-600'
        }`}
      >
        {leftIcon && <View className="mr-3">{leftIcon}</View>}

        <TextInput
          className="flex-1 text-white text-base py-3.5"
          placeholderTextColor="#64748B"
          style={[{ color: '#fff' }, style]}
          {...rest}
        />

        {rightIcon && <View className="ml-3">{rightIcon}</View>}
      </View>

      {error && (
        <Text className="text-red-400 text-xs mt-1">{error}</Text>
      )}
      {hint && !error && (
        <Text className="text-slate-500 text-xs mt-1">{hint}</Text>
      )}
    </View>
  );
}
