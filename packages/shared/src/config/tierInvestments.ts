/**
 * src/config/tierInvestments.ts
 * Static seed data: 10 investment recommendations per wealth tier (50 total).
 *
 * Tier mapping (WealthTier → InvestmentTier):
 *   starter  → starter
 *   builder  → builder
 *   investor → investor
 *   gold     → gold
 *   platinum + diamond → platinum_diamond (combined — same core recommendations)
 *
 * LEGAL: All items framed as education / "what users at this tier explore."
 * Every entry includes a required disclaimer field.
 */

import type { TierInvestment, InvestmentTier } from '../types/index.js';

const STANDARD_DISCLAIMER =
  'WealthUp provides financial education and general information, not personalized investment advice. ' +
  'Past performance is not indicative of future results. All investments carry risk, including loss of principal. ' +
  'Consult a licensed financial advisor before making investment decisions.';

// ─── Helper ────────────────────────────────────────────────────────────────────
function inv(
  tier: InvestmentTier,
  rank: number,
  partial: Omit<TierInvestment, 'id' | 'tier' | 'rank' | 'disclaimer'>
): TierInvestment {
  return {
    id: `${tier}-${rank}`,
    tier,
    rank,
    disclaimer: STANDARD_DISCLAIMER,
    ...partial,
  };
}

// ─── STARTER TIER (Wealth Score 0–199) ─────────────────────────────────────────
const STARTER_INVESTMENTS: TierInvestment[] = [
  inv('starter', 1, {
    title: 'High-Yield Savings Account (HYSA)',
    description:
      'Many users starting their wealth journey open a high-yield savings account as their first step. HYSAs offer FDIC-insured returns typically 10–20× higher than a standard savings account.',
    whyThisTier:
      'Zero risk, instant liquidity, and guaranteed returns make this the ideal foundation before any investing begins.',
    avgReturn: '4.5–5.2% APY',
    riskLevel: 'none',
    minCapital: null,
    timeHorizon: 'immediate',
    category: 'savings',
    isPassiveIncome: true,
    communityAdoptionCount: 8_421,
    communityAvgScoreImpact: 22,
  }),
  inv('starter', 2, {
    title: '3–6 Month Emergency Fund',
    description:
      'Building a 3–6 month emergency fund is the most commonly cited first wealth move among users who improve their Wealth Score from Starter to Builder.',
    whyThisTier:
      'Without a safety net, any financial shock sends you backwards. Emergency funds protect every other financial move you make.',
    avgReturn: '4–5% APY (via HYSA)',
    riskLevel: 'none',
    minCapital: null,
    timeHorizon: 'short',
    category: 'savings',
    isPassiveIncome: false,
    communityAdoptionCount: 7_932,
    communityAvgScoreImpact: 35,
  }),
  inv('starter', 3, {
    title: 'Employer 401(k) Match Capture',
    description:
      'Contributing at least enough to capture your full employer 401(k) match is widely considered the highest guaranteed "return" available — typically 50–100% instant return on contributed dollars.',
    whyThisTier:
      'Free money from your employer match should come before any other investment.',
    avgReturn: '50–100% match (instant)',
    riskLevel: 'low',
    minCapital: null,
    timeHorizon: 'long',
    category: 'retirement',
    isPassiveIncome: false,
    communityAdoptionCount: 6_210,
    communityAvgScoreImpact: 29,
  }),
  inv('starter', 4, {
    title: 'Debt Avalanche / Snowball Method',
    description:
      'Aggressively paying down high-interest debt (credit cards, payday loans) is how most Starter-tier users see the fastest Wealth Score improvement.',
    whyThisTier:
      'Eliminating 20–30% interest debt provides a guaranteed "return" no investment can match at this stage.',
    avgReturn: 'Equivalent to 20–30% guaranteed return',
    riskLevel: 'none',
    minCapital: null,
    timeHorizon: 'short',
    category: 'savings',
    isPassiveIncome: false,
    communityAdoptionCount: 5_881,
    communityAvgScoreImpact: 41,
  }),
  inv('starter', 5, {
    title: 'Secured Credit Card',
    description:
      'Starter-tier users with thin credit histories frequently explore secured credit cards to build credit while keeping risk low.',
    whyThisTier:
      'A FICO score above 680 unlocks better interest rates and loan products — often worth tens of thousands over a lifetime.',
    avgReturn: 'Credit score improvement (30–80 pts over 12 months)',
    riskLevel: 'very_low',
    minCapital: 200,
    timeHorizon: 'short',
    category: 'protection',
    isPassiveIncome: false,
    communityAdoptionCount: 4_320,
    communityAvgScoreImpact: 18,
  }),
  inv('starter', 6, {
    title: 'Roth IRA (First Contribution)',
    description:
      'Opening a Roth IRA is a common milestone for users transitioning from Starter to Builder. Contributions can be withdrawn penalty-free, making it a flexible vehicle for beginners.',
    whyThisTier:
      'Tax-free growth from day one. Starting early maximises compound interest over decades.',
    avgReturn: '~10% historical (S&P index funds)',
    riskLevel: 'medium',
    minCapital: 1,
    timeHorizon: 'long',
    category: 'retirement',
    isPassiveIncome: false,
    communityAdoptionCount: 5_104,
    communityAvgScoreImpact: 26,
  }),
  inv('starter', 7, {
    title: 'Income Protection Insurance',
    description:
      'Short-term disability or income protection coverage is explored by many Starter-tier users who realise their income is their most valuable asset.',
    whyThisTier:
      'One health or injury event can erase years of progress. Protecting income is the first line of financial defense.',
    avgReturn: 'Asset protection (prevents wealth destruction)',
    riskLevel: 'none',
    minCapital: null,
    timeHorizon: 'immediate',
    category: 'protection',
    isPassiveIncome: false,
    communityAdoptionCount: 2_871,
    communityAvgScoreImpact: 15,
  }),
  inv('starter', 8, {
    title: 'Side Hustle (Service-Based)',
    description:
      'Adding a second income stream — freelancing, gig work, tutoring — is the most popular income diversification move among Starter-tier users.',
    whyThisTier:
      'A second income pillar immediately improves Income Diversification Score, one of the highest-weighted Wealth Score components.',
    avgReturn: 'Variable ($200–$2,000/mo common range)',
    riskLevel: 'low',
    minCapital: null,
    timeHorizon: 'immediate',
    category: 'business',
    isPassiveIncome: false,
    communityAdoptionCount: 6_943,
    communityAvgScoreImpact: 38,
  }),
  inv('starter', 9, {
    title: 'Treasury Bills / I-Bonds',
    description:
      'US Treasury Bills and I-Bonds are explored by Starter users seeking slightly higher returns than a savings account with zero credit risk.',
    whyThisTier:
      'Government-backed, liquid (T-bills), and currently yielding above 5% — a step above a savings account with similar safety.',
    avgReturn: '4.8–5.4% (T-Bills) / CPI-linked (I-Bonds)',
    riskLevel: 'very_low',
    minCapital: 100,
    timeHorizon: 'short',
    category: 'savings',
    isPassiveIncome: true,
    communityAdoptionCount: 3_210,
    communityAvgScoreImpact: 20,
  }),
  inv('starter', 10, {
    title: 'Financial Literacy Investing (Books / Courses)',
    description:
      'Top-performing Starter-tier users consistently invest in financial education before investing in markets. ROI on knowledge at this stage is unmatched.',
    whyThisTier:
      'Avoiding one bad investment decision pays for years of education. Knowledge is the Starter tier\'s most valuable asset.',
    avgReturn: 'Knowledge ROI (prevents costly mistakes)',
    riskLevel: 'none',
    minCapital: null,
    timeHorizon: 'immediate',
    category: 'savings',
    isPassiveIncome: false,
    communityAdoptionCount: 9_102,
    communityAvgScoreImpact: 28,
  }),
];

// ─── BUILDER TIER (Wealth Score 200–399) ───────────────────────────────────────
const BUILDER_INVESTMENTS: TierInvestment[] = [
  inv('builder', 1, {
    title: 'S&P 500 Index Fund (ETF)',
    description:
      'Low-cost S&P 500 ETFs (e.g., VOO, FXAIX) are the most widely adopted market investment among Builder-tier users, offering broad diversification at minimal cost.',
    whyThisTier:
      'Emergency fund established. Now it\'s time to put idle savings to work in the market.',
    avgReturn: '~10% historical annual average',
    riskLevel: 'medium',
    minCapital: 1,
    timeHorizon: 'long',
    category: 'market',
    isPassiveIncome: true,
    communityAdoptionCount: 11_420,
    communityAvgScoreImpact: 31,
  }),
  inv('builder', 2, {
    title: 'Max Roth IRA ($7,000/yr)',
    description:
      'Builder-tier users who hit the $7,000 annual Roth IRA limit gain significant long-term tax advantages — all growth and qualified withdrawals are tax-free.',
    whyThisTier:
      'Tax-free compounding from this stage can produce hundreds of thousands in tax savings over a career.',
    avgReturn: 'Tax-equivalent boost of ~1.5–2% annually',
    riskLevel: 'low_medium',
    minCapital: 583,
    timeHorizon: 'long',
    category: 'retirement',
    isPassiveIncome: false,
    communityAdoptionCount: 8_203,
    communityAvgScoreImpact: 34,
  }),
  inv('builder', 3, {
    title: 'Total Bond Market Fund',
    description:
      'Adding a bond allocation is how Builder-tier users begin to smooth portfolio volatility. A simple 80/20 stock-bond split is popular at this stage.',
    whyThisTier:
      'Bonds reduce portfolio drawdowns during downturns, protecting wealth-building momentum.',
    avgReturn: '3.5–5% depending on duration',
    riskLevel: 'low',
    minCapital: 100,
    timeHorizon: 'medium',
    category: 'market',
    isPassiveIncome: true,
    communityAdoptionCount: 5_671,
    communityAvgScoreImpact: 19,
  }),
  inv('builder', 4, {
    title: 'Term Life Insurance (10–20yr)',
    description:
      'Securing affordable term life insurance is a common Builder-tier move for users with dependents — locking in low premiums while young and healthy.',
    whyThisTier:
      'Protecting your family\'s financial future is foundational before pursuing higher-risk investments.',
    avgReturn: 'Estate protection (asset preservation)',
    riskLevel: 'none',
    minCapital: null,
    timeHorizon: 'long',
    category: 'protection',
    isPassiveIncome: false,
    communityAdoptionCount: 4_820,
    communityAvgScoreImpact: 21,
  }),
  inv('builder', 5, {
    title: 'Health Savings Account (HSA)',
    description:
      'Triple-tax-advantaged HSA investing is frequently explored by Builder-tier users — pre-tax contributions, tax-free growth, and tax-free qualified withdrawals.',
    whyThisTier:
      'The only triple-tax-advantaged account available. After age 65 it functions as a second IRA.',
    avgReturn: 'Triple-tax advantage (effectively 22–32% better than taxable)',
    riskLevel: 'low_medium',
    minCapital: null,
    timeHorizon: 'medium',
    category: 'tax',
    isPassiveIncome: false,
    communityAdoptionCount: 6_112,
    communityAvgScoreImpact: 27,
  }),
  inv('builder', 6, {
    title: 'REITs (Real Estate Investment Trusts)',
    description:
      'REITs give Builder-tier users real estate exposure without the capital requirements of direct ownership. They trade like stocks and pay mandatory dividends.',
    whyThisTier:
      'Adds a real estate income pillar and passive income stream at low minimums.',
    avgReturn: '7–12% historical total return',
    riskLevel: 'medium',
    minCapital: 1,
    timeHorizon: 'medium',
    category: 'real_estate',
    isPassiveIncome: true,
    communityAdoptionCount: 7_341,
    communityAvgScoreImpact: 29,
  }),
  inv('builder', 7, {
    title: 'Dividend Growth Stocks',
    description:
      'Builder-tier users starting to diversify beyond index funds frequently explore dividend growth stocks (Dividend Aristocrats) as a second income pillar.',
    whyThisTier:
      'Growing dividend income creates a compounding passive income stream that increases every year.',
    avgReturn: '8–12% total return (price + dividend)',
    riskLevel: 'medium',
    minCapital: 500,
    timeHorizon: 'long',
    category: 'market',
    isPassiveIncome: true,
    communityAdoptionCount: 6_870,
    communityAvgScoreImpact: 24,
  }),
  inv('builder', 8, {
    title: 'LLC Formation (Side Business)',
    description:
      'Builder-tier users with consistent side income frequently explore forming an LLC for liability protection and additional tax deduction opportunities.',
    whyThisTier:
      'An LLC unlocks business deductions, separates personal liability, and opens Solo 401(k) contributions.',
    avgReturn: 'Variable (tax savings of $1,000–$10,000+/yr common)',
    riskLevel: 'low',
    minCapital: null,
    timeHorizon: 'short',
    category: 'business',
    isPassiveIncome: false,
    communityAdoptionCount: 4_210,
    communityAvgScoreImpact: 33,
  }),
  inv('builder', 9, {
    title: 'CD Ladder (Certificates of Deposit)',
    description:
      'Building a CD ladder is a capital-preservation strategy used by Builder-tier users to earn guaranteed returns while maintaining liquidity at predictable intervals.',
    whyThisTier:
      'Guaranteed returns above HYSAs, with a laddering structure that avoids locking up all capital.',
    avgReturn: '4.5–5.5% APY',
    riskLevel: 'very_low',
    minCapital: 500,
    timeHorizon: 'short',
    category: 'savings',
    isPassiveIncome: true,
    communityAdoptionCount: 3_640,
    communityAvgScoreImpact: 17,
  }),
  inv('builder', 10, {
    title: '529 Education Savings Plan',
    description:
      'Parents in the Builder tier frequently explore 529 plans to begin tax-advantaged education savings for children while also growing the family Wealth Score.',
    whyThisTier:
      'Tax-deductible contributions (in many states) + tax-free growth + tax-free qualified withdrawals = powerful compounding for education goals.',
    avgReturn: 'Tax-equivalent ~8–10% (market-based)',
    riskLevel: 'low_medium',
    minCapital: null,
    timeHorizon: 'long',
    category: 'tax',
    isPassiveIncome: false,
    communityAdoptionCount: 3_920,
    communityAvgScoreImpact: 23,
  }),
];

// ─── INVESTOR TIER (Wealth Score 400–549) ──────────────────────────────────────
const INVESTOR_INVESTMENTS: TierInvestment[] = [
  inv('investor', 1, {
    title: 'Rental Property (Single-Family)',
    description:
      'Investor-tier users with sufficient savings explore single-family rental properties as their first real estate income pillar, combining appreciation, cash flow, and tax advantages.',
    whyThisTier:
      'Real estate provides inflation hedging, leverage, depreciation deductions, and a separate income stream all in one vehicle.',
    avgReturn: '8–14% cash-on-cash + appreciation',
    riskLevel: 'medium',
    minCapital: 20_000,
    timeHorizon: 'long',
    category: 'real_estate',
    isPassiveIncome: true,
    communityAdoptionCount: 5_320,
    communityAvgScoreImpact: 48,
  }),
  inv('investor', 2, {
    title: 'Backdoor Roth IRA',
    description:
      'Investor-tier users who exceed Roth IRA income limits frequently explore the Backdoor Roth conversion strategy to maintain tax-free retirement savings.',
    whyThisTier:
      'Preserves tax-free growth even above IRS income thresholds. A key tax efficiency move at this income level.',
    avgReturn: 'Tax-equivalent 2–4% annual improvement',
    riskLevel: 'low',
    minCapital: 7_000,
    timeHorizon: 'long',
    category: 'tax',
    isPassiveIncome: false,
    communityAdoptionCount: 4_180,
    communityAvgScoreImpact: 32,
  }),
  inv('investor', 3, {
    title: 'Real Estate Crowdfunding',
    description:
      'Platforms like Fundrise and RealtyMogul are popular among Investor-tier users who want real estate income without direct property management.',
    whyThisTier:
      'Accesses institutional-quality real estate at $500–$5,000 minimums. Adds income diversification without landlord duties.',
    avgReturn: '6–12% annual returns (platform-dependent)',
    riskLevel: 'medium',
    minCapital: 500,
    timeHorizon: 'medium',
    category: 'real_estate',
    isPassiveIncome: true,
    communityAdoptionCount: 6_740,
    communityAvgScoreImpact: 27,
  }),
  inv('investor', 4, {
    title: 'Solo 401(k) (Self-Employed)',
    description:
      'Investor-tier business owners and freelancers frequently explore the Solo 401(k) for its $69,000 annual contribution limit — far exceeding standard 401(k) limits.',
    whyThisTier:
      'Massive tax-deferred savings opportunity for self-employed individuals. Dramatically reduces taxable income.',
    avgReturn: 'Tax deferral of 22–37% bracket savings',
    riskLevel: 'low',
    minCapital: null,
    timeHorizon: 'long',
    category: 'retirement',
    isPassiveIncome: false,
    communityAdoptionCount: 3_210,
    communityAvgScoreImpact: 36,
  }),
  inv('investor', 5, {
    title: 'Municipal Bonds (Munis)',
    description:
      'Tax-exempt municipal bonds become attractive to Investor-tier users in higher tax brackets — the tax-equivalent yield often beats comparable taxable bonds.',
    whyThisTier:
      'Federal (and often state) tax exemption makes munis extremely efficient for users in the 24%+ tax bracket.',
    avgReturn: '3.5–5% tax-exempt (4.5–7% tax-equivalent at 24%+)',
    riskLevel: 'low',
    minCapital: 5_000,
    timeHorizon: 'medium',
    category: 'market',
    isPassiveIncome: true,
    communityAdoptionCount: 2_840,
    communityAvgScoreImpact: 21,
  }),
  inv('investor', 6, {
    title: 'S-Corp Election',
    description:
      'Investor-tier LLCs generating over $50,000/yr frequently explore S-Corp elections to reduce self-employment tax through the owner-salary / distribution split strategy.',
    whyThisTier:
      'Can save $5,000–$30,000/yr in self-employment taxes. Often the single largest tax reduction at this stage.',
    avgReturn: '$5K–$30K/yr SE tax savings',
    riskLevel: 'low',
    minCapital: null,
    timeHorizon: 'short',
    category: 'tax',
    isPassiveIncome: false,
    communityAdoptionCount: 2_910,
    communityAvgScoreImpact: 42,
  }),
  inv('investor', 7, {
    title: 'Peer-to-Peer Lending',
    description:
      'Platforms like Prosper and LendingClub are explored by Investor-tier users seeking fixed income alternatives above bond yields, accepting moderate credit risk.',
    whyThisTier:
      'Adds an alternative income pillar. Returns above bonds compensate for lack of FDIC insurance.',
    avgReturn: '5–9% net of defaults (varies by grade)',
    riskLevel: 'medium',
    minCapital: 1_000,
    timeHorizon: 'medium',
    category: 'alternative',
    isPassiveIncome: true,
    communityAdoptionCount: 1_930,
    communityAvgScoreImpact: 16,
  }),
  inv('investor', 8, {
    title: 'HELOC for Investment',
    description:
      'Investor-tier homeowners with significant equity sometimes explore HELOCs as low-cost capital for investment opportunities, using home equity strategically.',
    whyThisTier:
      'Interest often tax-deductible when used for investment purposes. Lowest-cost leverage available to most individuals.',
    avgReturn: 'Variable (depends on deployment)',
    riskLevel: 'medium',
    minCapital: null,
    timeHorizon: 'medium',
    category: 'real_estate',
    isPassiveIncome: false,
    communityAdoptionCount: 2_210,
    communityAvgScoreImpact: 22,
  }),
  inv('investor', 9, {
    title: 'International Index Funds',
    description:
      'Adding international developed-market and emerging-market exposure is a diversification move popular among Investor-tier users seeking to reduce US concentration.',
    whyThisTier:
      'Geographic diversification reduces single-country risk. International valuations periodically outperform US markets.',
    avgReturn: '7–11% historical (developed markets)',
    riskLevel: 'medium',
    minCapital: 100,
    timeHorizon: 'long',
    category: 'market',
    isPassiveIncome: false,
    communityAdoptionCount: 4_820,
    communityAvgScoreImpact: 18,
  }),
  inv('investor', 10, {
    title: 'Bitcoin / Ethereum (1–5% Allocation)',
    description:
      'Investor-tier users frequently explore a small crypto allocation (1–5% of portfolio) as a speculative growth position and portfolio diversifier.',
    whyThisTier:
      'Small allocation limits downside risk while providing upside exposure to a growing asset class. Adds a crypto income pillar.',
    avgReturn: 'Highly variable (historical: -80% to +1000%)',
    riskLevel: 'very_high',
    minCapital: 100,
    timeHorizon: 'long',
    category: 'crypto',
    isPassiveIncome: false,
    communityAdoptionCount: 7_920,
    communityAvgScoreImpact: 14,
  }),
];

// ─── GOLD TIER (Wealth Score 550–699) ──────────────────────────────────────────
const GOLD_INVESTMENTS: TierInvestment[] = [
  inv('gold', 1, {
    title: 'Multi-Family Real Estate (2–4 Units)',
    description:
      'Gold-tier users with established credit and capital frequently explore small multi-family properties to generate significant rental income while living in one unit.',
    whyThisTier:
      'House hacking with multi-family dramatically lowers living expenses while building equity and cash flow simultaneously.',
    avgReturn: '10–16% cash-on-cash + appreciation',
    riskLevel: 'medium',
    minCapital: 50_000,
    timeHorizon: 'long',
    category: 'real_estate',
    isPassiveIncome: true,
    communityAdoptionCount: 3_210,
    communityAvgScoreImpact: 56,
  }),
  inv('gold', 2, {
    title: 'Defined Benefit / Pension Plan',
    description:
      'Business-owner Gold-tier users explore Defined Benefit plans for maximum tax-deferred retirement contributions — far exceeding 401(k) limits ($200,000+/yr possible).',
    whyThisTier:
      'At higher income levels, DB plans are the most powerful tax deferral vehicle available. Ideal for high-income self-employed.',
    avgReturn: 'Tax deferral at 32–37% marginal rate',
    riskLevel: 'low',
    minCapital: null,
    timeHorizon: 'long',
    category: 'retirement',
    isPassiveIncome: false,
    communityAdoptionCount: 1_840,
    communityAvgScoreImpact: 44,
  }),
  inv('gold', 3, {
    title: 'Real Estate Syndications',
    description:
      'Accredited Gold-tier investors explore real estate syndications — pooled investments in larger commercial properties — for passive income and depreciation benefits.',
    whyThisTier:
      'Accredited investor status unlocks larger deals with institutional operators. Passive income with paper losses from depreciation.',
    avgReturn: '8–15% preferred return + equity upside',
    riskLevel: 'medium',
    minCapital: 25_000,
    timeHorizon: 'medium',
    category: 'real_estate',
    isPassiveIncome: true,
    communityAdoptionCount: 2_140,
    communityAvgScoreImpact: 38,
  }),
  inv('gold', 4, {
    title: 'Tax-Loss Harvesting (Automated)',
    description:
      'Gold-tier users frequently implement systematic tax-loss harvesting — selling depreciated positions to offset capital gains — often using robo-advisors or direct indexing.',
    whyThisTier:
      'At Gold-tier portfolio sizes, annual tax savings from harvesting can reach $5,000–$20,000. Every dollar of taxes saved = a dollar compounding.',
    avgReturn: '0.5–1.5% annual after-tax improvement',
    riskLevel: 'low',
    minCapital: 50_000,
    timeHorizon: 'long',
    category: 'tax',
    isPassiveIncome: false,
    communityAdoptionCount: 3_820,
    communityAvgScoreImpact: 29,
  }),
  inv('gold', 5, {
    title: 'Private Equity / Venture Capital Funds',
    description:
      'Accredited Gold-tier investors explore PE and VC fund allocations (via platforms like AngelList or SMBX) for illiquid premium returns uncorrelated with public markets.',
    whyThisTier:
      'Illiquidity premium historically produces 3–5% excess returns vs public equity. Appropriate only once liquid reserves are established.',
    avgReturn: '12–20% historical (top quartile)',
    riskLevel: 'high',
    minCapital: 10_000,
    timeHorizon: 'long',
    category: 'alternative',
    isPassiveIncome: false,
    communityAdoptionCount: 1_620,
    communityAvgScoreImpact: 27,
  }),
  inv('gold', 6, {
    title: 'Whole Life / IUL (Infinite Banking)',
    description:
      'Some Gold-tier users explore Whole Life or Indexed Universal Life policies as a tax-advantaged cash-value accumulation vehicle for the Infinite Banking concept.',
    whyThisTier:
      'Cash value grows tax-deferred, loans are tax-free, and death benefit provides estate tax efficiency — but requires long time horizons to outperform alternatives.',
    avgReturn: '4–6% cash value growth',
    riskLevel: 'low',
    minCapital: null,
    timeHorizon: 'long',
    category: 'protection',
    isPassiveIncome: false,
    communityAdoptionCount: 1_980,
    communityAvgScoreImpact: 20,
  }),
  inv('gold', 7, {
    title: 'Opportunity Zone Investments',
    description:
      'Gold-tier users with capital gains frequently explore Qualified Opportunity Zone (QOZ) investments to defer and reduce capital gains taxes while investing in growing communities.',
    whyThisTier:
      'Capital gains deferred until 2026 + reduced if held 5 years + zero tax on QOZ appreciation if held 10 years.',
    avgReturn: 'Variable + capital gains tax elimination on appreciation',
    riskLevel: 'medium',
    minCapital: 10_000,
    timeHorizon: 'long',
    category: 'tax',
    isPassiveIncome: false,
    communityAdoptionCount: 982,
    communityAvgScoreImpact: 33,
  }),
  inv('gold', 8, {
    title: 'Business Acquisition (SBA 7(a) Loan)',
    description:
      'Gold-tier entrepreneurs explore buying an established small business using an SBA 7(a) loan — acquiring proven cash flow with as little as 10% down.',
    whyThisTier:
      'Buying cash-flowing businesses provides immediate income diversification. SBA leverage amplifies ROI significantly.',
    avgReturn: '20–40% cash-on-cash return on equity',
    riskLevel: 'high',
    minCapital: 50_000,
    timeHorizon: 'medium',
    category: 'business',
    isPassiveIncome: false,
    communityAdoptionCount: 1_210,
    communityAvgScoreImpact: 52,
  }),
  inv('gold', 9, {
    title: 'DeFi Staking / Liquidity Provision',
    description:
      'Crypto-holding Gold-tier users explore DeFi protocols (Aave, Compound, Uniswap) for yield generation on existing crypto positions via staking and liquidity provision.',
    whyThisTier:
      'Transforms idle crypto holdings into yield-generating assets. Adds crypto income pillar without new capital deployment.',
    avgReturn: '3–15% APY (varies by protocol and asset)',
    riskLevel: 'high',
    minCapital: 1_000,
    timeHorizon: 'short',
    category: 'crypto',
    isPassiveIncome: true,
    communityAdoptionCount: 3_410,
    communityAvgScoreImpact: 19,
  }),
  inv('gold', 10, {
    title: 'Irrevocable Life Insurance Trust (ILIT)',
    description:
      'Gold-tier users with significant life insurance and estate planning needs explore ILITs to remove insurance proceeds from taxable estates while providing liquidity for heirs.',
    whyThisTier:
      'For estates approaching federal exemption limits, ILITs provide significant estate tax savings while ensuring wealth transfer.',
    avgReturn: 'Estate tax savings (40% rate on amounts above exemption)',
    riskLevel: 'low',
    minCapital: null,
    timeHorizon: 'long',
    category: 'estate',
    isPassiveIncome: false,
    communityAdoptionCount: 840,
    communityAvgScoreImpact: 31,
  }),
];

// ─── PLATINUM + DIAMOND TIER (Wealth Score 700–850) ────────────────────────────
const PLATINUM_DIAMOND_INVESTMENTS: TierInvestment[] = [
  inv('platinum_diamond', 1, {
    title: 'Commercial Real Estate (NNN Leases)',
    description:
      'Platinum/Diamond users explore Triple-Net (NNN) leased commercial properties — tenants pay taxes, insurance, and maintenance — for truly passive income at scale.',
    whyThisTier:
      'NNN leases provide institutional-quality passive income with minimal management. Often 15–25 year leases with creditworthy tenants.',
    avgReturn: '5–8% cap rate + appreciation',
    riskLevel: 'low_medium',
    minCapital: 250_000,
    timeHorizon: 'long',
    category: 'real_estate',
    isPassiveIncome: true,
    communityAdoptionCount: 920,
    communityAvgScoreImpact: 62,
  }),
  inv('platinum_diamond', 2, {
    title: 'Family Limited Partnership (FLP)',
    description:
      'Platinum/Diamond tier users with significant assets explore Family Limited Partnerships to transfer wealth to heirs at valuation discounts while maintaining control.',
    whyThisTier:
      'FLPs can achieve 20–40% valuation discounts for gift/estate tax purposes, dramatically increasing family wealth transfer efficiency.',
    avgReturn: 'Estate tax reduction at 40% rate on discounted value',
    riskLevel: 'low',
    minCapital: 500_000,
    timeHorizon: 'long',
    category: 'estate',
    isPassiveIncome: false,
    communityAdoptionCount: 640,
    communityAvgScoreImpact: 55,
  }),
  inv('platinum_diamond', 3, {
    title: 'Hedge Fund Allocation',
    description:
      'Qualified purchasers ($5M+ investable assets) at the Diamond tier explore hedge fund allocations for market-neutral and absolute return strategies.',
    whyThisTier:
      'True portfolio hedging and alpha generation via strategies unavailable in public markets. Reduces correlation with market downturns.',
    avgReturn: '8–18% net of fees (strategy-dependent)',
    riskLevel: 'high',
    minCapital: 1_000_000,
    timeHorizon: 'medium',
    category: 'alternative',
    isPassiveIncome: false,
    communityAdoptionCount: 410,
    communityAvgScoreImpact: 35,
  }),
  inv('platinum_diamond', 4, {
    title: 'Charitable Remainder Trust (CRT)',
    description:
      'Platinum/Diamond users with highly appreciated assets explore CRTs to sell assets capital-gains-free, receive an income stream, and generate a charitable deduction.',
    whyThisTier:
      'Eliminates capital gains on appreciated assets, provides lifetime income, generates a partial charitable deduction, and reduces estate size.',
    avgReturn: 'Eliminates LTCG + charitable deduction + income stream',
    riskLevel: 'low',
    minCapital: 100_000,
    timeHorizon: 'long',
    category: 'estate',
    isPassiveIncome: true,
    communityAdoptionCount: 580,
    communityAvgScoreImpact: 48,
  }),
  inv('platinum_diamond', 5, {
    title: 'Direct Indexing (Custom Index)',
    description:
      'Platinum-tier users with $500K+ in taxable accounts explore direct indexing — owning individual S&P 500 stocks directly — for maximum tax-loss harvesting efficiency.',
    whyThisTier:
      'Direct indexing generates 1–2% additional annual after-tax return vs ETFs at significant account sizes. The larger the account, the greater the benefit.',
    avgReturn: '1–2% annual after-tax improvement over ETFs',
    riskLevel: 'medium',
    minCapital: 500_000,
    timeHorizon: 'long',
    category: 'tax',
    isPassiveIncome: false,
    communityAdoptionCount: 720,
    communityAvgScoreImpact: 31,
  }),
  inv('platinum_diamond', 6, {
    title: 'Angel Investing / Startup Equity',
    description:
      'Diamond-tier users explore direct angel investments in early-stage companies, often via syndicates, for asymmetric return potential alongside a diversified portfolio.',
    whyThisTier:
      'Asymmetric upside (100x+ possible) with portfolio-level risk management. Angel tax credits in many states add additional return.',
    avgReturn: 'Highly variable (top decile: 25%+ IRR)',
    riskLevel: 'very_high',
    minCapital: 25_000,
    timeHorizon: 'long',
    category: 'business',
    isPassiveIncome: false,
    communityAdoptionCount: 1_140,
    communityAvgScoreImpact: 29,
  }),
  inv('platinum_diamond', 7, {
    title: 'Donor-Advised Fund (DAF)',
    description:
      'Platinum/Diamond users who give charitably explore Donor-Advised Funds for bunching donations, maximising itemised deductions in high-income years, and investing for growth.',
    whyThisTier:
      'Bunching multiple years of giving into one high-income year maximises deduction value. Invested assets grow tax-free until granted.',
    avgReturn: 'Tax deduction at marginal rate + tax-free growth',
    riskLevel: 'none',
    minCapital: 5_000,
    timeHorizon: 'medium',
    category: 'tax',
    isPassiveIncome: false,
    communityAdoptionCount: 1_820,
    communityAvgScoreImpact: 26,
  }),
  inv('platinum_diamond', 8, {
    title: 'Multifamily Apartment Complex',
    description:
      'Platinum-tier investors explore apartment complexes (8–50 units) for institutional-scale passive income, professional property management, and significant depreciation benefits.',
    whyThisTier:
      'Scale provides better lending terms, professional management, and economies of operation unavailable in single-family investing.',
    avgReturn: '12–20% total return (cash flow + appreciation + depreciation)',
    riskLevel: 'medium',
    minCapital: 200_000,
    timeHorizon: 'long',
    category: 'real_estate',
    isPassiveIncome: true,
    communityAdoptionCount: 980,
    communityAvgScoreImpact: 70,
  }),
  inv('platinum_diamond', 9, {
    title: 'Bitcoin Treasury Strategy',
    description:
      'Diamond-tier users with concentrated cash positions sometimes explore a Bitcoin treasury strategy — allocating 1–3% of net worth to BTC as an inflation hedge and store of value.',
    whyThisTier:
      'At Diamond wealth levels, Bitcoin\'s volatility is absorbed by the overall portfolio while providing significant upside optionality and inflation protection.',
    avgReturn: 'Highly variable. Long-term historical CAGR ~80% (with extreme volatility)',
    riskLevel: 'high',
    minCapital: 10_000,
    timeHorizon: 'long',
    category: 'crypto',
    isPassiveIncome: false,
    communityAdoptionCount: 1_430,
    communityAvgScoreImpact: 18,
  }),
  inv('platinum_diamond', 10, {
    title: 'Dynasty Trust / Legacy Planning',
    description:
      'Diamond-tier users with multi-generational wealth goals explore Dynasty Trusts to pass assets to heirs across multiple generations while minimising estate and gift taxes.',
    whyThisTier:
      'Dynasty trusts can shelter assets from estate tax for 100+ years in favorable jurisdictions. The ultimate wealth perpetuation vehicle.',
    avgReturn: 'Eliminates estate tax (40%) on multi-generational transfers',
    riskLevel: 'none',
    minCapital: 1_000_000,
    timeHorizon: 'long',
    category: 'estate',
    isPassiveIncome: false,
    communityAdoptionCount: 320,
    communityAvgScoreImpact: 68,
  }),
];

// ─── Exports ───────────────────────────────────────────────────────────────────

export const ALL_INVESTMENTS: TierInvestment[] = [
  ...STARTER_INVESTMENTS,
  ...BUILDER_INVESTMENTS,
  ...INVESTOR_INVESTMENTS,
  ...GOLD_INVESTMENTS,
  ...PLATINUM_DIAMOND_INVESTMENTS,
];

export function getInvestmentsForTier(tier: string): TierInvestment[] {
  // Map WealthTier to InvestmentTier
  const map: Record<string, string> = {
    starter:  'starter',
    builder:  'builder',
    investor: 'investor',
    gold:     'gold',
    platinum: 'platinum_diamond',
    diamond:  'platinum_diamond',
  };
  const mapped = map[tier] ?? 'starter';
  return ALL_INVESTMENTS.filter(inv => inv.tier === mapped);
}

export function getNextTierInvestments(tier: string): TierInvestment[] {
  const order = ['starter', 'builder', 'investor', 'gold', 'platinum', 'diamond'];
  const idx = order.indexOf(tier);
  if (idx < 0 || idx >= order.length - 1) return [];
  return getInvestmentsForTier(order[idx + 1]);
}
