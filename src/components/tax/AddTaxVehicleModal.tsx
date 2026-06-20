/**
 * src/components/tax/AddTaxVehicleModal.tsx
 * Modal for adding a new tax-advantaged vehicle.
 */

import React, { useState } from 'react';
import { Modal, Button } from '../ui/index.js';
import { useTaxVehicles } from '../../hooks/useTaxVehicles.js';
import { TAX_VEHICLE_META, type TaxVehicleKey } from '../../config/taxLimits.js';

const VEHICLE_TYPES: TaxVehicleKey[] = [
  '401k','roth_ira','traditional_ira','hsa_individual','hsa_family',
  '529','solo_401k','sep_ira','ugma_utma','other',
];

interface AddTaxVehicleModalProps {
  profileId?: string;
  onClose: () => void;
}

export function AddTaxVehicleModal({ profileId, onClose }: AddTaxVehicleModalProps) {
  const { addVehicle } = useTaxVehicles(profileId);

  const [type,        setType]        = useState<TaxVehicleKey>('401k');
  const [institution, setInstitution] = useState('');
  const [ytd,         setYtd]         = useState('');
  const [balance,     setBalance]     = useState('');
  const [customLimit, setCustomLimit] = useState('');
  const [saving,      setSaving]      = useState(false);

  const meta       = TAX_VEHICLE_META[type];
  const hasVarLimit = meta.limit === null;
  const currentYear = new Date().getFullYear();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const limit = (meta.limit ?? Number(customLimit)) || 0;
    await addVehicle({
      type: type as import('../../types/index.js').TaxVehicleType,
      institution: institution.trim() || 'Manual',
      annual_contribution_limit: limit,
      ytd_contribution: Number(ytd) || 0,
      balance: Number(balance) || 0,
      year: currentYear,
    });
    setSaving(false);
    onClose();
  };

  return (
    <Modal open={true} onClose={onClose} title="Add Tax Vehicle" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
          {/* Vehicle type grid */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Vehicle Type</label>
            <div className="grid grid-cols-2 gap-2">
              {VEHICLE_TYPES.map((t) => {
                const m = TAX_VEHICLE_META[t];
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-left transition-all ${
                      type === t
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <span className="text-lg">{m.icon}</span>
                    <span className="text-xs font-medium text-slate-900 dark:text-white">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 leading-relaxed">
            {meta.description}
          </p>

          {/* Institution */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Institution</label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g. Fidelity, Vanguard, HealthEquity"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Variable limit input */}
          {hasVarLimit && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Annual Contribution Limit ($)</label>
              {meta.limitNote && <p className="text-xs text-amber-600 dark:text-amber-400 mb-1">{meta.limitNote}</p>}
              <input
                type="number"
                value={customLimit}
                onChange={(e) => setCustomLimit(e.target.value)}
                placeholder="Enter your limit (or 0 for unlimited)"
                min="0"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          {!hasVarLimit && (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3">
              <p className="text-xs text-blue-700 dark:text-blue-300">
                <span className="font-semibold">2025 limit: </span>${meta.limit?.toLocaleString()}
                {meta.catchUpAge && ` (+$${meta.catchUpExtra?.toLocaleString()} catch-up at age ${meta.catchUpAge}+)`}
              </p>
            </div>
          )}

          {/* YTD + Balance */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">YTD Contributions ($)</label>
              <input
                type="number"
                value={ytd}
                onChange={(e) => setYtd(e.target.value)}
                placeholder="0"
                min="0"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Balance ($)</label>
              <input
                type="number"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                placeholder="0"
                min="0"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" onClick={onClose} variant="secondary" fullWidth>
            Cancel
          </Button>
          <Button type="submit" disabled={saving} loading={saving} variant="primary" fullWidth>
            {saving ? 'Adding…' : 'Add Vehicle'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
