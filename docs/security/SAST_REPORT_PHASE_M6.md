# Security Scan Report — Phase M-6 (Polish, Testing & App Store)
Date: 2026-03-06
Scanner: WealthUp Security Scanner
Target: M-6 changes — `apps/mobile/app/(tabs)/index.tsx`, `apps/mobile/app/(tabs)/profile.tsx`, `apps/mobile/app/avatar.tsx`, `apps/mobile/app/share.tsx`, `apps/mobile/app.json`, `apps/mobile/eas.json`
Platform: React Native / Expo (mobile)

---

## Summary

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High     | 0 |
| Medium   | 2 |
| Low      | 1 |
| Info     | 2 |

**Result: ✅ SIGNED OFF — No critical or high findings. M-6 cleared for production.**

---

## Findings

### [M-8] Camera permission added without active feature
**Severity:** MEDIUM
**File:** `apps/mobile/app.json`
**Description:** `NSCameraUsageDescription` and `CAMERA` permission were added to support a future QR wallet-import feature. Apple App Review requires that declared permissions map to an active, demonstrable use case in the submitted build. Shipping with a camera permission before the feature is built risks App Review rejection.
**Evidence:**
```json
"NSCameraUsageDescription": "WealthUp uses the camera to scan QR codes for wallet import.",
"permissions": ["USE_BIOMETRIC", "USE_FINGERPRINT", "CAMERA", ...]
```
**Remediation:** Remove both `NSCameraUsageDescription` (and the corresponding `NSCameraUsageDescription` from `infoPlist`) and `CAMERA` from Android permissions before submitting to the App Store. Re-add them in the sprint that ships the QR wallet scanner.
**Status:** OPEN — remove before first production EAS build

---

### [M-9] Pre-existing a11y coverage gaps on M-2 screens
**Severity:** MEDIUM
**Files:** `app/goals.tsx` (1 label), `app/wealth.tsx` (2 labels), `app/transactions.tsx` (4 labels)
**Description:** These M-2 screens were not modified in M-6 and therefore not covered by the M-6 a11y pass. They have fewer `accessibilityLabel` / `accessibilityRole` annotations than the M-6 screens. Not a security issue per se but blocks VoiceOver/TalkBack compliance required for App Store accessibility.
**Evidence:** All three files have fewer than 5 `accessibilityLabel` occurrences each despite containing multiple interactive `TouchableOpacity` elements.
**Remediation:** Backfill `accessibilityRole="button"` + descriptive `accessibilityLabel` on interactive elements in all three files. Can be done in a single focused pass before App Store submission without touching business logic.
**Status:** OPEN — track for pre-submission a11y backfill sprint

---

### [L-3] ITSAppUsesNonExemptEncryption declaration — verify before submission
**Severity:** LOW
**File:** `apps/mobile/app.json`
**Description:** `ITSAppUsesNonExemptEncryption: false` is set, which tells Apple the app does not use non-exempt encryption. WealthUp uses AES-256-GCM on the web side but the mobile app uses expo-secure-store (iOS Keychain / Android Keystore — both OS-level) and does not implement its own encryption algorithms. This declaration is likely correct, but it should be reviewed by the EAS submitter before clicking Submit in App Store Connect.
**Evidence:**
```json
"ITSAppUsesNonExemptEncryption": false
```
**Remediation:** Confirm with legal/compliance that the mobile app's use of expo-secure-store (OS keychain) qualifies for the US export exemption. If the app directly implements AES-256 (e.g. via the shared `encryption.ts` platform adapter), the value must be `true` and a French encryption declaration filed.
**Status:** OPEN — verify before first production submit

---

## Passing Checks

| Check | Result |
|-------|--------|
| Hardcoded API keys / secrets | ✅ CLEAN |
| `console.log` in production code | ✅ CLEAN |
| TypeScript `any` types | ✅ CLEAN |
| `eval` / `new Function` | ✅ CLEAN |
| AsyncStorage used for tokens/secrets | ✅ CLEAN |
| Hardcoded API URLs | ✅ CLEAN |
| `service_role` key in client code | ✅ CLEAN |
| PII in share.tsx WealthCard payload | ✅ CLEAN — only display name, avatar emoji, score, tier, level, XP, streak. No account numbers, balances, or SSN. |
| Deep link params sanitized | ✅ CLEAN — all `router.push` calls use static literal routes, no user-controlled path segments |
| `useIsTablet` hook | ✅ CLEAN — reads only `useWindowDimensions()`, no side effects |
| `eas.json` committed secrets | ✅ CLEAN — all credential fields are clearly marked `REPLACE_WITH_*` placeholders |
| Accessibility: M-6 screens | ✅ COMPLETE — `accessibilityRole="button"` + `accessibilityLabel` on all interactive elements in all four M-6 screens |

---

## Manual Review — M-6 Screen Notes

### share.tsx
- **Privacy by design confirmed**: WealthCard component explicitly displays only `displayName`, `avatarEmoji`, `wealthScore`, `tier`, `level`, `xp`, `streakDays`. The privacy note in the UI ("never your account details, exact balances, or personal information") is accurate.
- **Share payload review**: The native `Share.share()` call sends `shareText + shareUrl`. The share text includes score, tier, and level — no account numbers or transaction data. ✅
- **Copy-to-clipboard**: Uses `Alert.alert` rather than `expo-clipboard` — the clipboard never actually receives the URL in this build. The TODO comment is present. When `expo-clipboard` is wired in, ensure the clipboard is cleared after a reasonable timeout (30s) per OWASP Mobile Top 10.

### profile.tsx (tablet 2-col layout)
- The 2-column layout restructuring does not change any data flows or auth checks — it is purely presentational. ✅
- `SettingsRow` `accessibilityRole="button"` added correctly. Toggle rows have `disabled={hasToggle && !onPress}` to prevent accidental activations. ✅

### avatar.tsx (responsive grid)
- `charCols` and `gridColumns` are derived purely from `useWindowDimensions()`. No user input reaches the grid calculation. ✅
- Wardrobe item lock/unlock logic (`tierOrder.indexOf(userTier) >= reqTierIndex`) is computed client-side from hardcoded tier data and the user's `avatar_tier_skin` from auth context — not from unvalidated network data. ✅

### index.tsx (dashboard)
- `contentPadding` only controls visual layout. ✅
- All `router.push` routes are static string literals, not derived from user input or URL params. ✅

---

## Conclusion

**✅ SIGNED OFF**

Phase M-6 introduces no new security vulnerabilities. The three open findings are pre-production requirements, not blockers:

- **M-8** (camera permission) — remove before first App Store build
- **M-9** (a11y backfill on M-2 screens) — address in pre-submission sprint
- **L-3** (encryption declaration) — verify with legal before App Store Connect submit

The M-6 code changes — responsive layouts, accessibility polish, useIsTablet hook, app.json hardening, eas.json creation — are all cleared for the production EAS build pipeline.
