# React Native Security Best Practices for WealthUp

## Token Storage

```typescript
// CORRECT — use expo-secure-store for auth tokens
import * as SecureStore from 'expo-secure-store';

await SecureStore.setItemAsync('auth_token', token);
const token = await SecureStore.getItemAsync('auth_token');

// WRONG — never use AsyncStorage for sensitive data
import AsyncStorage from '@react-native-async-storage/async-storage';
await AsyncStorage.setItem('auth_token', token); // VULNERABILITY
```

## Network Security

```typescript
// CORRECT — use HTTPS only, validate SSL
const response = await fetch('https://api.example.com/data', {
  headers: { Authorization: `Bearer ${token}` },
});

// WRONG — HTTP in production
const response = await fetch('http://api.example.com/data'); // VULNERABILITY
```

## Biometric Authentication

```typescript
import * as LocalAuthentication from 'expo-local-authentication';

// Check hardware support first
const compatible = await LocalAuthentication.hasHardwareAsync();
const enrolled = await LocalAuthentication.isEnrolledAsync();

// Authenticate with appropriate security level
const result = await LocalAuthentication.authenticateAsync({
  promptMessage: 'Verify your identity',
  fallbackLabel: 'Use passcode',
  disableDeviceFallback: false, // Allow device PIN as fallback
});
```

## Deep Link Validation

```typescript
// CORRECT — validate and sanitize all route params
import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

const ParamSchema = z.object({
  id: z.string().uuid(),
  tab: z.enum(['overview', 'details', 'history']).optional(),
});

export default function DetailScreen() {
  const rawParams = useLocalSearchParams();
  const result = ParamSchema.safeParse(rawParams);

  if (!result.success) {
    return <ErrorState message="Invalid parameters" />;
  }

  const { id, tab } = result.data;
  // Safe to use
}
```

## Push Notification Security

```typescript
// CORRECT — generic notification, no PII
await Notifications.scheduleNotificationAsync({
  content: {
    title: 'Score Update',
    body: 'Your Wealth Score has changed. Open the app to see details.',
    // No financial data, account numbers, or specific amounts
  },
  trigger: null,
});

// WRONG — PII in notification
await Notifications.scheduleNotificationAsync({
  content: {
    title: 'Account Balance',
    body: 'Your Chase checking account balance is $12,345.67', // VULNERABILITY
  },
  trigger: null,
});
```

## Clipboard Security

```typescript
import * as Clipboard from 'expo-clipboard';

// After copying sensitive data, clear clipboard after timeout
const copySensitiveData = async (data: string) => {
  await Clipboard.setStringAsync(data);
  setTimeout(async () => {
    await Clipboard.setStringAsync('');
  }, 30000); // Clear after 30 seconds
};
```

## Screenshot Prevention (Sensitive Screens)

```typescript
// For screens showing balances or account details
import { usePreventScreenCapture } from 'expo-screen-capture';

export default function BalanceScreen() {
  usePreventScreenCapture(); // Prevents screenshots and screen recording
  // ... screen content
}
```

## Encryption for Local Data

```typescript
import * as Crypto from 'expo-crypto';

// Use expo-crypto for hashing
const hash = await Crypto.digestStringAsync(
  Crypto.CryptoDigestAlgorithm.SHA256,
  sensitiveData
);

// For encryption at rest, use the shared encryption adapter
import { encrypt, decrypt } from '@wealthup/shared/utils/encryption';
```
