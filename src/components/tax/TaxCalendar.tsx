/**
 * src/components/tax/TaxCalendar.tsx
 * Key tax dates in a timeline format with countdown and action buttons.
 */

import React from 'react';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';

interface TaxEvent {
  id: string;
  date: string;       // MM-DD format (year-agnostic)
  title: string;
  description: string;
  category: 'deadline' | 'estimated' | 'contribution' | 'action';
  actionLabel?: string;
}

const TAX_EVENTS: TaxEvent[] = [
  { id: 'q4-est',     date: '01-15', title: 'Q4 Estimated Tax Due',         description: 'Pay Q4 estimated taxes to avoid underpayment penalty.',    category: 'estimated',    actionLabel: 'Calculate Amount' },
  { id: 'w2-1099',    date: '01-31', title: 'W-2s & 1099s Must Be Sent',   description: 'Employers must deliver W-2 forms; payers must send 1099s.', category: 'deadline'  },
  { id: 'tax-day',    date: '04-15', title: 'Tax Day — Returns Due',        description: 'Personal tax return (Form 1040) deadline. Also Q1 estimated taxes due.', category: 'deadline', actionLabel: 'File Extension' },
  { id: 'q1-est',     date: '04-15', title: 'Q1 Estimated Tax Due',         description: 'Pay Q1 estimated taxes for current year.',                  category: 'estimated',    actionLabel: 'Calculate Amount' },
  { id: 'q2-est',     date: '06-15', title: 'Q2 Estimated Tax Due',         description: 'Pay Q2 estimated taxes.',                                   category: 'estimated',    actionLabel: 'Calculate Amount' },
  { id: 'q3-est',     date: '09-15', title: 'Q3 Estimated Tax Due',         description: 'Pay Q3 estimated taxes.',                                   category: 'estimated',    actionLabel: 'Calculate Amount' },
  { id: 'ext-return', date: '10-15', title: 'Extended Return Deadline',     description: 'Last day to file if you requested an extension.',           category: 'deadline'  },
  { id: 'yr-end',     date: '12-31', title: 'Year-End Tax Actions',         description: 'Last day for contributions, tax-loss harvesting, and Roth conversions.', category: 'action', actionLabel: 'View Checklist' },
];

const CATEGORY_STYLES = {
  deadline:     { color: 'bg-red-500',    badge: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',       label: 'Deadline'     },
  estimated:    { color: 'bg-amber-500',  badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300', label: 'Estimated Tax' },
  contribution: { color: 'bg-blue-500',   badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',   label: 'Contribution'  },
  action:       { color: 'bg-purple-500', badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300', label: 'Action Item' },
};

function getDaysUntil(monthDay: string): number {
  const now   = new Date();
  const year  = now.getFullYear();
  const [m, d] = monthDay.split('-').map(Number);
  let target   = new Date(year, m - 1, d);
  if (target < now) target = new Date(year + 1, m - 1, d);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(monthDay: string): string {
  const [m, d] = monthDay.split('-').map(Number);
  return new Date(2025, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

export function TaxCalendar({ className }: { className?: string }) {
  const eventsWithDays = TAX_EVENTS.map((e) => ({ ...e, daysUntil: getDaysUntil(e.date) }))
    .sort((a, b) => a.daysUntil - b.daysUntil);

  const next3 = eventsWithDays.slice(0, 3);

  return (
    <Card className={cn('p-0 overflow-hidden', className)}>
      <div className="p-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-amber-600" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Tax Calendar</h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Key dates ordered by urgency</p>
      </div>

      {/* Upcoming section */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">Coming Up Next</p>
        <div className="space-y-3">
          {next3.map((event) => {
            const style = CATEGORY_STYLES[event.category];
            const urgent = event.daysUntil <= 14;
            return (
              <div key={event.id} className={cn('flex items-start gap-3 p-3 rounded-xl border', urgent ? 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20' : 'border-slate-100 dark:border-slate-800')}>
                <div className="flex-shrink-0 mt-0.5">
                  {urgent
                    ? <Clock className="w-4 h-4 text-amber-600" />
                    : <Calendar className="w-4 h-4 text-slate-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{event.title}</p>
                    <span className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium', style.badge)}>{style.label}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {formatDate(event.date)} — <span className={cn('font-semibold', urgent ? 'text-amber-600 dark:text-amber-400' : 'text-slate-600 dark:text-slate-300')}>{event.daysUntil} days away</span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{event.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full timeline */}
      <div className="p-5">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">Full Year Timeline</p>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-3.5 top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-700" />
          <div className="space-y-4">
            {eventsWithDays.map((event) => {
              const style   = CATEGORY_STYLES[event.category];
              const isPast  = event.daysUntil > 300; // wrapped to next year means it was recent
              return (
                <div key={event.id} className="flex items-start gap-4 pl-1">
                  <div className={cn('w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center z-10', style.color)}>
                    {isPast ? <CheckCircle2 className="w-3.5 h-3.5 text-white" /> : <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                  <div className="flex-1 min-w-0 pb-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{event.title}</p>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(event.date)}</span>
                    </div>
                    {event.actionLabel && !isPast && (
                      <button className="mt-1 text-xs text-blue-600 dark:text-blue-400 hover:underline">{event.actionLabel} →</button>
                    )}
                  </div>
                  <span className={cn('text-xs font-semibold flex-shrink-0', event.daysUntil <= 30 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400')}>
                    {event.daysUntil <= 365 ? `${event.daysUntil}d` : '✓'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
