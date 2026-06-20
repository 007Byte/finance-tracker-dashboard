/**
 * src/components/sharing/ScoreShareModal.tsx
 * Triggered when Wealth Score improves by ≥ 25 points or a tier change occurs.
 * Shows an animated before→after card with share options.
 */

import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, Share2, Copy } from 'lucide-react';
import { Modal, Button, cn } from '../ui/index.js';
import type { WealthTier } from '../../types/index.js';

const TIER_COLORS: Record<WealthTier, string> = {
  starter:  'text-red-500',
  builder:  'text-amber-500',
  investor: 'text-slate-500',
  gold:     'text-yellow-500',
  platinum: 'text-purple-500',
  diamond:  'text-sky-500',
};

const TIER_BG: Record<WealthTier, string> = {
  starter:  'from-red-500 to-rose-600',
  builder:  'from-amber-500 to-orange-600',
  investor: 'from-slate-500 to-slate-700',
  gold:     'from-yellow-400 to-amber-600',
  platinum: 'from-purple-500 to-indigo-700',
  diamond:  'from-sky-400 to-blue-700',
};

interface ScoreShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  previousScore: number;
  currentScore: number;
  currentTier: WealthTier;
  previousTier?: WealthTier;
  username: string;
}

export function ScoreShareModal({
  isOpen,
  onClose,
  previousScore,
  currentScore,
  currentTier,
  previousTier,
  username,
}: ScoreShareModalProps) {
  const improvement = currentScore - previousScore;
  const tierChanged = previousTier && previousTier !== currentTier;

  const shareText = tierChanged
    ? `I just leveled up to the ${currentTier.charAt(0).toUpperCase() + currentTier.slice(1)} tier on WealthUp! Wealth Score: ${currentScore} 🎉`
    : `My Wealth Score just jumped +${improvement} points on WealthUp! Now at ${currentScore} 🚀`;

  function handleShare() {
    if (typeof navigator.share === 'function') {
      navigator.share({ title: 'My WealthUp Progress', text: shareText, url: window.location.origin }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText + ' wealthup.app').catch(() => {});
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(shareText + ' wealthup.app').catch(() => {});
  }

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={tierChanged ? '🎉 Tier Upgrade!' : '🚀 Score Milestone!'}
      size="sm"
    >
      <div className="space-y-4">
        {tierChanged && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You reached {currentTier.charAt(0).toUpperCase() + currentTier.slice(1)} tier!
          </p>
        )}
        {!tierChanged && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You improved by +{improvement} points
          </p>
        )}

        {/* Score animation card */}
        <div className={cn(
          'rounded-xl p-5 bg-gradient-to-br text-white',
          TIER_BG[currentTier],
        )}>
          <p className="text-center text-sm font-medium opacity-80 mb-3">@{username}</p>
          <div className="flex items-center justify-center gap-4">
            {/* Before */}
            <div className="text-center">
              <motion.p
                className="text-3xl font-black opacity-60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ delay: 0.2 }}
              >
                {previousScore}
              </motion.p>
              <p className="text-xs opacity-60">Before</p>
            </div>

            {/* Arrow + improvement */}
            <div className="flex flex-col items-center">
              <motion.div
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <TrendingUp className="w-6 h-6" />
              </motion.div>
              <motion.span
                className="text-sm font-bold"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: 'spring' }}
              >
                +{improvement}
              </motion.span>
            </div>

            {/* After */}
            <div className="text-center">
              <motion.p
                className="text-4xl font-black"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 300 }}
              >
                {currentScore}
              </motion.p>
              <p className="text-xs opacity-80">After</p>
            </div>
          </div>

          <p className="text-center text-xs opacity-70 mt-3">WealthUp Wealth Score · wealthup.app</p>
        </div>

        {/* Share text preview */}
        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
          <p className="text-sm text-slate-600 dark:text-slate-300 italic">"{shareText}"</p>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <Button
            onClick={handleShare}
            variant="primary"
            icon={<Share2 className="w-4 h-4" />}
            fullWidth
          >
            Share Progress
          </Button>
          <Button
            onClick={handleCopy}
            variant="secondary"
            icon={<Copy className="w-4 h-4" />}
            size="md"
          >
            Copy
          </Button>
        </div>

        <button onClick={onClose} className="w-full text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 py-1">
          Maybe later
        </button>
      </div>
    </Modal>
  );
}
