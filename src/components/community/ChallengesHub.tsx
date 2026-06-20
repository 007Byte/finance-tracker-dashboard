/**
 * src/components/community/ChallengesHub.tsx
 * Community challenges: active challenges list, leaderboard (anonymous),
 * join/leave, and progress tracking for joined challenges.
 *
 * Privacy: leaderboard shows tier + avatar character only — never real name.
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Users, Clock, CheckCircle2, LogIn, LogOut, Trophy,
  Flame, Zap, Target
} from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { IS_DEMO_MODE } from '../../config/demoMode.js';
import { SEEDED_CHALLENGES } from '../../data/communitySeeds.js';
import type { CommunityChallenge, WealthTier } from '../../types/index.js';

const TIER_LABELS: Record<WealthTier | 'all', string> = {
  all:      'All Tiers',
  starter:  'Starter',
  builder:  'Builder',
  investor: 'Investor',
  gold:     'Wealth Creator',
  platinum: 'Elite',
  diamond:  'Diamond',
};

// Mock leaderboard — anonymous: avatar emoji + tier only
const MOCK_LEADERBOARD = [
  { rank: 1, avatar: '🧑‍💼', tier: 'gold',     progress: 94 },
  { rank: 2, avatar: '👩‍💼', tier: 'investor', progress: 88 },
  { rank: 3, avatar: '👨‍👧', tier: 'builder',  progress: 82 },
  { rank: 4, avatar: '🧑‍🎓', tier: 'starter',  progress: 71 },
  { rank: 5, avatar: '👵',   tier: 'platinum', progress: 68 },
];

interface ChallengesHubProps {
  userTier: WealthTier;
  className?: string;
}

export function ChallengesHub({ userTier, className }: ChallengesHubProps) {
  const challenges: CommunityChallenge[] = IS_DEMO_MODE ? SEEDED_CHALLENGES : SEEDED_CHALLENGES;

  const [joinedIds,  setJoinedIds]  = useState<Set<string>>(new Set(['challenge-score-50']));
  const [progressMap] = useState<Record<string, number>>({ 'challenge-score-50': 38 });
  const [expanded,   setExpanded]   = useState<string | null>(null);

  const handleJoin  = (id: string) => setJoinedIds((prev) => { const n = new Set(prev); n.add(id);    return n; });
  const handleLeave = (id: string) => setJoinedIds((prev) => { const n = new Set(prev); n.delete(id); return n; });

  const joinedList  = challenges.filter((c) => joinedIds.has(c.id));
  const availList   = challenges.filter((c) => !joinedIds.has(c.id));

  return (
    <div className={cn('space-y-6', className)}>

      {/* Joined challenges */}
      {joinedList.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            My Active Challenges ({joinedList.length})
          </h3>
          <div className="space-y-3">
            {joinedList.map((c) => (
              <ChallengeCard
                key={c.id}
                challenge={{ ...c, isJoined: true, progress: progressMap[c.id] ?? 0 }}
                isExpanded={expanded === c.id}
                onToggle={() => setExpanded(expanded === c.id ? null : c.id)}
                onLeave={() => handleLeave(c.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Available challenges */}
      <section>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Target className="w-4 h-4 text-indigo-500" />
          Available Challenges
        </h3>
        {availList.length === 0 ? (
          <Card className="p-6 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">You've joined all active challenges!</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {availList.map((c) => (
              <ChallengeCard
                key={c.id}
                challenge={{ ...c, isJoined: false, progress: 0 }}
                isExpanded={expanded === c.id}
                onToggle={() => setExpanded(expanded === c.id ? null : c.id)}
                onJoin={() => handleJoin(c.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ─── Challenge Card ────────────────────────────────────────────────────────────

interface ChallengeCardProps {
  key?: React.Key | null;
  challenge: CommunityChallenge & { isJoined: boolean; progress: number };
  isExpanded: boolean;
  onToggle: () => void;
  onJoin?: () => void;
  onLeave?: () => void;
}

function ChallengeCard({ challenge, isExpanded, onToggle, onJoin, onLeave }: ChallengeCardProps) {
  const tierLabel = TIER_LABELS[challenge.tier as WealthTier | 'all'];

  // Days remaining
  const endsAt    = new Date(challenge.ends_at);
  const today     = new Date();
  const daysLeft  = Math.max(0, Math.ceil((endsAt.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  return (
    <Card className={cn(
      'overflow-hidden transition-all',
      challenge.isJoined && 'ring-2 ring-indigo-200 dark:ring-indigo-800'
    )}>
      {/* Header row */}
      <button onClick={onToggle} className="w-full p-4 text-left">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-[10px] font-semibold px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full">
                {tierLabel}
              </span>
              <span className="text-[10px] text-slate-400">{challenge.duration_days}-day challenge</span>
              {challenge.isJoined && (
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded-full">
                  JOINED
                </span>
              )}
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{challenge.title}</h4>
          </div>
          <div className="flex-shrink-0 text-right">
            <div className="flex items-center gap-1 text-slate-500">
              <Users className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold">{challenge.participant_count.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1 text-amber-500 mt-0.5">
              <Clock className="w-3 h-3" />
              <span className="text-[10px]">{daysLeft}d left</span>
            </div>
          </div>
        </div>

        {/* Progress bar for joined challenges */}
        {challenge.isJoined && (
          <div className="mt-3">
            <div className="flex justify-between text-[10px] text-slate-500 mb-1">
              <span>Progress</span>
              <span>{challenge.progress}%</span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${challenge.progress}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="px-4 pb-4 space-y-3"
        >
          <p className="text-xs text-slate-600 dark:text-slate-400">{challenge.description}</p>

          {/* Anonymous leaderboard */}
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Top Participants</p>
            <div className="space-y-1.5">
              {MOCK_LEADERBOARD.map((entry) => (
                <div key={entry.rank} className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span className={cn(
                    'text-xs font-black w-5 text-center flex-shrink-0',
                    entry.rank === 1 ? 'text-amber-500' : entry.rank === 2 ? 'text-slate-400' : entry.rank === 3 ? 'text-orange-600' : 'text-slate-400'
                  )}>
                    {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`}
                  </span>
                  <span className="text-base">{entry.avatar}</span>
                  <span className="text-[10px] text-slate-500 flex-1 capitalize">{entry.tier} tier</span>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-400 rounded-full"
                        style={{ width: `${entry.progress}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">{entry.progress}%</span>
                  </div>
                </div>
              ))}
              <p className="text-[9px] text-slate-400 text-center mt-1">
                Leaderboard shows avatar + tier only — identities are always anonymous
              </p>
            </div>
          </div>

          {/* Join / Leave */}
          <div>
            {challenge.isJoined ? (
              <button
                onClick={onLeave}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Leave Challenge
              </button>
            ) : (
              <button
                onClick={onJoin}
                className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                Join Challenge (+50 XP)
              </button>
            )}
          </div>
        </motion.div>
      )}
    </Card>
  );
}
