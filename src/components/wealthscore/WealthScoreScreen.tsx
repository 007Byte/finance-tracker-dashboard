/**
 * src/components/wealthscore/WealthScoreScreen.tsx
 * Main Wealth Score page — assembles all Phase 2 components.
 * Default landing screen after login.
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw } from 'lucide-react';

import { ScoreCard }      from './ScoreCard.js';
import { ScoreBreakdown } from './ScoreBreakdown.js';
import { IncomePillars }  from './IncomePillars.js';
import { AddPillarModal } from './AddPillarModal.js';
import { ScoreHistory }   from './ScoreHistory.js';
import { FamilyScore }    from './FamilyScore.js';
import { RiskPanel }      from './RiskPanel.js';

import { usePillars }      from '../../hooks/usePillars.js';
import { useWealthScore }  from '../../hooks/useWealthScore.js';
import { useFamilyScores } from '../../hooks/useFamilyScores.js';
import { useScoreHistory } from '../../hooks/useScoreHistory.js';
import { useHousehold }    from '../../hooks/useHousehold.js';
import { useProfile }      from '../../context/ProfileContext.js';

import {
  MOCK_ACCOUNTS,
  MOCK_PILLARS,
  MOCK_TAX_VEHICLES,
  MOCK_PROFILE_FINANCIALS,
} from '../../data/mockData.js';
import { IS_DEMO_MODE } from '../../auth/AuthContext.js';

export function WealthScoreScreen() {
  const { activeProfile, profiles, permissions } = useProfile();
  const { household } = useHousehold();
  const [pillarsKey, setPillarsKey] = useState(0); // force ScoreCard re-animation on pillar change

  // Data hooks — filter by active profile so score reflects the individual, not the household
  const { pillars, addPillar, deletePillar } = usePillars(activeProfile?.id);
  const profileAccounts = useMemo(
    () => IS_DEMO_MODE
      ? MOCK_ACCOUNTS.filter((a) => !activeProfile?.id || a.profile_id === activeProfile.id)
      : [],
    [activeProfile?.id],
  );
  const profileTaxVehicles = useMemo(
    () => IS_DEMO_MODE
      ? MOCK_TAX_VEHICLES.filter((tv) => !activeProfile?.id || tv.profile_id === activeProfile.id)
      : [],
    [activeProfile?.id],
  );
  // Per-profile monthly expenses & investments (defaults to Walker's values)
  const profileFinancials = useMemo(
    () => MOCK_PROFILE_FINANCIALS[activeProfile?.id ?? 'demo-profile-admin']
       ?? { monthlyExpenses: 0, monthlyInvestments: 0 },
    [activeProfile?.id],
  );
  const { score }   = useWealthScore({
    pillars,
    accounts:           profileAccounts,
    taxVehicles:        profileTaxVehicles,
    monthlyExpenses:    profileFinancials.monthlyExpenses,
    monthlyInvestments: profileFinancials.monthlyInvestments,
  });
  const { history } = useScoreHistory(activeProfile?.id);

  // Live scores for every family member — used by FamilyScore panel.
  // Computed from the same engine as the individual score so the panel
  // always stays in sync with the per-profile Wealth Score screens.
  const familyLiveScores = useFamilyScores({
    profiles,
    allPillars:        IS_DEMO_MODE ? MOCK_PILLARS : [],
    allAccounts:       IS_DEMO_MODE ? MOCK_ACCOUNTS : [],
    allTaxVehicles:    IS_DEMO_MODE ? MOCK_TAX_VEHICLES : [],
    profileFinancials: MOCK_PROFILE_FINANCIALS,
  });

  // Add pillar modal
  const [showAddPillar, setShowAddPillar] = useState(false);

  const handleAddPillar = async (data: Parameters<typeof addPillar>[0]) => {
    await addPillar(data);
    setPillarsKey((k) => k + 1); // re-trigger score animation
  };

  const handleDeletePillar = async (id: string) => {
    await deletePillar(id);
    setPillarsKey((k) => k + 1);
  };

  // Previous score for trend indicator (last history point before current)
  const previousScore = history.length >= 2 ? history[history.length - 2].score : undefined;

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">

      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Wealth Score</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {activeProfile?.display_name ?? 'Your'} financial health at a glance
          </p>
        </div>
        <button
          onClick={() => setPillarsKey((k) => k + 1)}
          className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
          aria-label="Refresh score"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Recalculate
        </button>
      </motion.div>

      {/* ── Row 1: Score Card + Score Breakdown ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Score dial card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-slate-950 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center"
        >
          <AnimatePresence mode="wait">
            <ScoreCard
              key={`score-${pillarsKey}`}
              result={score}
              previousScore={previousScore}
            />
          </AnimatePresence>

          {/* Top tip below dial */}
          <div className="mt-4 w-full max-w-xs text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              <span className="text-emerald-500 font-semibold">💡 </span>
              {score.topTip}
            </p>
          </div>
        </motion.div>

        {/* Score breakdown */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <ScoreBreakdown result={score} className="h-full" />
        </motion.div>
      </div>

      {/* ── Row 2: Income Pillars + Score History ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <IncomePillars
            pillars={pillars}
            monthlyExpenses={profileFinancials.monthlyExpenses}
            onAddPillar={() => setShowAddPillar(true)}
            onDeletePillar={handleDeletePillar}
          />
        </motion.div>

        <motion.div
          className="h-full"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <ScoreHistory history={history} currentScore={score.total} />
        </motion.div>
      </div>

      {/* ── Row 3: Risk Assessment — full width ───────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <RiskPanel riskAxes={score.riskAxes} riskRating={score.riskRating} />
      </motion.div>

      {/* ── Row 4: Family Wealth Score (Admin only) — full width ──────────── */}
      {permissions.isAdmin && household && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <FamilyScore
            profiles={profiles}
            householdName={household.name}
            liveScores={familyLiveScores}
          />
        </motion.div>
      )}

      {/* Add Pillar Modal */}
      <AddPillarModal
        isOpen={showAddPillar}
        onClose={() => setShowAddPillar(false)}
        onAdd={handleAddPillar}
      />
    </div>
  );
}
