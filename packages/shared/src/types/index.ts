/**
 * WealthUp — Shared TypeScript types
 * Single source of truth for all data models across frontend and backend.
 */

// ─────────────────────────────────────────────
// Enums / Unions
// ─────────────────────────────────────────────

export type HouseholdType =
  | 'single'
  | 'couple'
  | 'family'
  | 'multi_gen'
  | 'business';

export type ProfileRole = 'admin' | 'viewer' | 'contributor' | 'junior';
export type ProfileType = 'adult' | 'child' | 'grandparent';

export type PillarType =
  | 'employment'
  | 'freelance'
  | 'rental'
  | 'dividends'
  | 'interest'
  | 'royalties'
  | 'crypto_yield'
  | 'business'
  | 'pension'
  | 'other';

export type AccountType =
  | 'checking'
  | 'savings'
  | 'investment'
  | 'retirement'
  | 'crypto'
  | 'real_estate'
  | 'credit_card'
  | 'other';

export type TaxVehicleType =
  | '401k'
  | '403b'
  | 'roth_ira'
  | 'traditional_ira'
  | 'hsa'
  | '529'
  | 'solo_401k'
  | 'sep_ira'
  | 'ugma_utma'
  | 'other';

export type CryptoChain =
  | 'bitcoin'
  | 'ethereum'
  | 'solana'
  | 'polygon'
  | 'bnb'
  | 'avalanche'
  | 'other';

export type GoalStatus = 'active' | 'completed' | 'paused';

export type WealthTier =
  | 'starter'    // 0–199
  | 'builder'    // 200–399
  | 'investor'   // 400–549
  | 'gold'       // 550–699
  | 'platinum'   // 700–799
  | 'diamond';   // 800–850

// ─────────────────────────────────────────────
// Core Data Models
// ─────────────────────────────────────────────

export interface Household {
  id: string;
  created_at: string;
  household_type: HouseholdType;
  name: string;
  wealth_score: number;
  xp: number;
  level: number;
  wealth_coins: number;
}

export interface Profile {
  id: string;
  household_id: string;
  role: ProfileRole;
  profile_type: ProfileType;
  display_name: string;
  avatar_character: string;
  avatar_tier_skin: string;
  avatar_accessories: AvatarAccessories;
  wealth_score: number;
  xp: number;
  level: number;
  created_at: string;
}

export interface AvatarAccessories {
  hat?: string;
  outfit?: string;
  aura?: string;
  badge?: string;
  background?: string;
}

export interface IncomePillar {
  id: string;
  profile_id: string;
  type: PillarType;
  name: string;
  monthly_amount: number;
  is_passive: boolean;
  created_at: string;
}

export interface Account {
  id: string;
  profile_id: string;
  type: AccountType;
  institution: string;
  nickname: string;
  balance: number;
  currency: string;
  is_asset: boolean;
  plaid_account_id: string | null;
  last_synced: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  account_id: string;
  profile_id: string;
  amount: number; // negative = expense, positive = income
  category: string;
  description: string;
  date: string;
  is_recurring: boolean;
  created_at: string;
}

export interface Goal {
  id: string;
  profile_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null;
  category: string;
  status: GoalStatus;
  created_at: string;
}

export interface TaxVehicle {
  id: string;
  profile_id: string;
  type: TaxVehicleType;
  institution: string;
  annual_contribution_limit: number;
  ytd_contribution: number;
  balance: number;
  year: number;
}

export interface CryptoWallet {
  id: string;
  profile_id: string;
  chain: CryptoChain;
  wallet_address: string; // PUBLIC address only — NEVER private key
  nickname: string;
  balance_native: number;
  balance_usd: number;
  last_synced: string | null;
}

export interface XpEvent {
  id: string;
  profile_id: string;
  event_type: string;
  xp_earned: number;
  coins_earned: number;
  description: string;
  created_at: string;
}

export interface Badge {
  id: string;
  profile_id: string;
  badge_id: string;
  earned_at: string;
}

// ─────────────────────────────────────────────
// Wealth Score
// ─────────────────────────────────────────────

export interface WealthScoreInputs {
  monthly_income: number;
  income_stream_count: number;
  passive_income_ratio: number;
  monthly_savings: number;
  emergency_fund_months: number;
  total_debt: number;
  annual_income: number;
  has_investments: boolean;
  investment_account_count: number;
  uses_tax_advantaged_accounts: boolean;
  effective_tax_rate: number;
}

export interface WealthScoreResult {
  total: number;
  tier: WealthTier;
  breakdown: {
    income_diversification: number;
    savings_rate: number;
    emergency_fund: number;
    debt_to_income: number;
    investment_activity: number;
    tax_efficiency: number;
  };
}

// ─────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────

export interface AuthSession {
  token: string;
  household_id: string;
  profile_id: string;
  role: ProfileRole;
  expires_at: number; // Unix timestamp in ms
}

export interface LoginCredentials {
  household_id: string;
  pin: string;
}

export interface SetupPayload {
  household_name: string;
  household_type: HouseholdType;
  admin_display_name: string;
  pin: string;
  /** Cloud mode: email for Supabase Auth signup */
  email?: string;
  /** Cloud mode: password for Supabase Auth signup (replaces PIN) */
  password?: string;
}

/** Cloud mode login credentials (email + password via Supabase Auth) */
export interface CloudLoginCredentials {
  email: string;
  password: string;
}

// ─────────────────────────────────────────────
// API Response Shapes
// ─────────────────────────────────────────────

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}



// ─────────────────────────────────────────────
// Gamification
// ─────────────────────────────────────────────

export type XpEventType =
  | 'connect_account'
  | 'add_pillar'
  | 'hit_goal'
  | 'improve_score'
  | 'daily_checkin'
  | 'complete_tax_action'
  | 'add_crypto_wallet'
  | 'share_strategy'
  | 'strategy_adopted';

export interface LevelDefinition {
  level: number;
  name: string;
  min_xp: number;
  max_xp: number;
}

export const LEVELS: LevelDefinition[] = [
  { level: 1, name: 'Starter',       min_xp: 0,      max_xp: 499 },
  { level: 2, name: 'Builder',       min_xp: 500,    max_xp: 1499 },
  { level: 3, name: 'Climber',       min_xp: 1500,   max_xp: 3499 },
  { level: 4, name: 'Investor',      min_xp: 3500,   max_xp: 7499 },
  { level: 5, name: 'Wealth Creator', min_xp: 7500,  max_xp: 14999 },
  { level: 6, name: 'Elite',         min_xp: 15000,  max_xp: 29999 },
  { level: 7, name: 'Diamond',       min_xp: 30000,  max_xp: Infinity },
];

export const XP_REWARDS: Record<XpEventType, { xp: number; coins: number }> = {
  connect_account:    { xp: 50,  coins: 5 },
  add_pillar:         { xp: 100, coins: 10 },
  hit_goal:           { xp: 150, coins: 15 },
  improve_score:      { xp: 25,  coins: 2 },
  daily_checkin:      { xp: 10,  coins: 1 },
  complete_tax_action: { xp: 75, coins: 7 },
  add_crypto_wallet:  { xp: 50,  coins: 5 },
  share_strategy:     { xp: 100, coins: 10 },
  strategy_adopted:   { xp: 25,  coins: 2 },
};

export function getLevelForXp(xp: number): LevelDefinition {
  return LEVELS.slice().reverse().find((l) => xp >= l.min_xp) ?? LEVELS[0];
}

export function getWealthTier(score: number): WealthTier {
  if (score >= 800) return 'diamond';
  if (score >= 700) return 'platinum';
  if (score >= 550) return 'gold';
  if (score >= 400) return 'investor';
  if (score >= 200) return 'builder';
  return 'starter';
}

// ─────────────────────────────────────────────
// Phase 3 — Tax Hub + Crypto
// ─────────────────────────────────────────────

export type CostBasisMethod = 'fifo' | 'lifo' | 'specific_id';
export type HoldingPeriod = 'short' | 'long'; // < 1yr = short, >= 1yr = long

export interface CostBasisEntry {
  id: string;
  profile_id: string;
  coin: string;              // e.g. 'BTC', 'ETH'
  quantity: number;
  price_paid_usd: number;    // per-unit cost
  total_cost_usd: number;    // quantity × price_paid_usd
  acquired_date: string;     // ISO date
  exchange_or_wallet: string;
  sold: boolean;
  sold_date: string | null;
  sold_price_usd: number | null;  // per-unit sale price
  realized_gain_usd: number | null;
  holding_period: HoldingPeriod | null;
  method: CostBasisMethod;
  created_at: string;
}

export interface BeneficiaryItem {
  id: string;
  profile_id: string;
  account_type: string;      // '401k', 'roth_ira', 'life_insurance', etc.
  institution: string;
  is_designated: boolean;
  last_reviewed: string | null;  // ISO date
  notes: string;
}

export interface EntityAdvisorAnswers {
  has_self_employment: boolean;
  income_range: 'under_40k' | '40k_80k' | '80k_150k' | 'over_150k';
  has_employees: boolean;
  primary_reason: 'liability' | 'tax_savings' | 'both';
  has_rental_properties: boolean;
}

export interface EntityRecommendation {
  structure: 'Sole Proprietor' | 'Single-Member LLC' | 'S-Corporation' | 'C-Corporation' | 'LLC + S-Corp Election';
  reason: string;
  estimated_annual_savings: number | null;
  next_steps: string[];
}

export interface CryptoHolding {
  coin: string;
  symbol: string;
  quantity: number;
  current_price_usd: number;
  total_value_usd: number;
  change_24h_pct: number;
  chain: CryptoChain;
  wallet_id: string;
}

// ─────────────────────────────────────────────
// Phase 4 — Gamification + Avatars
// ─────────────────────────────────────────────

export type DailyChallengeDifficulty = 'easy' | 'medium' | 'hard';

export interface DailyChallengeDefinition {
  id: string;
  text: string;
  difficulty: DailyChallengeDifficulty;
  xp: number;
  category: string;
}

export interface EarnedBadge {
  badge_id: string;
  earned_at: string;  // ISO date string
}

export interface AvatarState {
  character: string;       // BaseCharacter id
  tier_skin: string;       // WealthTier key (auto-applied)
  outfit: string;          // WardrobeItem id
  accessory: string | null;
  background: string;      // WardrobeItem id
  effect: string;          // WardrobeItem id (aura)
}

// ─────────────────────────────────────────────
// Phase 5 — Community Hub
// ─────────────────────────────────────────────

export type StrategyCategory =
  | 'tax'
  | 'pillar'
  | 'investment'
  | 'savings'
  | 'debt'
  | 'crypto'
  | 'protection';

export type StrategyDifficulty = 'easy' | 'medium' | 'hard';

export type SavedStrategyStatus = 'not_started' | 'in_progress' | 'completed';

export interface CommunityStrategy {
  id: string;
  contributor_profile_id: string | null;   // null = seeded/verified content
  title: string;
  description: string;
  category: StrategyCategory;
  tier: WealthTier;
  difficulty: StrategyDifficulty;
  time_to_results: string;                  // e.g. "1–3 months"
  is_verified: boolean;
  upvotes: number;
  adoption_count: number;
  avg_score_improvement: number | null;
  created_at: string;
  is_active: boolean;
  // Virtual: populated by JOIN or client-side
  sharedByCharacter?: string;              // avatar character id
  sharedByTier?: WealthTier;
  isSaved?: boolean;
  isUpvoted?: boolean;
}

export interface SavedStrategy {
  id: string;
  profile_id: string;
  strategy_id: string;
  status: SavedStrategyStatus;
  score_before: number | null;
  score_after: number | null;
  started_at: string | null;
  completed_at: string | null;
  // Hydrated from join
  strategy?: CommunityStrategy;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  tier: WealthTier | 'all';
  duration_days: number;
  participant_count: number;
  category: StrategyCategory;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  // Virtual
  isJoined?: boolean;
  progress?: number;    // 0–100
}

export interface PiiCheckResult {
  clean: boolean;
  reason?: string;
}

// ─────────────────────────────────────────────
// Phase 6 — Investment Intelligence
// ─────────────────────────────────────────────

export type InvestmentTier = 'starter' | 'builder' | 'investor' | 'gold' | 'platinum_diamond';

export type InvestmentRisk =
  | 'none'
  | 'very_low'
  | 'low'
  | 'low_medium'
  | 'medium'
  | 'high'
  | 'very_high';

export type InvestmentTimeHorizon = 'immediate' | 'short' | 'medium' | 'long';

export type InvestmentCategory =
  | 'savings'
  | 'retirement'
  | 'market'
  | 'real_estate'
  | 'business'
  | 'protection'
  | 'tax'
  | 'crypto'
  | 'alternative'
  | 'estate';

export type UserInvestmentStatus = 'active' | 'paused' | 'exited';

export interface TierInvestment {
  id: string;
  tier: InvestmentTier;
  rank: number;
  title: string;
  description: string;
  whyThisTier: string;
  avgReturn: string;
  riskLevel: InvestmentRisk;
  minCapital: number | null;
  timeHorizon: InvestmentTimeHorizon;
  category: InvestmentCategory;
  isPassiveIncome: boolean;
  communityAdoptionCount: number;
  communityAvgScoreImpact: number;
  disclaimer: string;
}

export interface UserInvestment {
  id: string;
  profile_id: string;
  investment_id: string;
  started_at: string;
  score_at_start: number;
  status: UserInvestmentStatus;
  score_at_review: number | null;
  review_date: string | null;
  notes: string | null;
}

export interface MatchedInvestment extends TierInvestment {
  matchScore: number;           // 0–100 personalised relevance
  isSaved?: boolean;
  userInvestment?: UserInvestment;
}

export interface MatchProfileInput {
  tier: WealthTier;
  existingPillars: PillarType[];
  liquidSavings: number;
  monthlyIncome: number;
  debtToIncome: number;
  hasCrypto: boolean;
  taxVehicleUtilization: number;
  isBusinessOwner: boolean;
  wealthScore: number;
}

// ─────────────────────────────────────────────
// Phase 7 — AI Coach + Social Sharing
// ─────────────────────────────────────────────

/** Aggregated, anonymised profile context sent to the AI coach.
 *  SECURITY: NO raw account numbers, balances, transactions, or wallet addresses. */
export interface CoachContext {
  tier: WealthTier;
  wealthScore: number;
  pillarCount: number;
  pillarTypes: PillarType[];
  savingsRatePercent: number;
  debtToIncomePercent: number;
  taxVehiclesUtilized: number;        // count only
  cryptoHoldings: boolean;
  topWeaknessCategory: string;        // e.g. 'emergency_fund'
  householdType: HouseholdType;
  level: number;
  currentChallenges: string[];        // goal/challenge titles — no amounts
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export type NudgeType =
  | 'score_drop'
  | 'approaching_tax_deadline'
  | 'goal_milestone'
  | 'tier_change'
  | 'streak_risk'
  | 'investment_review';

export interface AiNudge {
  id: string;
  type: NudgeType;
  title: string;
  body: string;
  cta?: string;
  ctaTab?: string;
  createdAt: Date;
  dismissed: boolean;
}

export type ShareTarget = 'copy_image' | 'download' | 'copy_link' | 'instagram' | 'whatsapp' | 'twitter';

export interface ReferralRecord {
  id: string;
  referral_code: string;
  referrer_profile_id: string;
  referee_email: string | null;
  status: 'pending' | 'completed';
  xp_awarded: number;
  created_at: string;
  completed_at: string | null;
}
