/**
 * apps/mobile/app/auth.tsx
 *
 * Phase M-1: Login screen with:
 *   - Household ID + PIN entry
 *   - Biometric unlock button (if enrolled)
 *   - Demo mode entry
 *   - "New household" → setup flow
 *
 * Auth state is managed entirely by AuthProvider.
 * This screen is only shown when user === null.
 */
import { useState, useEffect } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { Fingerprint, LogIn, Sparkles, UserPlus } from 'lucide-react-native';

import { useAuth } from '@wealthup/shared';
import { Button } from '../src/components/ui/Button';
import { Input }  from '../src/components/ui/Input';
import { Card }   from '../src/components/ui/Card';
import { Badge }  from '../src/components/ui/Badge';

// ─── View types ───────────────────────────────────────────────────────────────

type AuthView = 'welcome' | 'login' | 'biometric';

export default function AuthScreen() {
  const { login, error, clearError, isDemoMode } = useAuth();

  const [view,              setView]         = useState<AuthView>('welcome');
  const [householdId,       setHouseholdId]  = useState('');
  const [pin,               setPin]          = useState('');
  const [isSubmitting,      setSubmitting]   = useState(false);
  const [biometricAvailable, setBioAvailable] = useState(false);

  // Detect biometric capability on mount
  useEffect(() => {
    (async () => {
      const has = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setBioAvailable(has && enrolled);
    })();
  }, []);

  async function handleLogin() {
    if (!householdId.trim() || !pin.trim()) return;
    setSubmitting(true);
    clearError();
    await login(householdId.trim(), pin.trim());
    setSubmitting(false);
  }

  async function handleBiometric() {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock WealthUp',
      fallbackLabel: 'Use PIN',
    });
    if (result.success) {
      // AuthProvider handles the actual rehydration on boot —
      // this button is for users who dismissed biometric at startup
      setView('login');
    }
  }

  async function handleDemoLogin() {
    setSubmitting(true);
    clearError();
    await login('demo-household', 'demo');
    setSubmitting(false);
  }

  // ── Welcome ─────────────────────────────────────────────────────────────

  if (view === 'welcome') {
    return (
      <SafeAreaView className="flex-1 bg-[#0F172A]">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 items-center justify-center px-8 py-16">
            {/* Brand */}
            <View className="items-center mb-12">
              <Text className="text-7xl mb-4">💎</Text>
              <Text className="text-white text-4xl font-bold tracking-tight">WealthUp</Text>
              <Text className="text-slate-400 text-center text-base mt-2 leading-6">
                Institutional wealth intelligence,{'\n'}built for every family
              </Text>
            </View>

            {/* Actions */}
            <View className="w-full gap-4">
              <Button
                variant="primary"
                size="lg"
                leftIcon={<LogIn color="#fff" size={20} style={{ marginRight: 8 }} />}
                onPress={() => setView('login')}
                accessibilityLabel="Sign in to existing household"
              >
                Sign In
              </Button>

              {biometricAvailable && (
                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<Fingerprint color="#10B981" size={20} style={{ marginRight: 8 }} />}
                  onPress={handleBiometric}
                  accessibilityLabel="Unlock with biometrics"
                >
                  Use Face ID / Touch ID
                </Button>
              )}

              <Button
                variant="ghost"
                size="lg"
                leftIcon={<Sparkles color="#D97706" size={20} style={{ marginRight: 8 }} />}
                onPress={handleDemoLogin}
                isLoading={isSubmitting}
                accessibilityLabel="Try demo mode"
              >
                Try Demo Mode
              </Button>
            </View>

            {/* Demo badge */}
            {isDemoMode && (
              <View className="mt-6">
                <Badge label="Demo Mode Active" variant="amber" />
              </View>
            )}

            {/* New household link */}
            <View className="mt-8 items-center">
              <Text className="text-slate-500 text-sm">Don't have a household yet?</Text>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<UserPlus color="#059669" size={16} style={{ marginRight: 4 }} />}
                onPress={() => { /* TODO Phase M-1: navigate to setup */ }}
                className="mt-1"
              >
                Create Household
              </Button>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── PIN Login ────────────────────────────────────────────────────────────

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 px-6 py-10">
            {/* Back + heading */}
            <Button
              variant="ghost"
              size="sm"
              onPress={() => { clearError(); setView('welcome'); }}
              className="self-start mb-8"
            >
              ← Back
            </Button>

            <Text className="text-white text-3xl font-bold mb-2">Sign In</Text>
            <Text className="text-slate-400 mb-8">Enter your household ID and PIN</Text>

            {/* Error */}
            {error && (
              <Card variant="danger" className="mb-6">
                <Text className="text-red-400 text-sm">{error}</Text>
              </Card>
            )}

            {/* Form */}
            <View className="gap-4">
              <Input
                label="Household ID"
                value={householdId}
                onChangeText={setHouseholdId}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="default"
                returnKeyType="next"
                placeholder="your-household-id"
                accessibilityLabel="Household ID"
              />

              <Input
                label="PIN"
                value={pin}
                onChangeText={setPin}
                secureTextEntry
                keyboardType="number-pad"
                returnKeyType="done"
                placeholder="••••••"
                onSubmitEditing={handleLogin}
                accessibilityLabel="PIN"
              />
            </View>

            <Button
              variant="primary"
              size="lg"
              onPress={handleLogin}
              isLoading={isSubmitting}
              disabled={!householdId.trim() || !pin.trim()}
              className="mt-8"
              accessibilityLabel="Sign in"
            >
              Sign In
            </Button>

            {biometricAvailable && (
              <Button
                variant="secondary"
                size="md"
                leftIcon={<Fingerprint color="#10B981" size={18} style={{ marginRight: 6 }} />}
                onPress={handleBiometric}
                className="mt-3"
              >
                Use Face ID / Touch ID Instead
              </Button>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
