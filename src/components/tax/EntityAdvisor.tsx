/**
 * src/components/tax/EntityAdvisor.tsx
 * 5-step guided questionnaire → entity structure recommendation.
 * Includes estimated annual tax savings and next steps.
 * Always recommends consulting a CPA for final decisions.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, RefreshCw, AlertTriangle } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import type { EntityAdvisorAnswers, EntityRecommendation } from '../../types/index.js';

type IncomeRange = EntityAdvisorAnswers['income_range'];
type PrimaryReason = EntityAdvisorAnswers['primary_reason'];

function getRecommendation(answers: EntityAdvisorAnswers): EntityRecommendation {
  const { has_self_employment, income_range, has_employees, primary_reason, has_rental_properties } = answers;

  if (!has_self_employment && !has_rental_properties) {
    return {
      structure: 'Sole Proprietor',
      reason: 'As a W-2 employee without self-employment or rental income, no special entity structure is needed. Your current setup is optimal.',
      estimated_annual_savings: null,
      next_steps: [
        'Maximize employer-sponsored retirement plan (401k up to $23,500)',
        'Contribute to a Roth or Traditional IRA',
        'Ensure HSA is utilized if on a qualifying high-deductible health plan',
      ],
    };
  }

  if (has_rental_properties && !has_self_employment) {
    return {
      structure: 'Single-Member LLC',
      reason: 'A Single-Member LLC provides liability protection for your rental property income while remaining a pass-through entity for taxes. It separates your personal assets from rental liabilities.',
      estimated_annual_savings: 1_200,
      next_steps: [
        'File Articles of Organization with your state ($50–$500)',
        'Open a separate business bank account for rental income',
        'Transfer property deed to the LLC (consult a real estate attorney)',
        'Deduct LLC formation costs as a business expense',
      ],
    };
  }

  // Self-employment income scenarios
  const savingsMap: Record<IncomeRange, number> = {
    under_40k: 0,
    '40k_80k': 4_200,
    '80k_150k': 9_800,
    over_150k: 18_500,
  };

  if (income_range === 'under_40k') {
    return {
      structure: 'Sole Proprietor',
      reason: 'At this income level, the administrative cost of an LLC or S-Corp typically exceeds the tax savings. A Sole Proprietorship with a SEP IRA or Solo 401(k) is most efficient.',
      estimated_annual_savings: null,
      next_steps: [
        'Open a Solo 401(k) — contribute up to $70,000/year',
        'Track all business expenses meticulously for Schedule C',
        'Pay quarterly estimated taxes to avoid underpayment penalty',
      ],
    };
  }

  if (income_range === '40k_80k' || (income_range === '80k_150k' && !has_employees)) {
    return {
      structure: 'Single-Member LLC',
      reason: `An LLC provides liability protection and legitimizes your business. At this income level, the paperwork is straightforward and the protection is valuable${has_rental_properties ? ', especially combined with your rental properties' : ''}.`,
      estimated_annual_savings: savingsMap[income_range],
      next_steps: [
        'File Articles of Organization in your state',
        'Get an EIN from the IRS (free at IRS.gov)',
        'Open a business checking account',
        'File Schedule C (if single-member LLC) or Form 1065 (if multi-member)',
        'Consider SEP IRA or Solo 401(k) for additional tax-deferred savings',
      ],
    };
  }

  if (income_range === '80k_150k' && has_employees) {
    return {
      structure: 'LLC + S-Corp Election',
      reason: 'With employees and income in this range, an S-Corp election allows you to split income between salary and distributions — only the salary portion is subject to self-employment tax, potentially saving $8,000–$15,000 per year.',
      estimated_annual_savings: savingsMap[income_range],
      next_steps: [
        'Form an LLC and elect S-Corp status via IRS Form 2553',
        'Set a reasonable salary for yourself (must be "reasonable compensation")',
        'Use a payroll service (Gusto, QuickBooks Payroll) for compliance',
        'Work with a CPA to determine the optimal salary/distribution split',
        'Max out Solo 401(k) as the business employer',
      ],
    };
  }

  // over_150k
  const structure = primary_reason === 'liability' ? 'Single-Member LLC' : 'LLC + S-Corp Election';
  return {
    structure,
    reason: `At $150k+ self-employment income, an S-Corp election typically saves $15,000–$25,000+ in self-employment taxes annually. The LLC provides liability protection and the S-Corp election delivers the tax savings${has_employees ? ', and having employees further justifies the structure' : ''}.`,
    estimated_annual_savings: savingsMap[income_range],
    next_steps: [
      'Consult a CPA familiar with S-Corp taxation before proceeding',
      'Form LLC in your state and elect S-Corp status via Form 2553',
      'Establish a documented "reasonable compensation" salary',
      'Implement a Solo 401(k) as the employer — contribute up to $70,000',
      'Consider a Defined Benefit Plan if income is consistently high',
      'Review quarterly to optimize salary vs. distribution ratio',
    ],
  };
}

const STRUCTURE_COLORS: Record<string, string> = {
  'Sole Proprietor':       'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
  'Single-Member LLC':     'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  'S-Corporation':         'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  'C-Corporation':         'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
  'LLC + S-Corp Election': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
};

export function EntityAdvisor({ className }: { className?: string }) {
  const [step, setStep]   = useState(0);
  const [answers, setAnswers] = useState<Partial<EntityAdvisorAnswers>>({});
  const [result, setResult]   = useState<EntityRecommendation | null>(null);

  const questions = [
    {
      id: 'has_self_employment' as const,
      question: 'Do you have self-employment income?',
      subtitle: 'Freelance, consulting, business ownership, gig work, etc.',
      options: [{ label: 'Yes', value: true }, { label: 'No', value: false }],
    },
    {
      id: 'income_range' as const,
      question: 'What is your annual self-employment income?',
      subtitle: 'Approximate gross before expenses',
      options: [
        { label: 'Under $40,000',  value: 'under_40k' },
        { label: '$40k – $80k',    value: '40k_80k' },
        { label: '$80k – $150k',   value: '80k_150k' },
        { label: 'Over $150,000',  value: 'over_150k' },
      ] as Array<{ label: string; value: IncomeRange }>,
      skip: answers.has_self_employment === false,
    },
    {
      id: 'has_employees' as const,
      question: 'Do you have W-2 employees (besides yourself)?',
      subtitle: 'Does not include contractors or 1099 workers',
      options: [{ label: 'Yes', value: true }, { label: 'No', value: false }],
      skip: answers.has_self_employment === false,
    },
    {
      id: 'primary_reason' as const,
      question: 'What matters most to you?',
      subtitle: 'Choose your primary motivation for structuring a business',
      options: [
        { label: 'Liability Protection', value: 'liability' },
        { label: 'Tax Savings',          value: 'tax_savings' },
        { label: 'Both Equally',         value: 'both' },
      ] as Array<{ label: string; value: PrimaryReason }>,
    },
    {
      id: 'has_rental_properties' as const,
      question: 'Do you own rental properties?',
      subtitle: 'Single-family, multi-family, short-term rentals, etc.',
      options: [{ label: 'Yes', value: true }, { label: 'No', value: false }],
    },
  ];

  // Filter out skipped questions
  const activeQuestions = questions.filter((q) => !q.skip);
  const currentQ        = activeQuestions[step];
  const isLastStep      = step === activeQuestions.length - 1;

  const handleAnswer = (value: boolean | string) => {
    const updated = { ...answers, [currentQ.id]: value };
    setAnswers(updated);

    if (isLastStep) {
      const complete = updated as EntityAdvisorAnswers;
      // Fill defaults for skipped questions
      if (complete.has_self_employment === false) {
        complete.income_range   = 'under_40k';
        complete.has_employees  = false;
      }
      setResult(getRecommendation(complete));
    } else {
      setStep((s) => s + 1);
    }
  };

  const reset = () => { setStep(0); setAnswers({}); setResult(null); };

  if (result) {
    const colorClass = STRUCTURE_COLORS[result.structure] ?? STRUCTURE_COLORS['Sole Proprietor'];
    return (
      <Card className={cn('p-5', className)}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Entity Recommendation</h3>
          <button onClick={reset} className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Retake
          </button>
        </div>

        {/* Recommended structure */}
        <div className="text-center py-4 border-b border-slate-100 dark:border-slate-800 mb-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Recommended Structure</p>
          <span className={cn('text-lg font-bold px-4 py-2 rounded-full', colorClass)}>{result.structure}</span>
          {result.estimated_annual_savings && (
            <p className="text-sm text-amber-600 dark:text-amber-400 mt-2">
              Tax savings potential — consult a CPA for your specific figures.
            </p>
          )}
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">{result.reason}</p>

        <div className="mb-4">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Next Steps</p>
          <ol className="space-y-1.5">
            {result.next_steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 dark:text-amber-300">
            This is educational guidance only. Consult a licensed CPA or tax attorney before forming any entity structure.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Entity Structure Advisor</h3>
        <span className="text-xs text-slate-500 dark:text-slate-400">{step + 1} / {activeQuestions.length}</span>
      </div>

      {/* Progress */}
      <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mb-5 overflow-hidden">
        <motion.div
          className="h-full bg-amber-500 rounded-full"
          animate={{ width: `${((step + 1) / activeQuestions.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">{currentQ.question}</p>
          {currentQ.subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{currentQ.subtitle}</p>}

          <div className="space-y-2">
            {(currentQ.options as Array<{ label: string; value: boolean | string }>).map((opt) => (
              <button
                key={String(opt.value)}
                onClick={() => handleAnswer(opt.value)}
                className="w-full py-3 px-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-left text-sm font-medium text-slate-900 dark:text-white hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {step > 0 && (
        <button onClick={() => setStep((s) => s - 1)} className="flex items-center gap-1 mt-4 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
          <ChevronLeft className="w-3.5 h-3.5" /> Back
        </button>
      )}
    </Card>
  );
}
