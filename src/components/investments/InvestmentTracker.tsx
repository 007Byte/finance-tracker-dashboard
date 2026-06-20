/**
 * src/components/investments/InvestmentTracker.tsx
 * Modal for the "I Did This" investment tracking flow.
 *
 * Step 1: Ask when they started and their Wealth Score at the time.
 * Step 2: Show confirmation, set a 30/60/90-day review reminder.
 * Step 3: (separate) Follow-up check-in — "How is it going?"
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Calendar,
  BarChart2,
  Bell,
  CheckCircle2,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';
import { cn } from '../ui/Card.js';
import type { MatchedInvestment, UserInvestment } from '../../types/index.js';

interface InvestmentTrackerProps {
  investment: MatchedInvestment;
  currentWealthScore: number;
  onClose: () => void;
  onConfirm: (entry: Omit<UserInvestment, 'id' | 'profile_id'>) => void;
}

type Step = 'form' | 'success' | 'checkin';

export function InvestmentTracker({
  investment,
  currentWealthScore,
  onClose,
  onConfirm,
}: InvestmentTrackerProps) {
  const [step, setStep] = useState<Step>('form');

  // Form state
  const today = new Date().toISOString().split('T')[0];
  const [startedAt, setStartedAt] = useState(today);
  const [scoreAtStart, setScoreAtStart] = useState(currentWealthScore.toString());
  const [notes, setNotes] = useState('');
  const [reminderDays, setReminderDays] = useState<30 | 60 | 90>(30);

  // Check-in state (review step — optional same-session)
  const [showCheckin, setShowCheckin] = useState(false);
  const [scoreAtReview, setScoreAtReview] = useState('');
  const [checkinNotes, setCheckinNotes] = useState('');

  function handleSubmit() {
    const scoreNum = parseInt(scoreAtStart, 10);
    if (!startedAt || isNaN(scoreNum) || scoreNum < 0 || scoreNum > 850) return;

    const reviewDate = new Date(startedAt);
    reviewDate.setDate(reviewDate.getDate() + reminderDays);

    onConfirm({
      investment_id: investment.id,
      started_at: startedAt,
      score_at_start: scoreNum,
      status: 'active',
      score_at_review: null,
      review_date: reviewDate.toISOString().split('T')[0],
      notes: notes.trim() || null,
    });

    setStep('success');
  }

  function handleCheckinSubmit() {
    const reviewScore = parseInt(scoreAtReview, 10);
    if (isNaN(reviewScore) || reviewScore < 0 || reviewScore > 850) return;
    setShowCheckin(false);
    setStep('success');
  }

  const scoreNum = parseInt(scoreAtStart, 10);
  const isFormValid = startedAt.length > 0 && !isNaN(scoreNum) && scoreNum >= 0 && scoreNum <= 850;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Track This Investment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {investment.title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          <AnimatePresence mode="wait">

            {/* ── Step 1: Form ── */}
            {step === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Track your progress with this investment. We'll remind you to check back and measure the impact on your Wealth Score.
                </p>

                {/* Start date */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <Calendar className="inline w-4 h-4 mr-1 text-blue-500" />
                    When did you start?
                  </label>
                  <input
                    type="date"
                    value={startedAt}
                    max={today}
                    onChange={e => setStartedAt(e.target.value)}
                    className={cn(
                      'w-full px-3 py-2 rounded-lg text-sm',
                      'border border-slate-200 dark:border-slate-600',
                      'bg-white dark:bg-slate-700',
                      'text-slate-900 dark:text-white',
                      'focus:outline-none focus:ring-2 focus:ring-blue-500',
                    )}
                  />
                </div>

                {/* Score at start */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <BarChart2 className="inline w-4 h-4 mr-1 text-emerald-500" />
                    Your Wealth Score at the time? (0–850)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={850}
                    value={scoreAtStart}
                    onChange={e => setScoreAtStart(e.target.value)}
                    placeholder={currentWealthScore.toString()}
                    className={cn(
                      'w-full px-3 py-2 rounded-lg text-sm',
                      'border border-slate-200 dark:border-slate-600',
                      'bg-white dark:bg-slate-700',
                      'text-slate-900 dark:text-white',
                      'focus:outline-none focus:ring-2 focus:ring-blue-500',
                    )}
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    Your current score: {currentWealthScore}
                  </p>
                </div>

                {/* Reminder interval */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <Bell className="inline w-4 h-4 mr-1 text-amber-500" />
                    Remind me to check back in:
                  </label>
                  <div className="flex gap-2">
                    {([30, 60, 90] as const).map(days => (
                      <button
                        key={days}
                        onClick={() => setReminderDays(days)}
                        className={cn(
                          'flex-1 py-2 rounded-lg text-sm font-medium border transition-colors',
                          reminderDays === days
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-blue-400',
                        )}
                      >
                        {days} days
                      </button>
                    ))}
                  </div>
                </div>

                {/* Optional notes */}
                <div className="mb-5">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Notes (optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder="What was your goal? What platform did you use?"
                    className={cn(
                      'w-full px-3 py-2 rounded-lg text-sm resize-none',
                      'border border-slate-200 dark:border-slate-600',
                      'bg-white dark:bg-slate-700',
                      'text-slate-900 dark:text-white',
                      'placeholder:text-slate-400',
                      'focus:outline-none focus:ring-2 focus:ring-blue-500',
                    )}
                  />
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={!isFormValid}
                  className={cn(
                    'w-full py-2.5 rounded-lg font-semibold text-sm transition-colors',
                    isFormValid
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed',
                  )}
                >
                  Start Tracking →
                </button>
              </motion.div>
            )}

            {/* ── Step 2: Success ── */}
            {step === 'success' && !showCheckin && (
              <motion.div
                key="success"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="text-center py-4"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-9 h-9 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                  You're tracking this!
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                  We'll remind you in {reminderDays} days to check back and see how your Wealth Score has improved.
                </p>

                {/* XP award notice */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-sm font-medium mb-4">
                  ⚡ +75 XP earned for taking action!
                </div>

                {/* Community contribution notice */}
                <p className="text-xs text-slate-400 dark:text-slate-500 mb-5">
                  Your anonymised outcome will help other users at your tier make better decisions.
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => setShowCheckin(true)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-600 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                    Log Results Now
                    <ChevronRight className="w-3 h-3" />
                  </button>
                  <button
                    onClick={onClose}
                    className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Step 3: Check-in (optional) ── */}
            {step === 'success' && showCheckin && (
              <motion.div
                key="checkin"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                  How's it going?
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                  Share your outcome to help the community and earn bonus XP.
                </p>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Current Wealth Score (0–850)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={850}
                    value={scoreAtReview}
                    onChange={e => setScoreAtReview(e.target.value)}
                    placeholder="Enter your current score"
                    className={cn(
                      'w-full px-3 py-2 rounded-lg text-sm',
                      'border border-slate-200 dark:border-slate-600',
                      'bg-white dark:bg-slate-700',
                      'text-slate-900 dark:text-white',
                      'focus:outline-none focus:ring-2 focus:ring-blue-500',
                    )}
                  />
                  {scoreAtReview && !isNaN(parseInt(scoreAtReview)) && (
                    <p className={cn(
                      'text-sm font-medium mt-1',
                      parseInt(scoreAtReview) > scoreNum ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400',
                    )}>
                      {parseInt(scoreAtReview) > scoreNum
                        ? `🎉 +${parseInt(scoreAtReview) - scoreNum} pts improvement!`
                        : 'Keep going — results take time.'}
                    </p>
                  )}
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    What worked? What didn't? (optional)
                  </label>
                  <textarea
                    value={checkinNotes}
                    onChange={e => setCheckinNotes(e.target.value)}
                    rows={3}
                    maxLength={500}
                    placeholder="Share your experience to help the community..."
                    className={cn(
                      'w-full px-3 py-2 rounded-lg text-sm resize-none',
                      'border border-slate-200 dark:border-slate-600',
                      'bg-white dark:bg-slate-700',
                      'text-slate-900 dark:text-white',
                      'placeholder:text-slate-400',
                      'focus:outline-none focus:ring-2 focus:ring-blue-500',
                    )}
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    Your report is fully anonymised before being shared with the community.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => { setShowCheckin(false); }}
                    className="flex-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-600 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    Skip
                  </button>
                  <button
                    onClick={handleCheckinSubmit}
                    disabled={!scoreAtReview || isNaN(parseInt(scoreAtReview))}
                    className={cn(
                      'flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-colors',
                      scoreAtReview && !isNaN(parseInt(scoreAtReview))
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed',
                    )}
                  >
                    Submit Results
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
