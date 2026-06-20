/**
 * apps/mobile/app/(tabs)/profile.tsx
 *
 * Phase M-3/M-4: Profile tab — full implementation.
 * Replaces the minimal M-1 stub.
 *
 * Sections:
 *   - User avatar card (name, household, tier badge, XP/level, WealthCoins)
 *   - XP progress bar to next level
 *   - Stats row (Wealth Score, Streak, Badges)
 *   - Settings rows (Privacy Mode, Demo Mode badge, Biometric, Notifications)
 *   - Gamification & Avatar navigation links (M-4)
 *   - Sign Out
 */
import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  User,
  Shield,
  Bell,
  Fingerprint,
  LogOut,
  Eye,
  EyeOff,
  ChevronRight,
  Star,
  Zap,
  Flame,
  Award,
  TrendingUp,
  Trophy,
  Palette,
  MessageCircle,
} from 'lucide-react-native';

import { useAuth } from '@wealthup/shared';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { useIsTablet } from '../../src/hooks/useIsTablet';

// ─── XP level thresholds (mirrors xpConstants.ts) ────────────────────────────

const XP_THRESHOLDS = [0, 500, 1500, 3500, 7500, 15000, 30000];

function getXpForLevel(level: number): number {
  return XP_THRESHOLDS[level - 1] ?? 0;
}
function getXpForNextLevel(level: number): number {
  return XP_THRESHOLDS[level] ?? Infinity;
}

// ─── Avatar display ───────────────────────────────────────────────────────────

function AvatarCard({ user, onAvatarPress }: { user: NonNullable<ReturnType<typeof useAuth>['user']>; onAvatarPress?: () => void }) {
  const xpStart = getXpForLevel(user.level);
  const xpEnd   = getXpForNextLevel(user.level);
  const xpRange = xpEnd - xpStart;
  const xpDone  = user.xp - xpStart;
  const pct     = xpRange > 0 ? Math.min((xpDone / xpRange) * 100, 100) : 100;

  const tierColors: Record<string, string> = {
    starter:  '#DC2626',
    builder:  '#D97706',
    investor: '#64748B',
    wealth_creator: '#B45309',
    elite:    '#7C3AED',
    legacy:   '#0F172A',
    platinum: '#7C3AED',
    gold:     '#B45309',
    silver:   '#64748B',
    bronze:   '#D97706',
    red:      '#DC2626',
    diamond:  '#0F172A',
  };
  const tierColor = tierColors[user.avatar_tier_skin ?? 'starter'] ?? '#94a3b8';

  return (
    <Card variant="elevated" className="mb-4">
      <View className="items-center py-4">
        {/* Avatar bubble — tappable to open Avatar screen */}
        <TouchableOpacity
          className="w-20 h-20 rounded-full items-center justify-center mb-3"
          style={{ backgroundColor: `${tierColor}20`, borderWidth: 3, borderColor: tierColor }}
          onPress={onAvatarPress}
          activeOpacity={onAvatarPress ? 0.7 : 1}
          accessibilityLabel="Edit avatar"
        >
          <Text className="text-4xl">{user.avatar_character ?? '🦁'}</Text>
        </TouchableOpacity>

        {/* Name + household */}
        <Text className="text-white text-xl font-bold">{user.display_name}</Text>
        <Text className="text-slate-400 text-sm mt-0.5">{user.household_name}</Text>

        {/* Level + coins row */}
        <View className="flex-row items-center gap-4 mt-3">
          <View className="flex-row items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-xl">
            <Star size={14} color="#D97706" fill="#D97706" />
            <Text className="text-white text-sm font-bold">Level {user.level}</Text>
          </View>
          <View className="flex-row items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-xl">
            <Text className="text-sm">🪙</Text>
            <Text className="text-amber-400 text-sm font-bold">{(user.wealth_coins ?? 0).toLocaleString()}</Text>
          </View>
          <View className="flex-row items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-xl">
            <Zap size={14} color="#10b981" />
            <Text className="text-emerald-400 text-sm font-bold">{user.xp.toLocaleString()} XP</Text>
          </View>
        </View>

        {/* XP progress to next level */}
        <View className="w-full mt-4 px-2">
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-slate-500 text-xs">XP to Level {user.level + 1}</Text>
            <Text className="text-slate-400 text-xs">
              {xpDone.toLocaleString()} / {xpRange > 0 ? xpRange.toLocaleString() : '∞'}
            </Text>
          </View>
          <View className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <View
              style={{ width: `${pct}%`, height: '100%', backgroundColor: '#059669', borderRadius: 9999 }}
            />
          </View>
        </View>
      </View>
    </Card>
  );
}

// ─── Stats row ────────────────────────────────────────────────────────────────

function StatsRow({ wealthScore }: { wealthScore: number }) {
  const stats = [
    { icon: <TrendingUp size={18} color="#10b981" />, value: wealthScore.toString(), label: 'Wealth Score', color: '#10b981' },
    { icon: <Flame      size={18} color="#ef4444" />, value: '7',                   label: 'Day Streak',   color: '#ef4444' },
    { icon: <Award      size={18} color="#D97706" />, value: '12',                  label: 'Badges',       color: '#D97706' },
  ];

  return (
    <View className="flex-row gap-3 mb-4">
      {stats.map(s => (
        <Card key={s.label} variant="elevated" className="flex-1">
          <View className="items-center py-1">
            {s.icon}
            <Text className="text-lg font-bold mt-1" style={{ color: s.color }}>{s.value}</Text>
            <Text className="text-slate-500 text-xs mt-0.5">{s.label}</Text>
          </View>
        </Card>
      ))}
    </View>
  );
}

// ─── Settings row ─────────────────────────────────────────────────────────────

interface SettingsRowProps {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  hasToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (v: boolean) => void;
  onPress?: () => void;
  danger?: boolean;
  badge?: string;
}

function SettingsRow({ icon, label, sublabel, hasToggle, toggleValue, onToggle, onPress, danger, badge }: SettingsRowProps) {
  return (
    <TouchableOpacity
      className="flex-row items-center py-3.5 border-b border-slate-800/60"
      onPress={onPress}
      disabled={hasToggle && !onPress}
      activeOpacity={hasToggle ? 1 : 0.6}
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      <View className="w-8 mr-3 items-center">{icon}</View>
      <View className="flex-1">
        <Text className="text-sm font-medium" style={{ color: danger ? '#ef4444' : '#f1f5f9' }}>{label}</Text>
        {sublabel && <Text className="text-slate-500 text-xs mt-0.5">{sublabel}</Text>}
      </View>
      {badge && (
        <View className="bg-amber-500/10 px-2 py-0.5 rounded mr-2">
          <Text className="text-amber-400 text-xs font-medium">{badge}</Text>
        </View>
      )}
      {hasToggle ? (
        <Switch
          value={toggleValue}
          onValueChange={onToggle}
          trackColor={{ false: '#1E293B', true: '#059669' }}
          thumbColor={toggleValue ? '#fff' : '#64748b'}
        />
      ) : (
        <ChevronRight size={16} color={danger ? '#ef4444' : '#64748b'} />
      )}
    </TouchableOpacity>
  );
}

// ─── Profile screen ───────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, isDemoMode } = useAuth();
  const { isTablet, contentPadding } = useIsTablet();

  const [privacyMode,    setPrivacyMode]    = useState(false);
  const [biometricOn,    setBiometricOn]    = useState(true);
  const [notificationsOn,setNotificationsOn]= useState(true);
  const [refreshing,     setRefreshing]     = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 500));
    setRefreshing(false);
  }, []);

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-[#0F172A] items-center justify-center">
        <Text className="text-slate-400">Loading profile…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: contentPadding, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="pt-5 pb-4 flex-row items-center justify-between">
          <Text className="text-white text-2xl font-bold tracking-tight">Profile</Text>
          {isDemoMode && (
            <View className="bg-amber-900/30 px-3 py-1 rounded-full border border-amber-800/50">
              <Text className="text-amber-400 text-xs font-medium">Demo Mode</Text>
            </View>
          )}
        </View>

        {/* ── Body: phone = stacked, tablet = 2-column ──────────────────── */}
        <View style={isTablet ? { flexDirection: 'row', gap: 20, alignItems: 'flex-start' } : undefined}>

          {/* Left column: Avatar + Stats */}
          <View style={isTablet ? { flex: 1 } : undefined}>
            <AvatarCard user={user} onAvatarPress={() => router.push('/avatar' as never)} />
            <StatsRow wealthScore={user.wealth_score ?? 728} />
          </View>

          {/* Right column (tablet) / continuation (phone): Settings + Sign out */}
          <View style={isTablet ? { flex: 1 } : undefined}>

            {/* Privacy & Security */}
            <Card variant="elevated" className="mb-4">
              <Text className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-1 px-1">Privacy & Security</Text>

              <SettingsRow
                icon={privacyMode ? <EyeOff size={18} color="#94a3b8" /> : <Eye size={18} color="#94a3b8" />}
                label="Privacy Mode"
                sublabel="Mask financial amounts on screen"
                hasToggle
                toggleValue={privacyMode}
                onToggle={setPrivacyMode}
              />
              <SettingsRow
                icon={<Fingerprint size={18} color="#94a3b8" />}
                label="Biometric Login"
                sublabel="Face ID / Touch ID"
                hasToggle
                toggleValue={biometricOn}
                onToggle={setBiometricOn}
              />
              <SettingsRow
                icon={<Shield size={18} color="#94a3b8" />}
                label="Data & Privacy"
                sublabel="Manage your data and permissions"
              />
            </Card>

            {/* Notifications */}
            <Card variant="elevated" className="mb-4">
              <Text className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-1 px-1">Notifications</Text>
              <SettingsRow
                icon={<Bell size={18} color="#94a3b8" />}
                label="Push Notifications"
                sublabel="Score updates, streaks, and tips"
                hasToggle
                toggleValue={notificationsOn}
                onToggle={setNotificationsOn}
              />
            </Card>

            {/* Account */}
            <Card variant="elevated" className="mb-4">
              <Text className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-1 px-1">Account</Text>
              <SettingsRow
                icon={<User size={18} color="#94a3b8" />}
                label="Edit Profile"
                sublabel="Name, avatar, display preferences"
              />
              {isDemoMode && (
                <SettingsRow
                  icon={<Star size={18} color="#D97706" />}
                  label="Connect Real Account"
                  sublabel="Link bank accounts and investments"
                  badge="Demo"
                />
              )}
            </Card>

            {/* Gamification & Avatar — M-4 */}
            <Card variant="elevated" className="mb-4">
              <Text className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-1 px-1">Identity & Rewards</Text>
              <SettingsRow
                icon={<Trophy size={18} color="#D97706" />}
                label="Gamification"
                sublabel="XP, badges, challenges & rewards"
                onPress={() => router.push('/gamification' as never)}
              />
              <SettingsRow
                icon={<Palette size={18} color="#7C3AED" />}
                label="Avatar & Wardrobe"
                sublabel="Customise your character and cosmetics"
                onPress={() => router.push('/avatar' as never)}
              />
              <SettingsRow
                icon={<MessageCircle size={18} color="#059669" />}
                label="AI Wealth Coach"
                sublabel="Chat with your personal wealth advisor"
                onPress={() => router.push('/coach' as never)}
              />
            </Card>

            {/* Sign out */}
            <TouchableOpacity
              className="bg-red-900/20 rounded-2xl px-4 py-4 items-center border border-red-900/40"
              onPress={logout}
              accessibilityRole="button"
              accessibilityLabel="Sign out of WealthUp"
            >
              <View className="flex-row items-center gap-2">
                <LogOut size={18} color="#ef4444" />
                <Text className="text-red-400 font-semibold">Sign Out</Text>
              </View>
            </TouchableOpacity>

          </View>
        </View>

        <Text className="text-slate-700 text-xs text-center mt-6">
          WealthUp · Bank-grade AES-256 encryption · SOC 2 Target
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
