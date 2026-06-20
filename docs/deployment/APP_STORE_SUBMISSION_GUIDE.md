# WealthUp — App Store & Google Play Submission Guide

> **One-stop checklist** from zero to live on both stores.
> Complete every section before submitting to production.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | ≥ 20 LTS | https://nodejs.org |
| EAS CLI | ≥ 7.0 | `npm install -g eas-cli` |
| Expo CLI | ≥ 0.18 | bundled via `npx expo` |
| Xcode | ≥ 15 | Mac App Store |
| Android Studio | ≥ 2023 | https://developer.android.com |
| Apple Developer account | Active ($99/yr) | https://developer.apple.com |
| Google Play account | Active ($25 one-time) | https://play.google.com/console |

---

## Step 1 — EAS Account & Project Wiring (One-Time)

```bash
# 1a. Login to EAS
cd apps/mobile
eas login

# 1b. Link this project to your EAS account
eas init
# → Copy the projectId printed and paste into eas.json:
#   "extra": { "eas": { "projectId": "PASTE_HERE" } }
# → Also paste into app.json under expo.extra.eas.projectId
```

In `apps/mobile/eas.json`, replace all three placeholder values:

```json
"submit": {
  "production": {
    "ios": {
      "appleId": "YOUR_ACTUAL_APPLE_ID@example.com",
      "ascAppId": "1234567890",        ← from App Store Connect
      "appleTeamId": "ABCDE12345"      ← from developer.apple.com
    }
  }
}
```

---

## Step 2 — Security Pre-Flight (MUST complete before first build)

Based on `docs/security/SAST_REPORT_PHASE_M6.md`:

**[M-8] Remove premature camera permission:**

In `apps/mobile/app.json`, remove these lines before submission:
```json
// REMOVE from ios.infoPlist:
"NSCameraUsageDescription": "...",

// REMOVE from android.permissions:
"CAMERA",
```
Re-add them in the sprint that ships QR wallet scanning.

**[M-9] A11y backfill on M-2 screens:**

Run this command to find all `TouchableOpacity` without `accessibilityLabel`:
```bash
grep -rn "TouchableOpacity" --include="*.tsx" apps/mobile/app/ | grep -v "accessibilityLabel"
```
Add `accessibilityRole="button"` and a descriptive `accessibilityLabel` to each result.

**[L-3] Encryption declaration:**

Before submitting to App Store Connect, confirm with legal/compliance that `ITSAppUsesNonExemptEncryption: false` is accurate. If the mobile app uses `encryption.ts` platform adapter with AES-256 directly, set to `true`.

---

## Step 3 — Brand Assets

All asset files live in `apps/mobile/assets/`. Replace the Expo placeholders:

| File | Required Size | Format | Notes |
|------|-------------|--------|-------|
| `icon.png` | 1024 × 1024 | PNG, no alpha | iOS + Android launcher |
| `adaptive-icon.png` | 1024 × 1024 | PNG, transparent bg | Android adaptive foreground |
| `splash.png` | 2048 × 2048 | PNG | Center-safe zone: 600 × 600 |
| `favicon.png` | 48 × 48 | PNG | Web PWA |

Design notes from `CLAUDE.md`:
- Primary: Emerald `#059669`
- Background: Slate-900 `#0F172A`
- Icon should work on both white and dark backgrounds (App Store uses white)

---

## Step 4 — App Store Connect Setup (iOS)

1. Go to https://appstoreconnect.apple.com → **My Apps** → **+** → **New App**
2. Platform: iOS | Name: **WealthUp** | Bundle ID: `com.wealthup.app` | SKU: `wealthup-ios`
3. Fill **App Information**:
   - Category: **Finance**
   - Secondary Category: **Lifestyle** (optional)
   - Privacy Policy URL: `https://wealthup.app/privacy`
   - Support URL: `https://wealthup.app/support`
4. Fill **Age Rating**: 4+ (no mature content, no user-generated content in public feed per design)
5. Fill **Pricing**: Free (or set tier)
6. Prepare **Screenshots** — required sizes:
   - iPhone 6.7" (iPhone 15 Pro Max): 1290 × 2796 px
   - iPhone 6.5" (iPhone 14 Plus): 1284 × 2778 px
   - iPad Pro 12.9" (6th gen): 2048 × 2732 px ← required because `supportsTablet: true`
7. Write **App Description** (4000 chars max) — see template below
8. Set **Keywords** (100 chars max): `wealth,finance,score,budget,invest,crypto,savings,goals,family,tax`

---

## Step 5 — Google Play Console Setup (Android)

1. Go to https://play.google.com/console → **All apps** → **Create app**
2. App name: **WealthUp** | Default language: English (US) | App type: App | Free
3. Fill **Main store listing**:
   - Short description (80 chars): `Your family's wealth score, goals & investment tracker`
   - Full description (4000 chars): same template as iOS
   - Feature graphic: 1024 × 500 px
   - Screenshots: at least 2 phone screenshots (320–3840 px, 16:9 aspect)
4. **Content rating**: Complete questionnaire — select Finance app
5. **Target audience**: 18+ (financial app, no kids mode for main community features)
6. Privacy Policy URL: `https://wealthup.app/privacy`
7. Create **Data safety** declaration — WealthUp collects:
   - Financial info (entered by user, not shared with third parties)
   - App activity (for gamification, not sold)
   - Device identifiers (Firebase/analytics, optional)

---

## Step 6 — expo-doctor

```bash
cd apps/mobile
npm install
npx expo-doctor
```

Fix any warnings before building. Common issues with SDK 52:
- `expo-router` version compatibility
- `react-native-reanimated` worklet config
- `nativewind` babel transform order

---

## Step 7 — EAS Build

```bash
cd apps/mobile

# 7a. Preview build (test on device before submission)
eas build --platform all --profile preview

# 7b. Install on device
# iOS: Install via TestFlight or direct URL from EAS dashboard
# Android: Install APK directly from EAS dashboard

# 7c. Production build (generates IPA + AAB)
eas build --platform all --profile production
```

The production build will:
- Auto-increment `buildNumber` (iOS) and `versionCode` (Android) via `autoIncrement: true`
- Sign iOS with your Distribution certificate (EAS manages this)
- Sign Android with a managed keystore (EAS stores it securely)

> **Keep the Android keystore backed up.** If you lose it, you cannot publish updates. Download from: EAS Dashboard → Credentials → Android → Keystore → Download.

---

## Step 8 — Submit

```bash
# Submit both stores from the latest production builds
eas submit --platform ios --latest
eas submit --platform android --latest
```

Or submit manually:
- **iOS**: Upload the `.ipa` via Transporter.app, then select the build in App Store Connect
- **Android**: Upload the `.aab` via Google Play Console → Production track

---

## Step 9 — App Review Checklist

Apple and Google reviewers will check:

| Item | WealthUp Action |
|------|----------------|
| Demo account | Use demo mode — tap "Continue as Demo" on login screen |
| Financial data disclaimer | Present in Investment Intelligence screen |
| Privacy policy accessible | Link in profile settings + App Store listing |
| No placeholder content | Replace all `REPLACE_WITH_*` strings |
| Screenshots match current UI | Capture from production build |
| All described features work | Test all 7 tabs + Coach + Avatar + Share flows |
| Biometric permission used | Tested on device with Face ID / Touch ID enabled |
| In-app purchases (if any) | N/A for v1.0 — WealthCoins store is cosmetic/free |

---

## Post-Launch

1. **Monitor crashes**: Integrate Sentry (`@sentry/react-native`) or Expo's built-in error reporting
2. **OTA updates**: Use `eas update` for JS-only changes (no native code changes) to ship hotfixes without App Review delay
3. **Version bumps**: Only bump `version` in `app.json` for major releases; `buildNumber`/`versionCode` are auto-incremented by EAS
4. **Secret rotation**: Follow `docs/security/SECRET_ROTATION_RUNBOOK.md` for API key rotation

---

## App Description Template

```
WealthUp — Your Family Wealth Score

Take control of your financial future with WealthUp, the gamified wealth-building platform designed for every family — from first-generation savers to multi-generational households.

YOUR WEALTH SCORE
Track your financial health on a single 0–850 score, updated in real time. See exactly which of six pillars — income diversification, savings rate, emergency fund, debt-to-income, investment activity, and tax efficiency — is holding you back.

INCOME PILLARS
Visualise every income stream. Job, side hustle, investments, rental income, crypto yield. Know exactly how diversified you are.

TAX STRATEGY HUB
Discover tax-advantaged vehicles you're not using. 401(k), Roth IRA, HSA, 529. See your tax efficiency score and get a personalised year-end optimiser.

CRYPTO & DIGITAL ASSETS
Add read-only wallet addresses to track your on-chain portfolio, DeFi yield, and crypto tax obligations — without ever handing over private keys.

FAMILY PROFILES
One account, every family member. Junior profiles with parental controls, grandparent access for estate planning, couples with joint and individual scores.

AI WEALTH COACH
Chat with your personal AI wealth advisor, powered by Claude. Get specific, actionable advice personalised to your household's financial situation.

GAMIFICATION
Earn XP, unlock badges, maintain streaks, and level up from Starter to Diamond. Share your Wealth Card with friends. Compete on challenges.

COMMUNITY HUB
See what's working for people at your wealth tier. Anonymous, avatar-only strategy sharing. Learn from thousands of families building real wealth.

Bank-grade AES-256 encryption. SOC 2 in progress. Your data is yours.
```

---

*Generated by WealthUp security scanner — 2026-03-06*
