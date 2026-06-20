/**
 * src/components/Header.tsx
 * Phase 1 + Updates: Added Ctrl+K search shortcut and notification dropdown.
 * Phase 8: Integrated SearchPalette with command palette navigation.
 */

import { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Moon,
  Sun,
  Eye,
  EyeOff,
  LogOut,
  Coins,
  ChevronDown,
  Check,
  CheckCircle,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePrivacy } from '../context/PrivacyContext.js';
import { useAuth } from '../auth/useAuth.js';
import { useProfile } from '../context/ProfileContext.js';
import { getLevelForXp } from '../types/index.js';
import { SearchPalette, type SearchItem } from './SearchPalette.js';
import { cn } from './ui/Card.js';

interface Notification {
  id: string;
  type: 'success' | 'warning' | 'info';
  message: string;
  timeAgo: string;
  /** Tab to navigate to when clicked */
  navigateTo?: string;
}

interface HeaderProps {
  onNavigate?: (tab: string) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  // App is dark-only — start in dark mode
  const [isDark, setIsDark] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [readNotifications, setReadNotifications] = useState<Set<string>>(
    new Set()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const { isPrivate, toggle: togglePrivacy } = usePrivacy();
  const { user, logout } = useAuth();
  const { activeProfile, profiles, switchProfile } = useProfile();
  const menuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Mock notifications — each has a navigateTo target
  const notifications: Notification[] = [
    {
      id: '1',
      type: 'success',
      message: 'Wealth Score increased by 12 points',
      timeAgo: '2 hours ago',
      navigateTo: 'Wealth Score',
    },
    {
      id: '2',
      type: 'warning',
      message: 'Tax deadline: Q1 estimated payment due Apr 15',
      timeAgo: '1 day ago',
      navigateTo: 'Tax Hub',
    },
    {
      id: '3',
      type: 'info',
      message: 'New community strategy trending: HYSA Ladder',
      timeAgo: '3 hours ago',
      navigateTo: 'Community',
    },
    {
      id: '4',
      type: 'success',
      message: 'Daily streak: 7 days! XP multiplier active',
      timeAgo: '5 hours ago',
      navigateTo: 'Gamification',
    },
    {
      id: '5',
      type: 'info',
      message: 'Crypto portfolio alert: BTC crossed $95,000',
      timeAgo: '6 hours ago',
      navigateTo: 'Crypto',
    },
    {
      id: '6',
      type: 'info',
      message: 'Monthly budget review available',
      timeAgo: '1 day ago',
      navigateTo: 'Budgets',
    },
    {
      id: '7',
      type: 'success',
      message: 'Sarah reached Platinum tier — congrats!',
      timeAgo: '1 day ago',
      navigateTo: 'Family Dashboard',
    },
    {
      id: '8',
      type: 'info',
      message: 'Marcus completed "First Car Fund" milestone',
      timeAgo: '2 days ago',
      navigateTo: 'Goals',
    },
    {
      id: '9',
      type: 'warning',
      message: 'Roth IRA contribution deadline approaching',
      timeAgo: '3 days ago',
      navigateTo: 'Tax Hub',
    },
    {
      id: '10',
      type: 'info',
      message: 'New investment recommendation for your tier',
      timeAgo: '3 days ago',
      navigateTo: 'Investments',
    },
  ];

  const hasUnread = notifications.some((n) => !readNotifications.has(n.id));

  // Dark mode toggle
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Ctrl+K keyboard shortcut
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const isCtrlOrCmd = isMac ? e.metaKey : e.ctrlKey;

      if (isCtrlOrCmd && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close profile menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close notifications on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(e.target as Node)
      ) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close search on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close the other dropdown when one opens
  useEffect(() => {
    if (showProfileMenu) {
      setShowNotifications(false);
    }
  }, [showProfileMenu]);

  useEffect(() => {
    if (showNotifications) {
      setShowProfileMenu(false);
    }
  }, [showNotifications]);

  const displayProfile = activeProfile;
  const levelInfo = displayProfile ? getLevelForXp(displayProfile.xp) : null;

  // Detect platform for keyboard hint
  const isMac = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const keyboardHint = isMac ? '⌘K' : 'Ctrl K';

  const markAsRead = (notificationId: string) => {
    setReadNotifications((prev) => new Set(prev).add(notificationId));
  };

  const markAllAsRead = () => {
    setReadNotifications(new Set(notifications.map((n) => n.id)));
  };

  const getNotificationIcon = (type: 'success' | 'warning' | 'info') => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />;
      case 'info':
      default:
        return <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />;
    }
  };

  const handleSearchSelect = (item: SearchItem) => {
    if (item.action.startsWith('action:')) {
      // Handle built-in actions
      if (item.action === 'action:dark-mode') {
        setIsDark(!isDark);
      } else if (item.action === 'action:privacy') {
        togglePrivacy();
      } else if (item.action === 'action:export') {
        // TODO: Implement data export
        console.log('Export data action triggered');
      }
    } else {
      // Navigate to tab
      onNavigate?.(item.action);
    }
    setSearchQuery('');
    setIsSearchOpen(false);
    searchInputRef.current?.blur();
  };

  return (
    <header
      className="h-14 flex items-center justify-between px-6 sticky top-0 z-10"
      style={{
        background: 'rgba(7,11,23,0.92)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Search */}
      <div className="flex-1 max-w-xl" ref={searchRef}>
        <div className="relative group">
          <label htmlFor="header-search" className="sr-only">
            Search all data
          </label>
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-emerald-400"
            style={{ color: 'rgba(255,255,255,.3)' }}
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="header-search"
            type="text"
            placeholder="Search transactions, goals, strategies..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onFocus={() => {
              if (searchQuery.length > 0) {
                setIsSearchOpen(true);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsSearchOpen(false);
                searchInputRef.current?.blur();
              }
            }}
            style={{
              width: '100%',
              background: 'rgba(255,255,255,.05)',
              border: '1px solid rgba(255,255,255,.1)',
              borderRadius: 12,
              padding: '7px 36px 7px 36px',
              fontSize: '13px',
              color: 'rgba(255,255,255,.8)',
              outline: 'none',
            }}
            className="transition-all focus:border-emerald-500/50 placeholder:text-white/25"
            aria-label="Search pages, actions, and help topics"
            aria-autocomplete="list"
            aria-controls="search-results"
            aria-expanded={isSearchOpen && searchQuery.length > 0}
          />
          <kbd
            className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center justify-center px-2 py-1 rounded-lg"
            style={{
              fontSize: '9.5px', fontWeight: 600,
              color: 'rgba(255,255,255,.3)',
              background: 'rgba(255,255,255,.06)',
              border: '1px solid rgba(255,255,255,.1)',
            }}
          >
            {keyboardHint}
          </kbd>
          <SearchPalette
            query={searchQuery}
            isOpen={isSearchOpen && searchQuery.length > 0}
            onSelect={handleSearchSelect}
            onClose={() => setIsSearchOpen(false)}
          />
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 ml-4">
        {/* WealthCoins */}
        {user && (
          <button
            onClick={() => onNavigate?.('My Avatar')}
            className="hidden sm:flex items-center gap-1.5 rounded-full transition-colors"
            style={{
              background: 'rgba(212,175,55,.1)',
              border: '1px solid rgba(212,175,55,.2)',
              padding: '4px 10px',
            }}
            aria-label={`${(user.wealth_coins ?? 0).toLocaleString()} WealthCoins. Click to open Avatar Store.`}
          >
            <Coins style={{ width: 13, height: 13, color: '#D4AF37' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#D4AF37' }}>
              {(user.wealth_coins ?? 0).toLocaleString()}
            </span>
          </button>
        )}

        {/* Privacy toggle — p-3 = 16px icon + 12px padding each side = 40+8=48px hit area (≥44px WCAG) */}
        <button
          onClick={togglePrivacy}
          title={isPrivate ? 'Privacy ON — click to reveal' : 'Click to hide financials'}
          aria-label={isPrivate ? 'Disable privacy mode' : 'Enable privacy mode'}
          className="p-3 rounded-full transition-colors"
          style={{
            color: isPrivate ? '#10b981' : 'rgba(255,255,255,.4)',
            background: isPrivate ? 'rgba(16,185,129,.1)' : 'transparent',
          }}
        >
          {isPrivate ? <EyeOff style={{ width: 16, height: 16 }} aria-hidden="true" /> : <Eye style={{ width: 16, height: 16 }} aria-hidden="true" />}
        </button>

        {/* Dark mode toggle */}
        <button
          onClick={() => setIsDark(!isDark)}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-3 rounded-full transition-colors"
          style={{ color: 'rgba(255,255,255,.4)' }}
        >
          {isDark ? <Sun style={{ width: 16, height: 16 }} aria-hidden="true" /> : <Moon style={{ width: 16, height: 16 }} aria-hidden="true" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotifications((v) => !v)}
            aria-label={hasUnread ? 'Notifications — unread messages' : 'Notifications'}
            aria-expanded={showNotifications}
            aria-haspopup="true"
            className="relative p-3 rounded-full transition-colors"
            style={{ color: 'rgba(255,255,255,.4)' }}
          >
            <Bell style={{ width: 16, height: 16 }} aria-hidden="true" />
            {hasUnread && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" style={{ border: '2px solid rgba(7,11,23,1)' }} />
            )}
          </button>

          {/* Notification Panel */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-80 rounded-2xl overflow-hidden z-20"
                style={{
                  background: 'rgba(8,12,24,.96)',
                  border: '1px solid rgba(255,255,255,.1)',
                  boxShadow: '0 16px 48px rgba(0,0,0,.6)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                {/* Header */}
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{ borderBottom: '1px solid rgba(255,255,255,.07)' }}
                >
                  <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,.8)' }}>
                    Notifications
                  </h3>
                  {hasUnread && (
                    <button
                      onClick={markAllAsRead}
                      style={{ fontSize: '11px', fontWeight: 600, color: '#10b981', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                {/* Notifications list */}
                <div className="max-h-80 overflow-y-auto">
                  {notifications.map((notification) => {
                    const isRead = readNotifications.has(notification.id);
                    return (
                      <button
                        key={notification.id}
                        onClick={() => {
                          markAsRead(notification.id);
                          if (notification.navigateTo) {
                            onNavigate?.(notification.navigateTo);
                            setShowNotifications(false);
                          }
                        }}
                        className="w-full flex gap-3 px-4 py-3 text-left transition-colors"
                        style={{
                          borderBottom: '1px solid rgba(255,255,255,.04)',
                          background: !isRead ? 'rgba(16,185,129,.05)' : 'transparent',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.04)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = !isRead ? 'rgba(16,185,129,.05)' : 'transparent')}
                      >
                        {getNotificationIcon(notification.type)}
                        <div className="flex-1 min-w-0">
                          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,.75)', lineHeight: 1.4 }}>
                            {notification.message}
                          </p>
                          <p style={{ fontSize: '10.5px', color: 'rgba(255,255,255,.3)', marginTop: 2 }}>
                            {notification.timeAgo}
                          </p>
                        </div>
                        {!isRead && (
                          <div className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0 mt-1.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Footer */}
                <div
                  className="p-3"
                  style={{ borderTop: '1px solid rgba(255,255,255,.07)' }}
                >
                  <button
                    onClick={() => {
                      markAllAsRead();
                      setShowNotifications(false);
                    }}
                    style={{
                      width: '100%', textAlign: 'center', fontSize: '12px',
                      fontWeight: 600, color: '#10b981', padding: '6px 0',
                      background: 'none', border: 'none', cursor: 'pointer',
                    }}
                  >
                    Dismiss all
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="h-6 w-px mx-1" style={{ background: 'rgba(255,255,255,.1)' }} />

        {/* Profile switcher */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowProfileMenu((v) => !v)}
            className="flex items-center gap-2 transition-all rounded-full"
            style={{
              padding: '4px 10px 4px 4px',
              background: showProfileMenu ? 'rgba(255,255,255,.08)' : 'transparent',
              border: '1px solid rgba(255,255,255,.08)',
            }}
            aria-label="Switch profile"
            aria-expanded={showProfileMenu}
            aria-haspopup="true"
          >
            {/* Avatar */}
            <div className="relative">
              <div
                className="flex items-center justify-center rounded-full font-bold text-white"
                style={{
                  width: 28, height: 28, fontSize: '12px',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                }}
              >
                {displayProfile?.avatar_character || user?.display_name?.charAt(0).toUpperCase() || '?'}
              </div>
              {levelInfo && (
                <div
                  className="absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full font-bold"
                  style={{
                    width: 14, height: 14, fontSize: '7px',
                    background: '#D4AF37', color: '#000',
                    border: '1.5px solid rgba(7,11,23,1)',
                  }}
                >
                  {levelInfo.level}
                </div>
              )}
            </div>
            <div className="hidden sm:block text-left">
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,.8)', lineHeight: 1 }}>
                {displayProfile?.display_name ?? user?.display_name ?? 'Profile'}
              </div>
              <div style={{ fontSize: '10px', color: '#10b981', marginTop: 2, fontWeight: 500 }}>
                {levelInfo?.name ?? 'Starter'}
              </div>
            </div>
            <ChevronDown
              className={cn('hidden sm:block transition-transform', showProfileMenu && 'rotate-180')}
              style={{ width: 12, height: 12, color: 'rgba(255,255,255,.3)' }}
            />
          </button>

          {/* Dropdown */}
          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-64 rounded-2xl overflow-hidden z-20"
                style={{
                  background: 'rgba(8,12,24,.96)',
                  border: '1px solid rgba(255,255,255,.1)',
                  boxShadow: '0 16px 48px rgba(0,0,0,.6)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                {/* Members */}
                <div className="p-2">
                  <p
                    className="px-3 py-1.5"
                    style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,.25)' }}
                  >
                    Switch Profile
                  </p>
                  {profiles.map((profile) => {
                    const lvl = getLevelForXp(profile.xp);
                    const isActive = profile.id === displayProfile?.id;
                    return (
                      <button
                        key={profile.id}
                        onClick={() => {
                          switchProfile(profile.id);
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-left"
                        style={{
                          background: isActive ? 'rgba(16,185,129,.1)' : 'transparent',
                          borderLeft: isActive ? '2px solid #10b981' : '2px solid transparent',
                        }}
                      >
                        <div
                          className="flex items-center justify-center rounded-full flex-shrink-0 font-bold text-sm text-white"
                          style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #10b981, #059669)' }}
                        >
                          {profile.avatar_character || profile.display_name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p style={{ fontSize: '12.5px', fontWeight: 600, color: 'rgba(255,255,255,.8)' }} className="truncate">
                            {profile.display_name}
                          </p>
                          <p style={{ fontSize: '10.5px', color: 'rgba(255,255,255,.3)', textTransform: 'capitalize' }}>
                            {profile.role} · Lv.{lvl.level}
                          </p>
                        </div>
                        {isActive && (
                          <Check style={{ width: 14, height: 14, color: '#10b981', flexShrink: 0 }} />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Logout */}
                <div className="p-2" style={{ borderTop: '1px solid rgba(255,255,255,.07)' }}>
                  <button
                    onClick={() => {
                      logout();
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors"
                    style={{ fontSize: '12.5px', fontWeight: 500, color: 'rgba(239,68,68,.8)', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    <LogOut style={{ width: 14, height: 14 }} /> Log out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
