/**
 * src/components/community/ActionPlan.tsx
 * User's saved strategies — personal action plan with status tracking.
 * Users can mark strategies as In Progress or Completed and report
 * their actual Wealth Score improvement to feed community averages.
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2, Circle, PlayCircle, Trash2, TrendingUp,
  Target, ArrowRight, BookmarkCheck
} from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { StrategyCard } from './StrategyCard.js';
import { IS_DEMO_MODE } from '../../config/demoMode.js';
import type { SavedStrategy, SavedStrategyStatus } from '../../types/index.js';
import { SEEDED_STRATEGIES } from '../../data/communitySeeds.js';

// Mock saved strategies for demo mode
const MOCK_SAVED: SavedStrategy[] = [
  {
    id: 'saved-1', profile_id: 'demo', strategy_id: 'seed-001',
    status: 'completed', score_before: 420, score_after: 448,
    started_at: '2025-09-01', completed_at: '2025-10-15',
    strategy: SEEDED_STRATEGIES.find((s) => s.id === 'seed-001'),
  },
  {
    id: 'saved-2', profile_id: 'demo', strategy_id: 'seed-006',
    status: 'in_progress', score_before: 448, score_after: null,
    started_at: '2026-01-15', completed_at: null,
    strategy: SEEDED_STRATEGIES.find((s) => s.id === 'seed-006'),
  },
  {
    id: 'saved-3', profile_id: 'demo', strategy_id: 'seed-011',
    status: 'not_started', score_before: null, score_after: null,
    started_at: null, completed_at: null,
    strategy: SEEDED_STRATEGIES.find((s) => s.id === 'seed-011'),
  },
];

const STATUS_META: Record<SavedStrategyStatus, { icon: React.ElementType; label: string; color: string; bg: string }> = {
  not_started: { icon: Circle,       label: 'Not Started',  color: 'text-slate-500',   bg: 'bg-slate-100 dark:bg-slate-800' },
  in_progress: { icon: PlayCircle,   label: 'In Progress',  color: 'text-blue-600',    bg: 'bg-blue-50 dark:bg-blue-900/20' },
  completed:   { icon: CheckCircle2, label: 'Completed',    color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
};

interface ActionPlanProps {
  onRemove?: (savedId: string) => void;
  className?: string;
}

export function ActionPlan({ onRemove, className }: ActionPlanProps) {
  const [saved, setSaved] = useState<SavedStrategy[]>(IS_DEMO_MODE ? MOCK_SAVED : []);
  const [showResultInput, setShowResultInput] = useState<string | null>(null);
  const [resultScore, setResultScore] = useState('');

  const updateStatus = (savedId: string, status: SavedStrategyStatus) => {
    setSaved((prev) =>
      prev.map((s) =>
        s.id === savedId
          ? {
              ...s,
              status,
              started_at: status === 'in_progress' && !s.started_at ? new Date().toISOString() : s.started_at,
              completed_at: status === 'completed' ? new Date().toISOString() : s.completed_at,
            }
          : s
      )
    );
  };

  const reportResult = (savedId: string) => {
    const score = parseInt(resultScore, 10);
    if (isNaN(score) || score < 0 || score > 850) return;
    setSaved((prev) =>
      prev.map((s) => s.id === savedId ? { ...s, score_after: score } : s)
    );
    setShowResultInput(null);
    setResultScore('');
  };

  const notStarted  = saved.filter((s) => s.status === 'not_started');
  const inProgress  = saved.filter((s) => s.status === 'in_progress');
  const completed   = saved.filter((s) => s.status === 'completed');

  if (saved.length === 0) {
    return (
      <Card className={cn('p-10 text-center', className)}>
        <BookmarkCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Your Action Plan is Empty</p>
        <p className="text-xs text-slate-400 mt-1">
          Browse the Trending feed and save strategies to build your personal action plan.
        </p>
      </Card>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Not Started', count: notStarted.length,  color: 'text-slate-600',   bg: 'bg-slate-50 dark:bg-slate-800/50' },
          { label: 'In Progress', count: inProgress.length,  color: 'text-blue-600',    bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Completed',   count: completed.length,   color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
        ].map((stat) => (
          <Card key={stat.label} className={cn('p-3 text-center', stat.bg)}>
            <p className={cn('text-xl font-black', stat.color)}>{stat.count}</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* In Progress */}
      {inProgress.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-blue-700 dark:text-blue-400 mb-3 flex items-center gap-2">
            <PlayCircle className="w-4 h-4" />
            In Progress
          </h3>
          <div className="space-y-3">
            {inProgress.map((item) => (
              <SavedStrategyRow
                key={item.id}
                item={item}
                onUpdateStatus={updateStatus}
                showResultInput={showResultInput}
                resultScore={resultScore}
                setShowResultInput={setShowResultInput}
                setResultScore={setResultScore}
                onReportResult={reportResult}
                onRemove={onRemove}
              />
            ))}
          </div>
        </section>
      )}

      {/* Not Started */}
      {notStarted.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-400 mb-3 flex items-center gap-2">
            <Target className="w-4 h-4" />
            Queued
          </h3>
          <div className="space-y-3">
            {notStarted.map((item) => (
              <SavedStrategyRow
                key={item.id}
                item={item}
                onUpdateStatus={updateStatus}
                showResultInput={showResultInput}
                resultScore={resultScore}
                setShowResultInput={setShowResultInput}
                setResultScore={setResultScore}
                onReportResult={reportResult}
                onRemove={onRemove}
              />
            ))}
          </div>
        </section>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Completed
          </h3>
          <div className="space-y-3">
            {completed.map((item) => (
              <SavedStrategyRow
                key={item.id}
                item={item}
                onUpdateStatus={updateStatus}
                showResultInput={showResultInput}
                resultScore={resultScore}
                setShowResultInput={setShowResultInput}
                setResultScore={setResultScore}
                onReportResult={reportResult}
                onRemove={onRemove}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ─── Saved Strategy Row ─────────────────────────────────────────────────────

interface SavedStrategyRowProps {
  key?: React.Key | null;
  item: SavedStrategy;
  onUpdateStatus: (id: string, status: SavedStrategyStatus) => void;
  showResultInput: string | null;
  resultScore: string;
  setShowResultInput: (id: string | null) => void;
  setResultScore: (v: string) => void;
  onReportResult: (id: string) => void;
  onRemove?: (id: string) => void;
}

function SavedStrategyRow({
  item, onUpdateStatus,
  showResultInput, resultScore, setShowResultInput, setResultScore, onReportResult,
  onRemove,
}: SavedStrategyRowProps) {
  const s = item.strategy;
  if (!s) return null;

  const statusMeta = STATUS_META[item.status];
  const scoreGain  = item.score_before !== null && item.score_after !== null
    ? item.score_after - item.score_before : null;

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <statusMeta.icon className={cn('w-4 h-4 mt-0.5 flex-shrink-0', statusMeta.color)} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">{s.title}</p>
          <p className="text-[10px] text-slate-400 mt-0.5 capitalize">{s.category} · {s.tier} tier · {s.difficulty}</p>

          {/* Score result */}
          {scoreGain !== null && (
            <div className="flex items-center gap-1 mt-1.5 text-xs text-emerald-600 font-semibold">
              <TrendingUp className="w-3 h-3" />
              +{scoreGain} Wealth Score points achieved
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {item.status === 'not_started' && (
              <button
                onClick={() => onUpdateStatus(item.id, 'in_progress')}
                className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <ArrowRight className="w-3 h-3" />
                Start
              </button>
            )}
            {item.status === 'in_progress' && (
              <>
                <button
                  onClick={() => onUpdateStatus(item.id, 'completed')}
                  className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  Mark Complete
                </button>
                {showResultInput !== item.id && (
                  <button
                    onClick={() => setShowResultInput(item.id)}
                    className="text-[10px] font-medium px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Track Score
                  </button>
                )}
              </>
            )}
            {item.status === 'completed' && !scoreGain && !showResultInput && (
              <button
                onClick={() => setShowResultInput(item.id)}
                className="text-[10px] font-medium px-2.5 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
              >
                Report Results
              </button>
            )}
            <button
              onClick={() => onRemove?.(item.id)}
              className="ml-auto p-1 rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              aria-label="Remove from action plan"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

          {/* Score input */}
          {showResultInput === item.id && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-2 flex items-center gap-2"
            >
              <input
                type="number"
                value={resultScore}
                onChange={(e) => setResultScore(e.target.value)}
                placeholder="Your score after"
                min={0}
                max={850}
                className="w-32 px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
              <button
                onClick={() => onReportResult(item.id)}
                className="text-[10px] font-bold px-2.5 py-1 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600"
              >
                Save
              </button>
              <button onClick={() => setShowResultInput(null)} className="text-[10px] text-slate-400 hover:text-slate-600">
                Cancel
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </Card>
  );
}
