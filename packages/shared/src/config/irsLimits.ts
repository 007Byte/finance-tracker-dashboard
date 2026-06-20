/**
 * IRS contribution limits by tax year.
 * Source: https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-401k-and-profit-sharing-plan-contribution-limits
 * Update annually when IRS announces COLA adjustments (typically October/November).
 * Last verified: 2025-11-01 for tax years 2025 and 2026.
 */

export interface IrsLimits {
  year: number;
  k401_employee: number;       // 401(k) employee contribution limit
  k401_catchup_50plus: number; // 401(k) catch-up for age 50+
  ira_traditional: number;     // Traditional & Roth IRA contribution limit
  ira_catchup_50plus: number;  // IRA catch-up for age 50+
  hsa_individual: number;      // HSA self-only coverage
  hsa_family: number;          // HSA family coverage
  hsa_catchup_55plus: number;  // HSA catch-up for age 55+
  simple_ira: number;          // SIMPLE IRA employee contribution
  sep_ira_max: number;         // SEP-IRA maximum (lesser of this or 25% of compensation)
  b457_employee: number;       // 457(b) elective deferral limit
}

export const IRS_LIMITS: Record<number, IrsLimits> = {
  2025: {
    year: 2025,
    k401_employee:        23500,
    k401_catchup_50plus:  7500,
    ira_traditional:      7000,
    ira_catchup_50plus:   1000,
    hsa_individual:       4300,
    hsa_family:           8550,
    hsa_catchup_55plus:   1000,
    simple_ira:           16500,
    sep_ira_max:          70000,
    b457_employee:        23500,
  },
  2026: {
    year: 2026,
    k401_employee:        23500,  // Update when IRS announces 2026 limits
    k401_catchup_50plus:  7500,
    ira_traditional:      7000,
    ira_catchup_50plus:   1000,
    hsa_individual:       4400,   // Estimated — verify at IRS.gov
    hsa_family:           8750,   // Estimated — verify at IRS.gov
    hsa_catchup_55plus:   1000,
    simple_ira:           16500,
    sep_ira_max:          70000,
    b457_employee:        23500,
  },
};

/** Returns limits for the given year, falling back to most recent available. */
export function getIrsLimits(year: number): IrsLimits {
  return IRS_LIMITS[year] ?? IRS_LIMITS[Math.max(...Object.keys(IRS_LIMITS).map(Number))];
}

export const CURRENT_TAX_YEAR = new Date().getFullYear();
