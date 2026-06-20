/**
 * src/components/tax/TaxVehicleDashboard.tsx
 * Displays all tax-advantaged accounts with contribution progress,
 * remaining room, and quick Max Out action.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Zap, ChevronDown, ChevronUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { useTaxVehicles } from '../../hooks/useTaxVehicles.js';
import { TAX_VEHICLE_META, type TaxVehicleKey } from '../../config/taxLimits.js';
import type { TaxVehicle } from '../../types/index.js';
import { AddTaxVehicleModal } from './AddTaxVehicleModal.js';

interface TaxVehicleDashboardProps {
  profileId?: string;
  className?: string;
}

function getStatus(ytd: number, limit: number | null): 'maxed' | 'on_track' | 'behind' | 'no_limit' {
  if (!limit) return 'no_limit';
  if (ytd >= limit) return 'maxed';
  const pct = ytd / limit;
  const monthOfYear = new Date().getMonth(); // 0–11
  const expectedPct = (monthOfYear + 1) / 12;
  return pct >= expectedPct * 0.85 ? 'on_track' : 'behind';
}

const STATUS_STYLES = {
  maxed:    { bar: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300', label: 'Maxed Out ✓' },
  on_track: { bar: 'bg-blue-500',    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',             label: 'On Track'   },
  behind:   { bar: 'bg-amber-500',   badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',         label: 'Behind'     },
  no_limit: { bar: 'bg-purple-500',  badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',     label: 'No Limit'   },
};

function VehicleCard({ vehicle, onMaxOut }: { key?: React.Key | null; vehicle: TaxVehicle; onMaxOut: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const meta   = TAX_VEHICLE_META[vehicle.type as TaxVehicleKey] ?? TAX_VEHICLE_META.other;
  const limit  = vehicle.annual_contribution_limit || meta.limit;
  const status = getStatus(vehicle.ytd_contribution, limit);
  const styles = STATUS_STYLES[status];
  const pct    = limit ? Math.min(100, (vehicle.ytd_contribution / limit) * 100) : 0;
  const remaining = limit ? Math.max(0, limit - vehicle.ytd_contribution) : null;

  return (
    <Card className="p-0 overflow-hidden hover:shadow-md transition-shadow">
      <div
        className="p-4 cursor-pointer select-none"
        onClick={() => setExpanded((v) => !v)}
        role="button"
        aria-expanded={expanded}
      >
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl flex-shrink-0" role="img" aria-label={meta.label}>{meta.icon}</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-slate-900 dark:text-white text-sm">{meta.label}</span>
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', meta.color)}>{meta.label}</span>
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', styles.badge)}>{styles.label}</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{vehicle.institution}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {status !== 'maxed' && status !== 'no_limit' && (
              <button
                onClick={(e) => { e.stopPropagation(); onMaxOut(vehicle.id); }}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                aria-label={`Max out ${meta.label}`}
              >
                <Zap className="w-3 h-3" /> Max Out
              </button>
            )}
            {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </div>
        </div>

        {/* Progress bar */}
        {limit && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>${vehicle.ytd_contribution.toLocaleString()} contributed</span>
              <span>{pct.toFixed(0)}% of ${limit.toLocaleString()}</span>
            </div>
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                className={cn('h-full rounded-full', styles.bar)}
                initial={{ width: '0%' }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
            {remaining !== null && remaining > 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">${remaining.toLocaleString()}</span> remaining room this year
              </p>
            )}
          </div>
        )}
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-0 border-t border-slate-100 dark:border-slate-800">
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Balance</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">${vehicle.balance.toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">YTD Contribution</p>
                  <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">${vehicle.ytd_contribution.toLocaleString()}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">{meta.description}</p>
              {meta.limitNote && (
                <div className="flex items-start gap-2 mt-2 p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 dark:text-amber-300">{meta.limitNote}</p>
                </div>
              )}
              {meta.catchUpAge && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Age {meta.catchUpAge}+ catch-up: +${meta.catchUpExtra?.toLocaleString()}/year
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

export function TaxVehicleDashboard({ profileId, className }: TaxVehicleDashboardProps) {
  const { vehicles, isLoading, maxOut } = useTaxVehicles(profileId);
  const [showModal, setShowModal]       = useState(false);

  const totalContributed = vehicles.reduce((s, v) => s + v.ytd_contribution, 0);
  const totalLimit       = vehicles.reduce((s, v) => s + (v.annual_contribution_limit || 0), 0);
  const maxedCount       = vehicles.filter((v) => v.ytd_contribution >= v.annual_contribution_limit && v.annual_contribution_limit > 0).length;

  if (isLoading) {
    return (
      <Card className={cn('p-6', className)}>
        <div className="space-y-3">
          {[1,2,3].map((i) => <div key={i} className="h-20 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse" />)}
        </div>
      </Card>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Summary header */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Tax Vehicles</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{new Date().getFullYear()} contribution progress</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Vehicle
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Contributed</p>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">${totalContributed.toLocaleString()}</p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Limit</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">${totalLimit.toLocaleString()}</p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">Maxed Out</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{maxedCount} / {vehicles.length}</p>
          </div>
        </div>

        {maxedCount === vehicles.filter(v => v.annual_contribution_limit > 0).length && vehicles.length > 0 && (
          <div className="flex items-center gap-2 mt-3 p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">All vehicles maxed! Maximum tax efficiency achieved.</p>
          </div>
        )}
      </Card>

      {/* Vehicle cards */}
      {vehicles.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-3xl mb-3">🏦</p>
          <p className="font-semibold text-slate-900 dark:text-white">No tax vehicles yet</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Add your 401(k), IRA, or HSA to track contribution progress.</p>
          <button onClick={() => setShowModal(true)} className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors">
            Add Your First Vehicle
          </button>
        </Card>
      ) : (
        <div className="space-y-3">
          {vehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} onMaxOut={maxOut} />
          ))}
        </div>
      )}

      {showModal && (
        <AddTaxVehicleModal
          profileId={profileId}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
