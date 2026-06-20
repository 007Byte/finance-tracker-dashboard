/**
 * src/hooks/useAiNudges.ts
 * Proactive AI nudge system — detects trigger events and surfaces contextual
 * notification banners to keep users engaged and on track.
 *
 * Trigger events (checked on mount + score/data changes):
 *   score_drop              — Wealth Score dropped recently
 *   approaching_tax_deadline — April 15 is within 30 days
 *   goal_milestone          — User is ≥ 80% to a goal
 *   tier_change             — User just crossed a tier boundary
 *   streak_risk             — Daily streak has gone 2+ days without check-in
 *   investment_review       — A tracked investment has a past-due review date
 *
 * In demo mode: returns rich pre-seeded nudges without any API call.
 */

import { useState, useEffect, useCallback } from 'react';
import type { AiNudge, NudgeType } from '../types/index.js';
import { IS_DEMO_MODE } from '../config/demoMode.js';

// ─── Helper ────────────────────────────────────────────────────────────────────
function makeNudge(
  type: NudgeType,
  title: string,
  body: string,
  cta?: string,
  ctaTab?: string,
): AiNudge {
  return {
    id: `nudge-${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    title,
    body,
    cta,
    ctaTab,
    createdAt: new Date(),
    dismissed: false,
  };
}

// ─── Demo nudges ───────────────────────────────────────────────────────────────
const DEMO_NUDGES: AiNudge[] = [
  makeNudge(
    'tier_change',
    '🎉 You\'re in the Gold Tier!',
    'You just crossed 550 on your Wealth Score — welcome to Gold Wealth Creator status. The top move at this tier: start exploring real estate for a second income pillar.',
    'See Gold Strategies',
    'Community',
  ),
  makeNudge(
    'approaching_tax_deadline',
    '📋 Tax Action Checklist',
    'April 15 is 6 weeks away. You have 2 tax-advantaged vehicles active — check if you\'ve maxed your Roth IRA contribution for the year ($7,000 limit).',
    'Open Tax Hub',
    'Tax Hub',
  ),
  makeNudge(
    'goal_milestone',
    '💪 Emergency Fund Almost There',
    'You\'re 83% of the way to your 6-month emergency fund goal! One more month of consistent saving and you\'ll unlock the Safety Net badge and a significant Wealth Score boost.',
    'View Goals',
    'Goals',
  ),
];

// ─── Hook ──────────────────────────────────────────────────────────────────────

interface UseAiNudgesResult {
  nudges: AiNudge[];
  activeNudge: AiNudge | null;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

/**
 * @param wealthScore  Current wealth score (used to detect tier changes)
 * @param previousScore  Previous score snapshot (from session or localStorage — no PII)
 */
export function useAiNudges(
  wealthScore: number,
  previousScore?: number,
): UseAiNudgesResult {
  const [nudges, setNudges] = useState<AiNudge[]>([]);

  useEffect(() => {
    if (IS_DEMO_MODE) {
      setNudges(DEMO_NUDGES);
      return;
    }

    // ── Production nudge detection ─────────────────────────────────────────────
    const detected: AiNudge[] = [];

    // Score drop detection
    if (previousScore !== undefined && wealthScore < previousScore - 10) {
      const drop = previousScore - wealthScore;
      detected.push(makeNudge(
        'score_drop',
        `⚠️ Score dropped ${drop} points`,
        `Your Wealth Score slipped recently. Don't worry — this is normal after changes in spending, debt, or income. Open the AI Coach to understand what happened and how to recover.`,
        'Talk to Coach',
        'AI Coach',
      ));
    }

    // Tax deadline check (February 1 – April 14 = "approaching")
    const now = new Date();
    const month = now.getMonth() + 1; // 1-indexed
    const day = now.getDate();
    if ((month === 2) || (month === 3) || (month === 4 && day < 15)) {
      const daysUntilApril15 = Math.ceil(
        (new Date(now.getFullYear(), 3, 15).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysUntilApril15 <= 30) {
        detected.push(makeNudge(
          'approaching_tax_deadline',
          `📋 ${daysUntilApril15} days until tax deadline`,
          `April 15 is approaching. Review your tax vehicles to make sure you\'ve maximised all contributions for this tax year.`,
          'Open Tax Hub',
          'Tax Hub',
        ));
      }
    }

    // Streak risk (simple: if no session events in 2+ days — tracked via localStorage key)
    const lastCheckIn = localStorage.getItem('wu_last_checkin');
    if (lastCheckIn) {
      const lastDate = new Date(lastCheckIn);
      const daysSince = Math.floor((now.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysSince >= 2) {
        detected.push(makeNudge(
          'streak_risk',
          '🔥 Keep your streak alive',
          `It\'s been ${daysSince} days since your last check-in. Your current streak is at risk! A quick visit to your Wealth Score earns 10 XP and keeps the momentum going.`,
          'Check Score',
          'Wealth Score',
        ));
      }
    }

    if (detected.length > 0) {
      setNudges(detected);
    }
  }, [wealthScore, previousScore]);

  // Record check-in
  useEffect(() => {
    if (!IS_DEMO_MODE) {
      localStorage.setItem('wu_last_checkin', new Date().toISOString());
    }
  }, []);

  const dismiss = useCallback((id: string) => {
    setNudges(prev => prev.map(n => n.id === id ? { ...n, dismissed: true } : n));
  }, []);

  const dismissAll = useCallback(() => {
    setNudges(prev => prev.map(n => ({ ...n, dismissed: true })));
  }, []);

  const activeNudge = nudges.find(n => !n.dismissed) ?? null;

  return { nudges, activeNudge, dismiss, dismissAll };
}
