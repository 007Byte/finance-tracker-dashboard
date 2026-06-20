-- ═══════════════════════════════════════════════════════════════════════════════
-- Migration 003: Seed Community Strategies + Challenges
--
-- 30 CFP-verified strategies (5 per tier × 6 tiers) + 5 community challenges.
-- These are demo/fallback data used until user-generated content accumulates.
-- All seed strategies have contributor_profile_id = NULL (system-generated).
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── Starter Strategies (0–199) ──────────────────────────────────────────────

INSERT INTO community_strategies (title, description, category, tier, difficulty, time_to_results, is_verified, upvotes, adoption_count, avg_score_improvement, is_active, created_at)
VALUES
  ('Open a High-Yield Savings Account',
   'Move your emergency fund from a checking account to an HYSA earning 4–5% APY. Takes 10 minutes online. Your emergency fund works for you while it sits.',
   'savings', 'starter', 'easy', '1 month', true, 3842, 12540, 18, true, '2025-01-01T00:00:00Z'),

  ('Automate Your $1,000 Emergency Fund First',
   'Set up a $100/month auto-transfer to savings until you hit $1,000. This alone can add 15–20 points to your Wealth Score by covering the Emergency Fund pillar.',
   'savings', 'starter', 'easy', '3–6 months', true, 2910, 9887, 22, true, '2025-01-01T00:00:00Z'),

  ('Add Your Job as Your First Income Pillar',
   'Log your W-2 income as your Primary Employment pillar. This is often worth 15+ Wealth Score points just for tracking. Knowing your number is the first step.',
   'pillar', 'starter', 'easy', '1 month', true, 4100, 15820, 15, true, '2025-01-01T00:00:00Z'),

  ('Do a 30-Day Spending Audit',
   'Track every dollar for 30 days. Most people find 10–20% of spending they didn''t know about. Reducing one recurring subscription can free $100+/month for savings.',
   'savings', 'starter', 'easy', '1–3 months', true, 2675, 7320, 12, true, '2025-01-01T00:00:00Z'),

  ('Pay Off One High-Interest Debt This Quarter',
   'Target your highest-APR debt (usually credit card). Pay it off in 90 days using the avalanche method. Eliminating a 24% APR debt is equivalent to a guaranteed 24% return.',
   'debt', 'starter', 'medium', '3 months', true, 3200, 6100, 28, true, '2025-01-01T00:00:00Z'),

-- ─── Builder Strategies (200–399) ────────────────────────────────────────────

  ('Open a Roth IRA and Invest in an Index Fund',
   'Open a Roth IRA (Fidelity, Vanguard, or Schwab — all free). Invest in FZROX or VTI. Even $50/month compounds massively over 20+ years. Tax-free growth, tax-free withdrawals at retirement.',
   'tax', 'builder', 'easy', '1 year+', true, 5840, 18920, 35, true, '2025-01-01T00:00:00Z'),

  ('Contribute Enough to 401(k) to Get Full Employer Match',
   'If your employer matches 3%, contribute at least 3%. It''s an immediate 100% return. Not doing this leaves guaranteed money on the table. This alone can add 20–30 Wealth Score points.',
   'tax', 'builder', 'easy', '1 month', true, 6210, 22300, 30, true, '2025-01-01T00:00:00Z'),

  ('Start a Side Hustle as Your Second Income Pillar',
   'Add a side income stream — freelance, tutoring, reselling, pet sitting. Even $300/month creates a second pillar. Users in this tier who added a second pillar averaged +22 Wealth Score points.',
   'pillar', 'builder', 'medium', '1–3 months', true, 3720, 8940, 22, true, '2025-01-01T00:00:00Z'),

  ('Refinance or Negotiate Your Largest Debt',
   'Call your auto/student loan servicer and ask for a lower rate or refinance if rates dropped. A 2% reduction on a $30k loan saves $600+/year. This improves your debt-to-income score.',
   'debt', 'builder', 'medium', '1–3 months', true, 2890, 5430, 18, true, '2025-01-01T00:00:00Z'),

  ('Build Your Emergency Fund to 3 Months of Expenses',
   'The Builder tier target is 3 months. Calculate your monthly essential expenses, multiply by 3, and make that your HYSA target. Completing this adds ~25 points to your Emergency Fund score.',
   'savings', 'builder', 'medium', '6–12 months', true, 3450, 11200, 25, true, '2025-01-01T00:00:00Z'),

-- ─── Investor Strategies (400–549) ───────────────────────────────────────────

  ('Open an HSA and Invest the Balance',
   'If you have a high-deductible health plan, open an HSA. Contribute the max ($4,150 individual / $8,300 family in 2025). Invest in index funds. Triple tax advantage: deductible contributions, tax-free growth, tax-free qualified withdrawals.',
   'tax', 'investor', 'medium', '1 year+', true, 4120, 9680, 40, true, '2025-01-01T00:00:00Z'),

  ('Add Dividend Income as a Third Pillar',
   'Build a dividend portfolio (SCHD, VYM, or individual dividend stocks). $50k in SCHD at 3.5% yield = $1,750/year in passive income. This adds the Dividend pillar and pushes your Income Diversification score.',
   'pillar', 'investor', 'medium', '1 year+', true, 3880, 7840, 32, true, '2025-01-01T00:00:00Z'),

  ('Tax-Loss Harvest Your Brokerage Account in November',
   'Before year-end, review your taxable brokerage for unrealized losses. Sell losers to offset gains (and up to $3k ordinary income). Immediately reinvest in a similar (not identical) fund. Saves on current-year taxes with no change to long-term allocation.',
   'tax', 'investor', 'hard', 'This tax year', true, 2940, 4820, 28, true, '2025-01-01T00:00:00Z'),

  ('Maximize Your 401(k) Annual Contribution',
   'Push contributions to the IRS limit ($23,000 in 2025). This reduces taxable income dollar-for-dollar. A $23k contribution at 22% bracket = $5,060 in immediate tax savings.',
   'tax', 'investor', 'medium', '1 year', true, 5010, 13400, 38, true, '2025-01-01T00:00:00Z'),

  ('Open a Solo 401(k) if You Have Self-Employment Income',
   'If you have any 1099 or freelance income, open a Solo 401(k). You can contribute up to $69k/year (2025) as both employer and employee. The tax savings on $20k of self-employment income can exceed $7,000.',
   'tax', 'investor', 'hard', '1 year', true, 2680, 4100, 45, true, '2025-01-01T00:00:00Z'),

-- ─── Gold / Wealth Creator Strategies (550–699) ─────────────────────────────

  ('Form an LLC for Side or Business Income',
   'With $80k+ in self-employment or rental income, an LLC provides liability protection and opens the door to S-Corp election. Average tax savings with S-Corp election at this income level: $8,000–$15,000/year.',
   'protection', 'gold', 'hard', '3–6 months', true, 3140, 4890, 42, true, '2025-01-01T00:00:00Z'),

  ('Add Rental Real Estate as a Passive Income Pillar',
   'A single rental property at 1% rule ($200k home, $2k/month rent) can net $8,000–$12,000/year after expenses. This adds Real Estate as an income pillar and access to depreciation deductions that offset other income.',
   'pillar', 'gold', 'hard', '1 year+', true, 2970, 3840, 48, true, '2025-01-01T00:00:00Z'),

  ('Open a 529 for Your Child''s Education',
   'Contribute $500/month to a 529 plan. Many states offer full state tax deductions on contributions. $500/month started at birth = $185k+ by age 18 at 7% average growth. No college savings can cost 10x more.',
   'tax', 'gold', 'easy', '1 year+', true, 3680, 7210, 22, true, '2025-01-01T00:00:00Z'),

  ('Do a Full Beneficiary Audit',
   'Review beneficiaries on all accounts: 401k, IRA, life insurance, bank accounts. Outdated beneficiary designations override your will. This takes 2 hours and protects everything you''ve built.',
   'protection', 'gold', 'easy', '1 month', true, 2540, 5640, 15, true, '2025-01-01T00:00:00Z'),

  ('Add Small-Cap International Exposure to Your Portfolio',
   'Allocate 15–20% of investment portfolio to international small-cap (VXUS or similar). Historically outperforms US-only portfolios over 20-year periods with reduced correlation. Diversification that actually works.',
   'investment', 'gold', 'medium', '3 years+', true, 2180, 3420, 18, true, '2025-01-01T00:00:00Z'),

-- ─── Platinum / Elite Strategies (700–799) ───────────────────────────────────

  ('Elect S-Corporation Tax Treatment on Your LLC',
   'Once your LLC profit exceeds $80k, S-Corp election can save significant SE taxes. With $120k profit, paying yourself $60k salary and $60k distribution eliminates SE tax on the distribution — saving ~$9,000/year.',
   'tax', 'platinum', 'hard', '1 year', true, 2340, 2840, 38, true, '2025-01-01T00:00:00Z'),

  ('Add Private REITs or Syndications for Real Estate Exposure',
   'Accredited investor platforms (Fundrise, CrowdStreet) offer 7–12% targeted returns with quarterly distributions. Diversifies into commercial real estate without landlord responsibilities. Minimum $10k–$25k.',
   'investment', 'platinum', 'hard', '1 year+', true, 1840, 1920, 32, true, '2025-01-01T00:00:00Z'),

  ('Implement a Backdoor Roth IRA Strategy',
   'If you earn too much for direct Roth IRA contributions (>$161k single / >$240k married in 2025), contribute to a traditional IRA then convert to Roth. Legal, IRS-approved tax optimization for high earners.',
   'tax', 'platinum', 'hard', '1 year', true, 2960, 3840, 44, true, '2025-01-01T00:00:00Z'),

  ('Build a Business as Your 4th or 5th Income Pillar',
   'At the Platinum level, users who added a business income pillar grew their Wealth Score fastest — average +58 points over 12 months. Even a small business generating $30k/year in profit adds significant Income Diversification.',
   'pillar', 'platinum', 'hard', '1 year+', true, 1720, 1540, 58, true, '2025-01-01T00:00:00Z'),

  ('Get a Full Estate Planning Package Done',
   'At this wealth level, a will, trust, and healthcare directive are essential. A revocable living trust avoids probate and keeps assets private. Cost: $1,500–$3,000 with a good estate attorney — worth 100x at your asset level.',
   'protection', 'platinum', 'medium', '3 months', true, 2120, 2680, 20, true, '2025-01-01T00:00:00Z'),

-- ─── Diamond / Legacy Strategies (800–850) ───────────────────────────────────

  ('Build a Family Investment Trust for Multi-Generational Wealth',
   'A family limited partnership or irrevocable trust can hold appreciating assets outside your estate. Assets transferred now avoid future estate taxes on growth. Works best with assets expected to appreciate significantly.',
   'protection', 'diamond', 'hard', '3–5 years', true, 1340, 840, 25, true, '2025-01-01T00:00:00Z'),

  ('Achieve Financial Freedom Day — Passive > Active Income',
   'The ultimate Diamond milestone: when your passive income (dividends, rental, business distributions) exceeds your living expenses. Track this monthly. Users who hit this milestone average a Wealth Score above 820.',
   'pillar', 'diamond', 'hard', '5 years+', true, 4120, 1240, 50, true, '2025-01-01T00:00:00Z'),

  ('Establish a Donor-Advised Fund for Philanthropic Giving',
   'A DAF lets you donate appreciated assets (avoiding capital gains), get the full tax deduction now, then distribute to charities over time. Gates Foundation, Fidelity Charitable, Schwab Charitable all offer free accounts. Minimum $5k.',
   'tax', 'diamond', 'medium', '1 year', true, 1580, 920, 15, true, '2025-01-01T00:00:00Z'),

  ('Use Crypto as a 5th or 6th Income Pillar via DeFi Yield',
   'At the Diamond level, allocating 5–10% of portfolio to BTC/ETH and earning 3–8% yield via reputable DeFi protocols adds a crypto pillar. Hedges against dollar debasement and adds the Crypto pillar to your diversification score.',
   'crypto', 'diamond', 'hard', '6–12 months', true, 2340, 1420, 22, true, '2025-01-01T00:00:00Z'),

  ('Hire a Fee-Only CFP for Annual Comprehensive Financial Review',
   'At Diamond tier complexity (multiple entities, real estate, business), an annual $2,000–$5,000 fee-only CFP review typically identifies $15,000–$40,000 in annual optimization. The ROI is often 5–10x. No conflicts of interest.',
   'investment', 'diamond', 'easy', '1 year', true, 1920, 1080, 35, true, '2025-01-01T00:00:00Z');


-- ─── Community Challenges ────────────────────────────────────────────────────

INSERT INTO community_challenges (title, description, tier, duration_days, participant_count, category, starts_at, ends_at, is_active)
VALUES
  ('30-Day Emergency Fund Sprint',
   'Set aside at least $500 toward your emergency fund this month. Track deposits and share your progress. Every dollar counts — many users reported completing their $1,000 starter fund during this challenge.',
   'starter', 30, 8420, 'savings', '2026-03-01T00:00:00Z', '2026-03-31T23:59:59Z', true),

  ('First Income Pillar Challenge',
   'Add your very first income pillar this month. It can be your day job, a side gig, rental income, dividends — anything. Just log it. Completing this challenge earns 150 XP + the First Pillar badge.',
   'starter', 30, 6180, 'pillar', '2026-03-01T00:00:00Z', '2026-03-31T23:59:59Z', true),

  ('Max One Tax Vehicle This Month',
   'Choose one tax-advantaged account (Roth IRA, HSA, 401k) and make a meaningful contribution toward this year''s limit. Even $500 moved into a Roth IRA is a real step toward tax-free retirement income.',
   'builder', 30, 4240, 'tax', '2026-03-01T00:00:00Z', '2026-03-31T23:59:59Z', true),

  ('Score 50 Points in 60 Days',
   'The 60-Day Score Sprint: improve your Wealth Score by 50+ points over the next two months. Achievable at any tier by combining savings improvements, debt paydown, new income pillars, and tax actions.',
   'all', 60, 12840, 'investment', '2026-03-01T00:00:00Z', '2026-04-29T23:59:59Z', true),

  ('2-Hour Beneficiary Audit',
   'Spend 2 hours this weekend auditing all beneficiary designations across your 401k, IRA, life insurance, and bank accounts. This simple action protects your entire financial legacy.',
   'gold', 7, 2980, 'protection', '2026-03-01T00:00:00Z', '2026-03-07T23:59:59Z', true);
