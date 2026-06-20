/**
 * scripts/variance-analysis.mjs
 * Generates wealth score variance analysis report
 */

import { calculateWealthScore, TIERS } from '../src/utils/wealthScore.ts';

// Generate synthetic profiles
function generateProfiles() {
  const profiles = [];

  // TIER 1: STARTER (0-199)
  profiles.push({
    name: 'Unemployed - No Income',
    inputs: {
      monthlyIncome: 0,
      monthlyExpenses: 1500,
      liquidSavings: 500,
      totalDebt: 5000,
      monthlyDebtPayments: 200,
      monthlyInvestments: 0,
      incomePillarCount: 0,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0,
    },
  });

  profiles.push({
    name: 'Recent Grad - Student Loans',
    inputs: {
      monthlyIncome: 2500,
      monthlyExpenses: 2200,
      liquidSavings: 1000,
      totalDebt: 40000,
      monthlyDebtPayments: 350,
      monthlyInvestments: 0,
      incomePillarCount: 1,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0.05,
    },
  });

  profiles.push({
    name: 'Single Parent - Low Savings',
    inputs: {
      monthlyIncome: 3000,
      monthlyExpenses: 2800,
      liquidSavings: 2000,
      totalDebt: 8000,
      monthlyDebtPayments: 150,
      monthlyInvestments: 0,
      incomePillarCount: 1,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0.1,
    },
  });

  profiles.push({
    name: 'Entry-Level Earner - High Debt',
    inputs: {
      monthlyIncome: 3500,
      monthlyExpenses: 2500,
      liquidSavings: 3000,
      totalDebt: 25000,
      monthlyDebtPayments: 600,
      monthlyInvestments: 100,
      incomePillarCount: 1,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0.15,
    },
  });

  // TIER 2: BRONZE/BUILDER (200-399)
  profiles.push({
    name: 'Debt-Free Entry-Level',
    inputs: {
      monthlyIncome: 4000,
      monthlyExpenses: 3000,
      liquidSavings: 6000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 200,
      incomePillarCount: 1,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0.3,
    },
  });

  profiles.push({
    name: 'Young Professional - Dividend Income',
    inputs: {
      monthlyIncome: 5000,
      monthlyExpenses: 3500,
      liquidSavings: 8000,
      totalDebt: 10000,
      monthlyDebtPayments: 200,
      monthlyInvestments: 300,
      incomePillarCount: 2,
      hasPassiveIncome: true,
      passiveIncomeAmount: 300,
      taxVehicleUtilization: 0.4,
    },
  });

  profiles.push({
    name: 'Couple - Mortgage + Student Loans',
    inputs: {
      monthlyIncome: 8000,
      monthlyExpenses: 5500,
      liquidSavings: 12000,
      totalDebt: 150000,
      monthlyDebtPayments: 1800,
      monthlyInvestments: 500,
      incomePillarCount: 2,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0.35,
    },
  });

  profiles.push({
    name: 'Freelancer - Growing Side Income',
    inputs: {
      monthlyIncome: 6000,
      monthlyExpenses: 4000,
      liquidSavings: 10000,
      totalDebt: 5000,
      monthlyDebtPayments: 150,
      monthlyInvestments: 400,
      incomePillarCount: 2,
      hasPassiveIncome: true,
      passiveIncomeAmount: 500,
      taxVehicleUtilization: 0.25,
    },
  });

  // TIER 3: SILVER/INVESTOR (400-549)
  profiles.push({
    name: 'Mid-Level Professional',
    inputs: {
      monthlyIncome: 7000,
      monthlyExpenses: 4500,
      liquidSavings: 20000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 1000,
      incomePillarCount: 2,
      hasPassiveIncome: true,
      passiveIncomeAmount: 400,
      taxVehicleUtilization: 0.55,
    },
  });

  profiles.push({
    name: 'Family - Education Savings',
    inputs: {
      monthlyIncome: 9000,
      monthlyExpenses: 6000,
      liquidSavings: 25000,
      totalDebt: 120000,
      monthlyDebtPayments: 1200,
      monthlyInvestments: 800,
      incomePillarCount: 2,
      hasPassiveIncome: true,
      passiveIncomeAmount: 200,
      taxVehicleUtilization: 0.5,
    },
  });

  profiles.push({
    name: 'Couple - DINK (Dual Income, No Kids)',
    inputs: {
      monthlyIncome: 12000,
      monthlyExpenses: 6000,
      liquidSavings: 40000,
      totalDebt: 50000,
      monthlyDebtPayments: 600,
      monthlyInvestments: 2000,
      incomePillarCount: 3,
      hasPassiveIncome: true,
      passiveIncomeAmount: 800,
      taxVehicleUtilization: 0.65,
    },
  });

  profiles.push({
    name: 'Landlord - Rental + W-2',
    inputs: {
      monthlyIncome: 8000,
      monthlyExpenses: 5000,
      liquidSavings: 30000,
      totalDebt: 200000,
      monthlyDebtPayments: 1500,
      monthlyInvestments: 600,
      incomePillarCount: 2,
      hasPassiveIncome: true,
      passiveIncomeAmount: 2000,
      taxVehicleUtilization: 0.4,
    },
  });

  // TIER 4: GOLD/WEALTH CREATOR (550-699)
  profiles.push({
    name: 'Senior Professional',
    inputs: {
      monthlyIncome: 10000,
      monthlyExpenses: 5000,
      liquidSavings: 50000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 2000,
      incomePillarCount: 3,
      hasPassiveIncome: true,
      passiveIncomeAmount: 1500,
      taxVehicleUtilization: 0.75,
    },
  });

  profiles.push({
    name: 'Couple - Multiple Income Streams',
    inputs: {
      monthlyIncome: 15000,
      monthlyExpenses: 8000,
      liquidSavings: 60000,
      totalDebt: 80000,
      monthlyDebtPayments: 800,
      monthlyInvestments: 2500,
      incomePillarCount: 4,
      hasPassiveIncome: true,
      passiveIncomeAmount: 3000,
      taxVehicleUtilization: 0.7,
    },
  });

  profiles.push({
    name: 'Business Owner - Established',
    inputs: {
      monthlyIncome: 12000,
      monthlyExpenses: 6000,
      liquidSavings: 80000,
      totalDebt: 100000,
      monthlyDebtPayments: 800,
      monthlyInvestments: 2000,
      incomePillarCount: 4,
      hasPassiveIncome: true,
      passiveIncomeAmount: 2500,
      taxVehicleUtilization: 0.8,
    },
  });

  profiles.push({
    name: 'Multi-Gen - Estate Planning',
    inputs: {
      monthlyIncome: 14000,
      monthlyExpenses: 8000,
      liquidSavings: 100000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 3000,
      incomePillarCount: 4,
      hasPassiveIncome: true,
      passiveIncomeAmount: 4000,
      taxVehicleUtilization: 0.85,
    },
  });

  // TIER 5: PLATINUM/ELITE (700-799)
  profiles.push({
    name: 'High-Income Professional',
    inputs: {
      monthlyIncome: 18000,
      monthlyExpenses: 7000,
      liquidSavings: 120000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 5000,
      incomePillarCount: 3,
      hasPassiveIncome: true,
      passiveIncomeAmount: 3000,
      taxVehicleUtilization: 0.9,
    },
  });

  profiles.push({
    name: 'Couple - UHNW',
    inputs: {
      monthlyIncome: 25000,
      monthlyExpenses: 10000,
      liquidSavings: 200000,
      totalDebt: 50000,
      monthlyDebtPayments: 400,
      monthlyInvestments: 6000,
      incomePillarCount: 5,
      hasPassiveIncome: true,
      passiveIncomeAmount: 8000,
      taxVehicleUtilization: 0.95,
    },
  });

  // TIER 6: DIAMOND/LEGACY (800-850)
  profiles.push({
    name: 'Exceptional Wealth Builder',
    inputs: {
      monthlyIncome: 20000,
      monthlyExpenses: 6000,
      liquidSavings: 150000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 7000,
      incomePillarCount: 4,
      hasPassiveIncome: true,
      passiveIncomeAmount: 8000,
      taxVehicleUtilization: 1.0,
    },
  });

  profiles.push({
    name: 'Entrepreneur - Peak',
    inputs: {
      monthlyIncome: 30000,
      monthlyExpenses: 10000,
      liquidSavings: 250000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 10000,
      incomePillarCount: 5,
      hasPassiveIncome: true,
      passiveIncomeAmount: 15000,
      taxVehicleUtilization: 1.0,
    },
  });

  // EDGE CASES
  profiles.push({
    name: 'Edge: Extreme Debt Burden',
    inputs: {
      monthlyIncome: 3000,
      monthlyExpenses: 1500,
      liquidSavings: 500,
      totalDebt: 100000,
      monthlyDebtPayments: 2000,
      monthlyInvestments: 0,
      incomePillarCount: 1,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0,
    },
  });

  profiles.push({
    name: 'Edge: No Emergency Fund',
    inputs: {
      monthlyIncome: 5000,
      monthlyExpenses: 4500,
      liquidSavings: 100,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 200,
      incomePillarCount: 1,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0.2,
    },
  });

  profiles.push({
    name: 'Edge: Spending > Income',
    inputs: {
      monthlyIncome: 4000,
      monthlyExpenses: 5000,
      liquidSavings: 2000,
      totalDebt: 30000,
      monthlyDebtPayments: 500,
      monthlyInvestments: 0,
      incomePillarCount: 1,
      hasPassiveIncome: false,
      passiveIncomeAmount: 0,
      taxVehicleUtilization: 0.1,
    },
  });

  profiles.push({
    name: 'Edge: Pure Passive Income (FIRE)',
    inputs: {
      monthlyIncome: 8000,
      monthlyExpenses: 4000,
      liquidSavings: 150000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 0,
      incomePillarCount: 1,
      hasPassiveIncome: true,
      passiveIncomeAmount: 8000,
      taxVehicleUtilization: 0.5,
    },
  });

  profiles.push({
    name: 'Edge: 100% Passive Income',
    inputs: {
      monthlyIncome: 5000,
      monthlyExpenses: 2000,
      liquidSavings: 100000,
      totalDebt: 0,
      monthlyDebtPayments: 0,
      monthlyInvestments: 1500,
      incomePillarCount: 1,
      hasPassiveIncome: true,
      passiveIncomeAmount: 5000,
      taxVehicleUtilization: 1.0,
    },
  });

  // Add realistic distributions
  for (let i = 0; i < 10; i++) {
    const monthlyIncome = 4500 + i * 500;
    profiles.push({
      name: `Lower Middle-Class ${i + 1}`,
      inputs: {
        monthlyIncome,
        monthlyExpenses: monthlyIncome * 0.7,
        liquidSavings: 5000 + i * 1000,
        totalDebt: 15000 + i * 5000,
        monthlyDebtPayments: 200 + i * 50,
        monthlyInvestments: 100 + i * 50,
        incomePillarCount: 1,
        hasPassiveIncome: false,
        passiveIncomeAmount: 0,
        taxVehicleUtilization: 0.15 + i * 0.05,
      },
    });
  }

  for (let i = 0; i < 15; i++) {
    const monthlyIncome = 8000 + i * 1000;
    profiles.push({
      name: `Upper Middle-Class ${i + 1}`,
      inputs: {
        monthlyIncome,
        monthlyExpenses: monthlyIncome * 0.6,
        liquidSavings: 20000 + i * 5000,
        totalDebt: 50000 + i * 10000,
        monthlyDebtPayments: 600 + i * 100,
        monthlyInvestments: 500 + i * 100,
        incomePillarCount: 2,
        hasPassiveIncome: i % 2 === 0,
        passiveIncomeAmount: i % 2 === 0 ? monthlyIncome * 0.1 : 0,
        taxVehicleUtilization: 0.4 + i * 0.08,
      },
    });
  }

  for (let i = 0; i < 15; i++) {
    const monthlyIncome = 15000 + i * 2000;
    profiles.push({
      name: `Affluent ${i + 1}`,
      inputs: {
        monthlyIncome,
        monthlyExpenses: monthlyIncome * 0.45,
        liquidSavings: 75000 + i * 20000,
        totalDebt: 100000 + i * 25000,
        monthlyDebtPayments: 800 + i * 200,
        monthlyInvestments: 2000 + i * 400,
        incomePillarCount: 2 + (i % 3),
        hasPassiveIncome: true,
        passiveIncomeAmount: monthlyIncome * (0.1 + (i % 3) * 0.05),
        taxVehicleUtilization: 0.6 + (i % 4) * 0.1,
      },
    });
  }

  return profiles;
}

// Analyze profiles
function analyzeProfiles(profiles) {
  const results = [];
  const tierStats = {
    red: { scores: [], count: 0 },
    bronze: { scores: [], count: 0 },
    silver: { scores: [], count: 0 },
    gold: { scores: [], count: 0 },
    platinum: { scores: [], count: 0 },
    diamond: { scores: [], count: 0 },
  };

  for (const profile of profiles) {
    const result = calculateWealthScore(profile.inputs);
    results.push({ ...profile, score: result.total, tier: result.tier });
    tierStats[result.tier].scores.push(result.total);
    tierStats[result.tier].count++;
  }

  const allScores = results.map(r => r.score);
  const avgScore = allScores.reduce((a, b) => a + b, 0) / allScores.length;
  const minScore = Math.min(...allScores);
  const maxScore = Math.max(...allScores);

  return { results, tierStats, avgScore, minScore, maxScore };
}

// Main execution
const profiles = generateProfiles();
const analysis = analyzeProfiles(profiles);

console.log('='.repeat(80));
console.log('WEALTH SCORE VARIANCE ANALYSIS');
console.log('='.repeat(80));
console.log(`\nTotal Profiles Generated: ${profiles.length}`);
console.log(`Score Range: ${analysis.minScore} - ${analysis.maxScore}`);
console.log(`Average Score: ${analysis.avgScore.toFixed(1)}`);

console.log('\n' + '='.repeat(80));
console.log('TIER DISTRIBUTION');
console.log('='.repeat(80));
const tierLabels = {
  red: 'Starter (0-199)',
  bronze: 'Builder (200-399)',
  silver: 'Investor (400-549)',
  gold: 'Wealth Creator (550-699)',
  platinum: 'Elite (700-799)',
  diamond: 'Legacy (800-850)',
};

Object.entries(analysis.tierStats).forEach(([tier, stats]) => {
  if (stats.count > 0) {
    const pct = ((stats.count / profiles.length) * 100).toFixed(1);
    const avg = (stats.scores.reduce((a, b) => a + b, 0) / stats.count).toFixed(0);
    const minT = Math.min(...stats.scores);
    const maxT = Math.max(...stats.scores);
    console.log(
      `${tierLabels[tier].padEnd(30)} | Count: ${String(stats.count).padStart(3)} (${pct}%) | Avg: ${avg} | Range: ${minT}-${maxT}`
    );
  }
});

console.log('\n' + '='.repeat(80));
console.log('SCORE DISTRIBUTION HISTOGRAM');
console.log('='.repeat(80));
const histogram = new Array(9).fill(0);
analysis.results.forEach(r => {
  const bucket = Math.floor(r.score / 100);
  if (bucket < 9) histogram[bucket]++;
});

histogram.forEach((count, i) => {
  const rangeStart = i * 100;
  const rangeEnd = (i + 1) * 100 - 1;
  const bar = '*'.repeat(Math.ceil(count / 2));
  console.log(`${rangeStart}-${rangeEnd}: ${bar} (${count})`);
});

console.log('\n' + '='.repeat(80));
console.log('TOP SAMPLE PROFILES');
console.log('='.repeat(80));
const sorted = analysis.results.sort((a, b) => b.score - a.score).slice(0, 10);
sorted.forEach((p, i) => {
  console.log(
    `${i + 1}. [${p.tier.toUpperCase()}] ${p.name.padEnd(35)} Score: ${p.score}`
  );
});

console.log('\n' + '='.repeat(80));
console.log('EDGE CASES & CRITICAL SCENARIOS');
console.log('='.repeat(80));
const edges = analysis.results.filter(p => p.name.startsWith('Edge:'));
edges.forEach(p => {
  console.log(`[${p.tier.toUpperCase()}] ${p.name.padEnd(40)} Score: ${p.score}`);
});

export { generateProfiles, analyzeProfiles };
