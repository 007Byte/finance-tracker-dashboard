/**
 * src/components/crypto/CryptoTaxReport.tsx
 * Tax year summary: realized gains, CSV export for Form 8949, CPA summary.
 */

import React, { useMemo, useState } from 'react';
import { Download, FileText, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { MOCK_COST_BASIS } from '../../data/mockData.js';

const TAX_YEAR = new Date().getFullYear() - 1; // prior year for filing

function exportCSV(rows: ReturnType<typeof buildRows>, year: number) {
  const headers = ['Description', 'Date Acquired', 'Date Sold', 'Proceeds', 'Cost Basis', 'Gain/Loss', 'Term'];
  const lines   = [headers.join(',')];
  for (const r of rows) {
    lines.push([
      r.description, r.dateAcquired, r.dateSold,
      r.proceeds.toFixed(2), r.costBasis.toFixed(2), r.gainLoss.toFixed(2), r.term,
    ].join(','));
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `crypto_form8949_${year}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function buildRows(year: number) {
  return MOCK_COST_BASIS
    .filter((e) => e.sold && e.sold_date?.startsWith(String(year)))
    .map((e) => ({
      description:  `${e.quantity} ${e.coin}`,
      dateAcquired: e.acquired_date,
      dateSold:     e.sold_date ?? '',
      proceeds:     (e.sold_price_usd ?? 0) * e.quantity,
      costBasis:    e.total_cost_usd,
      gainLoss:     e.realized_gain_usd ?? 0,
      term:         e.holding_period === 'long' ? 'Long-term' : 'Short-term',
      coin:         e.coin,
    }));
}

export function CryptoTaxReport({ className }: { className?: string }) {
  const [year, setYear] = useState(TAX_YEAR);
  const rows            = useMemo(() => buildRows(year), [year]);

  const shortTermGain = rows.filter((r) => r.term === 'Short-term').reduce((s, r) => s + r.gainLoss, 0);
  const longTermGain  = rows.filter((r) => r.term === 'Long-term' ).reduce((s, r) => s + r.gainLoss, 0);
  const totalGain     = shortTermGain + longTermGain;
  const totalLoss     = rows.filter((r) => r.gainLoss < 0).reduce((s, r) => s + r.gainLoss, 0);

  const years = [TAX_YEAR, TAX_YEAR - 1, TAX_YEAR - 2];

  return (
    <Card className={cn('p-0 overflow-hidden', className)}>
      {/* Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Crypto Tax Report</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Form 8949 — Capital Gains & Losses</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500"
            >
              {years.map((y) => <option key={y} value={y}>{y} Tax Year</option>)}
            </select>
            <button
              onClick={() => exportCSV(rows, year)}
              disabled={rows.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white rounded-xl text-xs font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Short-Term Gains', value: shortTermGain, note: 'Ordinary income rate', warn: shortTermGain > 0 },
            { label: 'Long-Term Gains',  value: longTermGain,  note: '0% / 15% / 20% rate', warn: false },
            { label: 'Total Losses',     value: totalLoss,     note: 'Up to $3k deductible', warn: false },
            { label: 'Net Gain / Loss',  value: totalGain,     note: 'Report on Schedule D', warn: false },
          ].map(({ label, value, note, warn }) => (
            <div key={label} className={cn('rounded-xl p-3', warn ? 'bg-amber-50 dark:bg-amber-900/20' : 'bg-slate-50 dark:bg-slate-800/50')}>
              <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
              <p className={cn('text-lg font-bold mt-0.5',
                value > 0 ? 'text-emerald-600 dark:text-emerald-400' :
                value < 0 ? 'text-red-600 dark:text-red-400' :
                'text-slate-900 dark:text-white'
              )}>
                {value >= 0 ? '+' : ''}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{note}</p>
            </div>
          ))}
        </div>

        {shortTermGain > 0 && (
          <div className="flex items-start gap-2 mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-300">
              You have ${shortTermGain.toLocaleString()} in short-term capital gains taxed as ordinary income. Consider holding positions longer to qualify for lower long-term rates.
            </p>
          </div>
        )}

        {rows.length > 0 && (
          <div className="flex items-center gap-2 mt-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              CSV export is pre-formatted for Form 8949 (IRS Capital Gains Report). Share with your CPA or import into tax software.
            </p>
          </div>
        )}
      </div>

      {/* Transactions table */}
      {rows.length === 0 ? (
        <div className="p-10 text-center">
          <FileText className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No taxable events in {year}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Add sold positions in the Cost Basis Tracker to generate a report.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4 text-left font-medium">Description</th>
                <th className="py-2.5 px-4 text-left font-medium">Acquired</th>
                <th className="py-2.5 px-4 text-left font-medium">Sold</th>
                <th className="py-2.5 px-4 text-right font-medium">Proceeds</th>
                <th className="py-2.5 px-4 text-right font-medium">Cost Basis</th>
                <th className="py-2.5 px-4 text-right font-medium">Gain / Loss</th>
                <th className="py-2.5 px-4 text-left font-medium">Term</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">{r.description}</td>
                  <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">{r.dateAcquired}</td>
                  <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">{r.dateSold}</td>
                  <td className="py-2.5 px-4 text-right text-slate-700 dark:text-slate-300">${r.proceeds.toFixed(2)}</td>
                  <td className="py-2.5 px-4 text-right text-slate-700 dark:text-slate-300">${r.costBasis.toFixed(2)}</td>
                  <td className="py-2.5 px-4 text-right">
                    <span className={cn('font-semibold', r.gainLoss >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400')}>
                      {r.gainLoss >= 0 ? '+' : ''}${r.gainLoss.toFixed(2)}
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={cn('px-1.5 py-0.5 rounded text-xs font-medium',
                      r.term === 'Long-term'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                    )}>
                      {r.term}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* Legal disclaimer — always visible */}
      <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30">
        <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed">
          <strong className="text-slate-500 dark:text-slate-400">Informational purposes only.</strong> This report is generated from the data you have entered and may not reflect your complete tax picture. Cryptocurrency tax law is complex and evolving. Consult a qualified tax professional or CPA before filing. WealthUp is not a tax advisor and this output does not constitute tax advice.
        </p>
      </div>
    </Card>
  );
}
