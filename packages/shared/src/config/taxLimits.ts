/**
 * src/config/taxLimits.ts
 * 2025 IRS contribution limits for all supported tax-advantaged vehicles.
 * Update annually — never hardcode these values in component files.
 * Limits are derived from irsLimits.ts to keep a single source of truth.
 */

import { getIrsLimits, CURRENT_TAX_YEAR } from './irsLimits.js';

// Get current year limits
const irsLimits = getIrsLimits(CURRENT_TAX_YEAR);

export type TaxVehicleKey =
  | '401k'
  | 'roth_ira'
  | 'traditional_ira'
  | 'hsa_individual'
  | 'hsa_family'
  | '529'
  | 'solo_401k'
  | 'sep_ira'
  | 'ugma_utma'
  | 'other';

export interface TaxVehicleMeta {
  label: string;
  limit: number | null;         // null = variable (state-specific, income-based, or no limit)
  limitNote: string | null;     // explains variable limits
  description: string;
  catchUpAge: number | null;    // age at which catch-up contribution kicks in
  catchUpExtra: number | null;  // additional catch-up amount
  icon: string;
  color: string;                // tailwind bg color class for badge
}

export const TAX_VEHICLE_META: Record<TaxVehicleKey, TaxVehicleMeta> = {
  '401k': {
    label: '401(k)',
    limit: irsLimits.k401_employee,
    limitNote: null,
    description: 'Employer-sponsored retirement plan. Pre-tax contributions reduce taxable income.',
    catchUpAge: 50,
    catchUpExtra: irsLimits.k401_catchup_50plus,
    icon: '🏛️',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  },
  'roth_ira': {
    label: 'Roth IRA',
    limit: irsLimits.ira_traditional,
    limitNote: 'Income phase-out: $146k–$161k single, $230k–$240k married (2025)',
    description: 'Tax-free growth and withdrawals in retirement. Contributions made with after-tax dollars.',
    catchUpAge: 50,
    catchUpExtra: irsLimits.ira_catchup_50plus,
    icon: '🌱',
    color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  },
  'traditional_ira': {
    label: 'Traditional IRA',
    limit: irsLimits.ira_traditional,
    limitNote: 'Deductibility phases out with workplace plan + income above $77k single / $123k married',
    description: 'Tax-deductible contributions. Taxed on withdrawal in retirement.',
    catchUpAge: 50,
    catchUpExtra: irsLimits.ira_catchup_50plus,
    icon: '📊',
    color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
  },
  'hsa_individual': {
    label: 'HSA (Individual)',
    limit: irsLimits.hsa_individual,
    limitNote: null,
    description: 'Triple tax advantage: deductible contributions, tax-free growth, tax-free medical withdrawals.',
    catchUpAge: 55,
    catchUpExtra: irsLimits.hsa_catchup_55plus,
    icon: '💊',
    color: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300',
  },
  'hsa_family': {
    label: 'HSA (Family)',
    limit: irsLimits.hsa_family,
    limitNote: null,
    description: 'Family HSA with higher contribution limit. Requires family HDHP coverage.',
    catchUpAge: 55,
    catchUpExtra: irsLimits.hsa_catchup_55plus,
    icon: '💊',
    color: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300',
  },
  '529': {
    label: '529 Plan',
    limit: null,
    limitNote: 'No annual federal limit. Gift tax exclusion: $18k/yr. Superfund: up to $90k in one year.',
    description: 'Tax-free growth for qualified education expenses. State tax deductions may apply.',
    catchUpAge: null,
    catchUpExtra: null,
    icon: '🎓',
    color: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300',
  },
  'solo_401k': {
    label: 'Solo 401(k)',
    limit: irsLimits.sep_ira_max,
    limitNote: `Employee: $${irsLimits.k401_employee.toLocaleString()}. Employer (profit sharing): up to 25% of net self-employment income. Total cap: $${irsLimits.sep_ira_max.toLocaleString()}.`,
    description: 'For self-employed with no employees. Highest contribution limit of any retirement account.',
    catchUpAge: 50,
    catchUpExtra: irsLimits.k401_catchup_50plus,
    icon: '💼',
    color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  },
  'sep_ira': {
    label: 'SEP IRA',
    limit: null,
    limitNote: `Lesser of $${irsLimits.sep_ira_max.toLocaleString()} or 25% of net self-employment income.`,
    description: 'Simple retirement plan for self-employed and small business owners.',
    catchUpAge: null,
    catchUpExtra: null,
    icon: '🏢',
    color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
  },
  'ugma_utma': {
    label: 'UGMA/UTMA',
    limit: null,
    limitNote: 'No contribution limit. Gift tax applies above $18k/yr per donor.',
    description: 'Custodial brokerage account for a minor. No restrictions on what the money can be used for.',
    catchUpAge: null,
    catchUpExtra: null,
    icon: '👶',
    color: 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-300',
  },
  'other': {
    label: 'Other',
    limit: null,
    limitNote: null,
    description: 'Custom tax-advantaged or deferred compensation vehicle.',
    catchUpAge: null,
    catchUpExtra: null,
    icon: '📋',
    color: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
  },
};

/** Returns the contribution limit for a given vehicle type, or the user-supplied limit if variable */
export function getEffectiveLimit(type: TaxVehicleKey, userLimit?: number): number | null {
  const meta = TAX_VEHICLE_META[type];
  return meta.limit ?? userLimit ?? null;
}

/** Available vehicle types for a given profile type */
export function getVehiclesForProfile(profileType: 'adult' | 'child' | 'grandparent'): TaxVehicleKey[] {
  if (profileType === 'child') return ['529', 'ugma_utma'];
  if (profileType === 'grandparent') return ['401k', 'roth_ira', 'traditional_ira', 'hsa_individual', 'hsa_family', 'sep_ira', '529'];
  return ['401k', 'roth_ira', 'traditional_ira', 'hsa_individual', 'hsa_family', '529', 'solo_401k', 'sep_ira', 'ugma_utma'];
}
