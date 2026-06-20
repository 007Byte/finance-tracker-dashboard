/**
 * src/components/tax/BeneficiaryAudit.tsx
 * Checklist of accounts requiring beneficiary designations.
 * Alerts for missing or stale (>2 years) designations.
 */

import React, { useState } from 'react';
import { CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { MOCK_BENEFICIARIES } from '../../data/mockData.js';
import type { BeneficiaryItem } from '../../types/index.js';

const ACCOUNT_LABELS: Record<string, { label: string; icon: string; description: string }> = {
  '401k':          { label: '401(k) / 403(b)',         icon: '🏛️', description: 'Employer retirement plan' },
  'roth_ira':      { label: 'Roth IRA',                icon: '🌱', description: 'Individual retirement account' },
  'traditional_ira':{ label: 'Traditional IRA',        icon: '📊', description: 'Individual retirement account' },
  'hsa':           { label: 'HSA',                     icon: '💊', description: 'Health savings account' },
  '529':           { label: '529 Plan',                icon: '🎓', description: 'Education savings plan' },
  'life_insurance':{ label: 'Life Insurance',          icon: '🛡️', description: 'Term or whole life policy' },
  'bank_pod':      { label: 'Bank Account (POD)',      icon: '🏦', description: 'Payable-on-death designation' },
  'brokerage_tod': { label: 'Brokerage (TOD)',         icon: '📈', description: 'Transfer-on-death designation' },
  'annuity':       { label: 'Annuity',                 icon: '📋', description: 'Insurance annuity contract' },
};

function daysSince(dateStr: string): number {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
}

function getItemStatus(item: BeneficiaryItem): { type: 'ok' | 'stale' | 'missing'; label: string; color: string } {
  if (!item.is_designated) {
    return { type: 'missing', label: 'Not Designated', color: 'text-red-600 dark:text-red-400' };
  }
  if (!item.last_reviewed) {
    return { type: 'stale', label: 'Review Needed', color: 'text-amber-600 dark:text-amber-400' };
  }
  const days = daysSince(item.last_reviewed);
  if (days > 730) { // 2 years
    return { type: 'stale', label: `${Math.floor(days / 365)} yrs old`, color: 'text-amber-600 dark:text-amber-400' };
  }
  return { type: 'ok', label: 'Up to Date', color: 'text-emerald-600 dark:text-emerald-400' };
}

export function BeneficiaryAudit({ className }: { className?: string }) {
  const [items, setItems] = useState<BeneficiaryItem[]>(MOCK_BENEFICIARIES);

  const toggleDesignated = (id: string) => {
    setItems((prev) => prev.map((item) =>
      item.id === id
        ? { ...item, is_designated: !item.is_designated, last_reviewed: !item.is_designated ? new Date().toISOString().slice(0, 10) : null }
        : item
    ));
  };

  const markReviewed = (id: string) => {
    setItems((prev) => prev.map((item) =>
      item.id === id ? { ...item, last_reviewed: new Date().toISOString().slice(0, 10) } : item
    ));
  };

  const missingCount = items.filter((i) => !i.is_designated).length;
  const staleCount   = items.filter((i) => i.is_designated && getItemStatus(i).type === 'stale').length;
  const okCount      = items.filter((i) => getItemStatus(i).type === 'ok').length;

  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Beneficiary Audit</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Keep designations current — they override your will</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 text-emerald-600"><CheckCircle2 className="w-3.5 h-3.5" />{okCount}</span>
          <span className="flex items-center gap-1 text-amber-600"><Clock className="w-3.5 h-3.5" />{staleCount}</span>
          <span className="flex items-center gap-1 text-red-600"><XCircle className="w-3.5 h-3.5" />{missingCount}</span>
        </div>
      </div>

      {(missingCount > 0 || staleCount > 0) && (
        <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl mb-4">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 dark:text-amber-300">
            {missingCount > 0 && `${missingCount} account${missingCount > 1 ? 's' : ''} missing a beneficiary designation. `}
            {staleCount > 0 && `${staleCount} designation${staleCount > 1 ? 's' : ''} haven't been reviewed in 2+ years.`}
          </p>
        </div>
      )}

      <div className="space-y-2">
        {items.map((item) => {
          const meta   = ACCOUNT_LABELS[item.account_type] ?? { label: item.account_type, icon: '📋', description: '' };
          const status = getItemStatus(item);

          return (
            <div key={item.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <span className="text-xl flex-shrink-0" role="img" aria-label={meta.label}>{meta.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{meta.label}</p>
                  <span className={cn('text-xs font-medium flex-shrink-0', status.color)}>{status.label}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.institution}</p>
                {item.notes && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 italic truncate">{item.notes}</p>}
                <div className="flex items-center gap-2 mt-1.5">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.is_designated}
                      onChange={() => toggleDesignated(item.id)}
                      className="w-3.5 h-3.5 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-xs text-slate-600 dark:text-slate-300">Designated</span>
                  </label>
                  {item.is_designated && status.type !== 'ok' && (
                    <button
                      onClick={() => markReviewed(item.id)}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Mark reviewed today
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {missingCount === 0 && staleCount === 0 && (
        <div className="flex items-center gap-2 mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">All beneficiary designations are current!</p>
        </div>
      )}
    </Card>
  );
}
