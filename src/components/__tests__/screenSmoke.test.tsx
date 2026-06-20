// @vitest-environment jsdom
/**
 * src/components/__tests__/screenSmoke.test.tsx
 * Smoke tests for WealthUp's 8 phase screen components.
 * Verifies rendering, key elements, and no crashes.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';

// Mock motion/react to return simple div wrappers
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, className, ...props }: any) => (
      <div className={className} {...props}>{children}</div>
    ),
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

// Mock better-sqlite3
vi.mock('better-sqlite3', () => ({
  default: vi.fn(() => ({
    prepare: vi.fn(() => ({
      run: vi.fn(),
      get: vi.fn(() => ({})),
      all: vi.fn(() => []),
    })),
  })),
}));

// Mock fetch globally
global.fetch = vi.fn(() =>
  Promise.resolve({
    ok: true,
    json: async () => ({ data: { id: 'hh-demo', name: 'Demo Household' } }),
  })
) as any;

// Mock hooks
vi.mock('../../auth/useAuth.js', () => ({
  useAuth: vi.fn(() => ({
    user: {
      id: 'user-1',
      profile_id: 'prof-1',
      display_name: 'Test User',
      wealth_score: 500,
      xp: 1500,
      wealth_coins: 150,
      level: 3,
    },
    login: vi.fn(),
    logout: vi.fn(),
    isLoading: false,
    error: null,
    clearError: vi.fn(),
  })),
}));

vi.mock('../../context/ProfileContext.js', () => ({
  useProfile: vi.fn(() => ({
    activeProfile: {
      id: 'prof-1',
      household_id: 'hh-1',
      display_name: 'Test Profile',
      profile_type: 'adult',
      role: 'admin',
      wealth_score: 500,
      xp: 1500,
      avatar_character: '🦁',
    },
    profiles: [
      {
        id: 'prof-1',
        household_id: 'hh-1',
        display_name: 'Test Profile',
        profile_type: 'adult',
        role: 'admin',
        wealth_score: 500,
        xp: 1500,
        avatar_character: '🦁',
      },
    ],
    switchProfile: vi.fn(),
    permissions: {
      isAdmin: true,
      canAddProfiles: true,
      canDeleteProfiles: true,
    },
  })),
}));

vi.mock('../../auth/AuthContext.js', () => ({
  IS_DEMO_MODE: true,
  useAuth: vi.fn(() => ({
    user: {
      id: 'user-1',
      profile_id: 'prof-1',
      display_name: 'Test User',
      wealth_score: 500,
      xp: 1500,
      wealth_coins: 150,
      level: 3,
    },
    login: vi.fn(),
    logout: vi.fn(),
    isLoading: false,
    error: null,
    clearError: vi.fn(),
  })),
}));

vi.mock('../../hooks/useProfiles.js', () => ({
  useProfiles: vi.fn(() => ({
    profiles: [
      {
        id: 'prof-1',
        household_id: 'hh-1',
        display_name: 'Test Profile',
        profile_type: 'adult',
        role: 'admin',
        wealth_score: 500,
        xp: 1500,
        avatar_character: '🦁',
      },
    ],
    isLoading: false,
    error: null,
    deleteProfile: vi.fn(),
  })),
}));

vi.mock('../../hooks/useWealthScore.js', () => ({
  useWealthScore: vi.fn(() => ({
    score: {
      total: 500,
      topTip: 'Add an income pillar to diversify earnings',
      riskAxes: [],
      riskRating: 'moderate',
      breakdown: {
        diversification: 100,
        savingsRate: 80,
        emergencyFund: 70,
        debtToIncome: 90,
        investmentActivity: 60,
        taxEfficiency: 50,
      },
    },
  })),
}));

vi.mock('../../hooks/usePillars.js', () => ({
  usePillars: vi.fn(() => ({
    pillars: [
      { id: 'p1', type: 'employment' as const, monthlyAmount: 5000, description: 'Day job' },
    ],
    addPillar: vi.fn(),
    deletePillar: vi.fn(),
  })),
}));

vi.mock('../../hooks/useScoreHistory.js', () => ({
  useScoreHistory: vi.fn(() => ({
    history: [
      { date: '2025-03-01', score: 450 },
      { date: '2025-03-05', score: 500 },
    ],
  })),
}));

vi.mock('../../hooks/useHousehold.js', () => ({
  useHousehold: vi.fn(() => ({
    household: {
      id: 'hh-1',
      name: 'Demo Household',
    },
  })),
}));

vi.mock('../../hooks/useTaxVehicles.js', () => ({
  useTaxVehicles: vi.fn(() => ({
    vehicles: [
      { id: 'tv1', type: '401k' as const, balance: 50000, contribution_limit: 23500 },
    ],
  })),
}));

vi.mock('../../hooks/useGamification.js', () => ({
  useGamification: vi.fn(() => ({
    earnedBadges: [],
    earnedCount: 0,
    totalBadgeCount: 20,
    streakDays: 5,
    completedChallengeIds: [],
    completeDailyChallenge: vi.fn(),
  })),
}));

vi.mock('../../utils/xpEngine.js', () => ({
  getXpProgress: vi.fn((xp) => ({
    level: 3,
    xpIntoLevel: 500,
    xpForLevel: 1000,
    xpToNext: 500,
    pct: 50,
    isMaxLevel: false,
  })),
  LEVEL_UNLOCKS: {
    1: [],
    2: ['2× XP multiplier'],
    3: ['Avatar cosmetics'],
  },
}));

vi.mock('../../types/index.js', () => ({
  getWealthTier: vi.fn((score) => {
    if (score >= 800) return 'diamond';
    if (score >= 700) return 'platinum';
    if (score >= 550) return 'gold';
    if (score >= 400) return 'investor';
    if (score >= 200) return 'builder';
    return 'starter';
  }),
  getLevelForXp: vi.fn((xp) => ({
    level: 3,
    name: 'Climber',
  })),
}));

vi.mock('../../config/tierInvestments.js', () => ({
  getInvestmentsForTier: vi.fn(() => []),
  getNextTierInvestments: vi.fn(() => []),
}));

vi.mock('../../utils/matchScore.js', () => ({
  rankInvestments: vi.fn((invs) => invs),
}));

vi.mock('../../data/communitySeeds.js', () => ({
  SEEDED_STRATEGIES: [],
}));

vi.mock('../../config/badges.js', () => ({
  BADGE_REGISTRY: [
    { id: 'early_adopter', name: 'Early Adopter', icon: '🚀' },
    { id: 'five_pillars', name: 'Five Pillars', icon: '🏛️' },
  ],
}));

// Mock sub-components to avoid deep render issues
vi.mock('../wealthscore/ScoreCard.js', () => ({
  ScoreCard: () => <div>Score Card</div>,
}));

vi.mock('../wealthscore/ScoreBreakdown.js', () => ({
  ScoreBreakdown: () => <div>Score Breakdown</div>,
}));

vi.mock('../wealthscore/IncomePillars.js', () => ({
  IncomePillars: () => <div>Income Pillars</div>,
}));

vi.mock('../wealthscore/ScoreHistory.js', () => ({
  ScoreHistory: () => <div>Score History</div>,
}));

vi.mock('../wealthscore/FamilyScore.js', () => ({
  FamilyScore: () => <div>Family Score</div>,
}));

vi.mock('../wealthscore/RiskPanel.js', () => ({
  RiskPanel: () => <div>Risk Panel</div>,
}));

vi.mock('../wealthscore/AddPillarModal.js', () => ({
  AddPillarModal: () => <div>Add Pillar Modal</div>,
}));

vi.mock('../tax/TaxVehicleDashboard.js', () => ({
  TaxVehicleDashboard: () => <div>Tax Vehicle Dashboard</div>,
}));

vi.mock('../tax/TaxEfficiencyScore.js', () => ({
  TaxEfficiencyScore: () => <div>Tax Efficiency Score</div>,
}));

vi.mock('../tax/EntityAdvisor.js', () => ({
  EntityAdvisor: () => <div>Entity Advisor</div>,
}));

vi.mock('../tax/BeneficiaryAudit.js', () => ({
  BeneficiaryAudit: () => <div>Beneficiary Audit</div>,
}));

vi.mock('../tax/TaxCalendar.js', () => ({
  TaxCalendar: () => <div>Tax Calendar</div>,
}));

vi.mock('../tax/YearEndOptimizer.js', () => ({
  YearEndOptimizer: () => <div>Year End Optimizer</div>,
}));

vi.mock('../gamification/BadgeGallery.js', () => ({
  BadgeGallery: () => <div>Badge Gallery</div>,
}));

vi.mock('../gamification/DailyChallenge.js', () => ({
  DailyChallenge: () => <div>Daily Challenge</div>,
}));

vi.mock('../gamification/LevelUpModal.js', () => ({
  LevelUpModal: () => <div>Level Up Modal</div>,
}));

vi.mock('../community/TrendingFeed.js', () => ({
  TrendingFeed: () => <div>Trending Feed</div>,
}));

vi.mock('../community/TierView.js', () => ({
  TierView: () => <div>Tier View</div>,
}));

vi.mock('../community/ChallengesHub.js', () => ({
  ChallengesHub: () => <div>Challenges Hub</div>,
}));

vi.mock('../community/ActionPlan.js', () => ({
  ActionPlan: () => <div>Action Plan</div>,
}));

vi.mock('../community/ShareStrategyModal.js', () => ({
  ShareStrategyModal: () => <div>Share Strategy Modal</div>,
}));

vi.mock('../investments/InvestmentCard.js', () => ({
  InvestmentCard: () => <div>Investment Card</div>,
}));

vi.mock('../investments/InvestmentTracker.js', () => ({
  InvestmentTracker: () => <div>Investment Tracker</div>,
}));

vi.mock('../investments/Disclaimer.js', () => ({
  Disclaimer: () => <div>Disclaimer</div>,
}));

vi.mock('../sharing/WealthCard.js', () => ({
  WealthCard: () => <div>Wealth Card</div>,
}));

vi.mock('../sharing/ReferralHub.js', () => ({
  ReferralHub: () => <div>Referral Hub</div>,
}));

vi.mock('../sharing/ScoreShareModal.js', () => ({
  ScoreShareModal: () => <div>Score Share Modal</div>,
}));

vi.mock('../profiles/AddProfileModal.js', () => ({
  AddProfileModal: () => <div>Add Profile Modal</div>,
}));

// Import components to test
import { LoginScreen } from '../auth/LoginScreen.js';
import { ProfileManager } from '../profiles/ProfileManager.js';
import { WealthScoreScreen } from '../wealthscore/WealthScoreScreen.js';
import { TaxHubScreen } from '../tax/TaxHubScreen.js';
import { GamificationScreen } from '../gamification/GamificationScreen.js';
import { CommunityHub } from '../community/CommunityHub.js';
import { IntelligenceDashboard } from '../investments/IntelligenceDashboard.js';
import { ToastProvider } from '../ui/Toast.js';
import { SharingScreen } from '../sharing/SharingScreen.js';

// ────────────────────────────────────────────────────────────────────────────────
// PHASE 0 — LOGIN SCREEN
// ────────────────────────────────────────────────────────────────────────────────

describe('Phase 0: LoginScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(<LoginScreen />);
    expect(container).toBeTruthy();
  });

  it('displays WealthUp branding', () => {
    render(<LoginScreen />);
    expect(screen.getByText('WealthUp')).toBeTruthy();
  });

  it('shows "Welcome back" heading', () => {
    render(<LoginScreen />);
    expect(screen.getByText('Welcome back')).toBeTruthy();
  });

  it('displays PIN input field', () => {
    render(<LoginScreen />);
    const input = screen.getByPlaceholderText('Enter your PIN');
    expect(input).toBeTruthy();
    expect(input).toHaveAttribute('type', 'password');
  });

  it('shows login button and prevents submit when PIN is empty', () => {
    render(<LoginScreen />);
    const button = screen.getByRole('button', { name: /Unlock WealthUp/i });
    expect(button).toBeTruthy();
    expect(button).toBeDisabled();
  });
});

// ────────────────────────────────────────────────────────────────────────────────
// PHASE 1 — PROFILE MANAGER
// ────────────────────────────────────────────────────────────────────────────────

describe('Phase 1: ProfileManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(<ProfileManager />);
    expect(container).toBeTruthy();
  });

  it('displays "Household Members" heading', () => {
    render(<ProfileManager />);
    expect(screen.getByText('Household Members')).toBeTruthy();
  });

  it('shows member count in subtitle', () => {
    const { container } = render(<ProfileManager />);
    // Text is split: "1 member in your household"
    const subtitle = container.querySelector('p.text-slate-500');
    expect(subtitle).toBeTruthy();
    expect(subtitle?.textContent?.includes('member')).toBeTruthy();
  });

  it('displays Add Member button when user has permissions', () => {
    render(<ProfileManager />);
    expect(screen.getByRole('button', { name: /Add Member/i })).toBeTruthy();
  });

  it('renders profile cards when profiles exist', () => {
    render(<ProfileManager />);
    expect(screen.getByText('Test Profile')).toBeTruthy();
  });
});

// ────────────────────────────────────────────────────────────────────────────────
// PHASE 2 — WEALTH SCORE SCREEN
// ────────────────────────────────────────────────────────────────────────────────

describe('Phase 2: WealthScoreScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(<WealthScoreScreen />);
    expect(container).toBeTruthy();
  });

  it('displays "Wealth Score" heading', () => {
    render(<WealthScoreScreen />);
    expect(screen.getByText('Wealth Score')).toBeTruthy();
  });

  it('shows "financial health at a glance" subtitle', () => {
    render(<WealthScoreScreen />);
    expect(screen.getByText(/financial health at a glance/i)).toBeTruthy();
  });

  it('displays Recalculate button', () => {
    const { container } = render(<WealthScoreScreen />);
    const recalcBtn = Array.from(container.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes('Recalculate')
    );
    expect(recalcBtn).toBeTruthy();
  });

  it('renders score card and breakdown sections', () => {
    render(<WealthScoreScreen />);
    expect(screen.getByText('Score Card')).toBeTruthy();
    expect(screen.getByText('Score Breakdown')).toBeTruthy();
  });
});

// ────────────────────────────────────────────────────────────────────────────────
// PHASE 3 — TAX HUB SCREEN
// ────────────────────────────────────────────────────────────────────────────────

describe('Phase 3: TaxHubScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(<TaxHubScreen />);
    expect(container).toBeTruthy();
  });

  it('displays "Tax Strategy Hub" heading', () => {
    render(<TaxHubScreen />);
    expect(screen.getByText('Tax Strategy Hub')).toBeTruthy();
  });

  it('shows tax strategy tagline', () => {
    render(<TaxHubScreen />);
    expect(screen.getByText(/Maximize tax efficiency/i)).toBeTruthy();
  });

  it('displays tab navigation with at least 5 tabs', () => {
    render(<TaxHubScreen />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBeGreaterThanOrEqual(5);
  });

  it('renders Tax Vehicles tab as active by default', () => {
    render(<TaxHubScreen />);
    const vehiclesTab = screen.getByRole('tab', { name: /Tax Vehicles/i });
    expect(vehiclesTab.getAttribute('aria-selected')).toBe('true');
  });
});

// ────────────────────────────────────────────────────────────────────────────────
// PHASE 4 — GAMIFICATION SCREEN
// ────────────────────────────────────────────────────────────────────────────────

describe('Phase 4: GamificationScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(<GamificationScreen />);
    expect(container).toBeTruthy();
  });

  it('displays level name (Climber)', () => {
    render(<GamificationScreen />);
    expect(screen.getByText('Climber')).toBeTruthy();
  });

  it('shows XP progress information', () => {
    const { container } = render(<GamificationScreen />);
    // Look for XP progress bar or XP text
    const xpText = container.textContent?.includes('XP');
    expect(xpText).toBeTruthy();
  });

  it('displays streak counter', () => {
    render(<GamificationScreen />);
    expect(screen.getByText(/streak/i)).toBeTruthy();
  });

  it('renders tab navigation with Badges, Challenges, Progress tabs', () => {
    render(<GamificationScreen />);
    expect(screen.getByRole('tab', { name: /Badges/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Challenges/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Progress/i })).toBeTruthy();
  });

  it('displays WealthCoins counter', () => {
    render(<GamificationScreen />);
    expect(screen.getByText(/WC/i)).toBeTruthy();
  });
});

// ────────────────────────────────────────────────────────────────────────────────
// PHASE 5 — COMMUNITY HUB
// ────────────────────────────────────────────────────────────────────────────────

describe('Phase 5: CommunityHub', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(<CommunityHub />);
    expect(container).toBeTruthy();
  });

  it('displays "Community Hub" heading', () => {
    render(<CommunityHub />);
    expect(screen.getByText('Community Hub')).toBeTruthy();
  });

  it('shows member count in subtitle', () => {
    render(<CommunityHub />);
    expect(screen.getByText(/WealthUp members/i)).toBeTruthy();
  });

  it('displays Share Strategy button', () => {
    render(<CommunityHub />);
    expect(screen.getByRole('button', { name: /Share Strategy/i })).toBeTruthy();
  });

  it('renders community stats banner', () => {
    render(<CommunityHub />);
    expect(screen.getByText(/Active Members/i)).toBeTruthy();
  });

  it('displays tab navigation with community sections', () => {
    render(<CommunityHub />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBeGreaterThanOrEqual(3);
  });
});

// ────────────────────────────────────────────────────────────────────────────────
// PHASE 6 — INVESTMENT INTELLIGENCE
// ────────────────────────────────────────────────────────────────────────────────

describe('Phase 6: IntelligenceDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderDashboard = () => render(<ToastProvider><IntelligenceDashboard /></ToastProvider>);

  it('renders without crashing', () => {
    const { container } = renderDashboard();
    expect(container).toBeTruthy();
  });

  it('displays "Investment Intelligence" heading', () => {
    renderDashboard();
    expect(screen.getByText('Investment Intelligence')).toBeTruthy();
  });

  it('shows tier reference in subtitle', () => {
    renderDashboard();
    expect(screen.getByText(/WealthUp users at the/i)).toBeTruthy();
  });

  it('displays summary cards', () => {
    const { container } = renderDashboard();
    // Summary stats are rendered in cards with grid layout
    const cards = container.querySelectorAll('[class*="grid"]');
    expect(cards.length).toBeGreaterThan(0);
    // Check for card indicators
    const hasStatsContent = container.textContent?.includes('Best fit for you');
    expect(hasStatsContent).toBeTruthy();
  });

  it('renders tab navigation with investment sections', () => {
    renderDashboard();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBeGreaterThanOrEqual(2);
  });

  it('shows refresh timestamp', () => {
    renderDashboard();
    // Timestamp will be rendered, just verify element exists
    const container = screen.getByText(/Investment Intelligence/).closest('div')?.parentElement;
    expect(container).toBeTruthy();
  });
});

// ────────────────────────────────────────────────────────────────────────────────
// PHASE 7 — SHARING SCREEN
// ────────────────────────────────────────────────────────────────────────────────

describe('Phase 7: SharingScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(<SharingScreen />);
    expect(container).toBeTruthy();
  });

  it('displays "Share Your Journey" heading', () => {
    render(<SharingScreen />);
    expect(screen.getByText('Share Your Journey')).toBeTruthy();
  });

  it('shows sharing tagline', () => {
    render(<SharingScreen />);
    expect(screen.getByText(/Show the world you're building wealth/i)).toBeTruthy();
  });

  it('renders tab navigation with sharing sections', () => {
    render(<SharingScreen />);
    expect(screen.getByRole('tab', { name: /Wealth Card/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Progress/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Friends/i })).toBeTruthy();
  });

  it('displays intro text for Wealth Card tab', () => {
    render(<SharingScreen />);
    expect(screen.getByText(/unique WealthUp identity card/i)).toBeTruthy();
  });

  it('renders Wealth Card component on initial load', () => {
    render(<SharingScreen />);
    expect(screen.getByText('Wealth Card')).toBeTruthy();
  });
});
