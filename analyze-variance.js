const { calculateWealthScore, TIERS } = require('./src/utils/wealthScore.ts');

function generateProfiles() {
  const profiles = [];

  // TIER 1: STARTER (0-199)
  profiles.push({
    name: 'Unemployed - No Income',
    inputs: { monthlyIncome: 0, monthlyExpenses: 1500, liquidSavings: 500, totalDebt: 5000, monthlyDebtPayments: 200, monthlyInvestments: 0, incomePillarCount: 0, hasPassiveIncome: false, passiveIncomeAmount: 0, taxVehicleUtilization: 0 }
  });

  profiles.push({
    name: 'Recent Grad - Student Loans',
    inputs: { monthlyIncome: 2500, monthlyExpenses: 2200, liquidSavings: 1000, totalDebt: 40000, monthlyDebtPayments: 350, monthlyInvestments: 0, incomePillarCount: 1, hasPassiveIncome: false, passiveIncomeAmount: 0, taxVehicleUtilization: 0.05 }
  });

  profiles.push({
    name: 'Single Parent - Low Savings',
    inputs: { monthlyIncome: 3000, monthlyExpenses: 2800, liquidSavings: 2000, totalDebt: 8000, monthlyDebtPayments: 150, monthlyInvestments: 0, incomePillarCount: 1, hasPassiveIncome: false, passiveIncomeAmount: 0, taxVehicleUtilization: 0.1 }
  });

  profiles.push({
    name: 'Entry-Level Earner - High Debt',
    inputs: { monthlyIncome: 3500, monthlyExpenses: 2500, liquidSavings: 3000, totalDebt: 25000, monthlyDebtPayments: 600, monthlyInvestments: 100, incomePillarCount: 1, hasPassiveIncome: false, passiveIncomeAmount: 0, taxVehicleUtilization: 0.15 }
  });

  // TIER 2: BRONZE/BUILDER (200-399)
  profiles.push({
    name: 'Debt-Free Entry-Level',
    inputs: { monthlyIncome: 4000, monthlyExpenses: 3000, liquidSavings: 6000, totalDebt: 0, monthlyDebtPayments: 0, monthlyInvestments: 200, incomePillarCount: 1, hasPassiveIncome: false, passiveIncomeAmount: 0, taxVehicleUtilization: 0.3 }
  });

  profiles.push({
    name: 'Young Professional - Dividend Income',
    inputs: { monthlyIncome: 5000, monthlyExpenses: 3500, liquidSavings: 8000, totalDebt: 10000, monthlyDebtPayments: 200, monthlyInvestments: 300, incomePillarCount: 2, hasPassiveIncome: true, passiveIncomeAmount: 300, taxVehicleUtilization: 0.4 }
  });

  // Continue with more profiles...
  for (let i = 0; i < 50; i++) {
    const income = 4000 + Math.random() * 25000;
    profiles.push({
      name: `Generated Profile ${i + 1}`,
      inputs: {
        monthlyIncome: income,
        monthlyExpenses: income * (0.4 + Math.random() * 0.4),
        liquidSavings: income * 3 + Math.random() * income * 10,
        totalDebt: Math.random() * 150000,
        monthlyDebtPayments: Math.random() * income * 0.4,
        monthlyInvestments: Math.random() * income * 0.25,
        incomePillarCount: Math.floor(1 + Math.random() * 4),
        hasPassiveIncome: Math.random() > 0.5,
        passiveIncomeAmount: Math.random() * income * 0.3,
        taxVehicleUtilization: Math.random()
      }
    });
  }

  return profiles;
}

// Quick test
const profiles = generateProfiles();
console.log(`Generated ${profiles.length} profiles`);
