/**
 * src/components/community/ShareStrategyModal.tsx
 * Modal for sharing a personal strategy to the community.
 * Identity: avatar + tier only — never displays real name.
 * PII check: runs regex on submission to block personal/financial info.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Eye, EyeOff, AlertTriangle, CheckCircle2, Send } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { checkForPii } from '../../data/communitySeeds.js';
import type { CommunityStrategy, StrategyCategory, WealthTier, StrategyDifficulty } from '../../types/index.js';

interface ShareStrategyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (draft: Omit<CommunityStrategy, 'id' | 'contributor_profile_id' | 'upvotes' | 'adoption_count' | 'avg_score_improvement' | 'created_at' | 'is_active' | 'is_verified'>) => void;
  userTier: WealthTier;
  userScore?: number;
}

const CATEGORIES: { id: StrategyCategory; label: string; emoji: string }[] = [
  { id: 'tax',        label: 'Tax Strategy',  emoji: '📊' },
  { id: 'pillar',     label: 'Income Pillar', emoji: '🏗️' },
  { id: 'investment', label: 'Investment',    emoji: '📈' },
  { id: 'savings',    label: 'Savings',       emoji: '🏦' },
  { id: 'debt',       label: 'Debt',          emoji: '💳' },
  { id: 'crypto',     label: 'Crypto',        emoji: '₿' },
  { id: 'protection', label: 'Protection',    emoji: '🛡️' },
];

const TIME_OPTIONS = ['1 month', '1–3 months', '3–6 months', '6–12 months', '1 year', '1 year+', '3 years+'];

export function ShareStrategyModal({ isOpen, onClose, onSubmit, userTier, userScore }: ShareStrategyModalProps) {
  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [category,    setCategory]    = useState<StrategyCategory>('savings');
  const [tier,        setTier]        = useState<WealthTier>(userTier);
  const [difficulty,  setDifficulty]  = useState<StrategyDifficulty>('medium');
  const [timeToResults, setTimeToResults] = useState('3–6 months');
  const [piiError,    setPiiError]    = useState<string | null>(null);
  const [submitted,   setSubmitted]   = useState(false);

  const handleSubmit = () => {
    // PII check
    const titleCheck = checkForPii(title);
    const descCheck  = checkForPii(description);
    if (!titleCheck.clean) { setPiiError(titleCheck.reason ?? null); return; }
    if (!descCheck.clean)  { setPiiError(descCheck.reason ?? null);  return; }
    setPiiError(null);

    onSubmit({ title, description, category, tier, difficulty, time_to_results: timeToResults });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
      // Reset
      setTitle('');
      setDescription('');
      setCategory('savings');
      setTier(userTier);
      setDifficulty('medium');
      setTimeToResults('3–6 months');
    }, 2000);
  };

  const isValid = title.trim().length >= 10 && description.trim().length >= 40;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-lg"
          >
            <Card className="p-6 max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Share a Strategy</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Help your community. What worked for you?
                  </p>
                </div>
                <button onClick={onClose} aria-label="Close Share Strategy dialog" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-4 h-4 text-slate-500" aria-hidden="true" />
                </button>
              </div>

              {/* Privacy notice */}
              <div className="flex items-start gap-2 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl mb-4">
                <EyeOff className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-indigo-700 dark:text-indigo-300">
                  <strong>Your real name and financial details are never shown.</strong> The community will see only your avatar and tier — never your real identity.
                </p>
              </div>

              {submitted ? (
                <div className="flex flex-col items-center py-8 gap-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                  <p className="text-lg font-bold text-slate-900 dark:text-white">Strategy Shared!</p>
                  <p className="text-sm text-slate-500">+100 XP earned. Thank you for contributing.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Strategy Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Open a Roth IRA and invest in index funds"
                      maxLength={100}
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">{title.length}/100</p>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      What did you do? What happened? <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the action you took and the results you saw. Don't include specific dollar amounts, account numbers, or personal details."
                      rows={4}
                      maxLength={600}
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">{description.length}/600</p>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Category</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {CATEGORIES.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setCategory(c.id)}
                          className={cn(
                            'flex flex-col items-center gap-1 p-2 rounded-xl border-2 text-center transition-all',
                            category === c.id
                              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                              : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200'
                          )}
                        >
                          <span className="text-base">{c.emoji}</span>
                          <span className="text-[9px] font-medium text-slate-700 dark:text-slate-300 leading-none">{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tier + Difficulty + Time row */}
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Tier</label>
                      <select
                        value={tier}
                        onChange={(e) => setTier(e.target.value as WealthTier)}
                        className="w-full text-xs border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-2 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none"
                      >
                        <option value="starter">Starter</option>
                        <option value="builder">Builder</option>
                        <option value="investor">Investor</option>
                        <option value="gold">Wealth Creator</option>
                        <option value="platinum">Elite</option>
                        <option value="diamond">Diamond</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Difficulty</label>
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value as StrategyDifficulty)}
                        className="w-full text-xs border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-2 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none"
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Results in</label>
                      <select
                        value={timeToResults}
                        onChange={(e) => setTimeToResults(e.target.value)}
                        className="w-full text-xs border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-2 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none"
                      >
                        {TIME_OPTIONS.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* PII warning */}
                  {piiError && (
                    <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                      <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-red-700 dark:text-red-300">{piiError}</p>
                    </div>
                  )}

                  {/* Validation hint */}
                  {!isValid && title.length > 0 && (
                    <p className="text-[10px] text-amber-600">
                      {title.length < 10 ? 'Title must be at least 10 characters.' : ''}
                      {description.length < 40 ? ' Description must be at least 40 characters.' : ''}
                    </p>
                  )}

                  {/* Submit */}
                  <button
                    onClick={handleSubmit}
                    disabled={!isValid}
                    className={cn(
                      'w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-colors',
                      isValid
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    )}
                  >
                    <Send className="w-4 h-4" />
                    Share to Community (+100 XP)
                  </button>
                </div>
              )}
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
