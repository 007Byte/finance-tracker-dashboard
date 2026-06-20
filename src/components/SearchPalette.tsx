/**
 * src/components/SearchPalette.tsx
 * Command palette / search results dropdown.
 * Searches across pages, actions, and help topics.
 * Phase 8: Search system with keyboard navigation and icon-indexed results.
 */

import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  ArrowRightLeft,
  Wallet,
  Target,
  TrendingUp,
  Building2,
  Bitcoin,
  Trophy,
  UserCircle,
  MessageSquareHeart,
  LineChart,
  BotMessageSquare,
  Share2,
  Settings,
  HelpCircle,
  PieChart,
  Users,
  Home,
  FileText,
  Landmark,
  Columns,
  CreditCard,
  Moon,
  Eye,
  Download,
  Keyboard,
  Briefcase,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { cn } from './ui/Card.js';

export interface SearchItem {
  id: string;
  label: string;
  description?: string;
  category: 'page' | 'action' | 'help';
  icon: React.ElementType;
  action: string;
  keywords: string[];
}

const SEARCH_INDEX: SearchItem[] = [
  // Pages
  {
    id: 'wealth-score',
    label: 'Wealth Score',
    description: 'View your financial health rating',
    category: 'page',
    icon: TrendingUp,
    action: 'Wealth Score',
    keywords: ['score', 'wealth', 'rating', 'financial health', 'pillars'],
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Overview and summary of your finances',
    category: 'page',
    icon: LayoutDashboard,
    action: 'Dashboard',
    keywords: ['overview', 'summary', 'home', 'stats', 'quick view'],
  },
  {
    id: 'transactions',
    label: 'Transactions',
    description: 'View and manage your payments',
    category: 'page',
    icon: ArrowRightLeft,
    action: 'Transactions',
    keywords: ['payments', 'transfers', 'ledger', 'spending', 'history'],
  },
  {
    id: 'budgets',
    label: 'Budgets',
    description: 'Set and track spending limits',
    category: 'page',
    icon: Wallet,
    action: 'Budgets',
    keywords: ['spending', 'limits', 'budget', 'categories', 'allocate'],
  },
  {
    id: 'wealth-management',
    label: 'Wealth Management',
    description: 'Manage your investment portfolio',
    category: 'page',
    icon: Briefcase,
    action: 'Wealth Management',
    keywords: ['portfolio', 'investments', 'stocks', 'bonds', 'assets'],
  },
  {
    id: 'goals',
    label: 'Goals',
    description: 'Set and track financial targets',
    category: 'page',
    icon: Target,
    action: 'Goals',
    keywords: ['savings', 'targets', 'milestones', 'objectives'],
  },
  {
    id: 'tax-hub',
    label: 'Tax Hub',
    description: 'Tax strategies and planning tools',
    category: 'page',
    icon: Building2,
    action: 'Tax Hub',
    keywords: ['taxes', 'deductions', '401k', 'ira', 'tax planning', 'entities'],
  },
  {
    id: 'crypto',
    label: 'Crypto',
    description: 'Manage digital assets and wallets',
    category: 'page',
    icon: Bitcoin,
    action: 'Crypto',
    keywords: ['bitcoin', 'ethereum', 'wallet', 'defi', 'blockchain', 'nft'],
  },
  {
    id: 'gamification',
    label: 'Gamification',
    description: 'Track XP, levels, and achievements',
    category: 'page',
    icon: Trophy,
    action: 'Gamification',
    keywords: ['xp', 'levels', 'badges', 'achievements', 'rewards', 'coins'],
  },
  {
    id: 'my-avatar',
    label: 'My Avatar',
    description: 'Customize your character',
    category: 'page',
    icon: UserCircle,
    action: 'My Avatar',
    keywords: ['character', 'cosmetics', 'wardrobe', 'identity', 'appearance'],
  },
  {
    id: 'community',
    label: 'Community',
    description: 'Discover trending wealth strategies',
    category: 'page',
    icon: MessageSquareHeart,
    action: 'Community',
    keywords: [
      'strategies',
      'trending',
      'social',
      'tips',
      'challenges',
      'ideas',
    ],
  },
  {
    id: 'investments',
    label: 'Investments',
    description: 'Investment intelligence by wealth tier',
    category: 'page',
    icon: LineChart,
    action: 'Investments',
    keywords: ['stocks', 'funds', 'etf', 'intelligence', 'recommendations'],
  },
  {
    id: 'ai-coach',
    label: 'AI Coach',
    description: 'Chat with your personal wealth coach',
    category: 'page',
    icon: BotMessageSquare,
    action: 'AI Coach',
    keywords: ['claude', 'ai', 'advice', 'coaching', 'assistant', 'help'],
  },
  {
    id: 'share',
    label: 'Share',
    description: 'Share your wealth progress',
    category: 'page',
    icon: Share2,
    action: 'Share',
    keywords: ['wealth card', 'referral', 'share', 'social', 'export'],
  },
  {
    id: 'family-dashboard',
    label: 'Family Dashboard',
    description: 'View family household overview',
    category: 'page',
    icon: Home,
    action: 'Family Dashboard',
    keywords: ['family', 'household', 'members', 'multi-gen'],
  },
  {
    id: 'household-profiles',
    label: 'Household Profiles',
    description: 'Manage family members',
    category: 'page',
    icon: Users,
    action: 'Household Profiles',
    keywords: ['profiles', 'members', 'family', 'junior', 'grandparent'],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    description: 'Detailed financial charts and reports',
    category: 'page',
    icon: PieChart,
    action: 'Analytics',
    keywords: ['charts', 'reports', 'analysis', 'graphs', 'trends'],
  },
  {
    id: 'annual-overview',
    label: 'Annual Financial Overview',
    description: 'Year-end financial summary',
    category: 'page',
    icon: FileText,
    action: 'Annual Financial Overview',
    keywords: ['annual', 'yearly', 'summary', 'report', 'year-end'],
  },
  {
    id: 'mortgage-planner',
    label: 'Mortgage Planner',
    description: 'Mortgage calculator and strategy',
    category: 'page',
    icon: Landmark,
    action: 'Mortgage Planner',
    keywords: ['mortgage', 'home loan', 'calculator', 'refinance'],
  },
  {
    id: 'income-pillars',
    label: 'Income Pillars',
    description: 'Manage income diversification',
    category: 'page',
    icon: Columns,
    action: 'Income Pillars',
    keywords: ['income', 'streams', 'diversification', 'pillars', 'sources'],
  },
  {
    id: 'debt-planner',
    label: 'Debt Planner',
    description: 'Debt payoff strategies',
    category: 'page',
    icon: CreditCard,
    action: 'Debt Planner',
    keywords: ['debt', 'payoff', 'loans', 'snowball', 'avalanche', 'dti'],
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'App preferences and account settings',
    category: 'page',
    icon: Settings,
    action: 'Settings',
    keywords: ['preferences', 'account', 'appearance', 'notifications'],
  },
  {
    id: 'help',
    label: 'Help',
    description: 'FAQ and documentation',
    category: 'page',
    icon: HelpCircle,
    action: 'Help',
    keywords: ['faq', 'support', 'documentation', 'shortcuts', 'about'],
  },

  // Actions
  {
    id: 'action-dark-mode',
    label: 'Toggle Dark Mode',
    description: 'Switch between light and dark theme',
    category: 'action',
    icon: Moon,
    action: 'action:dark-mode',
    keywords: ['theme', 'light', 'dark', 'appearance', 'mode'],
  },
  {
    id: 'action-privacy',
    label: 'Toggle Privacy Mode',
    description: 'Hide sensitive financial data',
    category: 'action',
    icon: Eye,
    action: 'action:privacy',
    keywords: ['hide', 'blur', 'private', 'sensitive', 'secure'],
  },
  {
    id: 'action-export',
    label: 'Export Data',
    description: 'Download your financial data',
    category: 'action',
    icon: Download,
    action: 'action:export',
    keywords: ['download', 'csv', 'export', 'backup', 'file'],
  },
  {
    id: 'action-shortcuts',
    label: 'Keyboard Shortcuts',
    description: 'View available keyboard shortcuts',
    category: 'action',
    icon: Keyboard,
    action: 'Help',
    keywords: ['shortcuts', 'hotkeys', 'keys', 'keyboard', 'commands'],
  },

  // Help topics (from HelpScreen FAQ)
  {
    id: 'help-wealth-score',
    label: 'How is Wealth Score calculated?',
    description: 'Learn about the formula and components',
    category: 'help',
    icon: Zap,
    action: 'Help',
    keywords: ['wealth score', 'formula', 'calculation', 'components'],
  },
  {
    id: 'help-xp',
    label: 'How do I earn XP?',
    description: 'Discover ways to level up your account',
    category: 'help',
    icon: Zap,
    action: 'Help',
    keywords: ['xp', 'earn', 'points', 'level up', 'rewards'],
  },
  {
    id: 'help-privacy',
    label: 'Privacy Mode — What does it hide?',
    description: 'Understand privacy features',
    category: 'help',
    icon: Zap,
    action: 'Help',
    keywords: ['privacy', 'data', 'hide', 'security', 'sensitive'],
  },
  {
    id: 'help-community',
    label: 'How do I share strategies?',
    description: 'Learn about community sharing',
    category: 'help',
    icon: Zap,
    action: 'Help',
    keywords: ['share', 'community', 'strategies', 'social'],
  },
];

interface SearchPaletteProps {
  query: string;
  isOpen: boolean;
  onSelect: (item: SearchItem) => void;
  onClose: () => void;
}

export function SearchPalette({
  query,
  isOpen,
  onSelect,
  onClose,
}: SearchPaletteProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Filter and sort results
  const results = useMemo(() => {
    if (!query.trim()) return [];

    const lowerQuery = query.toLowerCase();
    let filtered = SEARCH_INDEX.filter((item) => {
      const label = item.label.toLowerCase();
      const description = (item.description ?? '').toLowerCase();
      const keywords = item.keywords.map((k) => k.toLowerCase());

      return (
        label.includes(lowerQuery) ||
        description.includes(lowerQuery) ||
        keywords.some((k) => k.includes(lowerQuery))
      );
    });

    // Sort: exact label match first, then keyword match, then description match
    filtered.sort((a, b) => {
      const aLabel = a.label.toLowerCase();
      const bLabel = b.label.toLowerCase();

      // Exact matches first
      if (aLabel === lowerQuery && bLabel !== lowerQuery) return -1;
      if (aLabel !== lowerQuery && bLabel === lowerQuery) return 1;

      // Label contains query
      const aLabelMatch = aLabel.includes(lowerQuery);
      const bLabelMatch = bLabel.includes(lowerQuery);
      if (aLabelMatch && !bLabelMatch) return -1;
      if (!aLabelMatch && bLabelMatch) return 1;

      // Keyword match
      const aKeyword = a.keywords.some((k) => k.includes(lowerQuery));
      const bKeyword = b.keywords.some((k) => k.includes(lowerQuery));
      if (aKeyword && !bKeyword) return -1;
      if (!aKeyword && bKeyword) return 1;

      return 0;
    });

    return filtered.slice(0, 8);
  }, [query]);

  // Reset active index when results change
  useEffect(() => {
    setActiveIndex(0);
  }, [results]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % results.length || 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev === 0 ? Math.max(results.length - 1, 0) : prev - 1
        );
      } else if (e.key === 'Enter' && results.length > 0) {
        e.preventDefault();
        onSelect(results[activeIndex]);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, activeIndex, onSelect]);

  if (!isOpen || results.length === 0) {
    return (
      <AnimatePresence>
        {isOpen && query.trim() && results.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-8 text-center z-50"
          >
            <p className="text-slate-500 dark:text-slate-400">
              No results for <span className="font-semibold">"{query}"</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // Group results by category
  const grouped = results.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<string, SearchItem[]>
  );

  const categoryOrder = ['page', 'action', 'help'];
  const categories = categoryOrder.filter((cat) => grouped[cat]);

  let globalIndex = 0;

  return (
    <AnimatePresence>
      {isOpen && results.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.15 }}
          className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 max-h-96 overflow-y-auto"
        >
          {categories.map((category) => (
            <div key={category}>
              {/* Category header */}
              <div className="px-4 py-2 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest bg-slate-50 dark:bg-slate-950/50 sticky top-0 z-10">
                {category === 'page'
                  ? 'Pages'
                  : category === 'action'
                    ? 'Actions'
                    : 'Help'}
              </div>

              {/* Items in category */}
              {grouped[category].map((item) => {
                const isActive = globalIndex === activeIndex;
                const index = globalIndex++;

                return (
                  <button
                    key={item.id}
                    onClick={() => onSelect(item)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-l-2 border-transparent',
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    )}
                  >
                    <item.icon
                      className={cn(
                        'w-5 h-5 flex-shrink-0 transition-colors',
                        isActive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500'
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          'text-sm font-medium transition-colors',
                          isActive
                            ? 'text-emerald-950 dark:text-emerald-100'
                            : 'text-slate-900 dark:text-slate-100'
                        )}
                      >
                        {item.label}
                      </p>
                      {item.description && (
                        <p
                          className={cn(
                            'text-xs transition-colors',
                            isActive
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-slate-500 dark:text-slate-400'
                          )}
                        >
                          {item.description}
                        </p>
                      )}
                    </div>
                    {isActive && (
                      <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
