/**
 * src/components/sharing/AchievementShare.tsx
 * Modal shown when a significant badge is earned.
 * Features badge card with avatar + share actions.
 */

import { motion } from 'motion/react';
import { Share2, Copy } from 'lucide-react';
import { Modal, Button, cn } from '../ui/index.js';
import type { WealthTier } from '../../types/index.js';

const TIER_BG: Record<WealthTier, string> = {
  starter:  'from-red-500 to-rose-600',
  builder:  'from-amber-500 to-orange-600',
  investor: 'from-slate-500 to-slate-700',
  gold:     'from-yellow-400 to-amber-600',
  platinum: 'from-purple-500 to-indigo-700',
  diamond:  'from-sky-400 to-blue-700',
};

interface AchievementShareProps {
  isOpen: boolean;
  onClose: () => void;
  badgeName: string;
  badgeEmoji: string;
  badgeDescription: string;
  username: string;
  avatarEmoji: string;
  tier: WealthTier;
}

export function AchievementShare({
  isOpen,
  onClose,
  badgeName,
  badgeEmoji,
  badgeDescription,
  username,
  avatarEmoji,
  tier,
}: AchievementShareProps) {
  const shareText = `I just earned the "${badgeName}" badge on WealthUp! ${badgeEmoji} ${badgeDescription} 💪`;

  function handleShare() {
    if (typeof navigator.share === 'function') {
      navigator.share({ title: 'WealthUp Achievement', text: shareText, url: window.location.origin }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText + ' wealthup.app').catch(() => {});
    }
  }

  return (
    <Modal open={isOpen} onClose={onClose} size="sm">
      {/* Achievement card */}
      <div className={cn('p-6 bg-gradient-to-br text-white text-center rounded-lg -m-6 mb-0', TIER_BG[tier])}>
        {/* Confetti burst animation */}
        <motion.div
          className="text-5xl mb-3"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 400, damping: 15 }}
        >
          {badgeEmoji}
        </motion.div>

        <motion.p
          className="text-xl font-black mb-1"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {badgeName}
        </motion.p>

        <motion.p
          className="text-sm opacity-85 mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.85 }}
          transition={{ delay: 0.3 }}
        >
          {badgeDescription}
        </motion.p>

        <div className="flex items-center justify-center gap-2 bg-white/20 rounded-xl px-3 py-2 w-fit mx-auto">
          <span className="text-2xl">{avatarEmoji}</span>
          <span className="text-sm font-semibold">@{username}</span>
        </div>

        <p className="text-xs opacity-60 mt-3">WealthUp · wealthup.app</p>
      </div>

      {/* Actions */}
      <div className="mt-4">
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 text-center">
          Share your achievement with the community!
        </p>

        <div className="flex gap-2 mb-3">
          <Button
            onClick={handleShare}
            variant="primary"
            icon={<Share2 className="w-4 h-4" />}
            fullWidth
          >
            Share Achievement
          </Button>
          <Button
            onClick={() => navigator.clipboard.writeText(shareText + ' wealthup.app').catch(() => {})}
            variant="secondary"
            icon={<Copy className="w-4 h-4" />}
            size="md"
          >
            Copy
          </Button>
        </div>

        <div className="flex gap-3 justify-center">
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText + ' wealthup.app')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 underline"
          >
            𝕏 Twitter
          </a>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText + ' wealthup.app')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 underline"
          >
            📱 WhatsApp
          </a>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-3 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
        >
          Dismiss
        </button>
      </div>
    </Modal>
  );
}
