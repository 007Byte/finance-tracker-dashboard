/**
 * src/config/badges.ts
 * Complete badge registry for WealthUp — 50 badges across 9 categories.
 * All badge definitions are pure data; no UI logic here.
 */

export type BadgeRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type BadgeCategory =
  | 'pillar'
  | 'score'
  | 'tax'
  | 'crypto'
  | 'family'
  | 'community'
  | 'streak'
  | 'security'
  | 'special';

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;            // emoji icon
  rarity: BadgeRarity;
  category: BadgeCategory;
  earnCondition: string;   // human-readable unlock description
}

const RARITY_ORDER: Record<BadgeRarity, number> = {
  common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5,
};

export const BADGE_REGISTRY: BadgeDefinition[] = [

  // ── Pillar Badges ──────────────────────────────────────────────────────────
  {
    id: 'first_pillar',
    name: 'First Pillar',
    description: 'Added your first income stream.',
    icon: '🏛️',
    rarity: 'common',
    category: 'pillar',
    earnCondition: 'Add your first income pillar.',
  },
  {
    id: 'two_pillars',
    name: 'Double Income',
    description: 'You have two income streams working for you.',
    icon: '🏛️🏛️',
    rarity: 'common',
    category: 'pillar',
    earnCondition: 'Add 2 income pillars.',
  },
  {
    id: 'five_pillars',
    name: 'Five Pillars',
    description: 'Diversified income across five streams.',
    icon: '🏰',
    rarity: 'uncommon',
    category: 'pillar',
    earnCondition: 'Add 5 income pillars.',
  },
  {
    id: 'passive_pioneer',
    name: 'Passive Pioneer',
    description: 'Your first passive income stream is live.',
    icon: '💤💰',
    rarity: 'uncommon',
    category: 'pillar',
    earnCondition: 'Add your first passive income pillar.',
  },
  {
    id: 'freedom_day',
    name: 'Freedom Day',
    description: 'Your passive income now covers your expenses.',
    icon: '🦅',
    rarity: 'legendary',
    category: 'pillar',
    earnCondition: 'Passive income ≥ monthly expenses.',
  },
  {
    id: 'seven_pillars',
    name: 'Temple of Wealth',
    description: 'Seven income streams across the board.',
    icon: '🏯',
    rarity: 'rare',
    category: 'pillar',
    earnCondition: 'Add 7 income pillars.',
  },

  // ── Score Badges ───────────────────────────────────────────────────────────
  {
    id: 'score_200',
    name: 'Bronze Builder',
    description: 'Reached the Bronze Wealth Score tier.',
    icon: '🥉',
    rarity: 'common',
    category: 'score',
    earnCondition: 'Reach a Wealth Score of 200.',
  },
  {
    id: 'score_400',
    name: 'Silver Investor',
    description: 'Crossed into the Silver tier.',
    icon: '🥈',
    rarity: 'uncommon',
    category: 'score',
    earnCondition: 'Reach a Wealth Score of 400.',
  },
  {
    id: 'score_550',
    name: 'Gold Creator',
    description: 'Gold tier achievement unlocked.',
    icon: '🥇',
    rarity: 'rare',
    category: 'score',
    earnCondition: 'Reach a Wealth Score of 550.',
  },
  {
    id: 'score_700',
    name: 'Platinum Elite',
    description: 'Platinum level wealth management.',
    icon: '💿',
    rarity: 'epic',
    category: 'score',
    earnCondition: 'Reach a Wealth Score of 700.',
  },
  {
    id: 'score_800',
    name: 'Diamond Legacy',
    description: 'The pinnacle of wealth building.',
    icon: '💎',
    rarity: 'legendary',
    category: 'score',
    earnCondition: 'Reach a Wealth Score of 800.',
  },
  {
    id: 'score_850',
    name: 'Perfect Score',
    description: 'Maximum Wealth Score achieved. An extraordinary achievement.',
    icon: '🌟',
    rarity: 'legendary',
    category: 'score',
    earnCondition: 'Reach the maximum Wealth Score of 850.',
  },

  // ── Tax Badges ─────────────────────────────────────────────────────────────
  {
    id: 'first_tax_vehicle',
    name: 'Tax Starter',
    description: 'Set up your first tax-advantaged account.',
    icon: '🏛️',
    rarity: 'common',
    category: 'tax',
    earnCondition: 'Add your first tax vehicle.',
  },
  {
    id: 'tax_optimizer',
    name: 'Tax Optimizer',
    description: 'All active tax vehicles are fully funded.',
    icon: '💡',
    rarity: 'rare',
    category: 'tax',
    earnCondition: 'Max out all tracked tax vehicles in a single year.',
  },
  {
    id: 'entity_builder',
    name: 'Entity Builder',
    description: 'Completed the Entity Advisor and set up a business structure.',
    icon: '🏢',
    rarity: 'uncommon',
    category: 'tax',
    earnCondition: 'Complete the Entity Advisor questionnaire.',
  },
  {
    id: 'beneficiary_champion',
    name: 'Beneficiary Champion',
    description: 'All beneficiaries are designated and up to date.',
    icon: '🛡️',
    rarity: 'uncommon',
    category: 'tax',
    earnCondition: 'Complete a beneficiary audit with no missing or stale items.',
  },
  {
    id: 'year_end_optimizer',
    name: 'Year-End Pro',
    description: 'Completed all year-end tax optimization checklist items.',
    icon: '📋',
    rarity: 'rare',
    category: 'tax',
    earnCondition: 'Complete 100% of the Year-End Optimizer checklist.',
  },

  // ── Crypto Badges ──────────────────────────────────────────────────────────
  {
    id: 'crypto_pioneer',
    name: 'Crypto Pioneer',
    description: 'Added your first crypto wallet.',
    icon: '₿',
    rarity: 'common',
    category: 'crypto',
    earnCondition: 'Add your first crypto wallet.',
  },
  {
    id: 'diamond_hands',
    name: 'Diamond Hands',
    description: 'Held a crypto position for over a year.',
    icon: '💎🙌',
    rarity: 'uncommon',
    category: 'crypto',
    earnCondition: 'Hold a crypto lot for 365+ days without selling.',
  },
  {
    id: 'defi_explorer',
    name: 'DeFi Explorer',
    description: 'Earning passive yield from DeFi staking.',
    icon: '🌐',
    rarity: 'rare',
    category: 'crypto',
    earnCondition: 'Add a crypto yield income pillar.',
  },
  {
    id: 'form_8949',
    name: 'Tax Reporter',
    description: 'Exported a Form 8949 crypto tax report.',
    icon: '📄',
    rarity: 'uncommon',
    category: 'crypto',
    earnCondition: 'Export at least one Form 8949 CSV report.',
  },
  {
    id: 'multi_chain',
    name: 'Multi-Chain',
    description: 'Tracking wallets across three different blockchains.',
    icon: '⛓️',
    rarity: 'rare',
    category: 'crypto',
    earnCondition: 'Add wallets on 3 different chains.',
  },

  // ── Family Badges ──────────────────────────────────────────────────────────
  {
    id: 'family_builder',
    name: 'Family Builder',
    description: 'Set up a family household profile.',
    icon: '👨‍👩‍👧',
    rarity: 'common',
    category: 'family',
    earnCondition: 'Create a Family household type.',
  },
  {
    id: 'legacy_starter',
    name: 'Legacy Starter',
    description: 'A grandparent profile is part of your household.',
    icon: '🦉',
    rarity: 'uncommon',
    category: 'family',
    earnCondition: 'Add a grandparent profile to your household.',
  },
  {
    id: 'junior_coach',
    name: 'Junior Coach',
    description: 'Set up a child\'s financial profile.',
    icon: '🎓',
    rarity: 'uncommon',
    category: 'family',
    earnCondition: 'Add a Junior (child) profile.',
  },
  {
    id: '529_founder',
    name: '529 Founder',
    description: 'Started a 529 college savings account.',
    icon: '🎓💰',
    rarity: 'uncommon',
    category: 'family',
    earnCondition: 'Add a 529 tax vehicle.',
  },
  {
    id: 'multi_gen',
    name: 'Multi-Gen Legacy',
    description: 'Three generations of family wealth in one household.',
    icon: '🌳',
    rarity: 'epic',
    category: 'family',
    earnCondition: 'Have adult, junior, and grandparent profiles all active.',
  },

  // ── Community Badges ───────────────────────────────────────────────────────
  {
    id: 'strategy_sharer',
    name: 'Strategy Sharer',
    description: 'Shared your first wealth strategy with the community.',
    icon: '📢',
    rarity: 'common',
    category: 'community',
    earnCondition: 'Share your first strategy to the Community Hub.',
  },
  {
    id: 'community_leader',
    name: 'Community Leader',
    description: 'Your strategies have been adopted by 100 other members.',
    icon: '👑',
    rarity: 'epic',
    category: 'community',
    earnCondition: 'Have 100 community adoptions across all your shared strategies.',
  },
  {
    id: 'rising_star',
    name: 'Rising Star',
    description: 'Your strategy hit the community trending list.',
    icon: '⭐',
    rarity: 'rare',
    category: 'community',
    earnCondition: 'Have a strategy trend in the Community Hub.',
  },

  // ── Streak Badges ──────────────────────────────────────────────────────────
  {
    id: 'streak_3',
    name: 'On a Roll',
    description: '3 days in a row — keep it up!',
    icon: '🔥',
    rarity: 'common',
    category: 'streak',
    earnCondition: 'Log in 3 days in a row.',
  },
  {
    id: 'week_warrior',
    name: 'Week Warrior',
    description: '7 consecutive check-ins.',
    icon: '⚡',
    rarity: 'common',
    category: 'streak',
    earnCondition: 'Maintain a 7-day check-in streak.',
  },
  {
    id: 'month_master',
    name: 'Month Master',
    description: '30 days of consistent wealth-building.',
    icon: '🗓️',
    rarity: 'uncommon',
    category: 'streak',
    earnCondition: 'Maintain a 30-day check-in streak.',
  },
  {
    id: 'hundred_days',
    name: '100 Day Builder',
    description: '100 days of unwavering dedication.',
    icon: '💯',
    rarity: 'rare',
    category: 'streak',
    earnCondition: 'Maintain a 100-day check-in streak.',
  },
  {
    id: 'year_legend',
    name: 'Year Legend',
    description: 'A full year of daily wealth-building check-ins.',
    icon: '🏆',
    rarity: 'legendary',
    category: 'streak',
    earnCondition: 'Maintain a 365-day check-in streak.',
  },

  // ── Security Badges ────────────────────────────────────────────────────────
  {
    id: 'security_champion',
    name: 'Security Champion',
    description: 'All security settings are configured and active.',
    icon: '🔐',
    rarity: 'uncommon',
    category: 'security',
    earnCondition: 'Enable Privacy Mode, set a strong PIN, and review all security settings.',
  },
  {
    id: 'privacy_guard',
    name: 'Privacy Guard',
    description: 'Privacy Mode activated.',
    icon: '🕵️',
    rarity: 'common',
    category: 'security',
    earnCondition: 'Enable Privacy Mode.',
  },

  // ── Special / Rare Badges ──────────────────────────────────────────────────
  {
    id: 'first_goal',
    name: 'Goal Setter',
    description: 'Set your first financial goal.',
    icon: '🎯',
    rarity: 'common',
    category: 'special',
    earnCondition: 'Create your first financial goal.',
  },
  {
    id: 'goal_crusher',
    name: 'Goal Crusher',
    description: 'Completed your first financial goal.',
    icon: '🎉',
    rarity: 'uncommon',
    category: 'special',
    earnCondition: 'Mark a goal as completed.',
  },
  {
    id: 'early_adopter',
    name: 'Early Adopter',
    description: 'One of the first to join WealthUp.',
    icon: '🚀',
    rarity: 'epic',
    category: 'special',
    earnCondition: 'Joined WealthUp during the beta period.',
  },
  {
    id: 'level_7',
    name: 'Diamond Ascendant',
    description: 'Reached the highest level in WealthUp.',
    icon: '💎👑',
    rarity: 'legendary',
    category: 'special',
    earnCondition: 'Reach Level 7 (Diamond).',
  },
  {
    id: 'complete_profile',
    name: 'Fully Loaded',
    description: 'All household profile sections are complete.',
    icon: '✅',
    rarity: 'common',
    category: 'special',
    earnCondition: 'Complete all sections of your household profile.',
  },
  {
    id: 'daily_challenge_10',
    name: 'Challenge Accepted',
    description: 'Completed 10 daily challenges.',
    icon: '📦',
    rarity: 'uncommon',
    category: 'special',
    earnCondition: 'Complete 10 daily challenges.',
  },
  {
    id: 'daily_challenge_50',
    name: 'Challenge Champion',
    description: '50 daily challenges conquered.',
    icon: '🏅',
    rarity: 'rare',
    category: 'special',
    earnCondition: 'Complete 50 daily challenges.',
  },
  {
    id: 'net_worth_100k',
    name: 'Six Figures',
    description: 'Net worth crossed $100,000.',
    icon: '💵',
    rarity: 'uncommon',
    category: 'special',
    earnCondition: 'Reach a net worth of $100,000.',
  },
  {
    id: 'net_worth_1m',
    name: 'Millionaire',
    description: 'Net worth crossed $1,000,000.',
    icon: '💰',
    rarity: 'legendary',
    category: 'special',
    earnCondition: 'Reach a net worth of $1,000,000.',
  },
  {
    id: 'first_connection',
    name: 'Connected',
    description: 'Linked your first financial account.',
    icon: '🔗',
    rarity: 'common',
    category: 'special',
    earnCondition: 'Connect your first financial account.',
  },
  {
    id: 'wealth_coins_1000',
    name: 'Coin Collector',
    description: 'Accumulated 1,000 WealthCoins.',
    icon: '🪙',
    rarity: 'uncommon',
    category: 'special',
    earnCondition: 'Earn 1,000 WealthCoins total.',
  },
  {
    id: 'wealth_score_500',
    name: 'Halfway Hero',
    description: 'Halfway to a perfect Wealth Score.',
    icon: '🎗️',
    rarity: 'uncommon',
    category: 'special',
    earnCondition: 'Reach a Wealth Score of 500.',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Pre-computed badge map by category — O(1) lookup
const _badgesByCategory = new Map<BadgeCategory, BadgeDefinition[]>();
for (const badge of BADGE_REGISTRY) {
  const existing = _badgesByCategory.get(badge.category) ?? [];
  existing.push(badge);
  _badgesByCategory.set(badge.category, existing);
}
// Sort each category by rarity after building
for (const [key, badges] of _badgesByCategory.entries()) {
  _badgesByCategory.set(
    key,
    [...badges].sort((a, b) => RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity])
  );
}

/** Get badge definition by ID, or undefined if not found. */
export function getBadgeById(id: string): BadgeDefinition | undefined {
  return BADGE_REGISTRY.find((b) => b.id === id);
}

/** Get all badges in a category, sorted by rarity ascending. */
export function getBadgesByCategory(category: BadgeCategory): BadgeDefinition[] {
  return _badgesByCategory.get(category) ?? [];
}

/** Sort a badge list by rarity (common → legendary). */
export function sortBadgesByRarity(badges: BadgeDefinition[]): BadgeDefinition[] {
  return [...badges].sort((a, b) => RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity]);
}

export const RARITY_COLORS: Record<BadgeRarity, string> = {
  common:    'text-slate-600  bg-slate-100  dark:bg-slate-800  dark:text-slate-300  ring-slate-200  dark:ring-slate-700',
  uncommon:  'text-green-700  bg-green-100  dark:bg-green-900/40 dark:text-green-300 ring-green-300 dark:ring-green-700',
  rare:      'text-blue-700   bg-blue-100   dark:bg-blue-900/40  dark:text-blue-300  ring-blue-300  dark:ring-blue-700',
  epic:      'text-purple-700 bg-purple-100 dark:bg-purple-900/40 dark:text-purple-300 ring-purple-400 dark:ring-purple-700',
  legendary: 'text-amber-700  bg-amber-100  dark:bg-amber-900/40 dark:text-amber-300  ring-amber-400  dark:ring-amber-600',
};

export const RARITY_LABELS: Record<BadgeRarity, string> = {
  common:    'Common',
  uncommon:  'Uncommon',
  rare:      'Rare',
  epic:      'Epic',
  legendary: 'Legendary',
};
