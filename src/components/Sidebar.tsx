/**
 * src/components/Sidebar.tsx
 * WealthUp dark-space design — WEALTH / BUILD / PLAY / FINANCE grouping.
 * Matches the mockup: dark glass sidebar, gold accents, section labels.
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard, ArrowRightLeft, Wallet, Briefcase,
  Target, PieChart, FileText, Settings, HelpCircle,
  LogOut, Home, TrendingUp, Zap, Building2, Bitcoin, HeartHandshake,
  Trophy, UserCircle, MessageSquareHeart, LineChart,
  BotMessageSquare, Share2, Landmark, Columns, CreditCard,
  Users
} from 'lucide-react';
import { cn } from './ui/Card.js';
import { useAuth } from '../auth/useAuth.js';
import { getLevelForXp, LEVELS } from '../types/index.js';

interface NavItem {
  icon: React.ElementType;
  label: string;
  badge?: string;
  color?: string; // accent color for active state
}

// ── Nav groups matching the mockup ────────────────────────────────
const NAV_WEALTH: NavItem[] = [
  { icon: TrendingUp,          label: 'Wealth Score',       color: '#D4AF37' },
  { icon: LayoutDashboard,     label: 'Dashboard',          color: '#10b981' },
  { icon: ArrowRightLeft,      label: 'Transactions',       color: '#10b981' },
];

const NAV_BUILD: NavItem[] = [
  { icon: Columns,             label: 'Income Pillars',     color: '#10b981' },
  { icon: Building2,           label: 'Tax Hub',            color: '#D97706' },
  { icon: LineChart,           label: 'Investments',        color: '#2563EB' },
  { icon: Bitcoin,             label: 'Crypto',             color: '#7C3AED' },
  { icon: Landmark,            label: 'Mortgage Planner',   color: '#0D9488' },
  { icon: CreditCard,          label: 'Debt Planner',       color: '#ef4444' },
];

const NAV_PLAY: NavItem[] = [
  { icon: Trophy,              label: 'Gamification',       color: '#D4AF37' },
  { icon: MessageSquareHeart,  label: 'Community',          color: '#DB2777' },
  { icon: BotMessageSquare,    label: 'AI Coach',           color: '#10b981' },
  { icon: UserCircle,          label: 'My Avatar',          color: '#6366F1' },
  { icon: Share2,              label: 'Share',              color: '#0D9488' },
];

const NAV_FINANCE: NavItem[] = [
  { icon: Wallet,              label: 'Budgets' },
  { icon: Briefcase,           label: 'Wealth Management' },
  { icon: Target,              label: 'Goals' },
  { icon: PieChart,            label: 'Analytics' },
  { icon: FileText,            label: 'Annual Financial Overview' },
  { icon: Home,                label: 'Family Dashboard' },
  { icon: Users,               label: 'Household Profiles' },
];

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

function NavGroup({
  label,
  items,
  activeTab,
  onTabChange,
}: {
  label: string;
  items: NavItem[];
  activeTab: string;
  onTabChange: (tab: string) => void;
}) {
  return (
    <div className="mb-1">
      <p
        className="px-3 mb-1 mt-4"
        style={{
          fontSize: '9px',
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.40)',
        }}
      >
        {label}
      </p>
      <nav aria-label={label}>
        {items.map((item) => {
          const isActive = activeTab === item.label;
          const accentColor = item.color ?? '#10b981';
          return (
            <motion.button
              key={item.label}
              onClick={() => onTabChange(item.label)}
              aria-current={isActive ? 'page' : undefined}
              whileHover={{ x: 2 }}
              whileTap={{ x: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all duration-150 mb-0.5"
              style={{
                fontSize: '12.5px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? accentColor : 'rgba(255,255,255,0.5)',
                background: isActive
                  ? `rgba(${hexToRgb(accentColor)}, 0.1)`
                  : 'transparent',
                borderLeft: isActive
                  ? `2px solid ${accentColor}`
                  : '2px solid transparent',
              }}
            >
              <item.icon style={{ width: 14, height: 14, flexShrink: 0 }} />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && (
                <span
                  className="px-1.5 py-0.5 rounded-full"
                  style={{
                    fontSize: '9px',
                    fontWeight: 700,
                    background: 'rgba(16,185,129,0.15)',
                    color: '#10b981',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </motion.button>
          );
        })}
      </nav>
    </div>
  );
}

/** Convert hex color to "r,g,b" string for rgba() usage */
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '255,255,255';
  return `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { user, logout } = useAuth();
  const levelInfo  = user ? getLevelForXp(user.xp) : null;
  const nextLevel  = levelInfo ? LEVELS[levelInfo.level] : null;
  const xpProgress =
    levelInfo && nextLevel
      ? Math.round(
          ((user!.xp - levelInfo.min_xp) / (nextLevel.min_xp - levelInfo.min_xp)) * 100
        )
      : 100;

  return (
    <aside
      aria-label="Main navigation"
      className="flex flex-col h-screen overflow-y-auto"
      style={{
        width: '192px',
        flexShrink: 0,
        background: 'rgba(7,11,23,0.88)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(20px)',
        position: 'sticky',
        top: 0,
      }}
    >
      {/* ── Logo ──────────────────────────────────── */}
      {/* Pure black background on the PNG — mix-blend-mode: screen makes
          black pixels fully transparent, so the gold eagle and text
          float cleanly on the sidebar with no blending tricks needed. */}
      <div
        style={{
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          overflow: 'hidden',
          padding: '10px 10px 6px',
        }}
      >
        <img
          src="/logo.png"
          alt="Wealth In You"
          style={{
            width: '100%',
            display: 'block',
            mixBlendMode: 'screen',
          }}
        />
      </div>

      {/* ── User + XP ─────────────────────────────── */}
      {user && levelInfo && (
        <button
          onClick={() => onTabChange('Gamification')}
          aria-label={`Level ${levelInfo.level} ${levelInfo.name}, ${user.xp.toLocaleString()} XP`}
          className="w-full text-left px-4 py-3 transition-colors hover:bg-white/5"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Zap style={{ width: 12, height: 12, color: '#D4AF37' }} />
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.65)' }}>
                Lv.{levelInfo.level} {levelInfo.name}
              </span>
            </div>
            <span style={{ fontSize: '10px', color: '#D4AF37', fontWeight: 600 }}>
              {user.xp.toLocaleString()} XP
            </span>
          </div>
          <div
            className="overflow-hidden"
            style={{
              height: 4,
              background: 'rgba(255,255,255,0.07)',
              borderRadius: 2,
            }}
          >
            <div
              style={{
                height: '100%',
                borderRadius: 2,
                background: 'linear-gradient(90deg, #10b981, #D4AF37)',
                width: `${xpProgress}%`,
                transition: 'width 0.5s ease',
              }}
            />
          </div>
          {nextLevel && (
            <p style={{ fontSize: '9.5px', color: 'rgba(255,255,255,0.25)', marginTop: 4 }}>
              {(nextLevel.min_xp - user.xp).toLocaleString()} XP to {nextLevel.name}
            </p>
          )}
        </button>
      )}

      {/* ── Nav groups ────────────────────────────── */}
      <div className="flex-1 px-2 py-2 overflow-y-auto">
        <NavGroup label="Wealth"  items={NAV_WEALTH}  activeTab={activeTab} onTabChange={onTabChange} />
        <NavGroup label="Build"   items={NAV_BUILD}   activeTab={activeTab} onTabChange={onTabChange} />
        <NavGroup label="Play"    items={NAV_PLAY}    activeTab={activeTab} onTabChange={onTabChange} />
        <NavGroup label="Finance" items={NAV_FINANCE} activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      {/* ── Bottom ────────────────────────────────── */}
      <div
        className="px-2 py-3"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
      >
        {[
          { icon: HeartHandshake, label: 'Who We Are' },
          { icon: Settings,       label: 'Settings'   },
          { icon: HelpCircle,     label: 'Help'        },
        ].map((item) => {
          const isActive = activeTab === item.label;
          return (
            <motion.button
              key={item.label}
              onClick={() => onTabChange(item.label)}
              aria-current={isActive ? 'page' : undefined}
              whileHover={{ x: 2 }}
              whileTap={{ x: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-150 mb-0.5"
              style={{
                fontSize: '12.5px',
                fontWeight: 500,
                color: isActive ? '#10b981' : 'rgba(255,255,255,0.4)',
                background: isActive ? 'rgba(16,185,129,0.1)' : 'transparent',
              }}
            >
              <item.icon style={{ width: 14, height: 14 }} />
              {item.label}
            </motion.button>
          );
        })}
        <motion.button
          onClick={logout}
          whileHover={{ x: 2 }}
          whileTap={{ x: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-150 mt-1"
          style={{ fontSize: '12.5px', fontWeight: 500, color: 'rgba(239,68,68,0.7)' }}
        >
          <LogOut style={{ width: 14, height: 14 }} />
          Log out
        </motion.button>
      </div>
    </aside>
  );
}
