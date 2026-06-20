/**
 * src/components/sharing/WealthCard.tsx
 * Shareable WealthUp identity card.
 *
 * Renders as a styled <div> for in-app display.
 * PNG export uses the browser's native Canvas API (no external library):
 *   1. The card div is rendered off-screen as SVG data
 *   2. SVG is drawn onto a <canvas>
 *   3. Canvas is exported as PNG via toDataURL
 *
 * Card tier colours match the WealthUp design system.
 */

import React, { useRef, useCallback, useState } from 'react';
import { motion } from 'motion/react';
import { Download, Copy, Share2, ExternalLink } from 'lucide-react';
import { cn } from '../ui/Card.js';
import type { WealthTier, EarnedBadge, PillarType } from '../../types/index.js';

// ─── Tier themes ───────────────────────────────────────────────────────────────
const TIER_THEMES: Record<WealthTier, {
  gradient: string;
  badge: string;
  badgeText: string;
  accent: string;
  emoji: string;
  title: string;
}> = {
  starter: {
    gradient: 'from-red-500 to-rose-600',
    badge: 'bg-red-100 text-red-700',
    badgeText: 'text-red-100',
    accent: '#EF4444',
    emoji: '🌱',
    title: 'Starter',
  },
  builder: {
    gradient: 'from-amber-500 to-orange-600',
    badge: 'bg-amber-100 text-amber-700',
    badgeText: 'text-amber-100',
    accent: '#F59E0B',
    emoji: '🧱',
    title: 'Builder',
  },
  investor: {
    gradient: 'from-slate-500 to-slate-700',
    badge: 'bg-slate-200 text-slate-700',
    badgeText: 'text-slate-200',
    accent: '#64748B',
    emoji: '📈',
    title: 'Investor',
  },
  gold: {
    gradient: 'from-yellow-400 to-amber-600',
    badge: 'bg-yellow-100 text-yellow-800',
    badgeText: 'text-yellow-100',
    accent: '#F59E0B',
    emoji: '👑',
    title: 'Wealth Creator',
  },
  platinum: {
    gradient: 'from-purple-500 to-indigo-700',
    badge: 'bg-purple-100 text-purple-700',
    badgeText: 'text-purple-100',
    accent: '#8B5CF6',
    emoji: '💎',
    title: 'Elite',
  },
  diamond: {
    gradient: 'from-sky-400 to-blue-700',
    badge: 'bg-sky-100 text-sky-700',
    badgeText: 'text-sky-100',
    accent: '#0EA5E9',
    emoji: '💠',
    title: 'Legacy',
  },
};

const PILLAR_LABELS: Record<PillarType, string> = {
  employment:  '💼 Employment',
  freelance:   '💻 Freelance',
  rental:      '🏠 Rental',
  dividends:   '📊 Dividends',
  interest:    '🏦 Interest',
  royalties:   '✍️ Royalties',
  crypto_yield:'₿ Crypto',
  business:    '🏢 Business',
  pension:     '🎯 Pension',
  other:       '🔀 Other',
};

// ─── Canvas-based PNG export ────────────────────────────────────────────────────
async function exportCardAsPng(
  cardRef: React.RefObject<HTMLDivElement | null>,
  filename: string,
) {
  const card = cardRef.current;
  if (!card) return;

  // Build an SVG representation of the card
  const { offsetWidth: w, offsetHeight: h } = card;
  const html = card.outerHTML;

  // Serialize to SVG via foreignObject (works in modern browsers)
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <foreignObject width="${w}" height="${h}">
        <div xmlns="http://www.w3.org/1999/xhtml">
          <style>
            * { box-sizing: border-box; font-family: system-ui, sans-serif; }
          </style>
          ${html}
        </div>
      </foreignObject>
    </svg>`;

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    const scale = window.devicePixelRatio || 2;
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };
  img.onerror = () => {
    // Fallback: download SVG directly
    URL.revokeObjectURL(url);
    const svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const link = document.createElement('a');
    link.download = filename.replace('.png', '.svg');
    link.href = svgUrl;
    link.click();
    URL.revokeObjectURL(svgUrl);
  };
  img.src = url;
}

async function copyCardLink() {
  const url = window.location.origin + '?ref=wealthcard';
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}

// ─── Props ─────────────────────────────────────────────────────────────────────
interface WealthCardProps {
  username: string;
  avatarEmoji: string;
  tier: WealthTier;
  wealthScore: number;
  level: number;
  levelTitle: string;
  pillars: PillarType[];
  earnedBadges: EarnedBadge[];
  badgeRegistry?: Record<string, { name: string; emoji: string }>;
  motto?: string;
  onShare?: () => void;
}

// ─── Visible card component ────────────────────────────────────────────────────
export function WealthCardDisplay({
  username,
  avatarEmoji,
  tier,
  wealthScore,
  level,
  levelTitle,
  pillars,
  earnedBadges,
  badgeRegistry = {},
  motto,
}: Omit<WealthCardProps, 'onShare'>) {
  const theme = TIER_THEMES[tier] ?? TIER_THEMES['starter'];
  const topBadges = earnedBadges.slice(0, 3);

  return (
    <div
      className={cn(
        'relative w-72 rounded-2xl overflow-hidden text-white shadow-2xl select-none',
        `bg-gradient-to-br ${theme.gradient}`,
      )}
      style={{ fontFamily: 'system-ui, sans-serif' }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-lg font-black tracking-tight">WealthUp</span>
          <span className="text-xs opacity-70">™</span>
        </div>
        <div className={cn('flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 text-xs font-semibold')}>
          {theme.emoji} {theme.title}
        </div>
      </div>

      {/* Avatar */}
      <div className="flex flex-col items-center py-5">
        <motion.div
          className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-5xl shadow-inner mb-3"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          {avatarEmoji}
        </motion.div>
        <p className="text-base font-bold">@{username}</p>
        <p className="text-xs opacity-75 mt-0.5">{levelTitle}</p>
      </div>

      {/* Score + Level row */}
      <div className="flex justify-around px-4 pb-4 border-b border-white/20">
        <div className="text-center">
          <p className="text-2xl font-black">{wealthScore}</p>
          <p className="text-xs opacity-75">Wealth Score</p>
        </div>
        <div className="w-px bg-white/20" />
        <div className="text-center">
          <p className="text-2xl font-black">{level}</p>
          <p className="text-xs opacity-75">Level</p>
        </div>
        <div className="w-px bg-white/20" />
        <div className="text-center">
          <p className="text-2xl font-black">{pillars.length}</p>
          <p className="text-xs opacity-75">Pillars</p>
        </div>
      </div>

      {/* Income pillars */}
      {pillars.length > 0 && (
        <div className="px-4 py-3 border-b border-white/20">
          <p className="text-xs font-semibold opacity-70 mb-2 uppercase tracking-wider">Income Pillars</p>
          <div className="flex flex-wrap gap-1.5">
            {pillars.slice(0, 4).map(p => (
              <span key={p} className="text-xs bg-white/20 rounded-full px-2.5 py-1 font-medium">
                {PILLAR_LABELS[p] ?? p}
              </span>
            ))}
            {pillars.length > 4 && (
              <span className="text-xs bg-white/20 rounded-full px-2.5 py-1">+{pillars.length - 4}</span>
            )}
          </div>
        </div>
      )}

      {/* Top badges */}
      {topBadges.length > 0 && (
        <div className="px-4 py-3 border-b border-white/20">
          <p className="text-xs font-semibold opacity-70 mb-2 uppercase tracking-wider">Top Badges</p>
          <div className="flex gap-2">
            {topBadges.map(b => {
              const def = badgeRegistry[b.badge_id];
              return (
                <div key={b.badge_id} className="flex flex-col items-center gap-0.5">
                  <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-xl">
                    {def?.emoji ?? '🏅'}
                  </div>
                  <p className="text-xs opacity-70 text-center leading-none max-w-12 truncate">
                    {def?.name ?? b.badge_id}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Motto */}
      {motto && (
        <div className="px-4 py-3 border-b border-white/20">
          <p className="text-xs italic opacity-85 text-center">"{motto}"</p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-3">
        <p className="text-xs opacity-60 font-medium">wealthup.app</p>
        {/* QR placeholder */}
        <div className="w-8 h-8 rounded bg-white/20 flex items-center justify-center">
          <ExternalLink className="w-3.5 h-3.5 opacity-70" />
        </div>
      </div>
    </div>
  );
}

// ─── Full card component with export controls ──────────────────────────────────
export function WealthCard(props: WealthCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const handleDownload = useCallback(() => {
    exportCardAsPng(cardRef, `wealth-card-${props.username}.png`);
  }, [props.username]);

  const handleCopyLink = useCallback(async () => {
    const ok = await copyCardLink();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, []);

  const shareData = {
    title: `My WealthUp Wealth Card`,
    text: `I'm building generational wealth on WealthUp! My Wealth Score: ${props.wealthScore} 🚀`,
    url: window.location.origin,
  };

  const canNativeShare = typeof navigator.share === 'function';

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Card preview */}
      <div ref={cardRef}>
        <WealthCardDisplay {...props} />
      </div>

      {/* Share actions */}
      <div className="flex flex-wrap gap-2 justify-center">
        <motion.button
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
          whileTap={{ scale: 0.97 }}
        >
          <Download className="w-4 h-4" />
          Download PNG
        </motion.button>

        <motion.button
          onClick={handleCopyLink}
          className={cn(
            'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors border',
            copied
              ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-700 dark:text-emerald-400'
              : 'border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700',
          )}
          whileTap={{ scale: 0.97 }}
        >
          <Copy className="w-4 h-4" />
          {copied ? 'Copied!' : 'Copy Link'}
        </motion.button>

        {canNativeShare && (
          <motion.button
            onClick={() => navigator.share(shareData).catch(() => {})}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium transition-colors"
            whileTap={{ scale: 0.97 }}
          >
            <Share2 className="w-4 h-4" />
            Share
          </motion.button>
        )}
      </div>

      {/* Platform links */}
      <div className="flex items-center gap-4">
        {[
          { label: '𝕏 Twitter', url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareData.text + ' ' + shareData.url)}` },
          { label: '📱 WhatsApp', url: `https://wa.me/?text=${encodeURIComponent(shareData.text + ' ' + shareData.url)}` },
        ].map(({ label, url }) => (
          <a
            key={label}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 underline underline-offset-2"
          >
            {label}
          </a>
        ))}
      </div>
    </div>
  );
}

