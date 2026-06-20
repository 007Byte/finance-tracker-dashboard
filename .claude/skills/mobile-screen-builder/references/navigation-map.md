# WealthUp Mobile Navigation Map

## Expo Router File Structure

```
apps/mobile/app/
├── _layout.tsx                    ← Root layout (providers, fonts, theme)
├── (tabs)/                        ← Bottom tab navigator
│   ├── _layout.tsx                ← Tab bar config (5 tabs)
│   ├── index.tsx                  ← Home / Dashboard
│   ├── score.tsx                  ← Wealth Score overview
│   ├── coach.tsx                  ← AI Coach (full screen chat)
│   ├── community.tsx              ← Community Hub
│   └── profile.tsx                ← Profile + Settings
├── (auth)/                        ← Auth group (no tab bar)
│   ├── _layout.tsx                ← Stack navigator, no header
│   ├── login.tsx                  ← Login + Biometric
│   └── setup.tsx                  ← Onboarding wizard
├── score/                         ← Score drill-downs (stack)
│   ├── breakdown.tsx              ← Score Breakdown
│   ├── pillars.tsx                ← Income Pillars
│   ├── history.tsx                ← Score History chart
│   └── family.tsx                 ← Family Score comparison
├── tax/                           ← Tax Hub (stack)
│   ├── index.tsx                  ← Tax Hub overview
│   ├── vehicles.tsx               ← Tax Vehicle dashboard
│   ├── calendar.tsx               ← Tax Calendar
│   └── optimizer.tsx              ← Year-End Optimizer
├── crypto/                        ← Crypto (stack)
│   ├── index.tsx                  ← Crypto Dashboard
│   ├── tax-report.tsx             ← Crypto Tax Report
│   └── add-wallet.tsx             ← Add Wallet (modal presentation)
├── gamification/                  ← Gamification (stack)
│   ├── index.tsx                  ← XP, Badges, Challenges
│   ├── avatar.tsx                 ← Avatar Composer
│   └── store.tsx                  ← WealthCoins Store
├── investments/                   ← Investments (stack)
│   ├── index.tsx                  ← Intelligence Dashboard
│   └── tracker.tsx                ← Investment Tracker
├── finances/                      ← Core finances (stack)
│   ├── transactions.tsx           ← Transaction List
│   ├── budgets.tsx                ← Budget Tracking
│   └── goals.tsx                  ← Goal Tracking
└── sharing/                       ← Sharing features (stack)
    ├── wealth-card.tsx            ← Wealth Card generator
    ├── achievements.tsx           ← Achievement sharing
    └── referral.tsx               ← Referral Hub
```

## Tab Bar Configuration

```typescript
// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import {
  LayoutDashboard,
  TrendingUp,
  MessageCircle,
  Users,
  User,
} from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#059669',      // emerald-600
        tabBarInactiveTintColor: '#94A3B8',    // slate-400
        tabBarStyle: {
          backgroundColor: '#FFFFFF',           // white (dark: #1E293B slate-800)
          borderTopColor: '#E2E8F0',           // slate-200
          paddingBottom: 4,
          height: 80,
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="score"
        options={{
          title: 'Score',
          tabBarIcon: ({ color, size }) => <TrendingUp size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: 'Coach',
          tabBarIcon: ({ color, size }) => <MessageCircle size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: 'Community',
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
```

## Web-to-Mobile Screen Mapping

| Web Component(s) | Mobile Route | Priority |
|-------------------|-------------|----------|
| Dashboard.tsx + DailyChallenge.tsx | /(tabs)/index | Phase M-2 |
| WealthScoreScreen.tsx | /(tabs)/score | Phase M-3 |
| ScoreBreakdown.tsx | /score/breakdown | Phase M-3 |
| IncomePillars.tsx | /score/pillars | Phase M-3 |
| ScoreHistory.tsx | /score/history | Phase M-3 |
| FamilyScore.tsx | /score/family | Phase M-3 |
| CoachScreen.tsx + CoachChat.tsx | /(tabs)/coach | Phase M-5 |
| CommunityHub.tsx + TrendingFeed.tsx | /(tabs)/community | Phase M-5 |
| ProfileManager.tsx + SettingsScreen.tsx | /(tabs)/profile | Phase M-1 |
| LoginScreen.tsx | /(auth)/login | Phase M-1 |
| SetupScreen.tsx | /(auth)/setup | Phase M-1 |
| TaxHubScreen.tsx | /tax/index | Phase M-3 |
| CryptoDashboard.tsx | /crypto/index | Phase M-3 |
| GamificationScreen.tsx | /gamification/index | Phase M-4 |
| AvatarComposer.tsx | /gamification/avatar | Phase M-4 |
| IntelligenceDashboard.tsx | /investments/index | Phase M-3 |
| Transactions.tsx | /finances/transactions | Phase M-2 |
| Budgets.tsx | /finances/budgets | Phase M-2 |
| Goals.tsx | /finances/goals | Phase M-2 |
| WealthCard.tsx | /sharing/wealth-card | Phase M-5 |
