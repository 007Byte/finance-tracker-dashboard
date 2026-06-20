/**
 * apps/mobile/src/components/ui/Modal.tsx
 *
 * Bottom-sheet style modal with fade + slide animation.
 * Uses React Native's built-in Modal + Reanimated for smooth entry/exit.
 */
import {
  Modal as RNModal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  type ModalProps as RNModalProps,
} from 'react-native';
import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';

interface ModalProps extends Pick<RNModalProps, 'statusBarTranslucent'> {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** If true, tapping the backdrop dismisses the modal */
  dismissOnBackdrop?: boolean;
}

export function Modal({
  visible,
  onClose,
  title,
  children,
  dismissOnBackdrop = true,
  statusBarTranslucent = true,
}: ModalProps) {
  const translateY = useSharedValue(400);
  const opacity    = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value    = withTiming(1, { duration: 200 });
      translateY.value = withSpring(0, { damping: 20, stiffness: 200 });
    } else {
      opacity.value    = withTiming(0, { duration: 150 });
      translateY.value = withTiming(400, { duration: 200 });
    }
  }, [visible]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: opacity.value * 0.7 }));
  const sheetStyle    = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent={statusBarTranslucent}
    >
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={dismissOnBackdrop ? onClose : undefined}>
        <Animated.View
          className="absolute inset-0 bg-black"
          style={backdropStyle}
        />
      </TouchableWithoutFeedback>

      {/* Sheet */}
      <View className="flex-1 justify-end">
        <Animated.View
          className="bg-slate-900 rounded-t-3xl px-6 pt-4 pb-8"
          style={sheetStyle}
        >
          {/* Drag handle */}
          <View className="w-12 h-1 bg-slate-600 rounded-full self-center mb-4" />

          {/* Header */}
          {title && (
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-xl font-bold">{title}</Text>
              <TouchableOpacity
                onPress={onClose}
                className="p-2"
                accessibilityRole="button"
                accessibilityLabel="Close modal"
              >
                <X color="#94A3B8" size={20} />
              </TouchableOpacity>
            </View>
          )}

          {children}
        </Animated.View>
      </View>
    </RNModal>
  );
}
