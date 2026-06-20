/**
 * apps/mobile/app/_layout.tsx
 *
 * Root layout for the WealthUp mobile app.
 * Responsibilities:
 *   - Wrap entire app with GestureHandlerRootView + SafeAreaProvider
 *   - Provide AuthContext via the native AuthProvider (expo-secure-store + biometrics)
 *   - Route unauthenticated users to /auth before any other screen renders
 *   - Keep splash screen visible until auth state resolves
 */
import '../global.css';

import { useEffect } from 'react';
import { SplashScreen, Slot, useRouter, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from '../src/auth/AuthProvider';
import { useAuth } from '@wealthup/shared';

// Prevent splash screen from auto-hiding until auth resolves
SplashScreen.preventAutoHideAsync();

// ─── Auth Guard ───────────────────────────────────────────────────────────────

/**
 * Watches auth state and redirects:
 *   - loading         → keep splash visible (no redirect)
 *   - unauthenticated → /auth
 *   - authenticated   → /(tabs)
 */
function AuthGuard() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router   = useRouter();

  useEffect(() => {
    if (isLoading) return;

    // Hide splash once auth state is known
    SplashScreen.hideAsync();

    const inAuthGroup = segments[0] === 'auth';

    if (!user && !inAuthGroup) {
      router.replace('/auth');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, isLoading, segments]);

  return <Slot />;
}

// ─── Root Layout ──────────────────────────────────────────────────────────────

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <AuthGuard />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
