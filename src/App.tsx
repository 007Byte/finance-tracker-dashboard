/**
 * App.tsx — WealthUp main application shell
 * Phase 0: Auth gating — AuthProvider + PrivacyProvider
 * Phase 1: ProfileProvider added, profile-aware routing
 * Phase 2: Wealth Score is the new default landing page
 * Phase 3: TaxHubScreen and CryptoScreen added
 * Phase 4: GamificationScreen and AvatarScreen added
 * Phase 5: CommunityHub added
 * Phase 6: IntelligenceDashboard added
 * Phase 7: CoachScreen, SharingScreen, CoachChat floating FAB added
 * Phase C: PageTransition and PageSkeleton for smooth page transitions
 * Phase 9: SettingsScreen and HelpScreen added
 * Accessibility: Added useFocusOnChange for keyboard navigation
 */

import { useState, lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext.js';
import { PrivacyProvider } from './context/PrivacyContext.js';
import { ProfileProvider, useProfile } from './context/ProfileContext.js';
import { ErrorBoundary } from './components/ui/ErrorBoundary.js';
import { OfflineBanner } from './components/ui/OfflineBanner.js';
import { ToastProvider } from './components/ui/Toast.js';
import { PageTransition } from './components/ui/PageTransition.js';
import { PageSkeleton } from './components/ui/PageSkeleton.js';
import { SetupScreen } from './components/auth/SetupScreen.js';
import { LoginScreen } from './components/auth/LoginScreen.js';
import { Sidebar } from './components/Sidebar.js';
import { Header } from './components/Header.js';
import { useFocusOnChange } from './hooks/useFocusOnChange.js';
import { FEATURE_FLAGS } from '@wealthup/shared/config/env.js';

// CoachChat stays eagerly loaded (always visible FAB)
import { CoachChat }     from './components/aicoach/CoachChat.js';
import { useAiNudges }   from './hooks/useAiNudges.js';

// ── Lazy-loaded screens ─────────────────────────────────────────────────────
// Each screen loads on first navigation — keeps initial bundle small.

// Existing screens
const Dashboard = lazy(() => import('./components/Dashboard.js').then(m => ({ default: m.Dashboard })));
// DashboardV2: design-review preview — swap below to toggle back to original
const DashboardV2 = lazy(() => import('./components/DashboardV2.js').then(m => ({ default: m.DashboardV2 })));
const Transactions = lazy(() => import('./components/Transactions.js').then(m => ({ default: m.Transactions })));
const Budgets = lazy(() => import('./components/Budgets.js').then(m => ({ default: m.Budgets })));
const Analytics = lazy(() => import('./components/Analytics.js').then(m => ({ default: m.Analytics })));
const WealthManagement = lazy(() => import('./components/WealthManagement.js').then(m => ({ default: m.WealthManagement })));
const Goals = lazy(() => import('./components/Goals.js').then(m => ({ default: m.Goals })));
const CustomerAnalysis = lazy(() => import('./components/CustomerAnalysis.js').then(m => ({ default: m.CustomerAnalysis })));
const AnnualFinancialOverview = lazy(() => import('./components/AnnualFinancialOverview.js').then(m => ({ default: m.AnnualFinancialOverview })));

// Phase 1 screens
const ProfileManager = lazy(() => import('./components/profiles/ProfileManager.js').then(m => ({ default: m.ProfileManager })));
const FamilyDashboard = lazy(() => import('./components/profiles/FamilyDashboard.js').then(m => ({ default: m.FamilyDashboard })));
const JuniorDashboard = lazy(() => import('./components/profiles/JuniorDashboard.js').then(m => ({ default: m.JuniorDashboard })));
const GrandparentDashboard = lazy(() => import('./components/profiles/GrandparentDashboard.js').then(m => ({ default: m.GrandparentDashboard })));

// Phase 2 screens
const WealthScoreScreen = lazy(() => import('./components/wealthscore/WealthScoreScreen.js').then(m => ({ default: m.WealthScoreScreen })));

// Phase 3 screens
const TaxHubScreen = lazy(() => import('./components/tax/TaxHubScreen.js').then(m => ({ default: m.TaxHubScreen })));
const CryptoScreen = lazy(() => import('./components/crypto/CryptoScreen.js').then(m => ({ default: m.CryptoScreen })));

// Phase 4 screens
const GamificationScreen = lazy(() => import('./components/gamification/GamificationScreen.js').then(m => ({ default: m.GamificationScreen })));
const AvatarScreen = lazy(() => import('./components/avatar/AvatarScreen.js').then(m => ({ default: m.AvatarScreen })));

// Phase 5 screens
const CommunityHub = lazy(() => import('./components/community/CommunityHub.js').then(m => ({ default: m.CommunityHub })));

// Phase 6 screens
const IntelligenceDashboard = lazy(() => import('./components/investments/IntelligenceDashboard.js').then(m => ({ default: m.IntelligenceDashboard })));

// Phase 7 screens
const CoachScreen = lazy(() => import('./components/aicoach/CoachScreen.js').then(m => ({ default: m.CoachScreen })));
const SharingScreen = lazy(() => import('./components/sharing/SharingScreen.js').then(m => ({ default: m.SharingScreen })));

// Additional screens
const MortgagePlanner = lazy(() => import('./components/mortgage/MortgagePlanner.js').then(m => ({ default: m.MortgagePlanner })));
const FinancialPillars = lazy(() => import('./components/pillars/FinancialPillars.js').then(m => ({ default: m.FinancialPillars })));
const DebtPayoffPlanner = lazy(() => import('./components/debt/DebtPayoffPlanner.js').then(m => ({ default: m.DebtPayoffPlanner })));

// Phase 9 screens (Settings & Help)
const SettingsScreen = lazy(() => import('./components/settings/SettingsScreen.js').then(m => ({ default: m.SettingsScreen })));
const HelpScreen = lazy(() => import('./components/help/HelpScreen.js').then(m => ({ default: m.HelpScreen })));

// Brand screen
const WhoWeAre = lazy(() => import('./components/WhoWeAre.js').then(m => ({ default: m.WhoWeAre })));

// ─── Tab list (all known tabs) ────────────────────────────────────────────────
const KNOWN_TABS = [
  'Wealth Score', 'Dashboard', 'Transactions', 'Budgets', 'Wealth Management', 'Goals',
  'Customer Analysis', 'Annual Financial Overview', 'Analytics',
  'Family Dashboard', 'Household Profiles',
  'Tax Hub', 'Crypto',
  'Gamification', 'My Avatar',
  'Community',
  'Investments',
  'AI Coach', 'Share',
  'Mortgage Planner',
  'Income Pillars',
  'Debt Planner',
  'Settings', 'Help', 'Who We Are',
] as const;

/**
 * AppTab — Typed union of all known tabs in the application.
 * Used for type-safe tab navigation and exhaustiveness checking.
 */
export type AppTab = typeof KNOWN_TABS[number];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ComingSoonStub(tabName: string) {
  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400">
      <div className="text-5xl mb-4">🚧</div>
      <h2 className="text-xl font-semibold mb-2 text-slate-900 dark:text-white">{tabName}</h2>
      <p className="text-slate-500 dark:text-slate-400">This feature is coming in an upcoming phase.</p>
    </div>
  );
}

// ─── Authenticated App Shell ──────────────────────────────────────────────────

function AuthenticatedApp() {
  // Phase 2: Wealth Score is the new default landing page
  const [activeTab, setActiveTab] = useState<AppTab>('Wealth Score');
  const { user } = useAuth();
  const { activeProfile, permissions } = useProfile();

  // Phase 7: Proactive nudge system
  const { activeNudge, dismiss: dismissNudge } = useAiNudges(
    user?.wealth_score ?? 0,
  );

  // Accessibility: Focus management on tab changes
  useFocusOnChange(activeTab);

  // Type-safe tab navigation handler for internal use
  const handleTabChange = (tab: AppTab): void => {
    setActiveTab(tab);
  };

  // Route to profile-specific view based on role
  const renderMain = () => {
    // Junior profiles get their own dashboard on Dashboard tab
    if (permissions.isJunior && activeTab === 'Dashboard') {
      return <JuniorDashboard />;
    }
    // Grandparent profiles get their specialized view for Dashboard
    if (permissions.isGrandparent && activeTab === 'Dashboard') {
      return <GrandparentDashboard />;
    }

    switch (activeTab) {
      // ── Brand screen ─────────────────────────────────────────────────
      case 'Who We Are':          return <WhoWeAre />;

      // ── Phase 9 tabs (Settings & Help) ───────────────────────────────
      case 'Settings':            return <SettingsScreen />;
      case 'Help':                return <HelpScreen onNavigate={(tab: string) => handleTabChange(tab as AppTab)} />;

      // ── Phase 7 tabs ──────────────────────────────────────────────────
      case 'AI Coach':
        if (!FEATURE_FLAGS.AI_COACH) return ComingSoonStub('AI Coach');
        return <CoachScreen />;
      case 'Share':
        if (!FEATURE_FLAGS.SHARING) return ComingSoonStub('Share');
        return <SharingScreen />;

      // ── Phase 6 tabs ──────────────────────────────────────────────────
      case 'Investments':
        if (!FEATURE_FLAGS.INVESTMENTS) return ComingSoonStub('Investments');
        return <IntelligenceDashboard />;

      // ── Phase 5 tabs ──────────────────────────────────────────────────
      case 'Community':
        if (!FEATURE_FLAGS.COMMUNITY) return ComingSoonStub('Community');
        return <CommunityHub />;

      // ── Phase 4 tabs ──────────────────────────────────────────────────
      case 'Gamification':
        if (!FEATURE_FLAGS.GAMIFICATION) return ComingSoonStub('Gamification');
        return <GamificationScreen />;
      case 'My Avatar':
        if (!FEATURE_FLAGS.GAMIFICATION) return ComingSoonStub('My Avatar');
        return <AvatarScreen />;

      // ── Phase 3 tabs ──────────────────────────────────────────────────
      case 'Tax Hub':             return <TaxHubScreen />;
      case 'Crypto':
        if (!FEATURE_FLAGS.CRYPTO) return ComingSoonStub('Crypto');
        return <CryptoScreen />;

      // ── Phase 2 tabs ──────────────────────────────────────────────────
      case 'Wealth Score':        return <WealthScoreScreen />;

      // ── Phase 1 tabs ──────────────────────────────────────────────────
      case 'Family Dashboard':    return <FamilyDashboard />;
      case 'Household Profiles':  return <ProfileManager />;

      // ── Existing tabs ─────────────────────────────────────────────────
      // ── DashboardV2 design preview (swap back to <Dashboard /> to revert) ──
      case 'Dashboard':           return <DashboardV2 />;
      case 'Transactions':        return <Transactions />;
      case 'Budgets':             return <Budgets />;
      case 'Wealth Management':   return <WealthManagement />;
      case 'Goals':               return <Goals />;
      case 'Customer Analysis':   return <CustomerAnalysis />;
      case 'Annual Financial Overview': return <AnnualFinancialOverview />;
      case 'Analytics':           return <Analytics />;
      case 'Mortgage Planner':    return <MortgagePlanner />;
      case 'Income Pillars':      return <FinancialPillars />;
      case 'Debt Planner':        return <DebtPayoffPlanner />;

      // ── Coming soon stub ──────────────────────────────────────────────
      default: {
        // TypeScript exhaustiveness check: if a tab is in KNOWN_TABS but has no case, this fires
        const _exhaustiveCheck: string = activeTab;
        void _exhaustiveCheck;
        return (
          <div className="p-8 max-w-7xl mx-auto flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400">
            <div className="text-5xl mb-4">🚧</div>
            <h2 className="text-xl font-semibold mb-2 text-slate-900 dark:text-white">{activeTab}</h2>
            <p className="text-slate-500 dark:text-slate-400">This feature is coming in an upcoming phase.</p>
          </div>
        );
      }
    }
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans" style={{ background: 'transparent', color: '#f1f5f9' }}>
      {/* Skip navigation link for keyboard users */}
      <a href="#main-content" className="skip-nav">
        Skip to main content
      </a>

      {/* Cast function to compatible type for untyped component consumers */}
      <Sidebar activeTab={activeTab} onTabChange={(tab: string) => handleTabChange(tab as AppTab)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onNavigate={(tab: string) => handleTabChange(tab as AppTab)} />
        <main
          id="main-content"
          className="flex-1 overflow-y-auto relative"
          role="main"
          aria-label={activeTab}
          tabIndex={-1}
          style={{ outline: 'none' }}
        >
          {/* Live region announces tab changes to screen readers */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            Now viewing {activeTab}
          </div>
          <ErrorBoundary key={activeTab}>
            <Suspense fallback={<PageSkeleton label={activeTab} />}>
              <PageTransition tabKey={activeTab}>
                {renderMain()}
              </PageTransition>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      {/* Phase 7: Floating AI Coach FAB — visible on all non-coach tabs when feature enabled */}
      {activeTab !== 'AI Coach' && FEATURE_FLAGS.AI_COACH && (
        <CoachChat
          activeNudge={activeNudge ?? undefined}
          onDismissNudge={dismissNudge}
          onOpenFullScreen={() => handleTabChange('AI Coach')}
        />
      )}
    </div>
  );
}

// ─── Auth Gate (wraps in ProfileProvider once authenticated) ──────────────────

function AppWithAuth() {
  const { user, isLoading, isFirstRun } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-5">
          <div className="relative">
            <div className="w-14 h-14 border-4 border-emerald-500/20 rounded-full" />
            <div className="w-14 h-14 border-4 border-transparent border-t-emerald-500 rounded-full animate-spin absolute inset-0" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-white mb-1">WealthUp</h1>
            <p className="text-slate-400 text-sm">Preparing your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isFirstRun && !user) return <SetupScreen />;
  if (!user) return <LoginScreen />;

  // Wrap authenticated app with ProfileProvider
  return (
    <ProfileProvider>
      <AuthenticatedApp />
    </ProfileProvider>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AuthProvider>
      <PrivacyProvider>
        <ToastProvider>
          <OfflineBanner />
          <AppWithAuth />
        </ToastProvider>
      </PrivacyProvider>
    </AuthProvider>
  );
}
