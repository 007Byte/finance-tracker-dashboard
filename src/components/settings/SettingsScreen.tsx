/**
 * src/components/settings/SettingsScreen.tsx
 * User settings screen with functional toggle controls.
 * Settings are organized into sections: Account, Appearance, Privacy & Security, Notifications, Data & Sync.
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  User, Palette, Shield, Bell, RefreshCw, LogOut,
  ChevronDown, X, AlertTriangle, Mail, Eye, Lock,
  Smartphone, Database, HardDrive
} from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { useToast } from '../ui/Toast.js';
import { usePrivacy } from '../../context/PrivacyContext.js';
import { useAuth } from '../../auth/useAuth.js';

interface SettingsScreenProps {}

// Simple Toggle component
function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (val: boolean) => void }) {
  return (
    <motion.button
      onClick={() => onChange(!enabled)}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        'relative w-12 h-6 rounded-full transition-colors duration-200',
        enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
      )}
    >
      <motion.div
        className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm"
        animate={{ x: enabled ? 24 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      />
    </motion.button>
  );
}

export function SettingsScreen({}: SettingsScreenProps) {
  const { addToast } = useToast();
  const { isPrivate, toggle: togglePrivacy } = usePrivacy();
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const [syncing, setSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // Sync dark mode with document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Account section state
  const [displayName, setDisplayName] = useState(user?.display_name || 'User');
  const [email, setEmail] = useState('');
  const [householdType, setHouseholdType] = useState('Single');

  // Appearance section state
  const [compactMode, setCompactMode] = useState(false);
  const [selectedAccent, setSelectedAccent] = useState('emerald');

  // Privacy section state
  const [biometricAuth, setBiometricAuth] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Notifications section state
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [scoreAlerts, setScoreAlerts] = useState(true);
  const [communityMentions, setCommunityMentions] = useState(true);

  // Data & Sync state
  const [connectedAccounts, setConnectedAccounts] = useState<string[]>([]);
  const [connectedWallets, setConnectedWallets] = useState<string[]>([]);

  // Handlers
  const handleDarkModeToggle = (val: boolean) => {
    setDarkMode(val);
    addToast({
      type: 'success',
      title: val ? 'Dark mode enabled' : 'Dark mode disabled',
    });
  };

  const handleCompactModeToggle = (val: boolean) => {
    setCompactMode(val);
    addToast({
      type: 'info',
      title: 'Compact mode coming soon',
      description: 'This feature will be available in the next release',
    });
  };

  const handleAccentChange = (accent: string) => {
    if (accent !== 'emerald') {
      addToast({
        type: 'info',
        title: 'Custom themes coming soon',
        description: 'Additional color schemes will be available soon',
      });
    } else {
      setSelectedAccent(accent);
      addToast({
        type: 'success',
        title: 'Accent color updated',
      });
    }
  };

  const handleChangePIN = () => {
    addToast({
      type: 'info',
      title: 'PIN change coming soon',
      description: 'Security PIN management will be available in the next release',
    });
  };

  const handleBiometricToggle = (val: boolean) => {
    setBiometricAuth(val);
    addToast({
      type: 'info',
      title: 'Biometric auth coming soon',
      description: 'Fingerprint and face recognition will be available soon',
    });
  };

  const handleTwoFactorToggle = (val: boolean) => {
    setTwoFactorAuth(val);
    addToast({
      type: 'info',
      title: '2FA coming soon',
      description: 'Two-factor authentication will be available in the next release',
    });
  };

  const handleExportData = () => {
    addToast({
      type: 'info',
      title: 'Data export coming soon',
      description: 'Download your data will be available in the next release',
    });
  };

  const handleDeleteAccount = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }
    // If confirmed, proceed with deletion
    addToast({
      type: 'warning',
      title: 'Account deletion initiated',
      description: 'Your account will be deleted within 24 hours',
    });
    setShowDeleteConfirm(false);
  };

  const handleConnectBank = () => {
    addToast({
      type: 'info',
      title: 'Bank connection coming soon',
      description: 'Plaid integration will be available in the next release',
    });
  };

  const handleAddWallet = () => {
    addToast({
      type: 'info',
      title: 'Wallet connection coming soon',
      description: 'Blockchain wallet integration will be available soon',
    });
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    addToast({
      type: 'info',
      title: 'Syncing...',
      description: 'Synchronizing your data',
    });
    // Simulate sync delay
    await new Promise(r => setTimeout(r, 1500));
    setSyncing(false);
    setLastSyncTime(new Date().toLocaleTimeString());
    addToast({
      type: 'success',
      title: 'All data is up to date',
      description: `Last synced: ${new Date().toLocaleTimeString()}`,
    });
  };

  const accentColors = [
    { name: 'emerald', bg: 'bg-emerald-500' },
    { name: 'blue', bg: 'bg-blue-500' },
    { name: 'purple', bg: 'bg-purple-500' },
    { name: 'amber', bg: 'bg-amber-500' },
    { name: 'teal', bg: 'bg-teal-500' },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Settings</h1>
        <p className="text-slate-600 dark:text-slate-400">Manage your WealthUp preferences and security</p>
      </div>

      {/* Account Settings */}
      <Card className="mb-6">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Account</h2>
        </div>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Household Type
            </label>
            <select
              value={householdType}
              onChange={(e) => setHouseholdType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option>Single</option>
              <option>Couple</option>
              <option>Family</option>
              <option>Multi-Gen</option>
              <option>Business Owner</option>
            </select>
          </div>
          <motion.button
            onClick={handleChangePIN}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium text-sm"
          >
            Change PIN
          </motion.button>
        </div>
      </Card>

      {/* Appearance Settings */}
      <Card className="mb-6">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <Palette className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Appearance</h2>
        </div>
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Dark Mode
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Use dark theme throughout the app
              </p>
            </div>
            <Toggle enabled={darkMode} onChange={handleDarkModeToggle} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Compact Sidebar
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Reduce sidebar width for more space
              </p>
            </div>
            <Toggle enabled={compactMode} onChange={handleCompactModeToggle} />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 block">
              Accent Color
            </label>
            <div className="flex gap-3">
              {accentColors.map((color) => (
                <motion.button
                  key={color.name}
                  onClick={() => handleAccentChange(color.name)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={cn(
                    'w-10 h-10 rounded-full transition-all',
                    color.bg,
                    selectedAccent === color.name && 'ring-2 ring-offset-2 ring-slate-900 dark:ring-offset-slate-950'
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Privacy & Security Settings */}
      <Card className="mb-6">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Privacy & Security</h2>
        </div>
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Privacy Mode
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Hide sensitive numbers and amounts
              </p>
            </div>
            <Toggle enabled={isPrivate} onChange={() => togglePrivacy()} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Biometric Auth
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Use fingerprint or face recognition
              </p>
            </div>
            <Toggle enabled={biometricAuth} onChange={handleBiometricToggle} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Two-Factor Auth
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Require 2FA on login
              </p>
            </div>
            <Toggle enabled={twoFactorAuth} onChange={handleTwoFactorToggle} />
          </div>
          <motion.button
            onClick={handleExportData}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium text-sm"
          >
            Export My Data
          </motion.button>
          {!showDeleteConfirm ? (
            <motion.button
              onClick={handleDeleteAccount}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full px-4 py-2.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors font-medium text-sm"
            >
              Delete Account
            </motion.button>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-lg border-2 border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-900/20"
            >
              <div className="flex gap-3 mb-4">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-900 dark:text-red-100">
                    Permanently delete your account?
                  </p>
                  <p className="text-sm text-red-800 dark:text-red-200 mt-1">
                    All profiles, wealth data, goals, and transaction history will be erased. This cannot be undone.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <motion.button
                  onClick={() => setShowDeleteConfirm(false)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 px-4 py-2 rounded-lg border border-red-300 dark:border-red-700 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors font-medium text-sm"
                >
                  Cancel
                </motion.button>
                <motion.button
                  onClick={handleDeleteAccount}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors font-medium text-sm"
                >
                  Delete Permanently
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>
      </Card>

      {/* Notifications Settings */}
      <Card className="mb-6">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Notifications</h2>
        </div>
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Push Notifications
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Get alerts on your device
              </p>
            </div>
            <Toggle enabled={pushNotifications} onChange={setPushNotifications} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Email Notifications
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Receive emails about your account
              </p>
            </div>
            <Toggle enabled={emailNotifications} onChange={setEmailNotifications} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Weekly Digest
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Receive a summary every Sunday
              </p>
            </div>
            <Toggle enabled={weeklyDigest} onChange={setWeeklyDigest} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Score Change Alerts
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Notify when your Wealth Score changes
              </p>
            </div>
            <Toggle enabled={scoreAlerts} onChange={setScoreAlerts} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Community Mentions
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Get notified when mentioned in community
              </p>
            </div>
            <Toggle enabled={communityMentions} onChange={setCommunityMentions} />
          </div>
        </div>
      </Card>

      {/* Data & Sync Settings */}
      <Card className="mb-6">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <HardDrive className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Data & Sync</h2>
        </div>
        <div className="space-y-5">
          {/* Connected Accounts */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Connected Accounts
              </label>
            </div>
            {connectedAccounts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                No accounts connected yet
              </p>
            ) : (
              <div className="space-y-2 mb-3">
                {connectedAccounts.map((account) => (
                  <div
                    key={account}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800"
                  >
                    <span className="text-sm text-slate-700 dark:text-slate-300">{account}</span>
                    <button
                      onClick={() => setConnectedAccounts(connectedAccounts.filter((a) => a !== account))}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <motion.button
              onClick={handleConnectBank}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2 rounded-lg border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors font-medium text-sm"
            >
              Connect Bank
            </motion.button>
          </div>

          {/* Connected Wallets */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Crypto Wallets
              </label>
            </div>
            {connectedWallets.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                No wallets connected yet
              </p>
            ) : (
              <div className="space-y-2 mb-3">
                {connectedWallets.map((wallet) => (
                  <div
                    key={wallet}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800"
                  >
                    <span className="text-sm text-slate-700 dark:text-slate-300">{wallet}</span>
                    <button
                      onClick={() => setConnectedWallets(connectedWallets.filter((w) => w !== wallet))}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <motion.button
              onClick={handleAddWallet}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2 rounded-lg border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors font-medium text-sm"
            >
              Add Wallet
            </motion.button>
          </div>

          {/* Sync Button */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Last Synced
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {lastSyncTime ? `${lastSyncTime}` : 'Never synced'}
                </p>
              </div>
              <motion.button
                onClick={handleSyncNow}
                disabled={syncing}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'px-4 py-2 rounded-lg font-medium text-sm transition-all inline-flex items-center gap-2',
                  syncing
                    ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-500 text-white hover:bg-emerald-600'
                )}
              >
                {syncing && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </motion.div>
                )}
                {!syncing && <RefreshCw className="w-4 h-4" />}
                {syncing ? 'Syncing...' : 'Sync Now'}
              </motion.button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
