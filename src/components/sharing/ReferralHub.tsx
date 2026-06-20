/**
 * src/components/sharing/ReferralHub.tsx
 * Referral system — unique link per user, tracking, XP/coin rewards.
 *
 * Referral rewards:
 *   +250 XP + 25 WealthCoins per successful referral
 *   (Triggered when referred user connects their first account)
 *
 * Progress: Refer 10 friends → Community Leader badge
 *
 * Referral code derived from the first 8 chars of profile_id (deterministic).
 * This ensures uniqueness without storing additional data.
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Copy,
  Check,
  Share2,
  Users,
  Gift,
  Star,
  ChevronRight,
  Link,
  MessageSquare,
  Mail,
} from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { useAuth } from '../../auth/AuthContext.js';
import { IS_DEMO_MODE } from '../../config/demoMode.js';

// ─── Demo referral data ────────────────────────────────────────────────────────
const DEMO_REFERRALS = [
  { id: '1', username: '@GoldChaser2024',  status: 'completed', earnedXp: 250, joined: '2025-11-14' },
  { id: '2', username: '@BuilderMindset',  status: 'completed', earnedXp: 250, joined: '2025-12-02' },
  { id: '3', username: '@WealthBuilderNY', status: 'completed', earnedXp: 250, joined: '2026-01-15' },
  { id: '4', username: '@InvestorDave',    status: 'pending',   earnedXp: 0,   joined: '2026-02-20' },
  { id: '5', username: '@FamilyFirst100',  status: 'pending',   earnedXp: 0,   joined: '2026-03-01' },
];

const COMMUNITY_LEADER_GOAL = 10;

export function ReferralHub() {
  const { user } = useAuth();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Deterministic referral code from profile_id
  const rawCode = (user?.profile_id ?? 'demo-profile-001').replace(/-/g, '').slice(0, 8).toUpperCase();
  const referralCode = `WU-${rawCode}`;
  const referralLink = `${window.location.origin}?ref=${referralCode}`;

  const referrals = IS_DEMO_MODE ? DEMO_REFERRALS : [];
  const completedReferrals = referrals.filter(r => r.status === 'completed');
  const pendingReferrals = referrals.filter(r => r.status === 'pending');
  const totalXpEarned = completedReferrals.reduce((sum, r) => sum + r.earnedXp, 0);
  const totalCoinsEarned = completedReferrals.length * 25;
  const progressToLeader = Math.min(completedReferrals.length / COMMUNITY_LEADER_GOAL, 1);

  async function handleCopyCode() {
    await navigator.clipboard.writeText(referralCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(referralLink).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  const shareText = `Join me on WealthUp — the gamified wealth management platform that helps everyday families build wealth like the pros! Use my referral link: ${referralLink}`;

  function handleShare() {
    if (typeof navigator.share === 'function') {
      navigator.share({ title: 'Join WealthUp', text: shareText, url: referralLink }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
  }

  return (
    <div className="space-y-5">
      {/* Hero card */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-500 to-blue-600 p-5 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-6 h-6" />
            <h2 className="text-lg font-bold">Referral Program</h2>
          </div>
          <p className="text-sm opacity-90 leading-relaxed">
            Invite friends to WealthUp and earn rewards when they connect their first account.
            Every successful referral = <strong>+250 XP + 25 WealthCoins</strong>.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 dark:divide-slate-700">
          <div className="p-4 text-center">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{completedReferrals.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Successful</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{totalXpEarned}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">XP Earned</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{totalCoinsEarned}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">WealthCoins</p>
          </div>
        </div>
      </Card>

      {/* Community Leader progress */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Star className="w-5 h-5 text-amber-500" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Community Leader Badge</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {completedReferrals.length} / {COMMUNITY_LEADER_GOAL} successful referrals
            </p>
          </div>
          {completedReferrals.length >= COMMUNITY_LEADER_GOAL && (
            <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium">
              🏆 Earned!
            </span>
          )}
        </div>
        <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-500"
            initial={{ width: 0 }}
            animate={{ width: `${progressToLeader * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </Card>

      {/* Your referral code */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Gift className="w-5 h-5 text-emerald-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Your Referral Code</h3>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex-1 flex items-center justify-center py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600">
            <span className="font-mono text-lg font-bold text-slate-900 dark:text-white tracking-widest">
              {referralCode}
            </span>
          </div>
          <motion.button
            onClick={handleCopyCode}
            className={cn(
              'p-3 rounded-xl transition-colors',
              copiedCode
                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600',
            )}
            whileTap={{ scale: 0.95 }}
            aria-label="Copy code"
          >
            {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </motion.button>
        </div>

        {/* Referral link */}
        <div className="flex items-center gap-2 mb-4">
          <Link className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex-1">{referralLink}</p>
          <motion.button
            onClick={handleCopyLink}
            className={cn(
              'flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg font-medium transition-colors flex-shrink-0',
              copiedLink
                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200',
            )}
            whileTap={{ scale: 0.95 }}
          >
            {copiedLink ? <><Check className="w-3 h-3" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
          </motion.button>
        </div>

        {/* Share channels */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={handleShare}
            className="flex flex-col items-center gap-1 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span className="text-xs font-medium">Share</span>
          </button>

          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1 py-3 rounded-xl bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 transition-colors"
          >
            <span className="text-sm font-bold">𝕏</span>
            <span className="text-xs font-medium">Twitter</span>
          </a>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1 py-3 rounded-xl bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span className="text-xs font-medium">WhatsApp</span>
          </a>
        </div>
      </Card>

      {/* Referral list */}
      {referrals.length > 0 && (
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Your Referrals ({referrals.length})
          </h3>
          <div className="space-y-2">
            {referrals.map(r => (
              <div key={r.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'w-2 h-2 rounded-full',
                    r.status === 'completed' ? 'bg-emerald-500' : 'bg-amber-400',
                  )} />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{r.username}</span>
                </div>
                <div className="flex items-center gap-2">
                  {r.status === 'completed' ? (
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">+{r.earnedXp} XP</span>
                  ) : (
                    <span className="text-xs text-amber-600 dark:text-amber-400">Pending</span>
                  )}
                  <span className="text-xs text-slate-400">{new Date(r.joined).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* How it works */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">How It Works</h3>
        <div className="space-y-3">
          {[
            { step: '1', text: 'Share your unique referral code or link with a friend' },
            { step: '2', text: 'Friend creates a WealthUp account using your code' },
            { step: '3', text: 'Friend connects their first financial account' },
            { step: '4', text: 'You both receive rewards: +250 XP + 25 WealthCoins each' },
          ].map(({ step, text }) => (
            <div key={step} className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                {step}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
