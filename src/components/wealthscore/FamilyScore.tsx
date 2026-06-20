/**
 * src/components/wealthscore/FamilyScore.tsx
 * Combined household score view — visible to Admin role only.
 */

import React from 'react';
import { motion } from 'motion/react';
import { Users, TrendingUp, Award } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { getTierForScore } from '../../utils/wealthScore.js';
import type { Profile } from '../../types/index.js';

interface FamilyScoreProps {
  profiles: Profile[];
  householdName: string;
  /**
   * Live-computed score map from useFamilyScores.
   * When provided, these override the static profile.wealth_score field
   * so the panel always reflects the same live engine as the individual screens.
   */
  liveScores?: Record<string, number>;
  className?: string;
}

function MiniScoreBar({ score, color }: { score: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: '0%' }}
          animate={{ width: `${(score / 850) * 100}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <span className="text-xs font-bold tabular-nums w-8 text-right" style={{ color }}>{score}</span>
    </div>
  );
}

export function FamilyScore({ profiles, householdName, liveScores, className }: FamilyScoreProps) {
  /** Resolve score: prefer live-computed value, fall back to static field */
  const resolveScore = (p: Profile) => liveScores?.[p.id] ?? p.wealth_score;

  // Include only adult profiles in household score
  const adultProfiles = profiles.filter((p) => p.profile_type !== 'child');

  const householdScore = adultProfiles.length > 0
    ? Math.round(adultProfiles.reduce((sum, p) => sum + resolveScore(p), 0) / adultProfiles.length)
    : 0;

  const householdTier = getTierForScore(householdScore);

  // Find strongest member by live score
  const topScorer = [...adultProfiles].sort((a, b) => resolveScore(b) - resolveScore(a))[0];

  const highestScore = Math.max(...adultProfiles.map(resolveScore));
  const lowestScore  = Math.min(...adultProfiles.map(resolveScore));
  const gap = highestScore - lowestScore;

  return (
    <Card className={cn('p-0 overflow-hidden', className)}>
      <div className="p-5 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Family Wealth Score</h3>
          </div>
          <span className="text-xs bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 px-2 py-0.5 rounded-full font-medium">
            Admin View
          </span>
        </div>
      </div>

      <div className="p-5">
        {/* Household combined score */}
        <div
          className="rounded-2xl p-5 mb-5 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${householdTier.color}18 0%, ${householdTier.color}08 100%)` }}
        >
          <div
            className="absolute inset-0 opacity-5"
            style={{ background: `radial-gradient(circle at 50% 0%, ${householdTier.color}, transparent 70%)` }}
          />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">{householdName}</p>
          <div className="flex items-center justify-center gap-3">
            <span className="text-4xl font-bold" style={{ color: householdTier.color }}>{householdScore}</span>
            <div className="text-left">
              <p className="text-lg">{householdTier.emoji}</p>
              <p className="text-xs font-semibold" style={{ color: householdTier.color }}>{householdTier.label}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Average of {adultProfiles.length} adult member{adultProfiles.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Individual member cards */}
        <div className="space-y-3">
          {profiles.map((profile, i) => {
            const liveScore = resolveScore(profile);
            const tier = getTierForScore(liveScore);
            const isJunior = profile.profile_type === 'child';

            return (
              <motion.div
                key={profile.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-center gap-3"
              >
                {/* Avatar */}
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl flex-shrink-0">
                  {profile.avatar_character ?? '👤'}
                </div>

                {/* Name + score bar */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-slate-900 dark:text-white truncate">{profile.display_name}</span>
                    {isJunior && (
                      <span className="text-xs bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 px-1.5 py-0.5 rounded-full">Junior</span>
                    )}
                    <span className="text-xs ml-auto" style={{ color: tier.color }}>{tier.emoji} {tier.label}</span>
                  </div>
                  {isJunior ? (
                    // Junior shows star rating instead of numeric score
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, si) => (
                        <span
                          key={si}
                          className={si < Math.ceil((liveScore / 850) * 5) ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700'}
                        >
                          ★
                        </span>
                      ))}
                      <span className="text-xs text-slate-400 ml-1">Junior Score</span>
                    </div>
                  ) : (
                    <MiniScoreBar score={liveScore} color={tier.color} />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Insights footer */}
        <div className="mt-5 space-y-2">
          {topScorer && (
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl px-3 py-2">
              <Award className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
              <span>
                <span className="font-semibold text-slate-900 dark:text-white">{topScorer.display_name}</span>
                {' '}leads the household at{' '}
                <span className="font-semibold" style={{ color: getTierForScore(resolveScore(topScorer)).color }}>
                  {resolveScore(topScorer)}
                </span>
              </span>
            </div>
          )}
          {gap > 100 && (
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-blue-50 dark:bg-blue-900/20 rounded-xl px-3 py-2">
              <TrendingUp className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
              <span>
                {gap} point gap between members — share strategies to close it
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
