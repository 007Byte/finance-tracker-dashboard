/**
 * apps/mobile/app/(tabs)/_layout.tsx
 *
 * Bottom tab navigator — mirrors the web app's sidebar navigation.
 *
 * Tabs:
 *   Dashboard    → /
 *   Wealth Score → /score
 *   Tax & Crypto → /tax
 *   Community    → /community
 *   Profile      → /profile
 */
import { Tabs } from 'expo-router';
import { Home, TrendingUp, ShieldCheck, Users, User } from 'lucide-react-native';

const TAB_BAR_STYLE = {
  backgroundColor: '#0F172A',  // dark slate
  borderTopColor: '#1E293B',
  height: 64,
  paddingBottom: 8,
} as const;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: TAB_BAR_STYLE,
        tabBarActiveTintColor: '#059669',   // emerald primary
        tabBarInactiveTintColor: '#64748B', // slate-500
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="score"
        options={{
          title: 'Wealth Score',
          tabBarIcon: ({ color, size }) => <TrendingUp color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="tax"
        options={{
          title: 'Tax & Crypto',
          tabBarIcon: ({ color, size }) => <ShieldCheck color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: 'Community',
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
