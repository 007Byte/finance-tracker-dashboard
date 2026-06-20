/**
 * src/components/investments/Disclaimer.tsx
 * Required legal disclaimer for all investment content.
 *
 * Per Phase 6 spec: always visible, min 12px font, linked to CFP referral CTA.
 */

import { AlertCircle, ExternalLink } from 'lucide-react';
import { cn } from '../ui/Card.js';

interface DisclaimerProps {
  className?: string;
  /** compact = single-line inline variant for use inside cards */
  compact?: boolean;
}

const DISCLAIMER_TEXT =
  'WealthUp provides financial education and general information, not personalized investment advice. ' +
  'Past performance is not indicative of future results. All investments carry risk, including loss of principal. ' +
  'Consult a licensed financial advisor before making investment decisions.';

const CFP_URL = 'https://www.cfp.net/find-a-cfp-professional';

export function Disclaimer({ className, compact = false }: DisclaimerProps) {
  if (compact) {
    return (
      <p className={cn('text-xs text-slate-400 dark:text-slate-500 leading-relaxed', className)}>
        <AlertCircle className="inline w-3 h-3 mr-1 text-amber-500" />
        {DISCLAIMER_TEXT}{' '}
        <a
          href={CFP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 hover:text-blue-300 underline underline-offset-2 inline-flex items-center gap-0.5"
        >
          Find a CFP
          <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </p>
    );
  }

  return (
    <div
      className={cn(
        'flex items-start gap-2 p-3 rounded-lg',
        'bg-amber-50 dark:bg-amber-950/30',
        'border border-amber-200 dark:border-amber-800/40',
        className,
      )}
    >
      <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
          {DISCLAIMER_TEXT}
        </p>
        <a
          href={CFP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 mt-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline underline-offset-2"
        >
          Find a CFP Professional →
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
