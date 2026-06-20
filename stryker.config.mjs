/**
 * stryker.config.mjs
 * Mutation testing configuration for WealthUp.
 *
 * Mutation testing verifies that your test suite is catching real bugs.
 * It works by introducing small changes (mutations) to your code and checking
 * if tests catch those mutations.
 *
 * Usage:
 *   npm run test:mutation
 *
 * This config focuses on high-risk business logic:
 *   - Wealth Score calculation
 *   - XP/Gamification engine
 *   - Investment matching algorithm
 *
 * Note: Mutation testing is computationally intensive. Run it periodically,
 * not on every commit. Coverage goal: >80% mutation score on critical paths.
 */

/** @type {import('@stryker-mutator/core').PartialStrykerOptions} */
export default {
  packageManager: 'npm',
  reporters: ['html', 'clear-text', 'progress'],
  testRunner: 'vitest',
  coverageAnalysis: 'perTest',
  mutate: [
    // Only mutate the most critical business logic files
    'packages/shared/src/utils/wealthScore.ts',
    'packages/shared/src/utils/xpEngine.ts',
    'packages/shared/src/utils/matchScore.ts',
    // Exclude test files
    '!**/*.test.ts',
  ],
  vitest: {
    configFile: 'vitest.config.ts',
  },
  thresholds: {
    // Require high mutation scores on critical code
    high: 80,  // Warn if mutation score drops below 80%
    low: 60,   // Warn if mutation score drops below 60%
    break: 50, // Fail CI if mutation score drops below 50%
  },
  timeoutFactor: 2.5,
  timeoutMS: 60000,
  // Limit to a small number of mutations per session to keep runtime reasonable
  maxTestsReused: 3,
};
