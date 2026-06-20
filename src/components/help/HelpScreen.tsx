/**
 * src/components/help/HelpScreen.tsx
 * Help center with FAQ, keyboard shortcuts, and quick-start guides.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen, Keyboard, Map, Mail, ExternalLink,
  ChevronDown, ChevronUp, TrendingUp, Home, Shield,
  Zap, Users, Wand2
} from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { useToast } from '../ui/Toast.js';

interface HelpScreenProps {
  onNavigate?: (tab: string) => void;
}

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'What is WealthUp?',
    answer:
      'WealthUp is a gamified wealth management platform that combines financial intelligence with community insights. It helps you build wealth through personalized coaching, goal tracking, and a tier-based investment system.',
  },
  {
    question: 'How is my Wealth Score calculated?',
    answer:
      'Your Wealth Score (0–850) is calculated using 6 weighted factors: Income Diversification (25%), Savings Rate (20%), Emergency Fund (15%), Debt-to-Income (15%), Investment Activity (15%), and Tax Efficiency (10%). Higher scores indicate better financial health.',
  },
  {
    question: 'What are Income Pillars?',
    answer:
      'Income Pillars track the diversification of your income streams. More diverse income sources reduce financial risk and help you build wealth faster. Examples include salary, investments, business income, and rental income.',
  },
  {
    question: 'How does the gamification system work?',
    answer:
      'You earn XP by completing financial actions like connecting accounts, hitting savings goals, and completing challenges. XP leads to levels (Starter → Diamond), WealthCoins for the avatar store, and badges that celebrate your progress.',
  },
];

interface FeatureGuide {
  icon: React.ElementType;
  title: string;
  description: string;
  tabName: string;
}

const FEATURE_GUIDES: FeatureGuide[] = [
  {
    icon: TrendingUp,
    title: 'Wealth Score',
    description: 'Monitor your financial health with a comprehensive score and track progress over time.',
    tabName: 'Wealth Score',
  },
  {
    icon: Shield,
    title: 'Tax Hub',
    description: 'Optimize your tax strategy with entity planning, vehicle analysis, and year-end optimization.',
    tabName: 'Tax Hub',
  },
  {
    icon: Zap,
    title: 'Crypto',
    description: 'Track your digital assets, manage wallets, and generate tax reports for your crypto holdings.',
    tabName: 'Crypto',
  },
  {
    icon: Users,
    title: 'Community',
    description: 'Share strategies, see what works for other users, and adopt trending wealth-building tactics.',
    tabName: 'Community',
  },
  {
    icon: Map,
    title: 'Investments',
    description: 'Discover tier-specific investment opportunities and track your portfolio performance.',
    tabName: 'Investments',
  },
  {
    icon: Wand2,
    title: 'AI Coach',
    description: 'Get personalized financial advice powered by Claude AI, contextualized to your household.',
    tabName: 'AI Coach',
  },
];

const KEYBOARD_SHORTCUTS = [
  { keys: 'Ctrl / ⌘ + K', description: 'Search' },
  { keys: 'Ctrl / ⌘ + D', description: 'Toggle dark mode' },
  { keys: 'Ctrl / ⌘ + P', description: 'Toggle privacy mode' },
  { keys: 'Esc', description: 'Close modals/panels' },
];

function FAQItemComponent({ item, index }: { item: FAQItem; index: number }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {item.question}
          </h3>
          {isOpen ? (
            <ChevronUp className="w-5 h-5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
          )}
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <div className="px-4 pb-4 text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              {item.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function HelpScreen({ onNavigate }: HelpScreenProps) {
  const { addToast } = useToast();

  const handleFeatureNavigate = (tabName: string) => {
    if (onNavigate) {
      onNavigate(tabName);
      addToast({
        type: 'success',
        title: `Navigating to ${tabName}`,
      });
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Help & Resources</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Find answers to common questions and learn how to get the most out of WealthUp
        </p>
      </div>

      {/* Getting Started - FAQ */}
      <Card className="mb-8">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Getting Started</h2>
        </div>
        <div className="space-y-1 divide-y divide-slate-100 dark:divide-slate-800">
          {FAQ_ITEMS.map((item, idx) => (
            <FAQItemComponent key={idx} item={item} index={idx} />
          ))}
        </div>
      </Card>

      {/* Keyboard Shortcuts */}
      <Card className="mb-8">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <Keyboard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Keyboard Shortcuts</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {KEYBOARD_SHORTCUTS.map((shortcut, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center justify-between p-4 rounded-lg bg-slate-50 dark:bg-slate-800"
            >
              <span className="text-sm text-slate-600 dark:text-slate-400">{shortcut.description}</span>
              <code className="px-3 py-1.5 rounded bg-slate-900 dark:bg-slate-900 text-white text-xs font-mono font-semibold">
                {shortcut.keys}
              </code>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Feature Guides */}
      <Card className="mb-8">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <Map className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Feature Guide</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FEATURE_GUIDES.map((guide, idx) => {
            const Icon = guide.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="flex flex-col h-full p-5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 transition-all">
                  <div className="flex items-start gap-3 mb-3">
                    <Icon className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">{guide.title}</h3>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 flex-1">
                    {guide.description}
                  </p>
                  <motion.button
                    onClick={() => handleFeatureNavigate(guide.tabName)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-4 py-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors font-medium text-sm self-start"
                  >
                    Go to {guide.title}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Card>

      {/* Contact & Support */}
      <Card>
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <Mail className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Contact & Support</h2>
        </div>
        <div className="space-y-3">
          <motion.a
            href="mailto:support@wealthup.app?subject=Bug%20Report"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between p-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
              <span className="font-medium text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Report a Bug
              </span>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </motion.a>
          <motion.a
            href="mailto:support@wealthup.app?subject=Feature%20Request"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between p-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
              <span className="font-medium text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Feature Request
              </span>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </motion.a>
          <motion.a
            href="https://docs.wealthup.app"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-between p-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
              <span className="font-medium text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Full Documentation
              </span>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </motion.a>
        </div>

        {/* Version Info */}
        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
          <p className="text-sm text-slate-600 dark:text-slate-400 text-center">
            <span className="font-semibold text-slate-900 dark:text-white">WealthUp v1.0.0</span>
            <br />
            Built with Claude AI by Anthropic
          </p>
        </div>
      </Card>
    </div>
  );
}
